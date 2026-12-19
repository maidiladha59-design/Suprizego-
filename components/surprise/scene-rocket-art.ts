import { BAYER4, INK, W, H, bands, rect, sprite, type Ctx } from "@/components/surprise/scene-kit";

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
  FIN_L.forEach((row, j) => sprite(c, [row], left - 2 + lean(15 + j), top + 15 + j, 1, COLORS));
  FIN_R.forEach((row, j) => sprite(c, [row], left + 12 + lean(15 + j), top + 15 + j, 1, COLORS));
  BODY.forEach((row, j) => sprite(c, [row], left + lean(j), top + j, 1, COLORS));
}

/** Landasan bertepi merah-putih dengan lampu kedip, dan bendera pennant yang berkibar. */
export function drawPad(c: Ctx, pad: number, half: number, groundY: number, t: number) {
  const x0 = Math.round(pad - half);
  const w = Math.round(half * 2);
  rect(c, INK, x0 - 1, groundY - 4, w + 2, 7);
  rect(c, "#F4F1FA", x0, groundY - 3, w, 3);
  rect(c, "#B9B2D0", x0, groundY, w, 2);
  for (let k = 4; k < w - 4; k += 6) rect(c, "#E5487D", x0 + k, groundY - 3, 3, 1);
  rect(c, "#E5487D", x0, groundY - 3, 3, 5);
  rect(c, "#E5487D", x0 + w - 3, groundY - 3, 3, 5);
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
