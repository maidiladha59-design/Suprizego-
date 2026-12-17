import "server-only";

import { sendEmail } from "./resend";
import { openedEmail } from "./templates";

/** Email "kejutanmu sudah dibuka" ke pengirim. Tidak pernah melempar galat. */
export async function sendOpenedNotification(
  pageId: string,
  slug: string,
  data: Record<string, unknown>,
  openedAt: Date,
) {
  try {
    const email = typeof data.senderEmail === "string" ? data.senderEmail : "";
    if (!email) return;
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://suprizego.us.ci").replace(/\/$/, "");
    const time = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(openedAt);
    const message = openedEmail({
      senderName: typeof data.senderName === "string" ? data.senderName : "kamu",
      recipientName: typeof data.recipientName === "string" ? data.recipientName : "dia",
      openedAt: `${time} WIB`,
      pageUrl: `${siteUrl}/p/${slug}?lihat=1`,
    });
    await sendEmail({ to: email, ...message, idempotencyKey: `opened-${pageId}` });
  } catch (error) {
    console.error("Notifikasi halaman dibuka gagal.", error instanceof Error ? error.message : "unknown");
  }
}
