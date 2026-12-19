import { W, bands, disc, glow, rrect } from "@/components/surprise/scene-kit";

/**
 * Revision 161: isi 48 px atas (y -48..0) kategori Ulang Tahun. Warna paling bawah sama dengan warna
 * pertama latar tiap game, sehingga menyambung tanpa garis.
 */
type C = CanvasRenderingContext2D;
type Mode = "day" | "dusk" | "night";
const tw = (t: number, i: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
const PARTY = ["#FF8FB8", "#5CC8FF", "#FFD24A", "#7CFFB2", "#A58CFF"];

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

/** Untai bendera segitiga melengkung dari kiri ke kanan, ujungnya bergoyang. */
function bunting(c: C, t: number, y: number, sag: number, cols: readonly string[], n = 10) {
  const yy = (x: number) => y + sag * Math.sin((Math.PI * x) / W);
  line(c, "#6B5B4B", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, yy((i * W) / 16)] as [number, number]));
  for (let i = 0; i < n; i += 1) {
    const x = 7 + (i * (W - 14)) / (n - 1);
    const sw = Math.sin(t * 1.5 + i) * 1.2;
    c.save();
    c.fillStyle = cols[i % cols.length] ?? "#FF8FB8";
    c.beginPath();
    c.moveTo(x - 5, yy(x - 5));
    c.lineTo(x + 5, yy(x + 5));
    c.lineTo(x + sw, yy(x) + 11);
    c.closePath();
    c.fill();
    c.restore();
  }
}

function confetti(c: C, t: number, n: number, sp: number) {
  for (let i = 0; i < n; i += 1) {
    const x = (i * 53 + 11 + Math.sin(t + i) * 4 + W) % W;
    const y = -48 + ((t * sp + i * 17) % 48);
    c.fillStyle = PARTY[i % PARTY.length] ?? "#FFD24A";
    c.fillRect(Math.round(x), Math.round(y), 2, i % 2 ? 1 : 3);
  }
}

function cloud(c: C, x: number, y: number, s: number, col = "#FFFFFF") {
  disc(c, col, x, y, 5 * s);
  disc(c, col, x + 6 * s, y - 3 * s, 6.5 * s);
  disc(c, col, x + 13 * s, y, 5 * s);
  rrect(c, col, x - 3 * s, y, 20 * s, 5 * s, 2 * s);
}

