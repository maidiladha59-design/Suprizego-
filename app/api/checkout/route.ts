import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { CheckoutPayload } from "@/lib/checkout";
import {
  CheckoutError,
  MAX_CHECKOUT_BYTES,
  parseCheckoutPayload,
  validateCheckoutFiles,
} from "@/lib/checkout-validation";
import { createSnapTransaction, getMidtransConfig } from "@/lib/midtrans/config";
import { claimFreeEnvelope, claimReferralDiscount, type FreeClaim } from "@/lib/free-claims";
import { sendPaymentConfirmation } from "@/lib/email/payment-notification";
import { newRefCode, registerRef, unregisterRef, validateRef } from "@/lib/referral";
import { getPlan } from "@/lib/plans";
import { REFERRAL_DISCOUNT, getPricing } from "@/lib/pricing";
import { removeBlobs, uploadBlob } from "@/lib/media";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { StoredSurpriseData } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SLUG_TAKEN = "Link custom itu sudah dipakai. Coba nama lain, ya.";

const DEVICE_COOKIE = "sg_dev";

function readDeviceId(request: Request): string | null {
  const match = /(?:^|;\s*)sg_dev=([0-9a-f]{32})(?:;|$)/.exec(request.headers.get("cookie") ?? "");
  return match?.[1] ?? null;
}

function readIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const config = getMidtransConfig();
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return errorResponse(
      "Pembayaran sedang tidak tersedia. Coba lagi sebentar lagi, ya.",
      503,
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_CHECKOUT_BYTES) {
    return errorResponse("Ukuran unggahan terlalu besar.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("Data checkout tidak dapat dibaca.", 400);
  }

  const rawPayload = form.get("payload");
  if (typeof rawPayload !== "string" || rawPayload.length > 50_000) {
    return errorResponse("Data halaman tidak valid.", 400);
  }

  const rawPhotos = form.getAll("photos");
  const rawVoice = form.get("voice");
  const rawSignature = form.get("signature");
  if (rawPhotos.some((item) => !(item instanceof File))) {
    return errorResponse("Berkas foto tidak valid.", 400);
  }
  if (rawVoice !== null && !(rawVoice instanceof File)) {
    return errorResponse("Berkas pesan suara tidak valid.", 400);
  }
  if (rawSignature !== null && !(rawSignature instanceof File)) {
    return errorResponse("Berkas tanda tangan tidak valid.", 400);
  }

  let payload: CheckoutPayload;
  let files: Awaited<ReturnType<typeof validateCheckoutFiles>>;
  try {
    payload = parseCheckoutPayload(JSON.parse(rawPayload) as unknown);
    files = await validateCheckoutFiles(
      rawPhotos as File[],
      rawVoice as File | null,
      payload,
      rawSignature as File | null,
    );
  } catch (error) {
    if (error instanceof SyntaxError) return errorResponse("Data halaman tidak valid.", 400);
    if (error instanceof CheckoutError) return errorResponse(error.message, 400);
    return errorResponse("Data halaman tidak dapat divalidasi.", 400);
  }

  const plan = getPlan(payload.planId);
  const free = Boolean(plan.free);
  if (!free && !config) {
    return errorResponse("Pembayaran sedang tidak tersedia. Coba lagi sebentar lagi, ya.", 503);
  }

  const photos = rawPhotos as File[];
  const pageId = randomUUID();
  if (payload.customSlug) {
    const { data: taken, error } = await supabase
      .from("pages")
      .select("id")
      .eq("slug", payload.customSlug)
      .maybeSingle();
    if (error) return errorResponse("Link belum bisa dicek. Coba lagi sebentar lagi.", 502);
    if (taken) return errorResponse(SLUG_TAKEN, 409);
  }
  const slug = payload.customSlug ?? randomBytes(20).toString("hex");
  const orderId = `SG-${Date.now()}-${randomBytes(8).toString("hex").toUpperCase()}`;
  const uploadedPaths: string[] = [];
  let pageCreated = false;
  // Media halaman gratis diberi penanda "/f" di jalurnya supaya pembersihan harian tahu tanpa membaca datanya.
  const mediaTag = free ? "/f" : "";
  const refCode = newRefCode();
  let refRegistered = false;

  // Jatah gratis dan potongan kode teman diambil sebelum unggahan, dan dikembalikan bila ada yang gagal.
  const deviceId = readDeviceId(request) ?? randomBytes(16).toString("hex");
  let freeClaim: FreeClaim | null = null;
  let discountRelease: (() => Promise<void>) | null = null;
  let discount = 0;
  const refValid = payload.refCode ? await validateRef(supabase, payload.refCode, payload.senderEmail) : false;

  if (free) {
    const claim = await claimFreeEnvelope({
      email: payload.senderEmail ?? "",
      deviceId,
      ip: readIp(request),
      refValid,
      refCode: payload.refCode,
    });
    if (!claim.ok) return errorResponse(claim.message, claim.status);
    freeClaim = claim;
  } else if (refValid && payload.refCode && payload.senderEmail) {
    const claim = await claimReferralDiscount({
      email: payload.senderEmail,
      refCode: payload.refCode,
      orderId,
      isSettled: async (id) => {
        const { data } = await supabase.from("orders").select("*").eq("order_id", id).maybeSingle();
        return data?.status === "settlement" || data?.status === "capture";
      },
    });
    if (claim.ok) {
      discount = REFERRAL_DISCOUNT;
      discountRelease = claim.release;
    }
  }

  try {
    const photoPaths = await Promise.all(
      photos.map(async (file, index) => {
        const format = files.photos[index];
        if (!format) throw new CheckoutError("Metadata foto tidak lengkap.");
        const path = `${pageId}/vb${mediaTag}/photos/${index}-${randomBytes(6).toString("hex")}.${format.extension}`;
        await uploadBlob(path, await file.arrayBuffer(), format.contentType);
        uploadedPaths.push(path);
        return path;
      }),
    );

    let voicePath: string | null = null;
    if (rawVoice instanceof File && files.voice) {
      voicePath = `${pageId}/vb${mediaTag}/voice/${randomBytes(8).toString("hex")}.${files.voice.extension}`;
      await uploadBlob(voicePath, await rawVoice.arrayBuffer(), files.voice.contentType);
      uploadedPaths.push(voicePath);
    }

    let signaturePath: string | null = null;
    if (rawSignature instanceof File && files.signature) {
      signaturePath = `${pageId}/vb${mediaTag}/signature/${randomBytes(8).toString("hex")}.${files.signature.extension}`;
      await uploadBlob(signaturePath, await rawSignature.arrayBuffer(), files.signature.contentType);
      uploadedPaths.push(signaturePath);
    }

    const data: StoredSurpriseData = {
      moment: payload.moment,
      recipientName: payload.recipientName,
      senderName: payload.senderName,
      story: payload.story.filter(Boolean).join("\n\n") || null,
      letter: payload.letter,
      photoPaths,
      photoCaptions: payload.photoCaptions,
      reasons: payload.reasons,
      games: payload.games,
      musicUrl: null,
      musicMood: payload.musicMood,
      spotifyUrl: payload.spotifyUrl,
      question: payload.question,
      closingNote: payload.closingNote,
      boardQuote: payload.boardQuote,
      openAt: payload.openAt,
      dateLabel: payload.dateLabel,
      designId: payload.designId,
      motif: payload.motif,
      envelopeColor: payload.envelopeColor,
      opener: payload.opener,
      vaultCode: payload.vaultCode,
      anonymous: payload.anonymous,
      specialDay: payload.specialDay,
      voicePath,
      voiceDuration: payload.voiceDuration,
      signaturePath,
      senderEmail: payload.senderEmail,
      refCode,
    };

    const now = new Date();
    const { error: pageError } = await supabase.from("pages").insert({
      id: pageId,
      slug,
      data,
      paket: payload.planId,
      // Paket gratis langsung aktif; paket berbayar menunggu pembayaran.
      status: free ? "active" : "pending",
      ...(free && freeClaim
        ? {
            paid_at: now.toISOString(),
            active_until: new Date(now.getTime() + freeClaim.hours * 3_600_000).toISOString(),
          }
        : {}),
    });
    // 23505 = slug keburu dipakai orang lain di antara pengecekan dan penyimpanan.
    if (pageError?.code === "23505" && payload.customSlug) throw new CheckoutError(SLUG_TAKEN);
    if (pageError) throw new Error(`Page insert failed (${pageError.code})`);
    pageCreated = true;
    await registerRef(refCode, pageId, payload.senderEmail);
    refRegistered = true;

    const pricing = getPricing(payload.planId);
    const grossAmount = pricing.price - discount;
    const { error: orderError } = await supabase.from("orders").insert({
      page_id: pageId,
      order_id: orderId,
      paket: payload.planId,
      gross_amount: grossAmount,
      status: free ? "settlement" : "pending",
      ...(free ? { payment_type: "free", paid_at: now.toISOString() } : {}),
      discount,
    });
    if (orderError) throw new Error("Order insert failed");

    if (free) {
      await sendPaymentConfirmation(supabase, orderId, pageId);
      const response = NextResponse.json(
        { free: true, orderId, slug, grossAmount: 0 },
        { status: 201, headers: { "Cache-Control": "no-store" } },
      );
      response.cookies.set(DEVICE_COOKIE, deviceId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
      return response;
    }
    if (!config) throw new Error("Midtrans belum diatur");

    const snapToken = await createSnapTransaction(config, {
      orderId,
      planId: payload.planId,
      recipientName: payload.recipientName,
      grossAmount,
    });
    const { error: tokenError } = await supabase
      .from("orders")
      .update({ snap_token: snapToken })
      .eq("order_id", orderId);
    if (tokenError) throw new Error("Snap token update failed");

    return NextResponse.json(
      {
        clientKey: config.clientKey,
        snapUrl: config.snapUrl,
        snapToken,
        orderId,
        slug,
        grossAmount,
        discount,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Checkout gagal diproses.", error instanceof Error ? error.message : "unknown");
    await supabase.from("orders").delete().eq("order_id", orderId);
    if (pageCreated) await supabase.from("pages").delete().eq("id", pageId);
    if (refRegistered) await unregisterRef(refCode);
    await freeClaim?.release();
    await discountRelease?.();
    if (uploadedPaths.length > 0) {
      await removeBlobs(uploadedPaths);
    }
    if (error instanceof CheckoutError) return errorResponse(error.message, 409);
    return errorResponse("Pembayaran belum dapat disiapkan. Coba lagi sebentar lagi.", 502);
  }
}
