import { BAYER4, INK, W, H, bands, glow, label, rect, sprite, type Ctx } from "@/components/surprise/scene-kit";
import { drawCap } from "@/components/surprise/scene-toga-art";

/**
 * Gambar piksel untuk game Roket Cita-Cita: roket bersprite, planet berbayang dither, perbukitan berlapis,
 * landasan, bendera. Latar yang diam dibuat sekali per planet lalu disalin tiap bingkai.
 */
export type RocketStage = { sky: string[]; ground: [string, string]; deco: "bumi" | "cincin" | "bintang" };

const HEX = /^#[0-9a-f]{6}$/i;
export function mixHex(a: string, b: string, t: number) {
  if (!HEX.test(a) || !HEX.test(b)) return a;
  const ch = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** Lingkaran kotak-kotak. */
function disc(c: Ctx, color: string, cx: number, cy: number, r: number) {
  c.fillStyle = color;
  const n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy += 1) {
    const w2 = r * r - dy * dy;
    if (w2 < 0) continue;
    const half = Math.round(Math.sqrt(w2));
    c.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1);
  }
}

/** Bola berbayang dengan dither: terang di kiri atas, gelap di kanan bawah, tepi bertinta. */
export function ball(c: Ctx, cx: number, cy: number, r: number, tones: [string, string, string]) {
  const n = Math.ceil(r) + 1;
  for (let y = -n; y <= n; y += 1) {
    for (let x = -n; x <= n; x += 1) {
      const d = Math.hypot(x, y);
      if (d > r) continue;
      if (d > r - 1) {
        c.fillStyle = INK;
      } else {
        const nx = x / r;
        const ny = y / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const thr = ((BAYER4[((y + n) & 3) * 4 + ((x + n) & 3)] as number) + 0.5) / 16 - 0.5;
        const l = -0.5 * nx - 0.6 * ny + 0.62 * nz + thr * 0.3;
        c.fillStyle = l > 0.5 ? tones[0] : l > 0.05 ? tones[1] : tones[2];
      }
      c.fillRect(Math.round(cx) + x, Math.round(cy) + y, 1, 1);
    }
  }
}

/** Cincin planet: setengah belakang atau depan, sedikit miring, tebal 2 piksel. */
function ring(c: Ctx, cx: number, cy: number, rx: number, ry: number, front: boolean, color: string) {
  c.fillStyle = color;
  for (let x = -rx; x <= rx; x += 1) {
    const k = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    const slope = x * -0.22;
    const y = Math.round(cy + slope + (front ? 1 : -1) * ry * k);
    c.fillRect(Math.round(cx) + x, y, 1, 2);
  }
}

function drawDeco(c: Ctx, deco: RocketStage["deco"]) {
  if (deco === "bumi") {
    ball(c, 126, 56, 12, ["#7CC4FF", "#3A7BD5", "#1F3F8F"]);
    for (const [x, y, r] of [[122, 52, 3], [130, 60, 2.4], [124, 61, 1.6]] as const) disc(c, "#4FAE5A", x, y, r);
    for (const [x, y] of [[121, 50], [129, 58]] as const) c.fillRect(x, y, 2, 1);
  } else if (deco === "cincin") {
    ring(c, 122, 56, 22, 4, false, "#C9986A");
    ball(c, 122, 56, 10, ["#F7D3A0", "#E0A070", "#9A5A3A"]);
    ring(c, 122, 56, 22, 4, true, "#F6D9A8");
    ball(c, 30, 104, 5, ["#BEE4FF", "#6FA8FF", "#2B4AA0"]);
  } else {
    disc(c, INK, 120, 54, 11);
    disc(c, "#FFD84D", 120, 54, 9);
    disc(c, "#FFF1A8", 117, 51, 4);
    c.fillStyle = "#FFD84D";
    for (const [x, y, w, h] of [[119, 38, 2, 5], [119, 65, 2, 5], [104, 53, 5, 2], [132, 53, 5, 2], [108, 42, 3, 2], [129, 42, 3, 2], [108, 65, 3, 2], [129, 65, 3, 2]] as const) c.fillRect(x, y, w, h);
  }
}

const cache = new Map<number, HTMLCanvasElement>();

