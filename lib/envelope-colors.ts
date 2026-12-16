/** Pilihan warna amplop. accent = badan amplop, soft = tutup amplop, surface = segel. */
export type EnvelopeColor = { id: string; name: string; accent: string; soft: string; surface: string };

export const ENVELOPE_COLORS: EnvelopeColor[] = [
  { id: "", name: "Otomatis", accent: "#FF6A3D", soft: "#B6F22E", surface: "#FFF4E0" },
  { id: "jeruk", name: "Jeruk", accent: "#FF6A3D", soft: "#FFD84D", surface: "#FFF4E0" },
  { id: "lime", name: "Lime", accent: "#B6F22E", soft: "#FF8FB8", surface: "#FFF4E0" },
  { id: "permen", name: "Permen", accent: "#FF8FB8", soft: "#FFD84D", surface: "#FFF4E0" },
  { id: "ungu", name: "Ungu", accent: "#7C5CFF", soft: "#FFD84D", surface: "#FFF4E0" },
  { id: "tosca", name: "Tosca", accent: "#2BB3A3", soft: "#FFB4D2", surface: "#FFF4E0" },
  { id: "merah", name: "Merah", accent: "#E8344B", soft: "#FFB4B4", surface: "#FFF4E0" },
  { id: "biru", name: "Biru", accent: "#2F7BFF", soft: "#9ED8FF", surface: "#FFF4E0" },
  { id: "kuning", name: "Kuning", accent: "#FFCA3A", soft: "#FF8A5B", surface: "#FFF4E0" },
  { id: "hijau", name: "Hijau", accent: "#1FA85A", soft: "#C6F28A", surface: "#FFF4E0" },
  { id: "magenta", name: "Magenta", accent: "#E0359B", soft: "#FFD0EC", surface: "#FFF4E0" },
  { id: "langit", name: "Langit", accent: "#4CC9F0", soft: "#FFF4E0", surface: "#FFCA3A" },
  { id: "lavender", name: "Lavender", accent: "#B79CFF", soft: "#E9DEFF", surface: "#FFF4E0" },
  { id: "peach", name: "Peach", accent: "#FFAA85", soft: "#FFE0CC", surface: "#FFF4E0" },
  { id: "mint", name: "Mint", accent: "#6FE3B5", soft: "#D2FBEA", surface: "#FFF4E0" },
  { id: "emas", name: "Emas", accent: "#F2B01E", soft: "#FFE9A8", surface: "#FFF4E0" },
  { id: "marun", name: "Marun", accent: "#9B2335", soft: "#FF8FA3", surface: "#FFF4E0" },
  { id: "navy", name: "Navy", accent: "#2A3A8F", soft: "#8FA6FF", surface: "#FFF4E0" },
  { id: "zaitun", name: "Zaitun", accent: "#7A8F2A", soft: "#E1EE9A", surface: "#FFF4E0" },
  { id: "coklat", name: "Cokelat", accent: "#8B5A3C", soft: "#F1C9A5", surface: "#FFF4E0" },
  { id: "koral", name: "Koral", accent: "#FF6B6B", soft: "#FFE0A3", surface: "#FFF4E0" },
  { id: "indigo", name: "Indigo", accent: "#4B3FD6", soft: "#B6F22E", surface: "#FFF4E0" },
  { id: "teal", name: "Teal Tua", accent: "#0E7C86", soft: "#8FE9E0", surface: "#FFF4E0" },
  { id: "fuchsia", name: "Fuchsia", accent: "#D63AF0", soft: "#FFC2F5", surface: "#FFF4E0" },
  { id: "salem", name: "Salem", accent: "#FF9A62", soft: "#FFE9B8", surface: "#FFF4E0" },
  { id: "karamel", name: "Karamel", accent: "#C98A2B", soft: "#F7DFA1", surface: "#FFF4E0" },
  { id: "krem", name: "Krem", accent: "#FFF4E0", soft: "#FF8FB8", surface: "#FFCA3A" },
  { id: "hitam", name: "Hitam", accent: "#222222", soft: "#B6F22E", surface: "#FFF4E0" },
  { id: "perak", name: "Perak", accent: "#C9D1D9", soft: "#FFFFFF", surface: "#FF8FB8" },
  { id: "pelangi", name: "Pelangi", accent: "#FF4D8D", soft: "#4CC9F0", surface: "#FFCA3A" },
];

export function normalizeEnvelopeColor(value: unknown): string {
  return ENVELOPE_COLORS.find((color) => color.id === value)?.id ?? "";
}

/** Palet untuk pilihan tertentu, atau undefined bila "Otomatis". */
export function getEnvelopeColor(id: unknown): EnvelopeColor | undefined {
  const normalized = normalizeEnvelopeColor(id);
  return normalized ? ENVELOPE_COLORS.find((color) => color.id === normalized) : undefined;
}