/** Kue Tengah Malam: langit-langit dapur gelap, lampu gantung berayun, jam dinding 23.40, debu melayang. */
export function topKue(c: C, t: number) {
  bands(c, ["#0C0B26", "#141238", "#1B1A44"], -48, 48);
  rrect(c, "#2A2250", 0, -48, W, 6, 0);
  rrect(c, "#4A3E7A", 0, -42, W, 1, 0);
  const lx = 80 + Math.sin(t * 0.9) * 3;
  line(c, "#C9C2F0", 1, [[80, -42], [lx, -26]]);
  c.save();
  c.fillStyle = `rgba(255,233,160,${0.07 + 0.015 * Math.sin(t * 3)})`;
  c.beginPath();
  c.moveTo(lx - 6, -18);
  c.lineTo(lx + 6, -18);
  c.lineTo(lx + 30, 0);
  c.lineTo(lx - 30, 0);
  c.closePath();
  c.fill();
  c.restore();
  rrect(c, "#E8B64A", lx - 9, -27, 18, 8, 3);
  rrect(c, "#FFE08A", lx - 8, -26, 16, 2, 1);
  glow(c, "#FFE9A0", lx, -17, 18, 0.4 + 0.06 * Math.sin(t * 3));
  disc(c, "#FFF6D0", lx, -17, 3);
  // jam dinding menunjuk 23.40
  disc(c, "#1B1226", 132, -24, 10);
  disc(c, "#FFF4E0", 132, -24, 8.4);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    rrect(c, "#1B1226", 132 + Math.sin(a) * 7 - 0.5, -24 - Math.cos(a) * 7 - 0.5, 1, 1, 0);
  }
  line(c, "#1B1226", 1.4, [[132, -24], [132 - 1.5, -30]]);
  line(c, "#1B1226", 1.2, [[132, -24], [132 - 5.7, -21.7]]);
  const sa = (Math.floor(t) % 60) * ((Math.PI * 2) / 60);
  line(c, "#E5304F", 0.8, [[132, -24], [132 + Math.sin(sa) * 7, -24 - Math.cos(sa) * 7]]);
  for (let i = 0; i < 9; i += 1) {
    const x = (i * 37 + t * 2.5) % W;
    const y = -46 + ((i * 23 + t * 1.5 + Math.sin(t + i) * 3) % 44);
    c.fillStyle = `rgba(255,244,200,${0.2 + 0.3 * tw(t, i)})`;
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

/** Kado Bertumpuk: bendera pesta, lampu kerlip, bintang kertas bergantung, konfeti jatuh. */
export function topKado(c: C, t: number) {
  bands(c, ["#FFF3DC", "#FFE2BC", "#FFD3A0"], -48, 48);
  bunting(c, t, -43, 6, PARTY);
  line(c, "#6B5B4B", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, -22 + 5 * Math.sin((Math.PI * i) / 16)] as [number, number]));
  for (let i = 0; i < 12; i += 1) {
    const x = 6 + i * 13;
    const on = Math.floor(t * 1.4 + i) % 3 !== 0;
    glow(c, PARTY[i % 5] ?? "#FFD24A", x, -22 + 5 * Math.sin((Math.PI * x) / W) + 2, on ? 4 : 2, on ? 0.7 : 0.25);
  }
  for (const [x, len] of [[24, 14], [80, 20], [136, 12]] as const) {
    const sw = Math.sin(t * 1.2 + x) * 0.25;
    c.save();
    c.translate(x, -26);
    c.rotate(sw);
    line(c, "#B9783F", 1, [[0, 0], [0, len]]);
    c.translate(0, len + 4);
    c.rotate(Math.PI / 4 + t * 0.3);
    rrect(c, "#FFD24A", -3.5, -3.5, 7, 7, 1);
    rrect(c, "#FFF4B0", -2, -2, 3, 3, 0);
    c.restore();
  }
  confetti(c, t, 14, 9);
}

/** Toples Permen: kanopi bergaris permen bergerigi, lolipop bergantung berayun, kilau gula. */
export function topToples(c: C, t: number) {
  bands(c, ["#FFF7FB", "#FFEEF6", "#FFE9F2"], -48, 48);
  for (let i = 0; i < 10; i += 1) rrect(c, i % 2 ? "#FFFFFF" : "#FF8FB8", i * 16, -48, 16, 19, 0);
  for (let i = 0; i < 10; i += 1) disc(c, i % 2 ? "#FFFFFF" : "#FF8FB8", i * 16 + 8, -29, 8);
  rrect(c, "#D96A98", 0, -48, W, 2, 0);
  for (const [x, len, col] of [[30, 12, "#7CD6FF"], [88, 18, "#FFD24A"], [138, 10, "#A58CFF"]] as const) {
    const sw = Math.sin(t * 1.3 + x) * 0.18;
    c.save();
    c.translate(x, -22);
    c.rotate(sw);
    line(c, "#FFFFFF", 1.6, [[0, 0], [0, len]]);
    c.translate(0, len + 4);
    disc(c, col, 0, 0, 6);
    disc(c, "#FFFFFF", 0, 0, 3.8);
    disc(c, col, 0, 0, 2.2);
    c.restore();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = (i * 41 + 13) % W;
    const y = -26 + ((i * 17) % 22);
    const a = tw(t, i);
    c.fillStyle = `rgba(255,255,255,${a})`;
    c.fillRect(x, y - 2, 1, 5);
    c.fillRect(x - 2, y, 5, 1);
  }
}

