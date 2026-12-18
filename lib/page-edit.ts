import "server-only";

import { CheckoutError, parseCheckoutPayload } from "./checkout-validation";
import { isValidEditToken } from "./edit-token";
import { sendOpenedNotification } from "./email/opened-notification";
import { isBlobPath, signBlob } from "./media";
import { normalizeVaultCode } from "./vault-code";
import { isMomentId, type MomentId } from "./moments";
import type { MusicMood } from "./music";
import { getPlan, isPlanId, type PlanId } from "./plans";
import { getSupabaseAdmin } from "./supabase/server";
import { isExpired } from "./surprise-pages";

const SLUG_PATTERN = /^([A-Za-z0-9]{10,64}|[a-z0-9][a-z0-9-]{2,28}[a-z0-9])$/;
const THUMB_TTL_SECONDS = 60 * 30;

export type EditValues = {
  recipientName: string;
  senderName: string;
  dateLabel: string;
  question: string;
  closingNote: string;
  boardQuote: string;
  openAt: string;
  story: string[];
  reasons: string[];
  letter: string;
  photoCaptions: string[];
  designId: string;
  motif: string;
  envelopeColor: string;
  opener?: string;
  vaultCode: string;
  anonymous: boolean;
  musicMood: MusicMood;
  spotifyUrl: string;
};

export type EditablePage = {
  slug: string;
  moment: MomentId;
  plan: { id: string; name: string; spotify: boolean; capsuleDays: number; boardQuote: boolean };
  values: EditValues;
  photos: { id: string; url: string | null }[];
  voice: { url: string; duration: number } | null;
};

export type EditFailure = "invalid" | "unpaid" | "expired" | "locked" | "plan" | "unavailable";
export type EditState = { status: "ok"; page: EditablePage } | { status: EditFailure };

export const EDIT_MESSAGES: Record<EditFailure, string> = {
  invalid: "Tautan edit ini tidak valid. Pakai tautan edit asli dari halaman “Kejutanmu siap”.",
  unpaid: "Halaman ini belum aktif, jadi belum bisa diedit.",
  expired: "Masa aktif halaman ini sudah berakhir, jadi tidak bisa diedit lagi.",
  locked: "Halaman ini sudah dibuka penerima, jadi tidak bisa diedit lagi. Isinya sudah mereka lihat.",
  plan: "Paket Dasar belum mendukung edit. Edit tersedia untuk paket Plus, Spesial, dan Hemat.",
  unavailable: "Fitur edit sedang tidak tersedia. Coba lagi sebentar lagi, ya.",
};

