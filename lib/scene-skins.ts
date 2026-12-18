import { SPRITES, type PixelTheme, type Scene, type Sprite } from "./pixel-themes";

/**
 * Kulit (skin) game adegan. Mesin game sama, tapi tiap tema punya labirin, benda jatuh, kartu, letak harta,
 * langit, dan hiasan latar sendiri, supaya Pengakuan, Ulang Tahun, Anniversary, Minta Maaf, dan Wisuda
 * tidak terasa seperti game yang sama diganti warna.
 */
export type Mode = "day" | "dusk" | "night";

export const SCENES: readonly Scene[] = ["bukit", "pesta", "taman", "kota", "kampus", "masjid", "salju", "merdeka"];
const sceneIndex = (theme: PixelTheme) => Math.max(0, SCENES.indexOf(theme.scene));

const SCENE_MODE: Record<Scene, Mode> = {
  bukit: "dusk",
  pesta: "day",
  taman: "dusk",
  kota: "night",
  kampus: "day",
  masjid: "night",
  salju: "night",
  merdeka: "day",
};

/** Langit tema; tema bermalam (Ramadan, Tahun Baru) selalu malam. */
export function sceneMode(theme: PixelTheme): Mode {
  if (theme.night) return "night";
  if (theme.weather === "hujan") return "dusk";
  return SCENE_MODE[theme.scene];
}

/** Delapan labirin 7 x 7 berbeda. Semuanya bisa diselesaikan dari (0,0) ke (6,6). */
export const MAZES: readonly (readonly string[])[] = [
  ["0001000", "1101010", "0000010", "0111110", "0100000", "0101110", "0001000"],
  ["0100000", "0101110", "0100010", "0111010", "0000010", "1101010", "0000010"],
  ["0100000", "0111110", "0000010", "1111010", "0000010", "0111110", "0000000"],
  ["0100000", "0111110", "0100000", "0101010", "0001000", "1111110", "0000000"],
  ["0100000", "0101010", "0101010", "0101010", "0101010", "0101010", "0000010"],
  ["0100010", "0101010", "0001010", "1111010", "0001000", "0111110", "0000000"],
  ["0100000", "0111110", "0000000", "1101110", "0001000", "0111011", "0000000"],
  ["0001000", "1101010", "0000010", "0111110", "0000010", "0101110", "0100000"],
];

export function mazeFor(theme: PixelTheme): readonly string[] {
  return MAZES[sceneIndex(theme)] ?? MAZES[0]!;
}

/** Letak tiga harta (indeks 0-19 pada petak 5 x 4) per tema. */
export const TREASURES: readonly (readonly number[])[] = [
  [4, 11, 18],
  [1, 8, 17],
  [3, 9, 15],
  [0, 12, 19],
  [5, 7, 14],
  [2, 10, 16],
  [6, 13, 18],
  [4, 8, 15],
];

export function treasuresFor(theme: PixelTheme): readonly number[] {
  return TREASURES[sceneIndex(theme)] ?? TREASURES[0]!;
}

export type MazePalette = {
  floorA: string;
  floorB: string;
  floorDot: string;
  wall: string;
  wallTop: string;
  wallDot: string;
  wallShade: string;
  ground: string;
  groundDot: string;
};