/** Kereta Pesta: langit biru makin tinggi, matahari berputar, awan berjalan, balon naik, burung. */
export function topKereta(c: C, t: number) {
  bands(c, ["#2E8EE0", "#55B8F5", "#7AD0FF"], -48, 48);
  glow(c, "#FFF0A0", 136, -26, 22, 0.35);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + t * 0.4;
    line(c, "rgba(255,240,160,0.7)", 1.4, [[136 + Math.cos(a) * 9, -26 + Math.sin(a) * 9], [136 + Math.cos(a) * 13, -26 + Math.sin(a) * 13]]);
  }
  disc(c, "#FFE98A", 136, -26, 7);
  for (const [sp, off, y, s] of [[5, 10, -34, 1.1], [3, 80, -14, 0.8], [7, 140, -42, 0.7]] as const) {
    cloud(c, ((t * sp + off) % (W + 50)) - 25, y, s);
  }
  for (let i = 0; i < 3; i += 1) {
    const x = 26 + i * 48 + Math.sin(t + i) * 3;
    const y = -((t * 6 + i * 18) % 56) + 2;
    line(c, "rgba(255,255,255,0.8)", 0.8, [[x, y + 4], [x + Math.sin(t * 2 + i) * 1.5, y + 11]]);
    disc(c, PARTY[(i * 2) % 5] ?? "#FF8FB8", x, y, 4);
    disc(c, "rgba(255,255,255,0.7)", x - 1.5, y - 1.5, 1);
  }
  for (let i = 0; i < 3; i += 1) {
    const x = ((t * 14 + i * 38) % (W + 30)) - 15;
    const y = -38 + i * 7 + Math.sin(t * 2 + i) * 2;
    const f = Math.sin(t * 9 + i) * 2;
    line(c, "#1B1226", 1, [[x - 4, y - f], [x, y], [x + 4, y - f]]);
  }
}

const BALON_BASE: Record<Mode, string[]> = {
  day: ["#3A9AEE", "#4AA8F6", "#5BB8FF"],
  dusk: ["#140A2E", "#201242", "#2B1B4E"],
  night: ["#140A2E", "#201242", "#2B1B4E"],
};

/** Balon Kejutan: langit sesuai suasana, bendera pesta, balon kecil melayang di tepi, konfeti jatuh. */
export function topBalon(c: C, t: number, mode: Mode) {
  bands(c, BALON_BASE[mode], -48, 48);
  if (mode !== "day") {
    for (let i = 0; i < 22; i += 1) glow(c, "#FFF4E0", (i * 41 + 7) % W, -46 + ((i * 23) % 42), i % 7 === 0 ? 3 : 1.6, 0.3 + 0.5 * tw(t, i));
  }
  bunting(c, t, -44, 5, PARTY, 9);
  for (const [bx, dir] of [[14, 1], [146, -1]] as const) {
    for (let k = 0; k < 3; k += 1) {
      const x = bx + dir * k * 4 + Math.sin(t * 1.1 + k + bx) * 2;
      const y = -22 - k * 3 + Math.sin(t * 1.4 + k) * 1.5;
      line(c, "rgba(255,255,255,0.7)", 0.8, [[x, y + 5], [bx + dir * 4, 2]]);
      disc(c, PARTY[(k + (bx > 80 ? 2 : 0)) % 5] ?? "#FF8FB8", x, y, 5);
      disc(c, "rgba(255,255,255,0.6)", x - 1.8, y - 1.8, 1.2);
    }
  }
  confetti(c, t, 12, 8);
}

