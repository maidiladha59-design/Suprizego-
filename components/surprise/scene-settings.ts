import type { PixelTheme } from "@/lib/pixel-themes";
import { W, disc, glow, label, rect, rrect, vgrad, type Ctx } from "@/components/surprise/scene-kit";

/**
 * Latar gambar per desain galeri (lib/design-looks.ts memilih `theme.setting`).
 * Tiap fungsi menggambar dari garis dasar y = h ke atas, jadi cocok untuk langit tinggi (bintang, balon)
 * maupun jalur sempit di atas papan (labirin 36, gali harta 56). Warna dibuat gelap dan tenang
 * supaya benda permainan tetap paling terang.
 */
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function tri(c: Ctx, color: string, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fill();
}

function lampPost(c: Ctx, t: number, x: number, base: number, height: number, i: number) {
  rrect(c, "#241A3C", x - 0.9, base - height, 1.8, height, 0.8);
  rrect(c, "#241A3C", x - 4.5, base - height - 3.5, 9, 4, 2);
  glow(c, "#FFE680", x, base - height, 15 + Math.sin(t * 3 + i) * 1.2, 0.5);
  disc(c, "#FFF3B0", x, base - height - 0.6, 2);
}

/** Jendela Seberang: dua gedung berhadapan, bulan di tengah, satu jendela hangat di tiap sisi. */
function jendela(c: Ctx, t: number, h: number) {
  const fh = Math.min(h - 3, 66);
  const top = h - fh;
  const moonY = top + Math.min(14, fh * 0.4);
  glow(c, "#FFF2C9", 80, moonY, 16, 0.4);
  disc(c, "#FFF2C9", 80, moonY, h >= 90 ? 7 : 4.5);
  for (const side of [0, 1] as const) {
    const x0 = side === 0 ? 0 : W - 46;
    vgrad(c, "#2C2352", "#1A1438", x0, top, 46, fh + 2);
    rect(c, "#3A2F68", x0, top, 46, 1.2);
    const rows = Math.max(1, Math.floor((fh - 5) / 9));
    for (let r = 0; r < rows; r += 1) {
      for (let col = 0; col < 4; col += 1) {
        const wx = x0 + 4 + col * 10.5;
        const wy = top + 4 + r * 9;
        const special = side === 0 ? col === 3 && r === 0 : col === 0 && r === 0;
        if (special) {
          glow(c, "#FFC870", wx + 2.5, wy + 3, 9 + Math.sin(t * 2 + side) * 0.8, 0.6);
          rrect(c, "#FFD27A", wx - 0.5, wy - 0.5, 6.4, 7, 1);
          rect(c, "#E5487D", wx - 0.5, wy - 0.5, 2, 7);
          continue;
        }
        const lit = hash(r * 7 + col * 3 + side * 11) > 0.55;
        rrect(c, lit ? "#8E78C8" : "#120D2A", wx, wy, 5, 6, 0.8);
      }
    }
  }
}

/** Kotak Pos Tengah Malam: lampu jalan, pagar, kotak pos merah dengan surat menyembul. */
function kotakPos(c: Ctx, t: number, h: number) {
  const tall = h >= 90;
  const lampH = Math.min(h - 6, tall ? 60 : 34);
  for (let x = 40; x < 100; x += 5) {
    rrect(c, "#241A3C", x, h - 9, 2.6, 9, 1);
    tri(c, "#241A3C", x, h - 9, x + 2.6, h - 9, x + 1.3, h - 11.5);
  }
  rect(c, "#241A3C", 38, h - 6, 64, 1.4);
  lampPost(c, t, 22, h, lampH, 0);
  const bx = 118;
  rrect(c, "#241A3C", bx + 7, h - 12, 2.4, 12, 0.8);
  rrect(c, "#D9363E", bx, h - 25, 18, 14, 6);
  rect(c, "#D9363E", bx, h - 19, 18, 8);
  rect(c, "#A8242C", bx, h - 12.4, 18, 1.4);
  rrect(c, "#7A1820", bx + 3, h - 20, 12, 1.8, 0.9);
  rrect(c, "#FFF6E0", bx + 5.5, h - 24.2, 7, 5.4, 0.8);
  rect(c, "#E5487D", bx + 8.3, h - 22.6, 1.6, 1.6);
  rrect(c, "#FFC857", bx + 16.5, h - 21, 1.6, 7, 0.6);
  rrect(c, "#FFC857", bx + 16.5, h - 21, 5, 2.4, 0.8);
  glow(c, "#FFE680", bx + 9, h - 27, 11, 0.2 + 0.1 * Math.sin(t * 2));
}