/** Latar diam planet ke-i: langit ber-dither, bintang, hiasan, bukit jauh, permukaan berkawah. */
export function backdrop(st: RocketStage, i: number, groundY: number): HTMLCanvasElement {
  const hit = cache.get(i);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d") as Ctx;
  bands(c, st.sky, 0, groundY + 4);
  for (let k = 0; k < 64; k += 1) {
    const x = (k * 37 + 11) % W;
    const y = (k * 23 + 5) % (groundY - 24);
    c.fillStyle = k % 5 === 0 ? "#FFF4E0" : "rgba(255,244,224,0.55)";
    c.fillRect(x, y, 1, 1);
    if (k % 9 === 0) {
      c.fillStyle = "rgba(255,244,224,0.8)";
      c.fillRect(x - 1, y, 3, 1);
      c.fillRect(x, y - 1, 1, 3);
    }
  }
  // Revision 174: nebula lembut dan bintang berwarna
  const neb = (cx: number, cy: number, r: number, col: string) => {
    const g0 = c.createRadialGradient(cx, cy, 0, cx, cy, r);
    g0.addColorStop(0, col);
    g0.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g0;
    c.fillRect(cx - r, cy - r, r * 2, r * 2);
  };
  neb(34 + i * 18, 40 + i * 6, 44, "rgba(150,110,255,0.22)");
  neb(118 - i * 10, 86, 36, "rgba(255,130,160,0.16)");
  for (let k = 0; k < 14; k += 1) {
    c.fillStyle = k % 2 ? "#9BD4FF" : "#FFC8A0";
    c.fillRect((k * 61 + 17) % W, (k * 31 + 9) % (groundY - 40), 1, 1);
  }
  drawDeco(c, st.deco);
  // bukit jauh
  const far = mixHex(st.sky[st.sky.length - 1] ?? "#223", st.ground[1], 0.5);
  c.fillStyle = far;
  for (let x = 0; x < W; x += 1) {
    const top = Math.round(groundY - 16 - Math.abs(Math.sin(x * 0.037 + i * 2)) * 11 - Math.cos(x * 0.11) * 3);
    c.fillRect(x, top, 1, groundY + 4 - top);
  }
  // permukaan
  const lit = mixHex(st.ground[0], "#FFFFFF", 0.22);
  for (let x = 0; x < W; x += 1) {
    const top = Math.round(groundY - 3 - Math.abs(Math.sin(x * 0.05 + i)) * 5);
    c.fillStyle = st.ground[0];
    c.fillRect(x, top, 1, groundY - top + 1);
    c.fillStyle = lit;
    c.fillRect(x, top, 1, 1);
  }
  const g = document.createElement("canvas");
  g.width = W;
  g.height = H - groundY;
  const gc = g.getContext("2d") as Ctx;
  bands(gc, [st.ground[0], st.ground[1]], 0, H - groundY);
  c.drawImage(g, 0, groundY);
  // Revision 174: kabut tipis di ufuk dan batu besar berbayang
  const hz = c.createLinearGradient(0, groundY - 34, 0, groundY - 2);
  hz.addColorStop(0, "rgba(255,255,255,0)");
  hz.addColorStop(1, "rgba(255,255,255,0.13)");
  c.fillStyle = hz;
  c.fillRect(0, groundY - 34, W, 32);
  for (const [rx0, ry0, rr] of [[18, 8, 6], [140, 20, 7], [92, 30, 4]] as const) {
    ball(c, rx0, groundY + ry0, rr, [mixHex(st.ground[0], "#FFFFFF", 0.3), st.ground[0], mixHex(st.ground[1], "#000000", 0.25)]);
    c.fillStyle = "rgba(0,0,0,0.22)";
    c.fillRect(rx0 - rr, groundY + ry0 + rr, rr * 2 + 3, 1);
  }
  // kawah dan kerikil
  const dark = mixHex(st.ground[1], "#000000", 0.3);
  for (let k = 0; k < 7; k += 1) {
    const cx = 14 + ((k * 47) % 140);
    const cy = groundY + 12 + ((k * 17) % 24);
    const rx = 5 + (k % 3) * 2;
    const ry = 2 + (k % 2);
    for (let dy = -ry; dy <= ry; dy += 1) {
      const half = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry + 0.5)));
      c.fillStyle = dy === -ry ? lit : dark;
      c.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
    }
  }
  for (let k = 0; k < 50; k += 1) {
    c.fillStyle = k % 2 ? dark : lit;
    c.fillRect((k * 53 + 7) % W, groundY + 6 + ((k * 29) % (H - groundY - 8)), 2, 1);
  }
  cache.set(i, cv);
  return cv;
}

