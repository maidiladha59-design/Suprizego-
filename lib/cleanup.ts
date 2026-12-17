import "server-only";

import { del, get, list } from "@vercel/blob";
import { FREE_MEDIA_MARK, FRESH_FREE_MS, GRACE_DAYS, shouldDeleteMedia, type CleanupRow } from "./cleanup-rules";

const MEDIA = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/vb\//;
const TIME_BUDGET_MS = 45_000;

type Media = { paths: string[]; bytes: number; newest: number };

async function readPage(id: string): Promise<CleanupRow | null> {
  const found = await get(`db/pages/${id}.json`, { access: "private", useCache: false });
  if (!found?.stream) return null;
  return (await new Response(found.stream).json()) as CleanupRow;
}

/**
 * Menghapus foto, voice note, dan tanda tangan halaman yang sudah lama berakhir atau tidak pernah dibayar.
 * Data teks halaman dan pesanan tidak disentuh. Daftar dibuat dari berkas yang masih ada,
 * jadi halaman yang sudah bersih tidak dibaca lagi (hemat jatah operasi Blob).
 */
export async function cleanupMedia({ dryRun = false } = {}) {
  const started = Date.now();
  const pages = new Map<string, Media>();
  let totalBytes = 0;
  let cursor: string | undefined;
  do {
    const result = await list({ cursor, limit: 1000 });
    for (const blob of result.blobs) {
      totalBytes += blob.size;
      const id = MEDIA.exec(blob.pathname)?.[1];
      if (!id) continue;
      const media = pages.get(id) ?? { paths: [], bytes: 0, newest: 0 };
      media.paths.push(blob.pathname);
      media.bytes += blob.size;
      media.newest = Math.max(media.newest, new Date(blob.uploadedAt).getTime());
      pages.set(id, media);
    }
    cursor = result.hasMore ? result.cursor : undefined;
  } while (cursor);

  let cleaned = 0;
  let files = 0;
  let freedBytes = 0;
  let failed = 0;
  let complete = true;
  // Diacak supaya bila waktunya habis, sisa halaman tetap kebagian di hari berikutnya.
  const entries = [...pages].sort(() => Math.random() - 0.5);
  for (const [id, media] of entries) {
    if (Date.now() - started > TIME_BUDGET_MS) {
      complete = false;
      break;
    }
    // Unggahan baru pasti belum waktunya dihapus, jadi tidak perlu dibaca.
    // Halaman gratis (aktif 24-48 jam, tanpa tenggang) cukup menunggu 1 hari; halaman berbayar menunggu tenggang 7 hari.
    const isFree = media.paths.some((path) => path.includes(FREE_MEDIA_MARK));
    if (Date.now() - media.newest < (isFree ? FRESH_FREE_MS : GRACE_DAYS * 86_400_000)) continue;
    try {
      const row = await readPage(id);
      // Tanpa data halaman = sisa unggahan yang gagal.
      if (row && !shouldDeleteMedia(row, Date.now())) continue;
      if (!dryRun) await del(media.paths);
      cleaned += 1;
      files += media.paths.length;
      freedBytes += media.bytes;
    } catch {
      // Gagal baca atau hapus: lewati, dicoba lagi besok.
      failed += 1;
    }
  }

  const mb = (bytes: number) => Math.round((bytes / 1024 / 1024) * 100) / 100;
  return {
    dryRun,
    complete,
    pagesWithMedia: pages.size,
    pagesCleaned: cleaned,
    filesDeleted: files,
    freedMB: mb(freedBytes),
    storageBeforeMB: mb(totalBytes),
    failed,
  };
}
