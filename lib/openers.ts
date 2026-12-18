/** Desain pembuka halaman: amplop klasik atau mini game. */
export const OPENERS = [
  { id: "amplop", name: "Amplop", tagline: "Ketuk amplop, surat terbuka." },
  { id: "kunci", name: "Brankas Surat", tagline: "Game 8-bit: putar roda angka, dengar detaknya." },
  { id: "pinata", name: "Pukul Piñata", tagline: "Game 8-bit: ayun tongkat, permen berhamburan." },
  { id: "kelereng", name: "Jentik Kelereng", tagline: "Game 8-bit: kelereng bergelinding ke toples." },
  { id: "siram", name: "Siram Bunga Layu", tagline: "Game 8-bit: tuang air sampai bunga mekar." },
  { id: "toga", name: "Lempar Toga", tagline: "Game 8-bit: lempar topi, penonton bersorak." },
  { id: "bintang", name: "Rasi Bintang", tagline: "Sambung bintang sampai jadi hati." },
  { id: "balon", name: "Balon Rahasia", tagline: "Pecahkan balon, susun kata rahasia." },
  { id: "petualangan", name: "Petualangan 8-Bit", tagline: "Game lari: kumpulkan benda tema, capai hadiah." },
  { id: "labirin", name: "Labirin Surat", tagline: "Game 8-bit: cari jalan ke surat." },
  { id: "tangkap", name: "Hujan Hati", tagline: "Game 8-bit: tangkap hati yang jatuh." },
  { id: "kembar", name: "Kartu Kembar", tagline: "Game 8-bit: cocokkan gambar piksel." },
  { id: "harta", name: "Gali Harta", tagline: "Game 8-bit: gali dan cari 3 kunci." },
] as const;

export type OpenerId = (typeof OPENERS)[number]["id"];

export function normalizeOpener(value: unknown): OpenerId {
  return OPENERS.find((item) => item.id === value)?.id ?? "amplop";
}
