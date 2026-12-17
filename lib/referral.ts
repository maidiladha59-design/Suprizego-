import "server-only";

import { randomBytes } from "node:crypto";
import { get, put } from "@vercel/blob";
import { emailHash } from "./free-claims";
import type { getSupabaseAdmin } from "./supabase/server";

type Supabase = NonNullable<ReturnType<typeof getSupabaseAdmin>>;

export const REF_PATTERN = /^[0-9a-f]{10}$/;

export const newRefCode = () => randomBytes(5).toString("hex");

const refPath = (code: string) => `db/refs/${code}.json`;

/** Kode ajakan milik sebuah halaman: dipakai tombol "Bikin juga buat dia" di halaman penerima. */
export async function registerRef(code: string, pageId: string, senderEmail: string | null) {
  await put(refPath(code), JSON.stringify({ pageId, eh: senderEmail ? emailHash(senderEmail) : null }), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType: "application/json",
  });
}

export async function unregisterRef(code: string) {
  try {
    const { del } = await import("@vercel/blob");
    await del(refPath(code));
  } catch {
    // abaikan
  }
}

/**
 * Kode valid bila halamannya ada, sudah aktif, dan pemakainya bukan si pengirim sendiri
 * (email pengirim sama = tidak dihitung).
 */
export async function validateRef(supabase: Supabase, code: string | null, claimantEmail: string | null): Promise<boolean> {
  if (!code || !REF_PATTERN.test(code) || !claimantEmail) return false;
  try {
    const found = await get(refPath(code), { access: "private", useCache: false });
    if (!found?.stream) return false;
    const ref = (await new Response(found.stream).json()) as { pageId?: unknown; eh?: unknown };
    if (typeof ref.pageId !== "string") return false;
    if (ref.eh && ref.eh === emailHash(claimantEmail)) return false;
    const { data: page } = await supabase.from("pages").select("id, status, paid_at").eq("id", ref.pageId).maybeSingle();
    return Boolean(page && page.status === "active" && page.paid_at);
  } catch {
    return false;
  }
}
