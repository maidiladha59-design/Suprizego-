import { BAYER4, INK, W, H, bands, label, rect, type Ctx } from "@/components/surprise/scene-kit";

function mixHex(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Gambar piksel untuk game Hari Toga: panggung wisuda bertirai merah, spanduk SELAMAT WISUDA, bingkai latar
 * berpemandangan, sorotan lampu, balon, dan topi toga. Latar yang diam dibuat sekali lalu disalin tiap bingkai.
 */
export const FLOOR_Y = 138;
export const FEET_Y = 172;

function cv(): [HTMLCanvasElement, Ctx] {
  const e = document.createElement("canvas");
  e.width = W;
  e.height = H;
  return [e, e.getContext("2d") as Ctx];
}

function discPx(c: Ctx, color: string, cx: number, cy: number, r: number) {
  c.fillStyle = color;
  const n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy += 1) {
    const w2 = r * r - dy * dy;
    if (w2 < 0) continue;
    const half = Math.round(Math.sqrt(w2));
    c.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1);
  }
}

function curtain(c: Ctx, x0: number, x1: number, left: boolean) {
  for (let x = x0; x <= x1; x += 1) {
    const f = (left ? x : x1 - x) % 7;
    c.fillStyle = f === 0 ? "#7A0E20" : f === 1 ? "#94122A" : f === 3 ? "#D42A44" : "#B8182E";
    c.fillRect(x, 0, 1, H);
  }
  // bayangan bawah ber-dither
  for (let y = 120; y < H; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const thr = ((BAYER4[(y & 3) * 4 + (x & 3)] as number) + 0.5) / 16;
      if (thr < (y - 120) / 90) {
        c.fillStyle = "#5A0A18";
        c.fillRect(x, y, 1, 1);
      }
    }
  }
  const edge = left ? x1 : x0;
  const gold = left ? x1 - 1 : x0 + 1;
  rect(c, INK, edge, 0, 1, H);
  rect(c, "#FFD24A", gold, 0, 1, H);
  // tali pengikat tirai
  const tx = left ? x1 - 5 : x0 + 1;
  rect(c, INK, tx - 1, 118, 8, 6);
  rect(c, "#FFD24A", tx, 119, 6, 4);
  rect(c, "#FFF2B0", tx, 119, 6, 1);
}

function frameScene(c: Ctx) {
  const X = 44;
  const Y = 34;
  const FW = 72;
  const FH = 58;
  rect(c, INK, X - 1, Y - 1, FW + 2, FH + 2);
  rect(c, "#FFF4E0", X, Y, FW, FH);
  rect(c, "#D9C7A8", X, Y + FH - 2, FW, 2);
  rect(c, INK, X + 3, Y + 3, FW - 6, FH - 6);
  const ix = X + 4;
  const iy = Y + 4;
  const iw = FW - 8;
  const ih = FH - 8;
  c.save();
  c.beginPath();
  c.rect(ix, iy, iw, ih);
  c.clip();
  bands(c, ["#FFB8D2", "#FFD0E0", "#FFE4EC"], iy, ih);
  discPx(c, "#FFF2B0", ix + iw - 14, iy + 12, 7);
  discPx(c, "#FFFFFF", ix + iw - 17, iy + 9, 2);
  for (let x = ix; x < ix + iw; x += 1) {
    const t1 = Math.round(iy + ih - 20 - Math.sin((x - ix) * 0.09) * 5 - Math.cos((x - ix) * 0.21) * 2);
    c.fillStyle = "#9BE08F";
    c.fillRect(x, t1, 1, iy + ih - t1);
    const t2 = Math.round(iy + ih - 11 - Math.sin((x - ix) * 0.13 + 2) * 3);
    c.fillStyle = "#6FC46A";
    c.fillRect(x, t2, 1, iy + ih - t2);
    c.fillStyle = "#4FA84F";
    c.fillRect(x, iy + ih - 3, 1, 3);
  }
  // dua wisudawan kecil di bukit
  const grad = (gx: number, body: string) => {
    const gy = iy + ih - 5;
    rect(c, INK, gx - 4, gy - 12, 9, 13);
    rect(c, body, gx - 3, gy - 7, 7, 8);
    rect(c, "#F1C9A5", gx - 2, gy - 11, 5, 4);
    rect(c, "#2A1B3D", gx - 2, gy - 12, 5, 2);
    rect(c, INK, gx - 5, gy - 14, 11, 2);
    rect(c, "#22264B", gx - 4, gy - 14, 9, 1);
    rect(c, "#FFD24A", gx + 4, gy - 13, 1, 4);
  };
  grad(ix + 28, "#1B1A3A");
  grad(ix + 38, "#E5487D");
  c.restore();
}

