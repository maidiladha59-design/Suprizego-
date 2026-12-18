import "server-only";

import { MAX_GUESSES, guessMatches } from "./anon-match";
import { getSupabaseAdmin } from "./supabase/server";

const SLUG_PATTERN = /^([A-Za-z0-9]{10,64}|[a-z0-9][a-z0-9-]{2,28}[a-z0-9])$/;

export type RevealResult =
  | { ok: true; name: string }
  | { ok: false; left: number; error?: string };

type Row = {
  id: string;
  status: string;
  paid_at: string | null;
  data: unknown;
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/**
 * Membuka nama pengirim anonim. mode "answer": penerima sudah menjawab (nama langsung terbuka).
 * mode "guess": tebakan nama, maksimal 3 kali; hitungan salah disimpan di server supaya tidak bisa diakali.
 */
export async function revealSender(slug: string, mode: "guess" | "answer", guess = ""): Promise<RevealResult> {
  if (!SLUG_PATTERN.test(slug)) return { ok: false, left: 0, error: "Halaman tidak ditemukan." };
  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, left: 0, error: "Layanan sedang tidak tersedia." };

  const { data: found, error } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
  const row = found as unknown as Row | null;
  if (error || !row || row.status !== "active" || !row.paid_at) {
    return { ok: false, left: 0, error: "Halaman tidak ditemukan." };
  }
  const data = record(row.data);
  const name = typeof data.senderName === "string" ? data.senderName.trim() : "";
  if (data.anonymous !== true || !name) return { ok: false, left: 0, error: "Pengirim tidak anonim." };

  if (mode === "answer") return { ok: true, name };

  const fails = typeof data.anonFails === "number" ? Math.max(0, Math.floor(data.anonFails)) : 0;
  if (fails >= MAX_GUESSES) return { ok: false, left: 0 };
  if (guessMatches(guess.slice(0, 60), name)) return { ok: true, name };

  const next = fails + 1;
  await supabase
    .from("pages")
    .update({ data: { ...data, anonFails: next } } as never)
    .eq("id", row.id);
  return { ok: false, left: Math.max(0, MAX_GUESSES - next) };
}