const BODY = [
  "......K......", ".....KRK.....", "....KRRRK....", "....KRRRDK...", "...KRRRRRDK..", "...KRRRRRRDK.", "..KRRRRRRRDK.",
  ".KKKKKKKKKKK.", ".KWWWWWWWSSK.", ".KWWWWWWWSSK.", ".KWWKKKKKWSK.", ".KWKBBBBBKSK.", ".KWKBHBBBKSK.", ".KWKBBBBbKSK.",
  ".KWKbbbbbKSK.", ".KWWKKKKKWSK.", ".KWWWWWWWSSK.", ".KYYYYYYYYYK.", ".KWWWWWWWSSK.", ".KWWWWWWWSSK.",
  ".KKKKKKKKKKK.", "..KGGGGGGGK..", "...KGGGGGK...", "....KKKKK....",
] as const;
const FIN_L = ["..K", ".KR", ".KR", "KRR", "KRD", "KKK"] as const;
const FIN_R = ["K..", "RK.", "RK.", "RRK", "DRK", "KKK"] as const;
const COLORS = { K: INK, R: "#E5487D", D: "#A82C5C", W: "#F4F6FF", S: "#C4C9E6", B: "#5CC8FF", b: "#2B7BB3", H: "#FFFFFF", Y: "#FFD84D", G: "#8A94C4" };
export const ROCKET_H = BODY.length;

/** Roket bersprite: tengah-bawah di (x, bottom). Miring dibuat dengan menggeser baris (tetap kotak-kotak). */
export function drawRocketPx(c: Ctx, x: number, bottom: number, tilt: number, flame: number, t: number) {
  const left = Math.round(x) - 6;
  const top = Math.round(bottom) - ROCKET_H;
  const lean = (row: number) => Math.round(tilt * (ROCKET_H - 1 - row) * 0.34);
  if (flame > 0) {
    const len = Math.round(5 + flame * 8 + Math.sin(t * 42) * 2);
    for (let k = 0; k < len; k += 1) {
      const w = Math.max(1, 7 - Math.floor((k * 7) / len));
      const off = lean(ROCKET_H - 1) ;
      rect(c, "#FF8A2B", Math.round(x) - Math.floor(w / 2) + off, bottom + k, w, 1);
      if (w > 2) rect(c, "#FFD84D", Math.round(x) - Math.floor((w - 2) / 2) + off, bottom + k, w - 2, 1);
      if (w > 4 && k < len * 0.6) rect(c, "#FFFFFF", Math.round(x) - Math.floor((w - 4) / 2) + off, bottom + k, w - 4, 1);
    }
  }
  if (flame > 0) {
    const fg = c.createRadialGradient(x, bottom + 4, 0, x, bottom + 4, 8 + flame * 12);
    fg.addColorStop(0, "rgba(255,190,90,0.45)");
    fg.addColorStop(1, "rgba(255,120,40,0)");
    c.fillStyle = fg;
    c.fillRect(x - 24, bottom - 8, 48, 40);
  }
  FIN_L.forEach((row, j) => sprite(c, [row], left - 2 + lean(15 + j), top + 15 + j, 1, COLORS));
  FIN_R.forEach((row, j) => sprite(c, [row], left + 12 + lean(15 + j), top + 15 + j, 1, COLORS));
  BODY.forEach((row, j) => sprite(c, [row], left + lean(j), top + j, 1, COLORS));
}

