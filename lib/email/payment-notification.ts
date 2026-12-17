import "server-only";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getPlan, isPlanId } from "@/lib/plans";
import type { getSupabaseAdmin } from "@/lib/supabase/server";
import { sendEmail } from "./resend";
import { paymentEmail } from "./templates";

type Supabase = NonNullable<ReturnType<typeof getSupabaseAdmin>>;

/**
 * Kirim email konfirmasi + tautan halaman setelah pembayaran lunas.
 * Tidak pernah melempar galat: kegagalan email tidak boleh menggagalkan aktivasi pesanan.
 */
export async function sendPaymentConfirmation(supabase: Supabase, orderId: string, pageId: string) {
  try {
    const { data: row } = await supabase
      .from("pages")
      .select("id, slug, paket, data")
      .eq("id", pageId)
      .maybeSingle();
    if (!row || !row.data || typeof row.data !== "object" || Array.isArray(row.data)) return;

    const data = row.data as Record<string, unknown>;
    const email = typeof data.senderEmail === "string" ? data.senderEmail : "";
    if (!email || data.paymentEmailSentAt || !isPlanId(row.paket)) return;

    const plan = getPlan(row.paket);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://suprizego.us.ci";
    const message = paymentEmail({
      senderName: typeof data.senderName === "string" ? data.senderName : "kamu",
      recipientName: typeof data.recipientName === "string" ? data.recipientName : "dia",
      planName: plan.name,
      activeLabel: plan.activeLabel,
      free: Boolean(plan.free),
      pageUrl: `${siteUrl.replace(/\/$/, "")}/p/${row.slug}`,
      contactEmail: CONTACT_EMAIL || undefined,
    });

    const sent = await sendEmail({
      to: email,
      ...message,
      idempotencyKey: `payment-${orderId}`,
    });
    if (!sent) return;

    await supabase
      .from("pages")
      .update({ data: { ...data, paymentEmailSentAt: new Date().toISOString() } as never })
      .eq("id", row.id);
  } catch (error) {
    console.error("Notifikasi email pembayaran gagal.", error instanceof Error ? error.message : "unknown");
  }
}