const MAZE_PALETTES: Record<Scene, MazePalette> = {
  bukit: { floorA: "#D9C9A8", floorB: "#CDBB96", floorDot: "#B8A682", wall: "#2E7A3E", wallTop: "#3FA352", wallDot: "#5CC96E", wallShade: "#1D5A2B", ground: "#1F3B2B", groundDot: "#2C5A3A" },
  pesta: { floorA: "#FFF1B8", floorB: "#FFE590", floorDot: "#F2C94C", wall: "#E5487D", wallTop: "#FF7BA6", wallDot: "#FFD84D", wallShade: "#A8285A", ground: "#7C5CFF", groundDot: "#9A80FF" },
  taman: { floorA: "#F3D9E6", floorB: "#EAC7DA", floorDot: "#D9A4C0", wall: "#8E3A67", wallTop: "#C9356E", wallDot: "#FF8FB8", wallShade: "#5C2043", ground: "#2A1B3D", groundDot: "#3B2752" },
  kota: { floorA: "#B9C4D6", floorB: "#A8B4C8", floorDot: "#8E9BB3", wall: "#3A4668", wallTop: "#56648C", wallDot: "#FFE680", wallShade: "#232C48", ground: "#171A33", groundDot: "#24284A" },
  kampus: { floorA: "#F2EBD3", floorB: "#E6DDBD", floorDot: "#CFC49C", wall: "#1F3A93", wallTop: "#3A5CC9", wallDot: "#FFD84D", wallShade: "#14266A", ground: "#3F7A2C", groundDot: "#5FA83A" },
  masjid: { floorA: "#E9E2C8", floorB: "#DDD4B2", floorDot: "#C4B98F", wall: "#1F7A4D", wallTop: "#2FA569", wallDot: "#FFD84D", wallShade: "#12502F", ground: "#0F2A22", groundDot: "#18413A" },
  salju: { floorA: "#F4FAFF", floorB: "#E3F1FA", floorDot: "#BFD9EA", wall: "#17603A", wallTop: "#2C8A55", wallDot: "#FFFFFF", wallShade: "#0E3F26", ground: "#2A3558", groundDot: "#3C4A78" },
  merdeka: { floorA: "#FFF4E0", floorB: "#F6E7C8", floorDot: "#E6D3AA", wall: "#C8102E", wallTop: "#E8374F", wallDot: "#FFFFFF", wallShade: "#8A0A1F", ground: "#3E6F2C", groundDot: "#5C9A44" },
};

export const mazePalette = (theme: PixelTheme): MazePalette => MAZE_PALETTES[theme.scene] ?? MAZE_PALETTES.bukit;

export type CatchSkin = {
  items: [Sprite, Sprite, Sprite];
  colors: [string, string, string];
  basket: Sprite;
  basketColor: string;
  need: number;
  speed: [number, number];
  gap: [number, number];
  ground: [string, string];
};

const SCENE_ITEMS: Record<Scene, [Sprite, Sprite]> = {
  bukit: ["bintang", "bunga"],
  pesta: ["kado", "balon"],
  taman: ["bunga", "bintang"],
  kota: ["hati", "bulan"],
  kampus: ["pensil", "bintang"],
  masjid: ["bulan", "lentera"],
  salju: ["salju", "kado"],
  merdeka: ["bendera", "hati"],
};

const GROUND: Record<Scene, [string, string]> = {
  bukit: ["#3A5A2E", "#4F7A3C"],
  pesta: ["#6B3FA8", "#8A5CD0"],
  taman: ["#2E5A3A", "#4A8A55"],
  kota: ["#2A2F4A", "#3E4570"],
  kampus: ["#4F8A3A", "#74B552"],
  masjid: ["#26403A", "#3A6A5A"],
  salju: ["#E8F2FA", "#FFFFFF"],
  merdeka: ["#3E6F2C", "#5C9A44"],
};

export function catchSkin(theme: PixelTheme): CatchSkin {
  const [a, b] = theme.weather === "hujan" ? (["hati", "payung"] as [Sprite, Sprite]) : SCENE_ITEMS[theme.scene] ?? SCENE_ITEMS.bukit;
  const items: Sprite[] = [theme.item];
  for (const name of [a, b, "hati", "bunga", "bintang"] as Sprite[]) if (items.length < 3 && !items.includes(name)) items.push(name);
  const trio = items as [Sprite, Sprite, Sprite];
  const pesta = theme.mood === "pesta";
  const syahdu = theme.mood === "syahdu";
  return {
    items: trio,
    colors: [theme.color, "#FF8FB8", "#FFD84D"],
    basket: theme.scene === "kampus" ? "toga" : "keranjang",
    basketColor: theme.scene === "kampus" ? "#2B3A8A" : theme.scene === "pesta" ? "#FF5C8A" : "#C98A4B",
    need: pesta ? 10 : syahdu ? 6 : theme.scene === "kampus" ? 9 : 8,
    speed: pesta ? [48, 36] : syahdu ? [28, 18] : [38, 26],
    gap: pesta ? [0.4, 0.3] : syahdu ? [0.75, 0.5] : [0.55, 0.4],
    ground: GROUND[theme.scene] ?? GROUND.bukit,
  };
}

export type MatchSkin = { faces: [Sprite, Sprite, Sprite, Sprite, Sprite, Sprite]; colors: [string, string, string, string, string, string] };