/** Landasan bertepi merah-putih dengan lampu kedip, dan bendera pennant yang berkibar. */
export function drawPad(c: Ctx, pad: number, half: number, groundY: number, t: number) {
  const x0 = Math.round(pad - half);
  const w = Math.round(half * 2);
  // Revision 174: cahaya bawah, penyangga, dan lampu landasan berurutan
  c.fillStyle = "rgba(255,230,160,0.16)";
  c.fillRect(x0 - 5, groundY - 8, w + 10, 12);
  rect(c, "#6A6488", x0 + 5, groundY + 2, 3, 5);
  rect(c, "#6A6488", x0 + w - 8, groundY + 2, 3, 5);
  rect(c, INK, x0 - 1, groundY - 4, w + 2, 7);
  rect(c, "#F4F1FA", x0, groundY - 3, w, 3);
  rect(c, "#B9B2D0", x0, groundY, w, 2);
  for (let k = 4; k < w - 4; k += 6) rect(c, "#E5487D", x0 + k, groundY - 3, 3, 1);
  rect(c, "#E5487D", x0, groundY - 3, 3, 5);
  rect(c, "#E5487D", x0 + w - 3, groundY - 3, 3, 5);
  for (let k = 0; k < w - 8; k += 7) {
    const on = Math.sin(t * 7 - k * 0.35) > 0.2;
    rect(c, on ? "#FFF2B0" : "#8A7A3A", x0 + 6 + k, groundY + 1, 2, 1);
  }
  const blink = Math.sin(t * 6) > 0;
  rect(c, blink ? "#FFD84D" : "#6B5A1E", x0 + 4, groundY - 5, 2, 2);
  rect(c, blink ? "#6B5A1E" : "#FFD84D", x0 + w - 6, groundY - 5, 2, 2);
  const fx = x0 + w - 8;
  rect(c, INK, fx - 1, groundY - 25, 3, 22);
  rect(c, "#F4F1FA", fx, groundY - 24, 1, 21);
  const widths = [10, 9, 7, 5, 3];
  widths.forEach((ww, r) => {
    const wave = Math.round(Math.sin(t * 5 + r * 0.7) * 1);
    rect(c, INK, fx + 1, groundY - 24 + r * 2, ww + 1 + wave, 2);
    rect(c, r === 0 ? "#FF8FB8" : "#FF5C8A", fx + 1, groundY - 24 + r * 2, ww + wave, 2);
  });
}

/** Panah kuning penunjuk landasan (segitiga kotak-kotak). */
export function drawArrow(c: Ctx, x: number, y: number) {
  [7, 5, 3, 1].forEach((w, k) => rect(c, "#FFD84D", Math.round(x) - Math.floor(w / 2), Math.round(y) + k, w, 1));
}

/* ───────────── Adegan awal: roket di menara luncur, dorong tuas untuk meluncur ───────────── */
export const INTRO_GY = 150;
export const LEVER_X = 130;
export const LEVER_TOP = 98;
export const LEVER_BOT = 148;
export const PAD_X = 72;

let introBack: HTMLCanvasElement | null = null;
let heroCv: HTMLCanvasElement | null = null;

function tower(c: Ctx) {
  for (let y = 34; y < INTRO_GY; y += 14) {
    // silang berselang-seling
    for (let i = 0; i <= 14; i += 1) {
      const x = 22 + Math.round((i * 14) / 14);
      const yy = y + (Math.floor((y - 34) / 14) % 2 === 0 ? i : 14 - i);
      if (yy < INTRO_GY) {
        c.fillStyle = INK;
        c.fillRect(x - 1, yy, 3, 1);
        c.fillStyle = "#D83A56";
        c.fillRect(x, yy, 1, 1);
      }
    }
    rect(c, INK, 20, y, 19, 3);
    rect(c, "#D83A56", 21, y + 1, 17, 1);
  }
  rect(c, INK, 19, 34, 4, INTRO_GY - 34);
  rect(c, "#D83A56", 20, 34, 2, INTRO_GY - 34);
  rect(c, INK, 36, 34, 4, INTRO_GY - 34);
  rect(c, "#D83A56", 37, 34, 2, INTRO_GY - 34);
  rect(c, "#FF7A8E", 20, 34, 1, INTRO_GY - 34);
  rect(c, "#FF7A8E", 37, 34, 1, INTRO_GY - 34);
  for (const y of [62, 102]) {
    rect(c, INK, 39, y, 25, 6);
    rect(c, "#E8B64A", 40, y + 1, 23, 4);
    rect(c, "#FFE08A", 40, y + 1, 23, 1);
    for (let x = 41; x < 62; x += 4) rect(c, "#B8862A", x, y + 3, 2, 1);
  }
  rect(c, INK, 18, INTRO_GY - 3, 23, 4);
  rect(c, "#8A94C4", 19, INTRO_GY - 2, 21, 2);
}

function hazardPad(c: Ctx) {
  const x0 = 42;
  const w = 60;
  rect(c, INK, x0 - 1, INTRO_GY - 7, w + 2, 9);
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < 7; y += 1) {
      const on = ((x + y) % 10) < 5;
      c.fillStyle = on ? "#FFD84D" : INK;
      c.fillRect(x0 + x, INTRO_GY - 6 + y, 1, 1);
    }
  }
  rect(c, "#B9B2D0", x0, INTRO_GY + 1, w, 1);
}