let stage: HTMLCanvasElement | null = null;
let beam: HTMLCanvasElement | null = null;

/** Panggung diam: tembok marun, tirai, spanduk, bingkai, lantai kayu. */
export function togaStage(): HTMLCanvasElement {
  if (stage) return stage;
  const [e, c] = cv();
  bands(c, ["#3A0A1A", "#4C0F22", "#6A1228", "#4C0F22", "#2A0A20"], 0, H);
  // bintik emas di tembok
  for (let k = 0; k < 26; k += 1) {
    const x = 32 + ((k * 41) % 96);
    const y = 4 + ((k * 29) % 120);
    c.fillStyle = k % 3 === 0 ? "#FFE08A" : "rgba(255,224,138,0.5)";
    c.fillRect(x, y, 1, 1);
  }
  curtain(c, 0, 27, true);
  curtain(c, 132, 159, false);
  // tali spanduk
  rect(c, INK, 40, 0, 1, 14);
  rect(c, INK, 119, 0, 1, 14);
  // spanduk SELAMAT WISUDA
  rect(c, INK, 31, 12, 98, 17);
  rect(c, "#E5487D", 32, 13, 96, 15);
  rect(c, "#FF8FB8", 32, 13, 96, 1);
  rect(c, "#B8305F", 32, 27, 96, 1);
  for (let x = 34; x < 126; x += 6) rect(c, "#FFD24A", x, 13, 2, 1);
  label(c, "SELAMAT WISUDA", 80, 24, "#FFF4E0", 9);
  frameScene(c);
  // lantai kayu
  const g = document.createElement("canvas");
  g.width = W;
  g.height = H - FLOOR_Y;
  const gc = g.getContext("2d") as Ctx;
  bands(gc, ["#5A2A3A", "#4A2030", "#3A1A2A"], 0, H - FLOOR_Y);
  c.drawImage(g, 0, FLOOR_Y);
  rect(c, INK, 28, FLOOR_Y - 1, 104, 1);
  rect(c, "#7A3A4E", 28, FLOOR_Y, 104, 1);
  for (let y = FLOOR_Y + 8, k = 0; y < H; y += 8 + k * 2, k += 1) {
    rect(c, "rgba(27,18,38,0.55)", 28, y, 104, 1);
  }
  for (let k = 0; k < 14; k += 1) {
    const y = FLOOR_Y + 1 + (k % 4) * 8 + (k % 3);
    rect(c, "rgba(27,18,38,0.45)", 34 + ((k * 23) % 90), y, 1, 6 + (k % 2) * 2);
  }
  // lampu depan panggung
  rect(c, INK, 28, 183, 104, 9);
  rect(c, "#2A1020", 29, 184, 102, 7);
  for (let k = 0; k < 9; k += 1) {
    rect(c, INK, 34 + k * 11, 185, 5, 5);
    rect(c, k % 2 ? "#FFD24A" : "#FFF2B0", 35 + k * 11, 186, 3, 3);
  }
  stage = e;
  return e;
}

/** Sorotan lampu: kerucut cahaya ber-dither dari bawah bingkai ke lantai, plus lingkaran cahaya di lantai. */
export function togaBeam(): HTMLCanvasElement {
  if (beam) return beam;
  const [e, c] = cv();
  const apexY = 93;
  const botY = 164;
  for (let y = apexY; y <= botY; y += 1) {
    const k = (y - apexY) / (botY - apexY);
    const hw = 4 + k * 36;
    for (let x = Math.ceil(80 - hw); x <= Math.floor(80 + hw); x += 1) {
      const edge = 1 - Math.abs(x - 80) / hw;
      const d = (0.1 + 0.26 * k) * (0.35 + 0.65 * edge);
      const thr = ((BAYER4[(y & 3) * 4 + (x & 3)] as number) + 0.5) / 16;
      if (thr < d) {
        c.fillStyle = "#FFE8A0";
        c.fillRect(x, y, 1, 1);
      }
    }
  }
  for (let dy = -9; dy <= 9; dy += 1) {
    const half = Math.round(48 * Math.sqrt(Math.max(0, 1 - (dy * dy) / 81)));
    for (let x = 80 - half; x <= 80 + half; x += 1) {
      const y = 160 + dy;
      const edge = 1 - Math.abs(x - 80) / (half + 1);
      const thr = ((BAYER4[(y & 3) * 4 + (x & 3)] as number) + 0.5) / 16;
      if (thr < 0.2 + edge * 0.4) {
        c.fillStyle = "#FFE8A0";
        c.fillRect(x, y, 1, 1);
      }
    }
  }
  beam = e;
  return e;
}