/** Atap Bintang: kota jauh, tandon air, antena berkedip, dinding pembatas atap. */
function atap(c: Ctx, t: number, h: number) {
  const tall = h >= 90;
  const sky = tall ? 30 : 16;
  for (let i = 0; i < 12; i += 1) {
    const bw = 12 + hash(i) * 8;
    const bh = sky * (0.4 + hash(i + 9) * 0.6);
    const bx = i * 14 - 3;
    rect(c, "#1B1640", bx, h - 3 - bh, bw, bh + 3);
    for (let k = 0; k < 4; k += 1) {
      if (hash(i * 5 + k) > 0.6) rect(c, "#FFD98A", bx + 2 + (k % 2) * 4, h - 3 - bh + 3 + Math.floor(k / 2) * 5, 1.6, 1.8);
    }
  }
  const tank = Math.min(h - 8, tall ? 30 : 20);
  rect(c, "#3A2F68", 12, h - 3 - tank, 1.4, tank);
  rect(c, "#3A2F68", 28, h - 3 - tank, 1.4, tank);
  rect(c, "#3A2F68", 12, h - 3 - tank * 0.5, 17, 0.9);
  rrect(c, "#4A3C86", 9, h - 3 - tank - 11, 24, 12, 3);
  rect(c, "#6A5AB0", 11, h - 3 - tank - 9.5, 20, 1.2);
  rect(c, "#2E2456", 9, h - 3 - tank - 7, 24, 1);
  const ax = 144;
  rect(c, "#2A1F4A", ax, h - 3 - tank - 6, 1.2, tank + 6);
  rect(c, "#2A1F4A", ax - 4, h - 3 - tank + 2, 9.2, 1);
  const blink = Math.sin(t * 3) > 0.3;
  if (blink) glow(c, "#FF5C5C", ax + 0.6, h - 3 - tank - 6, 5, 0.7);
  disc(c, blink ? "#FF7A7A" : "#7A2A3A", ax + 0.6, h - 3 - tank - 6, 1);
  rect(c, "#120D2A", 0, h - 3, W, 6);
  rect(c, "#3A2F68", 0, h - 3, W, 1.2);
}

/** Halte Senja: bangku dan atap halte, tiang rambu bus, lampu jalan menyala saat senja. */
function halte(c: Ctx, t: number, h: number) {
  const post = Math.min(h - 8, 38);
  rrect(c, "#2B2142", 8, h - post, 1.8, post, 0.8);
  rrect(c, "#2B2142", 50, h - post, 1.8, post, 0.8);
  rect(c, "rgba(255,255,255,0.1)", 10, h - post + 4, 40, post - 4);
  rrect(c, "#2B7BB3", 4, h - post - 5, 52, 5.5, 2.4);
  rect(c, "#5CC8FF", 6, h - post - 5, 48, 1);
  rrect(c, "#4A3624", 14, h - 12, 32, 3, 1);
  rect(c, "#2B2142", 16, h - 9, 1.6, 9);
  rect(c, "#2B2142", 42, h - 9, 1.6, 9);
  rrect(c, "#2B2142", 65, h - post - 6, 1.8, post + 6, 0.8);
  disc(c, "#FFFFFF", 66, h - post - 9, 5.4);
  disc(c, "#2B7BB3", 66, h - post - 9, 4.2);
  rrect(c, "#FFFFFF", 63.4, h - post - 11, 5.2, 4, 1);
  rect(c, "#2B7BB3", 64.2, h - post - 10.2, 3.6, 1.4);
  lampPost(c, t, 142, h, Math.min(h - 6, 54), 1);
  for (let i = 0; i < 4; i += 1) disc(c, "#241A3C", 96 + i * 13, h + 1, 7 + hash(i) * 3);
}