const FACE_SETS: Record<Scene, [Sprite, Sprite, Sprite, Sprite]> = {
  bukit: ["surat", "bunga", "bulan", "kunci"],
  pesta: ["balon", "kue", "lilin", "bintang"],
  taman: ["cincin", "bunga", "bulan", "kue"],
  kota: ["bulan", "kunci", "surat", "kado"],
  kampus: ["buku", "pensil", "toga", "surat"],
  masjid: ["lentera", "bulan", "bintang", "kue"],
  salju: ["pohon", "salju", "kado", "bintang"],
  merdeka: ["bendera", "bintang", "hati", "buku"],
};
const FACE_COLORS: [string, string, string, string, string, string] = ["#FF5D8F", "#FFD84D", "#7CFFB2", "#FF9A5C", "#CDB8FF", "#5CC8FF"];

export function matchSkin(theme: PixelTheme): MatchSkin {
  const set = theme.weather === "hujan" ? (["payung", "hati", "bulan", "lilin"] as [Sprite, Sprite, Sprite, Sprite]) : FACE_SETS[theme.scene] ?? FACE_SETS.bukit;
  const pool: Sprite[] = [theme.item, theme.goal];
  for (const name of set) if (!pool.includes(name)) pool.push(name);
  for (const name of ["hati", "bintang", "bunga", "kado"] as const) if (!pool.includes(name)) pool.push(name);
  const faces = pool.slice(0, 6) as MatchSkin["faces"];
  return { faces, colors: FACE_COLORS };
}

/** Urutan kartu berbeda per tema. */
export function matchOrder(theme: PixelTheme): number[] {
  const seed = (sceneIndex(theme) + 1) * 12.9898;
  return [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]
    .map((value, i) => ({ value, r: Math.sin(i * seed + 1.7) * 43758.5453 }))
    .sort((a, b) => (a.r % 1) - (b.r % 1))
    .map((item) => item.value);
}

export type DigSkin = { soil: string; soilTop: string; soilDark: string; grass: string; grassTop: string; treasure: Sprite };

const SOIL: Record<Scene, Omit<DigSkin, "treasure">> = {
  bukit: { soil: "#A9642E", soilTop: "#C27B3E", soilDark: "#7B5230", grass: "#5FA83A", grassTop: "#7CCB4E" },
  pesta: { soil: "#8E5AC8", soilTop: "#A87BE0", soilDark: "#5C3A8E", grass: "#FF8FB8", grassTop: "#FFB3D0" },
  taman: { soil: "#8A5A4A", soilTop: "#A87462", soilDark: "#5C3A2E", grass: "#4FAE5A", grassTop: "#7CCB8A" },
  kota: { soil: "#4A5278", soilTop: "#5F6A98", soilDark: "#2E3454", grass: "#6B7AAE", grassTop: "#8E9CD0" },
  kampus: { soil: "#B8803A", soilTop: "#D29A52", soilDark: "#7A5224", grass: "#5FA83A", grassTop: "#8ED05A" },
  masjid: { soil: "#B59A5A", soilTop: "#D0B472", soilDark: "#7A6636", grass: "#2FA569", grassTop: "#5ED08E" },
  salju: { soil: "#9CB4C8", soilTop: "#C5D8E8", soilDark: "#6A8298", grass: "#FFFFFF", grassTop: "#E3F1FA" },
  merdeka: { soil: "#A9642E", soilTop: "#C27B3E", soilDark: "#7B5230", grass: "#C8102E", grassTop: "#FFFFFF" },
};

export function digSkin(theme: PixelTheme): DigSkin {
  const base = SOIL[theme.scene] ?? SOIL.bukit;
  const treasure: Sprite = theme.scene === "bukit" ? "kunci" : theme.scene === "pesta" ? "kado" : theme.scene === "taman" ? (theme.weather === "hujan" ? "bunga" : "cincin") : theme.scene === "kampus" ? "toga" : theme.scene === "salju" ? "pohon" : theme.scene === "masjid" ? "lentera" : theme.scene === "merdeka" ? "bendera" : "kunci";
  return { ...base, treasure };
}

/** Dipakai untuk memastikan sprite yang dipilih memang ada (pengaman bila ada nama baru). */
export const hasSprite = (name: string): name is Sprite => name in SPRITES;