function panel(c: Ctx) {
  const x0 = 110;
  const y0 = 84;
  const w = 44;
  const h = 84;
  rect(c, INK, x0 - 1, y0 - 1, w + 2, h + 2);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const thr = ((BAYER4[(y & 3) * 4 + (x & 3)] as number) + 0.5) / 16;
      c.fillStyle = thr < 0.28 + (x / w) * 0.25 ? "#5E5C8C" : "#7C7AAE";
      c.fillRect(x0 + x, y0 + y, 1, 1);
    }
  }
  rect(c, "#A6A4D4", x0, y0, w, 1);
  rect(c, "#A6A4D4", x0, y0, 1, h);
  rect(c, INK, LEVER_X - 4, LEVER_TOP - 6, 9, LEVER_BOT - LEVER_TOP + 14);
  rect(c, "#241B3C", LEVER_X - 3, LEVER_TOP - 5, 7, LEVER_BOT - LEVER_TOP + 12);
  for (const [bx, by] of [[x0 + 2, y0 + 2], [x0 + w - 4, y0 + 2], [x0 + 2, y0 + h - 4], [x0 + w - 4, y0 + h - 4]] as const) rect(c, INK, bx, by, 2, 2);
}

export function introBackdrop(): HTMLCanvasElement {
  if (introBack) return introBack;
  const cvs = document.createElement("canvas");
  cvs.width = W;
  cvs.height = H;
  const c = cvs.getContext("2d") as Ctx;
  bands(c, ["#2B1B63", "#5A2A82", "#B04A78", "#F2845C", "#FFB26B"], 0, INTRO_GY + 4);
  for (let k = 0; k < 44; k += 1) {
    const x = (k * 37 + 7) % W;
    const y = (k * 19 + 3) % 80;
    c.fillStyle = k % 4 === 0 ? "#FFF4E0" : "rgba(255,244,224,0.55)";
    c.fillRect(x, y, 1, 1);
  }
  for (let x = 0; x < W; x += 1) {
    const top = Math.round(INTRO_GY - 12 - Math.abs(Math.sin(x * 0.045 + 1)) * 14 - Math.cos(x * 0.13) * 3);
    c.fillStyle = "#6A3A7A";
    c.fillRect(x, top, 1, INTRO_GY + 4 - top);
    const t2 = Math.round(INTRO_GY - 4 - Math.abs(Math.sin(x * 0.07 + 3)) * 7);
    c.fillStyle = "#4A2A62";
    c.fillRect(x, t2, 1, INTRO_GY + 4 - t2);
  }
  const g = document.createElement("canvas");
  g.width = W;
  g.height = H - INTRO_GY;
  const gc = g.getContext("2d") as Ctx;
  bands(gc, ["#6E6A92", "#524E76", "#3A3658"], 0, H - INTRO_GY);
  c.drawImage(g, 0, INTRO_GY);
  rect(c, INK, 0, INTRO_GY, W, 1);
  for (let y = INTRO_GY + 10; y < H; y += 12) rect(c, "rgba(27,18,38,0.5)", 0, y, W, 1);
  for (let k = 0; k < 40; k += 1) {
    c.fillStyle = k % 2 ? "rgba(27,18,38,0.45)" : "rgba(255,255,255,0.18)";
    c.fillRect((k * 53 + 5) % W, INTRO_GY + 3 + ((k * 31) % (H - INTRO_GY - 5)), 2, 1);
  }
  tower(c);
  hazardPad(c);
  panel(c);
  // papan nama
  rect(c, INK, 88, 28, 66, 28);
  rect(c, "#FFD84D", 89, 29, 64, 26);
  rect(c, "#1A1A4A", 90, 30, 62, 24);
  label(c, "MISI", 121, 41, "#C9C2F0", 7);
  label(c, "WISUDA", 121, 51, "#FFD84D", 7);
  introBack = cvs;
  return cvs;
}

