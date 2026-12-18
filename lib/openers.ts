/** Desain pembuka halaman: amplop klasik atau mini game. */
export const OPENERS = [
  { id: "amplop", name: "Amplop", tagline: "Ketuk amplop, surat terbuka." },
  { id: "bintang", name: "Rasi Bintang", tagline: "Sambung bintang sampai jadi hati." },
  { id: "balon", name: "Balon Rahasia", tagline: "Pecahkan balon, susun kata rahasia." },
  { id: "petualangan", name: "Petualangan 8-Bit", tagline: "Game lari dan lompat, tema ikut momen: wisuda, ulang tahun, Lebaran, dll." },
  { id: "labirin", name: "Labirin Surat", tagline: "Game 8-bit: cari jalan ke surat." },
  { id: "tangkap", name: "Hujan Hati", tagline: "Game 8-bit: tangkap hati yang jatuh." },
  { id: "kembar", name: "Kartu Kembar", tagline: "Game 8-bit: cocokkan gambar piksel." },
  { id: "harta", name: "Gali Harta", tagline: "Game 8-bit: gali dan cari 3 kunci." },
] as const;

export type OpenerId = (typeof OPENERS)[number]["id"];

export function normalizeOpener(value: unknown): OpenerId {
  return OPENERS.find((item) => item.id === value)?.id ?? "amplop";
}
