/** Tema game 8-bit mengikuti momen atau hari penting. */
export const SPRITES = {
  hati: ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  surat: ["1111111", "1100011", "1010101", "1001001", "1000001", "1111111"],
  orang: ["0011100", "0011100", "0001000", "0111110", "0001000", "0010100", "0110110"],
  bunga: ["0010100", "0111110", "0011100", "0111110", "0010100", "0001000", "0001000"],
  bintang: ["0001000", "0001000", "1111111", "0111110", "0011100", "0110110", "0100010"],
  kunci: ["0111000", "0101000", "0111111", "0000101", "0000101"],
  keranjang: ["1000001", "1111111", "0101010", "0111110"],
  toga: ["0001000", "0111110", "1111111", "0111111", "0111101", "0000001", "0000011"],
  kue: ["0010100", "0010100", "0111110", "1111111", "1010101", "1111111", "1111111"],
  cincin: ["0011100", "0001000", "0011100", "0100010", "0100010", "0100010", "0011100"],
  bulan: ["0011100", "0111000", "1110000", "1110000", "1110000", "0111000", "0011100"],
  bendera: ["1111111", "1111111", "1111111", "1000001", "1000001", "1111111", "1000000"],
  pohon: ["0001000", "0011100", "0111110", "0011100", "0111110", "1111111", "0001000"],
  buku: ["0000000", "1110111", "1001001", "1001001", "1001001", "1111111", "0001000"],
};
export type Sprite = keyof typeof SPRITES;

export type PixelTheme = { label: string; item: Sprite; goal: Sprite; color: string; bg: string };

const make = (label: string, item: Sprite, goal: Sprite, color: string, bg: string): PixelTheme => ({ label, item, goal, color, bg });

const MOMENTS: Record<string, PixelTheme> = {
  pengakuan: make("Edisi Pengakuan", "hati", "surat", "#E5487D", "#FFE3EE"),
  "ulang-tahun": make("Edisi Ulang Tahun", "bintang", "kue", "#7C5CFF", "#FFF1B8"),
  anniversary: make("Edisi Anniversary", "hati", "cincin", "#C9356E", "#F3E3FF"),
  "minta-maaf": make("Edisi Minta Maaf", "bunga", "surat", "#2B7BB3", "#DFF1FF"),
  wisuda: make("Edisi Wisuda", "buku", "toga", "#1F3A93", "#E4F7C5"),
};

const DAYS: Record<string, PixelTheme> = {
  "hari-ibu": make("Edisi Hari Ibu", "bunga", "hati", "#C9356E", "#FFE3EE"),
  "hari-ayah": make("Edisi Hari Ayah", "bintang", "hati", "#1F3A93", "#DFF1FF"),
  "hari-guru": make("Edisi Hari Guru", "buku", "toga", "#1F6F5C", "#FFF1B8"),
  hardiknas: make("Edisi Pendidikan", "buku", "toga", "#1F6F5C", "#FFF1B8"),
  valentine: make("Edisi Valentine", "hati", "cincin", "#D7263D", "#FFD9E4"),
  lebaran: make("Edisi Lebaran", "bintang", "bulan", "#1F7A4D", "#E9F7D9"),
  ramadan: make("Edisi Ramadan", "bintang", "bulan", "#1F7A4D", "#E9F7D9"),
  natal: make("Edisi Natal", "bintang", "pohon", "#17603A", "#FFE9E0"),
  "tahun-baru": make("Edisi Tahun Baru", "bintang", "kue", "#7C5CFF", "#E5E0FF"),
  kemerdekaan: make("Edisi Kemerdekaan", "bintang", "bendera", "#C8102E", "#FFF4E0"),
};

export function pixelTheme(moment: string, specialDay?: string | null): PixelTheme {
  const day = specialDay ? DAYS[specialDay] : undefined;
  if (day) return day;
  if (specialDay) return make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8");
  return MOMENTS[moment] ?? make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8");
}