/** Balon berbayang dither dengan tali bergoyang. (x, y) = pusat badan balon. */
export function drawBalloon(c: Ctx, x: number, y: number, color: string, t: number) {
  const rx = 6;
  const ry = 8;
  const cx = Math.round(x);
  const cy = Math.round(y);
  const light = mixHex(color, "#FFFFFF", 0.5);
  const dark = mixHex(color, "#000000", 0.35);
  const inside = (px: number, py: number) => (px / (rx + 0.5)) ** 2 + (py / (ry + 0.5)) ** 2 <= 1;
  for (let py = -ry - 1; py <= ry + 1; py += 1) {
    for (let px = -rx - 1; px <= rx + 1; px += 1) {
      if (!inside(px, py)) continue;
      const edge = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1);
      if (edge) {
        c.fillStyle = INK;
      } else {
        const thr = ((BAYER4[((py + 16) & 3) * 4 + ((px + 16) & 3)] as number) + 0.5) / 16 - 0.5;
        const l = (-0.55 * px) / rx + (-0.5 * py) / ry + thr * 0.35;
        c.fillStyle = l > 0.35 ? light : l > -0.25 ? color : dark;
      }
      c.fillRect(cx + px, cy + py, 1, 1);
    }
  }
  rect(c, "#FFFFFF", cx - 3, cy - 5, 2, 2);
  rect(c, "#FFFFFF", cx - 4, cy - 3, 1, 2);
  // simpul dan tali
  rect(c, INK, cx - 1, cy + ry + 1, 3, 2);
  rect(c, dark, cx, cy + ry + 1, 1, 1);
  for (let k = 0; k < 18; k += 1) {
    const off = Math.round(Math.sin(k * 0.55 + t * 3) * (1 + k * 0.06));
    rect(c, "#FFFFFF", cx + off, cy + ry + 3 + k, 1, 1);
  }
}

/** Topi toga: papan persegi belah ketupat (melebar-menyempit saat berputar), kopiah, rumbai emas. */
export function drawCap(c: Ctx, x: number, y: number, spin: number) {
  const w = Math.round(7 + Math.abs(Math.cos(spin)) * 8);
  const cx = Math.round(x);
  const cy = Math.round(y);
  const rows = [0.25, 0.6, 1, 0.6, 0.25];
  rows.forEach((f, i) => {
    const rw = Math.max(2, Math.round(w * f));
    rect(c, INK, cx - rw - 1, cy + i - 2, rw * 2 + 2, 1);
  });
  rect(c, INK, cx - 4, cy + 3, 9, 5);
  rows.forEach((f, i) => {
    const rw = Math.max(1, Math.round(w * f));
    rect(c, i < 2 ? "#3A3A52" : "#2B2B3A", cx - rw, cy + i - 2, rw * 2, 1);
  });
  rect(c, "#22264B", cx - 3, cy + 3, 7, 4);
  rect(c, INK, cx - 1, cy - 1, 3, 2);
  rect(c, "#FFD24A", cx, cy - 1, 1, 1);
  const tx = cx + Math.round(w * 0.6);
  rect(c, "#FFD24A", cx, cy, tx - cx, 1);
  rect(c, "#FFD24A", tx, cy, 1, 5);
  rect(c, "#FFF2B0", tx - 1, cy + 5, 3, 2);
}

/** Satu balon mungil untuk penghitung (terisi bila sudah pecah). */
export function drawTally(c: Ctx, x: number, y: number, color: string, on: boolean) {
  rect(c, INK, x, y, 7, 9);
  rect(c, on ? color : "#8A7A90", x + 1, y + 1, 5, 7);
  if (on) rect(c, "#FFFFFF", x + 2, y + 2, 1, 2);
  rect(c, INK, x + 3, y + 9, 1, 2);
}