/** Revision 161: langit atas (y -48..0) adegan awal; warna dasar sama dengan pita pertama introBackdrop agar menyambung tanpa garis. */
function introTop(c: Ctx, t: number) {
  bands(c, ["#0D0828", "#170E42", "#2B1B63"], -48, 48);
  glow(c, "#6A4AC8", 38, -22, 30, 0.14);
  glow(c, "#C84A9A", 122, -10, 26, 0.1);
  for (let k = 0; k < 30; k += 1) {
    const x = (k * 37 + 21) % W;
    const y = -47 + ((k * 23 + 5) % 46);
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + k * 1.7));
    c.fillStyle = k % 4 === 0 ? `rgba(255,244,224,${a})` : `rgba(255,244,224,${a * 0.6})`;
    c.fillRect(x, y, 1, 1);
    if (k % 7 === 0) c.fillRect(x, y - 1, 1, 3), c.fillRect(x - 1, y, 3, 1);
  }
  // satelit kecil lewat pelan
  const sx = ((t * 8 + 30) % 210) - 25;
  const sy = -30 + Math.sin(t * 0.6) * 3;
  rect(c, "#C8CCDA", Math.round(sx - 2), Math.round(sy - 1), 4, 3);
  rect(c, "#5CC8FF", Math.round(sx - 8), Math.round(sy - 1), 5, 3);
  rect(c, "#5CC8FF", Math.round(sx + 4), Math.round(sy - 1), 5, 3);
  // bintang jatuh berkala
  const k = (t % 8) / 1.3;
  if (k < 1) {
    const x = 30 + k * 110;
    const y = -44 + k * 36;
    for (let j = 0; j < 8; j += 1) {
      const kk = k - j * 0.025;
      if (kk < 0) continue;
      c.fillStyle = `rgba(255,236,170,${(1 - kk) * (1 - j / 8)})`;
      c.fillRect(Math.round(30 + kk * 110), Math.round(-44 + kk * 36), 1, 1);
    }
    c.fillStyle = "#FFFFFF";
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

export type IntroState = { t: number; knob: number; showHint: boolean; rocketBottom: number; shake: number; flame: number; launching: boolean };

/** Adegan awal: latar di-cache, roket bertopi toga, tuas dengan bola merah dan lampu indikator. */
export function drawIntro(c: Ctx, s: IntroState) {
  introTop(c, s.t);
  c.drawImage(introBackdrop(), 0, 0);
  // roket dan topi digambar di kanvas kecil lalu diperbesar 2x tanpa penghalusan
  if (!heroCv) {
    heroCv = document.createElement("canvas");
    heroCv.width = 48;
    heroCv.height = 72;
  }
  const hc = heroCv.getContext("2d") as Ctx;
  hc.clearRect(0, 0, 48, 72);
  drawRocketPx(hc, 24, 48, 0, s.flame, s.t);
  drawCap(hc, 24, 48 - ROCKET_H + 1, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(heroCv, Math.round(PAD_X - 48 + s.shake), Math.round(s.rocketBottom - 96), 96, 144);
  const prog = (LEVER_BOT - s.knob) / (LEVER_BOT - LEVER_TOP);
  // batang tuas
  rect(c, "#C9C2F0", LEVER_X - 1, s.knob, 2, LEVER_BOT - s.knob + 4);
  // lampu indikator (hijau di bawah, merah di atas)
  const lamp = ["#7CFFB2", "#7CFFB2", "#FFD84D", "#FFD84D", "#FF5C5C", "#FF5C5C"];
  lamp.forEach((col, i) => {
    const y = LEVER_BOT - 2 - i * 9;
    const lit = prog >= (i + 0.5) / 6;
    rect(c, INK, 115, y - 1, 9, 4);
    rect(c, lit ? col : "#3B3050", 116, y, 7, 2);
  });
  ball(c, LEVER_X, s.knob, 5, ["#FF9AA8", "#E5304F", "#8A1030"]);
  // panah ajakan ke atas
  if (s.showHint) {
    for (let k = 0; k < 3; k += 1) {
      const ph = (s.t * 2.2 + k * 0.33) % 1;
      const y = s.knob - 10 - k * 8 - Math.round(ph * 4);
      c.fillStyle = "#FFD84D";
      [1, 3, 5].forEach((w, r) => c.fillRect(LEVER_X - Math.floor(w / 2), y + r, w, 1));
    }
  }
  if (s.launching) label(c, "MELUNCUR!", 80, 78, Math.floor(s.t * 8) % 2 ? "#FFD84D" : "#FFFFFF", 12);
}
