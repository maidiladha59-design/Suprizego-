export const MOTIFS = [
  { id: "", name: "Otomatis" },
  { id: "dots", name: "Bola-bola" },
  { id: "rays", name: "Sinar" },
  { id: "stripes", name: "Garis miring" },
  { id: "grid", name: "Kotak" },
  { id: "stars", name: "Bintang" },
  { id: "hearts", name: "Hati" },
] as const;

export type MotifId = (typeof MOTIFS)[number]["id"];

export function normalizeMotif(value: unknown): MotifId {
  return MOTIFS.find((motif) => motif.id === value)?.id ?? "";
}

/** Motif bawaan sesuai warna desain. */
export function autoMotif(screen: string): MotifId {
  const map: Record<string, MotifId> = { "#FF8FB8": "rays", "#B6F22E": "dots", "#FF6A3D": "stripes", "#FFF4E0": "grid", "#111111": "stars" };
  return map[screen.toUpperCase()] ?? "dots";
}
