/**
 * Huruf piksel 5 x 7 untuk teks di dalam game (tajam, tanpa penghalusan). Lebar tiap huruf dipangkas
 * (proporsional) dan semua huruf ditulis kapital. Hasil tiap teks di-cache sebagai gambar kecil.
 */
type Rows = readonly string[];
const G: Record<string, Rows> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["010", "110", "010", "010", "010", "010", "111"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  ",": ["00", "00", "00", "00", "00", "01", "10"],
  "!": ["1", "1", "1", "1", "1", "0", "1"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  ":": ["0", "0", "1", "0", "0", "1", "0"],
  "'": ["1", "1", "0", "0", "0", "0", "0"],
  "-": ["000", "000", "000", "111", "000", "000", "000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "(": ["01", "10", "10", "10", "10", "10", "01"],
  ")": ["10", "01", "01", "01", "01", "01", "10"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "=": ["000", "000", "111", "000", "111", "000", "000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "11111", "01010", "01010", "11111", "01010", "00000"],
  "\"": ["101", "101", "000", "000", "000", "000", "000"],
};

/** Lebar teks (piksel) pada skala s dan jarak antarhuruf gap. */
export function textWidth(text: string, s: number, gap = s) {
  let w = 0;
  for (const ch of text.toUpperCase()) {
    if (ch === " ") w += 3 * s;
    else {
      const g = G[ch];
      w += (g ? (g[0] as string).length : 3) * s + gap;
    }
  }
  return Math.max(0, w - gap);
}

const cache = new Map<string, HTMLCanvasElement>();

/** Gambar teks satu baris (dengan garis tepi tinta 1 piksel, dilewati jika warna huruf sama dengan tinta) ke kanvas kecil. */
function render(text: string, color: string, s: number, gap: number, ink: string) {
  const key = `${s}|${gap}|${color}|${ink}|${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = textWidth(text, s, gap) + 2;
  const h = 7 * s + 2;
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, w);
  cv.height = h;
  const c = cv.getContext("2d") as CanvasRenderingContext2D;
  const cells: [number, number][] = [];
  let x = 1;
  for (const ch of text.toUpperCase()) {
    if (ch === " ") {
      x += 3 * s;
      continue;
    }
    const g = G[ch];
    if (!g) {
      x += 3 * s + gap;
      continue;
    }
    g.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx += 1) if (row[rx] === "1") cells.push([x + rx * s, 1 + ry * s]);
    });
    x += (g[0] as string).length * s + gap;
  }
  if (color.toLowerCase() !== ink.toLowerCase()) {
    c.fillStyle = ink;
    for (const [px, py] of cells) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]] as const) c.fillRect(px + dx, py + dy, s, s);
  }
  c.fillStyle = color;
  for (const [px, py] of cells) c.fillRect(px, py, s, s);
  if (cache.size > 400) cache.clear();
  cache.set(key, cv);
  return cv;
}

/** Memecah teks menjadi baris-baris yang muat di lebar `room`. */
function wrap(text: string, s: number, gap: number, room: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const wd of words) {
    const next = cur ? `${cur} ${wd}` : wd;
    if (cur && textWidth(next, s, gap) > room) {
      lines.push(cur);
      cur = wd;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Tulis teks rata tengah di (cx, baseline). Teks dipecah jadi beberapa baris ke atas; bila satu kata masih lebih lebar dari `room`, huruf dirapatkan dan diperkecil agar tidak keluar kotak. */
export function pixelText(c: CanvasRenderingContext2D, text: string, cx: number, baseline: number, color: string, size: number, room: number, ink: string) {
  const s0 = size >= 11 ? 2 : 1;
  const tries: [number, number][] = s0 === 2 ? [[2, 2], [2, 1], [1, 1], [1, 0]] : [[1, 1], [1, 0]];
  let s = 1;
  let gap = 0;
  let lines: string[] = [];
  for (const [ts, tg] of tries) {
    s = ts;
    gap = tg;
    lines = wrap(text, s, gap, room);
    if (lines.every((ln) => textWidth(ln, s, gap) <= room)) break;
  }
  const lh = 7 * s + 3;
  const top0 = Math.round(baseline) - 7 * s + 1 - (lines.length - 1) * lh;
  lines.forEach((ln, i) => {
    const img = render(ln, color, s, gap, ink);
    c.drawImage(img, Math.round(cx - img.width / 2), top0 + i * lh - 1);
  });
}
