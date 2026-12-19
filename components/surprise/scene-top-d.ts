import { W, bands, disc, glow, rrect } from "@/components/surprise/scene-kit";

/**
 * Revision 163: isi 48 px atas (y -48..0) kategori Confess yang tersisa. Warna paling bawah sama dengan
 * warna pertama latar tiap game agar menyambung tanpa garis.
 */
type C = CanvasRenderingContext2D;
type Mode = "day" | "dusk" | "night";
const tw = (t: number, i: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.7));

function line(c: C, col: string, w: number, pts: [number, number][]) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.restore();
}

function stars(c: C, t: number, n: number, col = "#FFF4E0") {
  for (let i = 0; i < n; i += 1) glow(c, col, (i * 37 + 9) % W, -46 + ((i * 19) % 42), i % 6 === 0 ? 3 : 1.6, 0.3 + 0.5 * tw(t, i));
}

function cloud(c: C, x: number, y: number, s: number, col = "#FFFFFF") {
  disc(c, col, x, y, 5 * s);
  disc(c, col, x + 6 * s, y - 3 * s, 6.5 * s);
  disc(c, col, x + 13 * s, y, 5 * s);
  rrect(c, col, x - 3 * s, y, 20 * s, 5 * s, 2 * s);
}

function shoot(c: C, t: number, period: number) {
  const k = (t % period) / 1.3;
  if (k >= 1) return;
  for (let j = 0; j < 8; j += 1) {
    const kk = k - j * 0.025;
    if (kk < 0) continue;
    c.fillStyle = `rgba(255,236,170,${(1 - kk) * (1 - j / 8)})`;
    c.fillRect(Math.round(20 + kk * 110), Math.round(-44 + kk * 36), 1, 1);
  }
}

/** Loker Rahasia: langit-langit lorong kampus, panel lampu, papan keluar, berkas sinar sore yang menerus. */
export function topLoker(c: C, t: number) {
  bands(c, ["#FFD6BC", "#FBBB9F", "#F7A58B"], -48, 48);
  for (let i = 0; i < 3; i += 1) rrect(c, "rgba(255,226,168,0.16)", 10 + i * 56 + Math.sin(t * 0.5 + i) * 4, -48, 22, 48, 0);
  for (let i = 0; i < 9; i += 1) rrect(c, "rgba(122,74,90,0.16)", i * 20, -48, 1, 48, 0);
  rrect(c, "rgba(122,74,90,0.16)", 0, -24, W, 1, 0);
  const fl = Math.sin(t * 19) > 0.97 ? 0.6 : 1;
  for (const x of [26, 108]) {
    rrect(c, "#8A8A92", x, -37, 28, 6, 1);
    rrect(c, `rgba(255,252,230,${fl})`, x + 1, -35, 26, 3, 1);
    glow(c, "#FFFBE0", x + 14, -30, 24, 0.2 * fl);
  }
  rrect(c, "#1B1226", 66, -22, 28, 11, 2);
  rrect(c, "#2FBF6A", 67, -21, 26, 9, 1);
  rrect(c, "#FFFFFF", 70, -18, 3, 3, 0);
  rrect(c, "#FFFFFF", 75, -18, 14, 1.6, 0);
  rrect(c, "#FFFFFF", 75, -15, 10, 1.6, 0);
  for (let i = 0; i < 8; i += 1) {
    c.fillStyle = `rgba(255,244,200,${0.2 + 0.35 * tw(t, i)})`;
    c.fillRect(Math.round((i * 29 + t * 3) % W), Math.round(-44 + ((i * 17 + t * 1.5) % 42)), 1, 1);
  }
}

/** Lari di Lorong Buku: balok kayu, lampu baca hijau bergantung, debu di cahaya. */
export function topLorong(c: C, t: number) {
  bands(c, ["#1E140C", "#2C1E12", "#3A2A1A"], -48, 48);
  rrect(c, "#4A3220", 0, -48, W, 6, 0);
  rrect(c, "#5A4028", 0, -42, W, 1, 0);
  for (let i = 0; i < 5; i += 1) rrect(c, "#4A3220", 14 + i * 36, -41, 6, 41, 0);
  for (const [x, len] of [[34, 14], [88, 20], [136, 11]] as const) {
    const sw = Math.sin(t * 0.9 + x) * 1.5;
    line(c, "#C9A878", 1, [[x, -42], [x + sw, -42 + len]]);
    rrect(c, "#1F6A4A", x + sw - 7, -42 + len, 14, 7, 3);
    rrect(c, "#2FA070", x + sw - 6, -42 + len + 1, 12, 2, 1);
    glow(c, "#FFE9A0", x + sw, -42 + len + 8, 18, 0.28 + 0.05 * Math.sin(t * 4 + x));
    c.save();
    c.fillStyle = "rgba(255,233,160,0.08)";
    c.beginPath();
    c.moveTo(x + sw - 5, -42 + len + 7);
    c.lineTo(x + sw + 5, -42 + len + 7);
    c.lineTo(x + sw + 16, 0);
    c.lineTo(x + sw - 16, 0);
    c.closePath();
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 10; i += 1) {
    c.fillStyle = `rgba(255,236,170,${0.2 + 0.35 * tw(t, i)})`;
    c.fillRect(Math.round((i * 23 + t * 2) % W), Math.round(-44 + ((i * 13 + t * 1.2) % 42)), 1, 1);
  }
}

