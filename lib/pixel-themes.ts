import { designLook } from "./design-looks";
/** Tema game HD mengikuti momen atau hari penting. */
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
  kado: ["0011100", "0100010", "1111111", "1110111", "1110111", "1110111", "1111111"],
  batu: ["0000000", "0001100", "0011110", "0111111", "1111111", "1111111", "0000000"],
  buku: ["0000000", "1110111", "1001001", "1001001", "1001001", "1111111", "0001000"],
  balon: ["0011100", "0111110", "0111110", "0111110", "0011100", "0001000", "0001000"],
  pensil: ["0000011", "0000110", "0001100", "0011000", "0110000", "1100000", "1000000"],
  lilin: ["0001000", "0001000", "0011100", "0011100", "0011100", "0011100", "0111110"],
  lentera: ["0001000", "0011100", "0111110", "0111110", "0111110", "0011100", "0001000"],
  salju: ["1001001", "0101010", "0011100", "1111111", "0011100", "0101010", "1001001"],
  payung: ["0011100", "0111110", "1111111", "0001000", "0001000", "0101000", "0010000"],
};
export type Sprite = keyof typeof SPRITES;

export type Scene = "kampus" | "pesta" | "bukit" | "taman" | "kota" | "masjid" | "salju" | "merdeka";
export type Hat = "none" | "toga" | "pesta" | "santa" | "peci" | "bunga" | "ikat";
export type Mood = "ceria" | "pesta" | "syahdu" | "romantis" | "natal" | "megah";

export type PixelTheme = {
  label: string; item: Sprite; goal: Sprite; color: string; bg: string;
  scene: Scene; hat: Hat; night: boolean; obstacle: Sprite; mood: Mood;
  /** Cuaca tambahan pada latar game adegan (minta maaf: hujan rintik). */
  weather: "cerah" | "hujan";
  /** Latar khusus per desain galeri (mis. "jendela", "atap"); null = latar umum tema. */
  setting: string | null;
};

type Extra = Partial<Pick<PixelTheme, "scene" | "hat" | "night" | "mood" | "weather">>;

const make = (label: string, item: Sprite, goal: Sprite, color: string, bg: string, extra: Extra = {}): PixelTheme => ({
  label, item, goal, color, bg, scene: "bukit", hat: "none", night: false, obstacle: "batu", mood: "ceria", weather: "cerah", setting: null, ...extra,
});

const MOMENTS: Record<string, PixelTheme> = {
  pengakuan: make("Edisi Pengakuan", "hati", "surat", "#E5487D", "#FFE3EE", { scene: "bukit", hat: "bunga", mood: "romantis" }),
  "ulang-tahun": make("Edisi Ulang Tahun", "bintang", "kue", "#7C5CFF", "#FFF1B8", { scene: "pesta", hat: "pesta", mood: "pesta" }),
  anniversary: make("Edisi Anniversary", "hati", "cincin", "#C9356E", "#F3E3FF", { scene: "taman", mood: "romantis" }),
  "minta-maaf": make("Edisi Minta Maaf", "bunga", "surat", "#2B7BB3", "#DFF1FF", { scene: "taman", hat: "bunga", mood: "syahdu", weather: "hujan" }),
  wisuda: make("Edisi Wisuda", "buku", "toga", "#1F3A93", "#E4F7C5", { scene: "kampus", hat: "toga", mood: "megah" }),
};

const DAYS: Record<string, PixelTheme> = {
  "hari-ibu": make("Edisi Hari Ibu", "bunga", "hati", "#C9356E", "#FFE3EE", { scene: "taman", hat: "bunga", mood: "syahdu" }),
  "hari-ayah": make("Edisi Hari Ayah", "bintang", "hati", "#1F3A93", "#DFF1FF", { scene: "kota", mood: "syahdu" }),
  "hari-guru": make("Edisi Hari Guru", "buku", "toga", "#1F6F5C", "#FFF1B8", { scene: "kampus", hat: "toga", mood: "ceria" }),
  hardiknas: make("Edisi Pendidikan", "buku", "toga", "#1F6F5C", "#FFF1B8", { scene: "kampus", hat: "toga", mood: "ceria" }),
  valentine: make("Edisi Valentine", "hati", "cincin", "#D7263D", "#FFD9E4", { scene: "bukit", hat: "bunga", mood: "romantis" }),
  lebaran: make("Edisi Lebaran", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "syahdu" }),
  ramadan: make("Edisi Ramadan", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", night: true, mood: "syahdu" }),
  natal: make("Edisi Natal", "bintang", "pohon", "#17603A", "#FFE9E0", { scene: "salju", hat: "santa", mood: "natal" }),
  "tahun-baru": make("Edisi Tahun Baru", "bintang", "kue", "#7C5CFF", "#E5E0FF", { scene: "kota", hat: "pesta", night: true, mood: "pesta" }),
  kemerdekaan: make("Edisi Kemerdekaan", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah" }),
};

export function pixelTheme(moment: string, specialDay?: string | null, kind?: string | null): PixelTheme {
  const base = baseTheme(moment, specialDay);
  const look = designLook(moment, specialDay, kind);
  return look ? { ...base, ...look } : base;
}

function baseTheme(moment: string, specialDay?: string | null): PixelTheme {
  const day = specialDay ? DAYS[specialDay] : undefined;
  if (day) return day;
  if (specialDay) return make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8", { mood: "pesta" });
  return MOMENTS[moment] ?? make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8");
}
