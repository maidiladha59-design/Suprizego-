import type { PixelTheme } from "./pixel-themes";

/**
 * Tampilan khusus per desain galeri. Satu kategori tidak memakai mesin game yang sama dua kali,
 * jadi pasangan (momen atau hari spesial, mesin) sudah menunjuk satu desain: tidak perlu kolom data baru.
 * `setting` memilih latar gambar di components/surprise/scene-settings.ts; sisanya menimpa tema dasar.
 * Desain yang belum tercatat di sini memakai latar umum tema seperti sebelumnya.
 */
export type DesignLook = { setting: string } & Partial<Pick<PixelTheme, "scene" | "night" | "mood" | "hat" | "weather">>;

const LOOKS: Record<string, DesignLook> = {
  // Confess
  "pengakuan:labirin": { setting: "jendela", scene: "kota", night: true },
  "pengakuan:harta": { setting: "kotak-pos", scene: "kota", night: true },
  "pengakuan:bintang": { setting: "atap", scene: "kota", night: true },
  "pengakuan:balon": { setting: "halte", scene: "taman" },
  // Ulang Tahun
  "ulang-tahun:labirin": { setting: "taman-lampu", scene: "taman", night: true },
  // Wisuda
  "wisuda:balon": { setting: "panggung", scene: "kampus", night: true },
  "wisuda:bintang": { setting: "piala", scene: "kampus", night: true },
};

export function designLook(moment: string, specialDay: string | null | undefined, kind?: string | null): DesignLook | null {
  if (!kind) return null;
  return LOOKS[`${specialDay ?? moment}:${kind}`] ?? null;
}