const ATAP_BASE: Record<Mode, string[]> = {
  day: ["#3A9AEE", "#4AA8F6", "#5BB8FF"],
  dusk: ["#140A2E", "#201242", "#2B1B4E"],
  night: ["#02030E", "#050818", "#070A24"],
};

/** Atap Bintang: langit sesuai suasana; malam/senja bertabur bintang dan bintang jatuh, siang berawan. */
export function topAtap(c: C, t: number, mode: Mode) {
  bands(c, ATAP_BASE[mode], -48, 48);
  if (mode === "day") {
    cloud(c, ((t * 4 + 20) % (W + 50)) - 25, -30, 1);
    cloud(c, ((t * 2.5 + 100) % (W + 50)) - 25, -14, 0.75);
    return;
  }
  stars(c, t, 30);
  for (let k = 0; k < 2; k += 1) {
    c.save();
    c.globalAlpha = 0.09 + 0.03 * Math.sin(t * 0.6 + k);
    c.fillStyle = k ? "#C8A0FF" : "#7CC8FF";
    c.beginPath();
    c.moveTo(0, -34 + k * 8);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, -34 + k * 8 + Math.sin(x * 0.045 + t * 0.5 + k) * 5);
    c.lineTo(W, -6);
    c.lineTo(0, -6);
    c.closePath();
    c.fill();
    c.restore();
  }
  shoot(c, t, 8);
}

/** Lampion Malam: langit malam makin tinggi, bintang, lampion langit naik, kunang-kunang. */
export function topLampion(c: C, t: number) {
  bands(c, ["#080414", "#0E0620", "#150A2A"], -48, 48);
  stars(c, t, 26);
  for (let i = 0; i < 3; i += 1) {
    const x = 28 + i * 52 + Math.sin(t * 0.7 + i * 2) * 6;
    const y = 2 - ((t * 4 + i * 17) % 54);
    glow(c, "#FFB347", x, y, 12, 0.32);
    rrect(c, "#FF8A2B", x - 4, y - 5, 8, 10, 3);
    rrect(c, "#FFE08A", x - 2, y - 3, 4, 6, 2);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = (i * 29 + 12 + Math.sin(t * 0.8 + i) * 8 + W) % W;
    const y = -22 + ((i * 11) % 18) + Math.cos(t * 0.9 + i) * 4;
    glow(c, "#E8FF9A", x, y, 3, 0.3 + 0.4 * tw(t, i));
  }
  shoot(c, t, 10);
}

/** Halte Senja: langit senja makin tinggi, bintang pertama, kabel listrik dengan burung bertengger. */
export function topHalte(c: C, t: number) {
  bands(c, ["#2A1E5A", "#40327A", "#5A4A9A"], -48, 48);
  stars(c, t, 14, "#FFE9D0");
  glow(c, "#FFB89A", 124, 0, 30, 0.14);
  cloud(c, ((t * 3 + 30) % (W + 50)) - 25, -28, 0.9, "rgba(255,190,170,0.5)");
  for (const [y0, sag] of [[-30, 5], [-22, 4]] as const) {
    line(c, "#1B1226", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, y0 + sag * Math.sin((Math.PI * i) / 16)] as [number, number]));
  }
  for (const [x, row] of [[36, 0], [52, 0], [104, 1], [118, 1]] as const) {
    const y = (row ? -22 : -30) + (row ? 4 : 5) * Math.sin((Math.PI * x) / W);
    const hop = Math.floor(t * 0.6 + x) % 7 === 0 ? 1 : 0;
    rrect(c, "#1B1226", x - 3, y - 4 - hop, 6, 4, 2);
    disc(c, "#1B1226", x + 3, y - 5 - hop, 2);
    rrect(c, "#1B1226", x - 5, y - 3 - hop, 3, 1.4, 0);
  }
}
