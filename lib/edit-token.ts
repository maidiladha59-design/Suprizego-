import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Token tautan edit = HMAC dari id halaman. Tidak perlu disimpan di database:
 * selalu bisa dihitung ulang, dan tidak bisa ditebak tanpa kunci rahasia server.
 * Disarankan mengisi EDIT_TOKEN_SECRET di Vercel agar token tidak berubah bila kunci lain diganti.
 */
function secret() {
  return (
    process.env.EDIT_TOKEN_SECRET?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim() ||
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
    null
  );
}

export function makeEditToken(pageId: string): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update(`edit:${pageId}`).digest("base64url").slice(0, 32);
}

export function isValidEditToken(pageId: string, token: unknown): boolean {
  if (typeof token !== "string" || token.length !== 32) return false;
  const expected = makeEditToken(pageId);
  if (!expected) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function editUrl(slug: string, pageId: string): string | null {
  const token = makeEditToken(pageId);
  if (!token) return null;
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://suprizego.us.ci";
  return `${site}/edit/${slug}?k=${token}`;
}
