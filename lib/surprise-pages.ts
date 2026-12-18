import { normalizeOpener } from "@/lib/openers";
import { normalizeVaultCode } from "./vault-code";
import { normalizeMotif } from "@/lib/motifs";
import { normalizeEnvelopeColor } from "@/lib/envelope-colors";
import "server-only";

import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { EDITOR_CONFIG } from "./editor";
import { normalizeGames } from "./games";
import { normalizeMusicMood } from "./music";
import { isMomentId } from "./moments";
import { isBlobPath, signBlob } from "./media";
import { getPlan } from "./plans";
import { isSpecialDayId } from "./special-days";
import type { SurprisePage } from "./types";
import { MEDIA_BUCKET, getSupabaseAdmin } from "./supabase/server";
import type { Database } from "./supabase/database.types";

const SIGNED_URL_TTL_SECONDS = 60 * 60;
// Link acak (huruf/angka) atau link custom.
const SLUG_PATTERN = /^([A-Za-z0-9]{10,64}|[a-z0-9][a-z0-9-]{2,28}[a-z0-9])$/;

export type SurprisePageState =
  | { status: "active"; page: SurprisePage }
  | { status: "inactive" | "expired" | "not-found" };

async function signPath(
  supabase: SupabaseClient<Database>,
  path: string,
): Promise<string | null> {
  if (isBlobPath(path)) return signBlob(path, SIGNED_URL_TTL_SECONDS);
  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return null;
  return data.signedUrl;
}

function dataRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readText(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function readNullableText(value: unknown, max: number) {
  const text = readText(value, max).trim();
  return text || null;
}

function validMediaPath(path: unknown, pageId: string): path is string {
  return (
    typeof path === "string" &&
    path.startsWith(`${pageId}/`) &&
    path.length < 300 &&
    !path.includes("..")
  );
}

export function isExpired(activeUntil: string | null): boolean {
  if (!activeUntil) return false;
  const expiry = Date.parse(activeUntil);
  return Number.isNaN(expiry) ? true : expiry <= Date.now();
}

export const getSurprisePageState = cache(async (slug: string): Promise<SurprisePageState> => {
  if (!SLUG_PATTERN.test(slug)) return { status: "not-found" };

  const supabase = getSupabaseAdmin();
  if (!supabase) return { status: "not-found" };

  const { data: row, error } = await supabase
    .from("pages")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !row) return { status: "not-found" };
  if (row.status === "expired") return { status: "expired" };
  if (row.status !== "active" || !row.paid_at) return { status: "inactive" };

  const data = dataRecord(row.data);
  // Kapsul waktu: masa aktif dihitung sejak halaman bisa dibuka.
  const openAt = typeof data?.openAt === "string" ? `${data.openAt}T00:00:00+07:00` : null;
  const wait = openAt ? Math.max(0, Date.parse(openAt) - Date.parse(row.paid_at)) : 0;
  const activeUntil = row.active_until && new Date(Date.parse(row.active_until) + wait).toISOString();
  if (isExpired(activeUntil)) return { status: "expired" };
  if (!data) return { status: "not-found" };
  const momentValue = data.moment;
  if (typeof momentValue !== "string" || !isMomentId(momentValue)) {
    return { status: "not-found" };
  }
  const moment = momentValue;
  const plan = getPlan(row.paket);
  const designId = readText(data.designId, 40);
  const designValid = EDITOR_CONFIG[moment].designs.some((design) => design.id === designId);
  const photoPaths = Array.isArray(data.photoPaths)
    ? data.photoPaths.filter((path) => validMediaPath(path, row.id))
    : [];
  const signedPhotos = await Promise.all(photoPaths.map((path) => signPath(supabase, path)));
  const photos = signedPhotos.flatMap((url, index) =>
    url ? [{ url, caption: readText(Array.isArray(data.photoCaptions) ? data.photoCaptions[index] : null, 60) }] : [],
  );
  const voicePath = validMediaPath(data.voicePath, row.id) ? data.voicePath : null;
  const voiceUrl = voicePath ? await signPath(supabase, voicePath) : null;
  const signaturePath = validMediaPath(data.signaturePath, row.id) ? data.signaturePath : null;
  // Pengirim anonim: nama dan tanda tangan tidak ikut dikirim ke browser penerima.
  const anonymous = data.anonymous === true;
  const signatureUrl = signaturePath && !anonymous ? await signPath(supabase, signaturePath) : null;

  return {
    status: "active",
    page: {
      slug: row.slug,
      moment,
      recipientName: readText(data.recipientName, 40) || "Kamu",
      senderName: anonymous ? null : readText(data.senderName, 40) || "Pembuat halaman",
      anonymous,
      guessLeft: anonymous ? Math.max(0, 3 - (typeof data.anonFails === "number" ? Math.floor(data.anonFails) : 0)) : undefined,
      vaultCode: normalizeVaultCode(data.vaultCode),
      story: readNullableText(data.story, 4000),
      letter: readNullableText(data.letter, 1500),
      photoUrls: photos.map((photo) => photo.url),
      photoCaptions: photos.map((photo) => photo.caption),
      reasons: Array.isArray(data.reasons)
        ? data.reasons.map((item) => readText(item, 100).trim()).filter(Boolean).slice(0, 5)
        : [],
      games: normalizeGames(data.games, plan.gameLimit),
      musicUrl: null,
      musicMood: normalizeMusicMood(data.musicMood),
      question: readNullableText(data.question, 80),
      closingNote: readNullableText(data.closingNote, 500),
      boardQuote: row.paket === "abadi" || row.paket === "hemat" ? readNullableText(data.boardQuote, 160) : null,
      dateLabel: readNullableText(data.dateLabel, 10),
      designId: designValid ? designId : EDITOR_CONFIG[moment].designs[0]!.id,
      motif: normalizeMotif(data.motif),
      envelopeColor: normalizeEnvelopeColor(data.envelopeColor),
      opener: normalizeOpener(data.opener),
      specialDay: isSpecialDayId(data.specialDay) ? data.specialDay : null,
      voiceUrl,
      signatureUrl,
      planId: row.paket,
      refCode: typeof data.refCode === "string" && /^[0-9a-f]{10}$/.test(data.refCode) ? data.refCode : null,
      spotifyUrl: plan.spotify ? readNullableText(data.spotifyUrl, 200) : null,
      activeUntil,
      openAt,
      isExample: false,
    },
  };
});
