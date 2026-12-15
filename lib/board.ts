import "server-only";

// Papan Abadi: satu file kecil per kutipan di Vercel Blob. Hanya kutipan, momen, dan tanggal
// yang disimpan (tanpa nama, foto, atau link), dan tetap ada setelah halaman aslinya habis.
import { createHash } from "node:crypto";
import { get, list, put } from "@vercel/blob";
import type { MomentId } from "./moments";

export type BoardEntry = { quote: string; moment: MomentId; date: string };

const PREFIX = "db/papan/";
const pathFor = (slug: string) => `${PREFIX}${createHash("sha256").update(slug).digest("hex")}.json`;
const ready = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

async function read(path: string): Promise<BoardEntry | null> {
  const found = await get(path, { access: "private", useCache: false });
  if (!found?.stream) return null;
  return (await new Response(found.stream).json()) as BoardEntry;
}

export async function isOnBoard(slug: string) {
  if (!ready()) return false;
  try {
    return Boolean(await read(pathFor(slug)));
  } catch {
    return false;
  }
}

export async function addToBoard(slug: string, entry: BoardEntry) {
  if (!ready() || (await isOnBoard(slug))) return;
  await put(pathFor(slug), JSON.stringify(entry), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export async function listBoard(): Promise<BoardEntry[]> {
  if (!ready()) return [];
  try {
    const { blobs } = await list({ prefix: PREFIX, limit: 200 });
    const rows = await Promise.all(blobs.map((blob) => read(blob.pathname)));
    return rows
      .filter((row): row is BoardEntry => Boolean(row))
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}