/** Pukul Piñata: dinding bergaris menerus ke atas, kain pinggir bergerigi, lampion kertas, tali lampu, pita krep. */
export function topPinata(c: C, t: number) {
  for (let i = 0; i < 10; i += 1) rrect(c, i % 2 ? "#FFD9E8" : "#FFF1B8", i * 16, -48, 16, 48, 0);
  rrect(c, "#FF6FA5", 0, -48, W, 5, 0);
  for (let i = 0; i < 16; i += 1) disc(c, i % 2 ? "#FFD24A" : "#FF6FA5", i * 10 + 5, -43, 5);
  for (const [x, len, col] of [[18, 30, "#5CC8FF"], [44, 22, "#FF8FB8"], [118, 26, "#7CFFB2"], [142, 32, "#FFD24A"]] as const) {
    const sw = Math.sin(t * 1.6 + x) * 2.5;
    line(c, col, 2, [[x, -38], [x + sw * 0.4, -38 + len * 0.5], [x + sw, -38 + len]]);
  }
  for (const [x, col] of [[28, "#FF5C7A"], [132, "#FFB347"]] as const) {
    const sw = Math.sin(t * 1.1 + x) * 1.5;
    line(c, "#6B5B4B", 1, [[x, -38], [x + sw, -26]]);
    glow(c, col, x + sw, -17, 13, 0.3 + 0.05 * Math.sin(t * 3 + x));
    rrect(c, col, x + sw - 6, -26, 12, 15, 5);
    rrect(c, "rgba(255,255,255,0.45)", x + sw - 4, -24, 3, 11, 1);
    rrect(c, "#1B1226", x + sw - 3, -11, 6, 1.4, 0);
  }
  line(c, "#6B5B4B", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, -30 + 5 * Math.sin((Math.PI * i) / 16)] as [number, number]));
  for (let i = 0; i < 11; i += 1) {
    const x = 7 + i * 14.6;
    const on = Math.floor(t * 1.6 + i) % 3 !== 0;
    glow(c, PARTY[i % 5] ?? "#FFD24A", x, -29 + 5 * Math.sin((Math.PI * x) / W), on ? 3.6 : 1.8, on ? 0.75 : 0.25);
  }
}

const TAMAN_BASE: Record<Mode, string[]> = {
  day: ["#4BA8F0", "#5CB6F8", "#6EC3FF"],
  dusk: ["#140A2E", "#201242", "#2B1B4E"],
  night: ["#070518", "#0A0822", "#0E0B2A"],
};

/** Taman Lampu: langit sesuai suasana; malam: bintang, untai lampu hias, kunang-kunang; siang: awan dan burung. */
export function topTaman(c: C, t: number, mode: Mode) {
  bands(c, TAMAN_BASE[mode], -48, 48);
  if (mode === "day") {
    cloud(c, ((t * 4 + 20) % (W + 50)) - 25, -30, 1);
    cloud(c, ((t * 2.5 + 100) % (W + 50)) - 25, -14, 0.75);
    for (let i = 0; i < 2; i += 1) {
      const x = ((t * 12 + i * 60) % (W + 30)) - 15;
      const y = -36 + i * 9 + Math.sin(t * 2 + i) * 2;
      const f = Math.sin(t * 9 + i) * 2;
      line(c, "#1B1226", 1, [[x - 4, y - f], [x, y], [x + 4, y - f]]);
    }
    return;
  }
  for (let i = 0; i < 24; i += 1) glow(c, "#FFF4E0", (i * 37 + 9) % W, -46 + ((i * 19) % 42), i % 6 === 0 ? 3 : 1.6, 0.3 + 0.5 * tw(t, i));
  const yy = (x: number) => -26 + 7 * Math.sin((Math.PI * x) / W);
  line(c, "#6B5B4B", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, yy((i * W) / 16)] as [number, number]));
  const warm = ["#FFE08A", "#FFB6D0", "#9FE8FF", "#C8FFB0"];
  for (let i = 0; i < 12; i += 1) {
    const x = 6 + i * 13.5;
    const on = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3);
    glow(c, warm[i % 4] ?? "#FFE08A", x, yy(x) + 3, 5, 0.35 + 0.4 * on);
    disc(c, warm[i % 4] ?? "#FFE08A", x, yy(x) + 3, 1.6);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = (i * 29 + 17 + Math.sin(t * 0.8 + i) * 8 + W) % W;
    const y = -20 + ((i * 11) % 18) + Math.cos(t * 0.9 + i) * 4;
    glow(c, "#E8FF9A", x, y, 3, 0.35 + 0.4 * tw(t, i));
  }
}
