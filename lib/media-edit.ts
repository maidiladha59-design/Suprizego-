import "server-only";

import { randomBytes } from "node:crypto";
import { MAX_AUDIO_SECONDS } from "./audio-rules";
import { CheckoutError, audioFormat, photoFormat } from "./checkout-validation";
import { isPlayableGame, normalizeGames } from "./games";
import { isBlobPath, removeBlobs, signBlob, uploadBlob } from "./media";
import { EDIT_MESSAGES, loadRow } from "./page-edit";
import { getPlan, type PlanId } from "./plans";
import { getSupabaseAdmin } from "./supabase/server";

/** Batas isi permintaan di Vercel sekitar 4,5 MB, jadi suara lewat edit dibatasi 4 MB. */
export const MAX_EDIT_UPLOAD_BYTES = 4 * 1024 * 1024;

export type MediaAction = "photo-add" | "photo-replace" | "photo-remove" | "voice-set" | "voice-remove";

export type MediaResult =
  | { ok: true; photo?: { id: string; url: string | null }; voiceUrl?: string | null }
  | { ok: false; error: string; status: number };

const TTL_SECONDS = 60 * 30;
const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const fail = (error: string, status = 400): MediaResult => ({ ok: false, error, status });

export async function applyMediaEdit(
  slug: string,
  token: unknown,
  action: MediaAction,
  input: { file: File | null; photoId: string; duration: number },
): Promise<MediaResult> {
  const first = await loadRow(slug, token);
  if ("failure" in first) return fail(EDIT_MESSAGES[first.failure], first.failure === "unavailable" ? 503 : 403);
  const plan = getPlan(first.row.paket as PlanId);
  const supabase = getSupabaseAdmin();
  if (!supabase) return fail(EDIT_MESSAGES.unavailable, 503);

  const needsFile = action === "photo-add" || action === "photo-replace" || action === "voice-set";
  const isVoice = action === "voice-set" || action === "voice-remove";
  if (isVoice && !plan.voiceNote) return fail("Paketmu tidak mendukung pesan suara.", 403);

  let uploaded: string | null = null;
  try {
    if (needsFile) {
      const file = input.file;
      if (!file) return fail("Berkas tidak ditemukan.");
      if (file.size > MAX_EDIT_UPLOAD_BYTES) return fail("Berkasnya terlalu besar. Maksimal 4 MB.", 413);
      if (isVoice && !(input.duration >= 0.5 && input.duration <= MAX_AUDIO_SECONDS + 0.5)) {
        return fail("Durasi pesan suara tidak valid.");
      }
      const format = isVoice ? await audioFormat(file) : await photoFormat(file);
      const folder = isVoice ? "voice" : "photos";
      const path = `${first.row.id}/vb/${folder}/${randomBytes(8).toString("hex")}.${format.extension}`;
      await uploadBlob(path, await file.arrayBuffer(), format.contentType);
      uploaded = path;
    }

    // Baca ulang setelah unggah: penerima mungkin baru saja membuka, atau data sudah berubah.
    const again = await loadRow(slug, token);
    if ("failure" in again) {
      if (uploaded) await removeBlobs([uploaded]).catch(() => {});
      return fail(EDIT_MESSAGES[again.failure], again.failure === "unavailable" ? 503 : 403);
    }
    const row = again.row;
    const data = { ...(row.data as Record<string, unknown>) };
    let obsolete: string | null = null;

    if (isVoice) {
      obsolete = typeof data.voicePath === "string" ? data.voicePath : null;
      data.voicePath = uploaded;
      data.voiceDuration = uploaded ? Math.min(input.duration, MAX_AUDIO_SECONDS) : null;
    } else {
      const paths = Array.isArray(data.photoPaths) ? (data.photoPaths as string[]).slice() : [];
      const stored = Array.isArray(data.photoCaptions) ? (data.photoCaptions as string[]) : [];
      const captions = paths.map((_, i) => stored[i] ?? "");
      const index = paths.findIndex((path) => fileName(path) === input.photoId);

      if (action === "photo-add") {
        if (paths.length >= plan.photoLimit) throw new CheckoutError(`Paket ${plan.name} maksimal ${plan.photoLimit} foto.`);
        paths.push(uploaded!);
        captions.push("");
      } else {
        if (index < 0) throw new CheckoutError("Foto ini sudah berubah. Muat ulang halaman edit, ya.");
        obsolete = paths[index]!;
        if (action === "photo-replace") paths[index] = uploaded!;
        else {
          paths.splice(index, 1);
          captions.splice(index, 1);
          const games = normalizeGames(Array.isArray(data.games) ? data.games : [], plan.gameLimit);
          if (games.some((game) => !isPlayableGame(game, paths.length))) {
            throw new CheckoutError("Foto ini masih dibutuhkan permainan di halamanmu. Ganti saja fotonya, jangan dihapus.");
          }
        }
      }
      data.photoPaths = paths;
      data.photoCaptions = captions;
    }

    const { error } = await supabase
      .from("pages")
      .update({
        data,
        edited_at: new Date().toISOString(),
        edit_count: (typeof row.edit_count === "number" ? row.edit_count : 0) + 1,
      } as never)
      .eq("id", row.id);
    if (error) throw new Error("update-failed");

    if (obsolete && isBlobPath(obsolete) && obsolete.startsWith(`${row.id}/`)) {
      await removeBlobs([obsolete]).catch(() => {});
    }
    const url = uploaded ? await signBlob(uploaded, TTL_SECONDS) : null;
    if (isVoice) return { ok: true, voiceUrl: url };
    return uploaded ? { ok: true, photo: { id: fileName(uploaded), url } } : { ok: true };
  } catch (error) {
    if (uploaded) await removeBlobs([uploaded]).catch(() => {});
    if (error instanceof CheckoutError) return fail(error.message);
    console.error("Edit media gagal.", error instanceof Error ? error.message : "unknown");
    return fail(EDIT_MESSAGES.unavailable, 500);
  }
}