type Row = Record<string, unknown> & {
  id: string;
  slug: string;
  paket: string;
  status: string;
  paid_at: string | null;
  active_until: string | null;
  data: unknown;
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function loadRow(slug: string, token: unknown): Promise<{ failure: EditFailure } | { row: Row }> {
  if (!SLUG_PATTERN.test(slug)) return { failure: "invalid" };
  const supabase = getSupabaseAdmin();
  if (!supabase) return { failure: "unavailable" };

  const { data, error } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
  if (error) return { failure: "unavailable" };
  const row = data as unknown as Row | null;
  // Halaman tidak ada dan token salah dijawab sama, supaya tautan tidak bisa ditebak-tebak.
  if (!row || !isValidEditToken(row.id, token)) return { failure: "invalid" };
  if (row.status === "expired") return { failure: "expired" };
  if (row.status !== "active" || !row.paid_at) return { failure: "unpaid" };

  const data2 = record(row.data);
  const openAt = typeof data2.openAt === "string" ? `${data2.openAt}T00:00:00+07:00` : null;
  const wait = openAt ? Math.max(0, Date.parse(openAt) - Date.parse(row.paid_at)) : 0;
  const until = row.active_until && new Date(Date.parse(row.active_until) + wait).toISOString();
  if (isExpired(until)) return { failure: "expired" };

  if (!isPlanId(row.paket)) return { failure: "invalid" };
  if (!getPlan(row.paket).editable) return { failure: "plan" };
  if (row.first_opened_at) return { failure: "locked" };
  return { row };
}

export async function loadEditablePage(slug: string, token: unknown): Promise<EditState> {
  const loaded = await loadRow(slug, token);
  if ("failure" in loaded) return { status: loaded.failure };
  const { row } = loaded;
  const data = record(row.data);
  const momentValue = data.moment;
  if (typeof momentValue !== "string" || !isMomentId(momentValue)) return { status: "invalid" };
  const plan = getPlan(row.paket as PlanId);

  const photoPaths = Array.isArray(data.photoPaths)
    ? data.photoPaths.filter((p): p is string => typeof p === "string" && p.startsWith(`${row.id}/`) && !p.includes(".."))
    : [];
  const captions = Array.isArray(data.photoCaptions) ? data.photoCaptions : [];
  const photoUrls = await Promise.all(
    photoPaths.map((path) => (isBlobPath(path) ? signBlob(path, THUMB_TTL_SECONDS).catch(() => null) : null)),
  );

  const story = (typeof data.story === "string" ? data.story.split("\n\n") : []).slice(0, 5);
  while (story.length < 3) story.push("");

  const voicePath =
    typeof data.voicePath === "string" && data.voicePath.startsWith(`${row.id}/`) && !data.voicePath.includes("..")
      ? data.voicePath
      : null;
  const voiceUrl = voicePath && isBlobPath(voicePath) ? await signBlob(voicePath, THUMB_TTL_SECONDS).catch(() => null) : null;

  return {
    status: "ok",
    page: {
      slug: row.slug,
      moment: momentValue,
      plan: {
        id: plan.id,
        name: plan.name,
        spotify: plan.spotify,
        capsuleDays: plan.capsuleDays,
        boardQuote: plan.id === "abadi" || plan.id === "hemat",
      },
      photos: photoPaths.map((path, index) => ({ id: path.slice(path.lastIndexOf("/") + 1), url: photoUrls[index] ?? null })),
      voice: voiceUrl ? { url: voiceUrl, duration: typeof data.voiceDuration === "number" ? data.voiceDuration : 0 } : null,
      values: {
        recipientName: text(data.recipientName, 40),
        senderName: text(data.senderName, 40),
        dateLabel: text(data.dateLabel, 10),
        question: text(data.question, 80),
        closingNote: text(data.closingNote, 500),
        boardQuote: text(data.boardQuote, 160),
        openAt: text(data.openAt, 10),
        story: story.map((item) => text(item, 180)),
        reasons: Array.isArray(data.reasons) ? data.reasons.map((item) => text(item, 100)).slice(0, 5) : [],
        letter: text(data.letter, 1500),
        photoCaptions: photoPaths.map((_, index) => text(captions[index], 60)),
        designId: text(data.designId, 40),
        motif: text(data.motif, 20),
        envelopeColor: text(data.envelopeColor, 20),
        opener: text(data.opener, 20),
        vaultCode: normalizeVaultCode(data.vaultCode) ?? "",
        anonymous: data.anonymous === true,
        musicMood: (text(data.musicMood, 10) || "manis") as MusicMood,
        spotifyUrl: text(data.spotifyUrl, 200),
      },
    },
  };
}

export type EditResult = { ok: true } | { ok: false; error: string; status: number };

export async function applyEdit(slug: string, token: unknown, input: unknown): Promise<EditResult> {
  const loaded = await loadRow(slug, token);
  if ("failure" in loaded) {
    return { ok: false, error: EDIT_MESSAGES[loaded.failure], status: loaded.failure === "unavailable" ? 503 : 403 };
  }
  const { row } = loaded;
  const data = record(row.data);
  const body = record(input);
  const photoCount = Array.isArray(data.photoPaths) ? data.photoPaths.length : 0;
  const rawCaptions = Array.isArray(body.photoCaptions) ? body.photoCaptions : [];

  try {
    const payload = parseCheckoutPayload({
      moment: data.moment,
      planId: row.paket,
      customSlug: "",
      recipientName: body.recipientName,
      senderName: body.senderName,
      senderEmail: typeof data.senderEmail === "string" ? data.senderEmail : null,
      dateLabel: body.dateLabel,
      question: body.question,
      closingNote: body.closingNote,
      boardQuote: body.boardQuote,
      openAt: body.openAt,
      story: body.story,
      reasons: body.reasons,
      designId: body.designId,
      motif: body.motif,
      envelopeColor: body.envelopeColor,
      opener: body.opener,
      vaultCode: body.vaultCode,
      anonymous: body.anonymous,
      // Hari Spesial tidak diubah lewat edit; nilai lama dipertahankan di bawah.
      specialDay: null,
      musicMood: body.musicMood,
      spotifyUrl: body.spotifyUrl,
      letter: body.letter,
      games: Array.isArray(data.games) ? data.games : [],
      photoCaptions: Array.from({ length: photoCount }, (_, index) => rawCaptions[index] ?? ""),
      voiceDuration: typeof data.voiceDuration === "number" ? data.voiceDuration : null,
    });

    const next = {
      ...data,
      recipientName: payload.recipientName,
      senderName: payload.senderName,
      story: payload.story.filter(Boolean).join("\n\n") || null,
      letter: payload.letter,
      photoCaptions: payload.photoCaptions,
      reasons: payload.reasons,
      games: payload.games,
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
    };

    const supabase = getSupabaseAdmin();
    if (!supabase) return { ok: false, error: EDIT_MESSAGES.unavailable, status: 503 };

    // Cek ulang tepat sebelum menulis: penerima mungkin baru saja membuka halaman.
    const again = await loadRow(slug, token);
    if ("failure" in again) {
      return { ok: false, error: EDIT_MESSAGES[again.failure], status: again.failure === "unavailable" ? 503 : 403 };
    }
    const { error } = await supabase
      .from("pages")
      .update({
        data: next,
        edited_at: new Date().toISOString(),
        edit_count: (typeof row.edit_count === "number" ? row.edit_count : 0) + 1,
      } as never)
      .eq("id", row.id);
    if (error) return { ok: false, error: EDIT_MESSAGES.unavailable, status: 502 };
    return { ok: true };
  } catch (error) {
    if (error instanceof CheckoutError) return { ok: false, error: error.message, status: 400 };
    console.error("Edit halaman gagal.", error instanceof Error ? error.message : "unknown");
    return { ok: false, error: EDIT_MESSAGES.unavailable, status: 500 };
  }
}

/**
 * Dipanggil saat penerima mengetuk amplop. Waktu pertama dicatat (halaman terkunci dari edit)
 * dan pengirim diberi tahu lewat email bila ia mengisi alamat emailnya.
 */
export async function markPageOpened(slug: string): Promise<void> {
  if (!SLUG_PATTERN.test(slug)) return;
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  const { data } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
  const row = data as unknown as Row | null;
  if (!row || row.status !== "active" || row.first_opened_at) return;
  const openedAt = new Date();
  const { error } = await supabase
    .from("pages")
    .update({ first_opened_at: openedAt.toISOString() } as never)
    .eq("id", row.id);
  if (!error) await sendOpenedNotification(row.id, slug, record(row.data), openedAt);
}
