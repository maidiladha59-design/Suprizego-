const INK = "#111111";
const PAPER = "#FFF4E0";
const LIME = "#B6F22E";
const PINK = "#FF8FB8";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type PaymentEmailInput = {
  senderName: string;
  recipientName: string;
  planName: string;
  activeLabel: string;
  pageUrl: string;
  contactEmail?: string;
  /** Paket gratis: kata-katanya bukan "pembayaran diterima". */
  free?: boolean;
};

export function paymentEmail(input: PaymentEmailInput) {
  const sender = escapeHtml(input.senderName);
  const recipient = escapeHtml(input.recipientName);
  const plan = escapeHtml(input.planName);
  const active = escapeHtml(input.activeLabel);
  const url = escapeHtml(input.pageUrl);
  const contact = input.contactEmail ? escapeHtml(input.contactEmail) : "";

  const subject = `Kejutan untuk ${input.recipientName} sudah aktif`;
  const text = [
    `Hai ${input.senderName},`,
    "",
    input.free
      ? `Amplop gratismu sudah jadi. Halaman kejutan untuk ${input.recipientName} sekarang aktif (${input.activeLabel}). Setelah itu halamannya tidak bisa dibuka lagi, jadi kirim tautannya sekarang ya.`
      : `Pembayaranmu sudah kami terima. Halaman kejutan untuk ${input.recipientName} sekarang aktif (paket ${input.planName}, ${input.activeLabel}).`,
    "",
    `Tautan untuk dikirim ke penerima: ${input.pageUrl}`,
    `Mau cek sendiri tanpa dihitung "sudah dibuka"? Pakai: ${input.pageUrl}?lihat=1`,
    "",
    "Tautan ini rahasia. Kirim hanya kepada orang yang dituju, dan simpan email ini karena kami tidak bisa mengirim ulang tautannya.",
    "",
    "SuprizeGo",
  ].join("\n");

  const html = `<!doctype html>
<html lang="id"><body style="margin:0;background:${PAPER};padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:${INK};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:3px solid ${INK};border-radius:20px;">
      <tr><td style="background:${PINK};border-bottom:3px solid ${INK};border-radius:17px 17px 0 0;padding:18px 24px;font-size:20px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;">SuprizeGo</td></tr>
      <tr><td style="padding:24px;">
        <p style="margin:0 0 6px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;">${input.free ? "Amplop gratis siap" : "Pembayaran diterima"}</p>
        <h1 style="margin:0 0 14px;font-size:24px;line-height:30px;">Kejutan untuk ${recipient} sudah aktif!</h1>
        <p style="margin:0 0 18px;font-size:15px;line-height:24px;">Hai ${sender}, halaman kejutanmu sudah bisa dibuka. Paket <strong>${plan}</strong> &middot; ${active}.${input.free ? " Mau aktif lebih lama dan tanpa tanda? Coba paket Plus di suprizego.us.ci." : ""}</p>
        <p style="margin:0 0 22px;"><a href="${url}?lihat=1" style="display:inline-block;background:${LIME};color:${INK};border:3px solid ${INK};border-radius:12px;padding:14px 22px;font-size:15px;font-weight:900;text-decoration:none;text-transform:uppercase;">Buka halaman</a></p>
        <p style="margin:0 0 6px;font-size:12px;line-height:18px;word-break:break-all;color:#4b463d;">${url}</p>
        <p style="margin:16px 0 0;font-size:13px;line-height:20px;border-top:2px dashed ${INK};padding-top:14px;">Tautan ini rahasia. Kirim hanya kepada orang yang dituju, dan simpan email ini karena tautannya tidak bisa dikirim ulang.</p>
        ${contact ? `<p style="margin:10px 0 0;font-size:12px;color:#4b463d;">Butuh bantuan? Balas ke ${contact}.</p>` : ""}
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  return { subject, html, text };
}

export function openedEmail(input: { senderName: string; recipientName: string; openedAt: string; pageUrl: string }) {
  const subject = `${input.recipientName} sudah membuka kejutanmu 💌`;
  const intro = `${input.recipientName} membuka amplop kejutanmu pada ${input.openedAt}.`;
  const note = "Halaman ini sekarang tidak bisa diedit lagi.";
  const text = [`Hai ${input.senderName},`, "", intro, note, "", `Lihat halaman: ${input.pageUrl}`, "", "SuprizeGo"].join("\n");
  const html = `<!doctype html>
<html lang="id"><body style="margin:0;background:${PAPER};padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:${INK};">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:3px solid ${INK};border-radius:20px;padding:24px;">
    <p style="margin:0 0 6px;font-size:13px;font-weight:700;text-transform:uppercase;">SuprizeGo</p>
    <h1 style="margin:0 0 14px;font-size:24px;line-height:30px;">Amplopnya sudah dibuka! 💌</h1>
    <p style="margin:0 0 8px;font-size:15px;line-height:24px;">Hai ${escapeHtml(input.senderName)}, ${escapeHtml(intro)}</p>
    <p style="margin:0 0 20px;font-size:13px;line-height:20px;">${note}</p>
    <a href="${escapeHtml(input.pageUrl)}" style="display:inline-block;background:${LIME};color:${INK};border:3px solid ${INK};border-radius:12px;padding:14px 22px;font-size:15px;font-weight:900;text-decoration:none;text-transform:uppercase;">Lihat halaman</a>
  </div>
</body></html>`;

  return { subject, html, text };
}
