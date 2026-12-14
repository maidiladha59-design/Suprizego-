import "server-only";

/**
 * Pengirim email lewat Resend (REST API, tanpa paket tambahan).
 * Butuh RESEND_API_KEY dan RESEND_FROM_EMAIL (domain pengirim sudah diverifikasi di Resend).
 */
export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Mencegah email ganda bila permintaan yang sama dikirim ulang (berlaku 24 jam di Resend). */
  idempotencyKey?: string;
};

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim());
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    console.warn("Email dilewati: RESEND_API_KEY atau RESEND_FROM_EMAIL belum diisi.");
    return false;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(message.idempotencyKey ? { "Idempotency-Key": message.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Resend menolak email.", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Email gagal dikirim.", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
