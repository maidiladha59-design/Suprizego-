export const MOTIFS = [
  { id: "", name: "Otomatis" },
  { id: "dots", name: "Bola-bola" },
  { id: "rays", name: "Sinar" },
  { id: "stripes", name: "Garis miring" },
  { id: "grid", name: "Kotak" },
  { id: "stars", name: "Bintang" },
  { id: "hearts", name: "Hati" },
  { id: "flowers", name: "Bunga" },
  { id: "sakura", name: "Sakura" },
  { id: "leaves", name: "Daun" },
  { id: "moons", name: "Bulan" },
  { id: "clouds", name: "Awan" },
  { id: "balloons", name: "Balon" },
  { id: "envelopes", name: "Amplop" },
  { id: "gifts", name: "Kado" },
  { id: "music", name: "Nada" },
  { id: "bolts", name: "Petir" },
  { id: "triangles", name: "Segitiga" },
  { id: "rings", name: "Cincin" },
  { id: "waves", name: "Ombak" },
  { id: "zigzag", name: "Zigzag" },
  { id: "plus", name: "Tambah" },
  { id: "crosses", name: "Silang" },
  { id: "diamonds", name: "Wajik" },
  { id: "bubbles", name: "Gelembung" },
  { id: "sparkles", name: "Kilau" },
  { id: "confetti", name: "Konfeti" },
  { id: "smiley", name: "Senyum" },
  { id: "paws", name: "Jejak kaki" },
  { id: "ketupat", name: "Ketupat" },
  { id: "lanterns", name: "Lampion" },
  { id: "snow", name: "Salju" },
  { id: "crowns", name: "Mahkota" },
  { id: "kites", name: "Layangan" },
  { id: "bigdots", name: "Polkadot" },
  { id: "checker", name: "Catur" },
  { id: "hlines", name: "Garis datar" },
  { id: "vlines", name: "Garis tegak" },
  { id: "plaid", name: "Kotak-kotak" },
  { id: "lattice", name: "Anyaman" },
  { id: "circles", name: "Lingkaran" },
  { id: "scales", name: "Sisik" },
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
