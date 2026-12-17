import "server-only";

import { createHmac } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import {
  DEVICE_SLOTS,
  IP_LIMIT_PER_DAY,
  candidateTypes,
  hoursFor,
  isDisposableEmail,
  normalizeEmail,
  normalizeIp,
  type ClaimType,
} from "./claim-rules";
import { getActivePromo } from "./promos";

// Jatah disimpan sebagai berkas kecil di Blob. Email, perangkat, dan IP tidak disimpan mentah:
// hanya hash HMAC dengan kunci rahasia server. Membuat berkas bersifat atomik (tidak boleh menimpa),
// sehingga dua permintaan bersamaan tidak bisa sama-sama mengambil jatah yang sama.

function secret() {
  return (
    process.env.FREE_CLAIM_SECRET?.trim() ||
    process.env.EDIT_TOKEN_SECRET?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim() ||
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
    null
  );
}

function hash(scope: string, value: string): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update(`${scope}:${value}`).digest("base64url").slice(0, 32);
}

export const emailHash = (email: string) => hash("email", normalizeEmail(email));

async function exists(path: string): Promise<boolean> {
  try {
    const found = await get(path, { access: "private", useCache: false });
    if (!found?.stream) return false;
    await found.stream.cancel().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

/** Buat berkas hanya bila belum ada. false = sudah ada (jatah sudah terpakai). */
async function createOnce(path: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    await put(path, JSON.stringify(body), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/json",
    });
    return true;
  } catch (error) {
    if (await exists(path)) return false;
    throw error;
  }
}

async function remove(paths: string[]) {
  if (paths.length === 0) return;
  try {
    await del(paths);
  } catch {
    // Berkas jatah kecil; gagal hapus tidak boleh menggagalkan permintaan.
  }
}

export type FreeClaim = {
  ok: true;
  type: ClaimType;
  hours: number;
  /** Kembalikan jatah bila halaman gagal dibuat. */
  release: () => Promise<void>;
};
export type ClaimDenied = { ok: false; message: string; status: number };

export async function claimFreeEnvelope(input: {
  email: string;
  deviceId: string | null;
  ip: string | null;
  refValid: boolean;
  refCode: string | null;
  now?: number;
}): Promise<FreeClaim | ClaimDenied> {
  const now = input.now ?? Date.now();
  const eh = emailHash(input.email);
  if (!eh) return { ok: false, status: 503, message: "Amplop gratis belum tersedia. Coba lagi sebentar lagi, ya." };
  if (isDisposableEmail(input.email)) {
    return { ok: false, status: 400, message: "Pakai email aktif milikmu supaya tautan kejutannya bisa sampai. Email sementara belum bisa dipakai untuk amplop gratis." };
  }
  const dh = input.deviceId ? hash("device", input.deviceId) : null;
  const ih = input.ip ? hash("ip", normalizeIp(input.ip)) : null;

  if (ih) {
    const recent = await list({ prefix: `db/claims/ip/${ih}/`, limit: 50 });
    const inDay = recent.blobs.filter((blob) => now - new Date(blob.uploadedAt).getTime() < 86_400_000).length;
    if (inDay >= IP_LIMIT_PER_DAY) {
      return { ok: false, status: 429, message: "Terlalu banyak amplop gratis dari jaringan ini hari ini. Coba lagi besok, atau pilih paket berbayar mulai Rp5.000." };
    }
  }

  const listed = await list({ prefix: `db/claims/email/${eh}/`, limit: 20 });
  const used = new Set<string>(listed.blobs.map((blob) => blob.pathname.split("/").pop()!.replace(/\.json$/, "")));
  const promo = getActivePromo(now);
  const types = candidateTypes(used, promo, input.refValid);
  if (types.length === 0) {
    return {
      ok: false,
      status: 409,
      message: "Email ini sudah memakai amplop gratisnya. Pilih paket berbayar mulai Rp5.000, atau tunggu promo berikutnya.",
    };
  }

  let deviceBlocked = false;
  for (const type of types) {
    const emailPath = `db/claims/email/${eh}/${type}.json`;
    if (!(await createOnce(emailPath, { at: new Date(now).toISOString(), kind: "free", ref: input.refCode }))) continue;
    const paths = [emailPath];

    if (dh) {
      let slotPath: string | null = null;
      for (let slot = 1; slot <= DEVICE_SLOTS && !slotPath; slot += 1) {
        const path = `db/claims/device/${dh}/${type}.${slot}.json`;
        if (await createOnce(path, { at: new Date(now).toISOString() })) slotPath = path;
      }
      if (!slotPath) {
        deviceBlocked = true;
        await remove(paths);
        continue;
      }
      paths.push(slotPath);
    }

    if (ih) {
      const ipPath = `db/claims/ip/${ih}/${now}-${Math.random().toString(36).slice(2, 8)}.json`;
      if (await createOnce(ipPath, { at: new Date(now).toISOString() })) paths.push(ipPath);
    }

    return { ok: true, type, hours: hoursFor(type, promo), release: () => remove(paths) };
  }

  return {
    ok: false,
    status: 409,
    message: deviceBlocked
      ? "Perangkat ini sudah memakai jatah amplop gratis. Pilih paket berbayar mulai Rp5.000, ya."
      : "Amplop gratis belum bisa dibuat. Coba lagi sebentar lagi, ya.",
  };
}

export type DiscountClaim = { ok: true; release: () => Promise<void> } | { ok: false };

/**
 * Potongan kode teman untuk paket berbayar: sekali per email. Bila pesanan sebelumnya yang memakai
 * potongan itu belum dibayar (ditutup atau kedaluwarsa), potongan boleh dipakai lagi.
 */
export async function claimReferralDiscount(input: {
  email: string;
  refCode: string;
  orderId: string;
  isSettled: (orderId: string) => Promise<boolean>;
}): Promise<DiscountClaim> {
  const eh = emailHash(input.email);
  if (!eh) return { ok: false };
  const path = `db/claims/email/${eh}/ref.json`;
  const body = { at: new Date().toISOString(), kind: "discount", ref: input.refCode, orderId: input.orderId };

  if (await createOnce(path, body)) return { ok: true, release: () => remove([path]) };

  try {
    const found = await get(path, { access: "private", useCache: false });
    const current = found?.stream ? ((await new Response(found.stream).json()) as Record<string, unknown>) : null;
    if (current?.kind === "discount" && typeof current.orderId === "string" && !(await input.isSettled(current.orderId))) {
      await put(path, JSON.stringify(body), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
      return { ok: true, release: () => remove([path]) };
    }
  } catch {
    // Tidak bisa dipastikan: anggap potongan tidak tersedia.
  }
  return { ok: false };
}