/** Panggung Selamat (wisuda): tirai ungu, tiga lampu sorot, spanduk SELAMAT!, mimbar kecil di kanan. */
function panggung(c: Ctx, t: number, h: number) {
  vgrad(c, "#1A0F3A", "#6A2A6A", 0, 0, W, h);
  [28, 80, 132].forEach((x, i) => {
    const a = 0.1 + Math.sin(t * 1.5 + i * 2) * 0.03;
    c.fillStyle = `rgba(255,242,176,${a})`;
    c.beginPath();
    c.moveTo(x - 4, 0);
    c.lineTo(x + 4, 0);
    c.lineTo(x + (1 - i) * 30 + 16, h);
    c.lineTo(x + (1 - i) * 30 - 16, h);
    c.closePath();
    c.fill();
    rrect(c, "#2A2A4A", x - 7, 0, 14, 6, 2);
    glow(c, "#FFF2B0", x, 9, 10, 0.55);
  });
  rrect(c, "#6A2A5A", 0, 0, 12, h, 0);
  rrect(c, "#6A2A5A", W - 12, 0, 12, h, 0);
  rrect(c, "#8A3A74", 8, 0, 4, h, 0);
  rrect(c, "#8A3A74", W - 12, 0, 4, h, 0);
  rrect(c, "#4A1A4A", 34, 16, 92, 16, 4);
  label(c, "SELAMAT!", 80, 28, "#FFE08A", 9);
  rrect(c, "#A8683A", 124, h - 24, 22, 24, 1);
  disc(c, "#FFD24A", 135, h - 13, 4);
}

/** Piala Juara (wisuda): langit ungu ke merah muda, sinar emas dari tengah, alas piala. */
function piala(c: Ctx, t: number, h: number) {
  vgrad(c, "#3A1A6A", "#C0507A", 0, 0, W, h);
  for (let i = 0; i < 12; i += 1) {
    const x0 = i * 26 - 6;
    c.fillStyle = `rgba(255,232,160,${0.08 + Math.sin(t * 1.2 + i) * 0.02})`;
    c.beginPath();
    c.moveTo(80, 90);
    c.lineTo(x0 - 6, -10);
    c.lineTo(x0 + 6, -10);
    c.closePath();
    c.fill();
  }
  glow(c, "#FFD24A", 80, 90, 70, 0.4);
  rrect(c, "#8A3A4A", 36, h - 4, 88, 22, 3);
  rrect(c, "#B0586A", 36, h - 4, 88, 4, 2);
}

/** Taman Lampu (ulang tahun): langit malam ungu, untaian lampu hias warna-warni berkelip, semak taman gelap di bawah. */
function tamanLampu(c: Ctx, t: number, h: number) {
  vgrad(c, "#1A1040", "#7A4A98", 0, 0, W, h);
  for (let i = 0; i < 14; i += 1) {
    const sy = hash(i + 40) * Math.max(6, h * 0.5);
    rect(c, "#FFFFFF", Math.round(hash(i + 7) * W), Math.round(sy), 1, 1);
  }
  const cols = ["#FFD24A", "#FF8FB8", "#7CFFB2", "#5CC8FF"];
  const wireY = (x: number) => Math.min(h * 0.4, 16) + Math.sin(x / 26) * Math.min(5, h * 0.12) + (x > 80 ? 0 : 0);
  c.strokeStyle = "#2A1B3D";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 0; x <= W; x += 4) (x === 0 ? c.moveTo(x, wireY(x)) : c.lineTo(x, wireY(x)));
  c.stroke();
  for (let i = 0; i < 8; i += 1) {
    const x = 10 + i * 20;
    const y = wireY(x) + 3;
    glow(c, cols[i % 4] ?? "#FFD24A", x, y, 9 + Math.sin(t * 3 + i) * 1.4, 0.7);
    disc(c, "#FFFFFF", x, y, 1.8);
  }
  for (const [bx, r] of [[8, 9], [44, 8], [120, 9], [152, 8]] as const) {
    disc(c, "#14382C", bx, h + 1, r);
    disc(c, "#1F4A3A", bx + 4, h + 3, r - 2);
  }
}

const SETTINGS: Record<string, (c: Ctx, t: number, h: number) => void> = {
  jendela,
  "kotak-pos": kotakPos,
  atap,
  halte,
  panggung,
  piala,
  "taman-lampu": tamanLampu,
};

/** Menggambar latar desain; true bila latar umum tema perlu dilewati. */
export function settingBack(c: Ctx, t: number, theme: PixelTheme, h: number): boolean {
  const draw = theme.setting ? SETTINGS[theme.setting] : undefined;
  if (!draw) return false;
  draw(c, t, h);
  return true;
}
