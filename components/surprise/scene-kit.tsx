"use client";

import { useContext, useEffect, useRef } from "react";
import { SceneFxContext, drawFx, type SceneFx } from "@/components/surprise/scene-fx";
import type { PixelTheme } from "@/lib/pixel-themes";
import { pixelText } from "@/components/surprise/pixel-font";

/**
 * Perkakas bersama game adegan penuh. Kanvas logis 160 x 192 digambar apa adanya (1 sel = 1 piksel nyata)
 * lalu diperbesar tanpa penghalusan, sehingga seluruh game tampil bergaya piksel 8-bit.
 */
export const W = 160;
export const H = 192;
/** Revision 150: semua game berbingkai 2:3 (160 x 240). Adegan 160 x 192 digeser turun DY px; ruang atas diperpanjang dari tepi atas adegan. */
export const DY = 48;
/** Revision 157: game yang menggambar sendiri 48 px atasnya (y -48..0) menyalakan own; extendTop berhenti menimpanya. */
/** Revision 165: `up` = jarak naik teks nama/petunjuk ke atas bingkai 2:3 (hanya bila game punya isi atas sendiri). */
export const TOPUP = 38;
export const topState = { own: false, up: 0 };
export const TH = H + DY;
/** Faktor resolusi internal kanvas: 1 = piksel asli (tidak diperhalus). */
export const Q = 1;
/** Warna tinta yang sama dengan thumbnail galeri. */
export const INK = "#1b1226";

export type Ctx = CanvasRenderingContext2D;
export type Pt = { x: number; y: number };
export type SceneOpts = { current: { onWin: () => void; theme: PixelTheme; code: readonly number[] } };
export type SceneSetup = (c: Ctx, canvas: HTMLCanvasElement, to: (e: PointerEvent) => Pt, opts: SceneOpts) => () => void;

/**
 * Kait pencapaian: game memanggil reportStep(n, total) tiap kali satu tahap selesai (bukan tahap terakhir).
 * SceneStage memasang handler yang membuka catatan. Hasil true = catatan tampil dan game harus menunggu resume.
 */
export const stepBus: { handler: ((n: number, total: number, resume?: () => void, back?: string) => boolean) | null } = { handler: null };
/** Revision 153: selama kartu kata terbuka, semua game berhenti (loop dan sentuhan) sampai pemain menekan Lanjut. */
export const pauseState = { paused: false };
export function reportStep(n: number, total: number, resume?: () => void, back?: string): boolean {
  if (!stepBus.handler) return false;
  const wrapped = () => {
    pauseState.paused = false;
    resume?.();
  };
  const shown = stepBus.handler(n, total, wrapped, back);
  if (shown) pauseState.paused = true;
  return shown;
}

/** Keterangan di bawah kanvas yang mengikuti langkah game. withName = awali dengan "Untuk {nama}". */
export const captionBus: { handler: ((text: string, withName?: boolean) => void) | null } = { handler: null };
export function setCaption(text: string, withName = false) {
  captionBus.handler?.(text, withName);
}

/** Menyiapkan kanvas piksel: ukuran internal = ukuran logis, diperbesar tanpa penghalusan. */
/** Perpanjang tepi atas adegan ke ruang kosong di atasnya (dipanggil sesudah tiap frame). */
export function extendTop(canvas: HTMLCanvasElement, c: Ctx, dy: number) {
  const q = canvas.width / W;
  if (!(q > 0)) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(canvas, 0, Math.round(dy * q), canvas.width, Math.max(1, Math.round(q)), 0, 0, canvas.width, Math.round(dy * q));
  c.restore();
}

const autoCache = new WeakMap<HTMLCanvasElement, { rgb: [number, number, number]; n: number }>();

/** Revision 167: isi atas otomatis untuk game tanpa isi atas sendiri: warna rata-rata tepi atas adegan + bintang (gelap) atau awan (terang), tanpa garis tarikan. */
export function autoTop(canvas: HTMLCanvasElement, c: Ctx, dy: number) {
  const q = canvas.width / W;
  if (!(q > 0)) return;
  let s = autoCache.get(canvas);
  if (!s) {
    s = { rgb: [30, 24, 60], n: 0 };
    autoCache.set(canvas, s);
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingEnabled = false;
  if (s.n % 10 === 3) {
    try {
      const d = c.getImageData(0, Math.round(dy * q), canvas.width, Math.max(1, Math.round(q * 2))).data;
      let r = 0, g = 0, b = 0;
      const m = d.length / 4;
      for (let i = 0; i < d.length; i += 4) {
        r += d[i] ?? 0;
        g += d[i + 1] ?? 0;
        b += d[i + 2] ?? 0;
      }
      if (m > 0) s.rgb = [Math.round(r / m), Math.round(g / m), Math.round(b / m)];
    } catch {
      /* canvas belum siap */
    }
  }
  s.n += 1;
  const [r, g, b] = s.rgb;
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const hh = Math.round(dy * q);
  const t = s.n / 60;
  c.fillStyle = `rgb(${r},${g},${b})`;
  c.fillRect(0, 0, canvas.width, hh);
  if (lum < 120) {
    for (let i = 0; i < 28; i += 1) {
      const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
      c.fillStyle = `rgba(255,255,255,${a})`;
      const sz = i % 6 === 0 ? 2 : 1;
      c.fillRect(Math.round(((i * 53 + 7) % W) * q), Math.round(((i * 31 + 4) % (dy - 3)) * q), sz * q, sz * q);
    }
  } else {
    c.fillStyle = "rgba(255,255,255,0.7)";
    for (let k = 0; k < 3; k += 1) {
      const cx = ((k * 61 + t * 3 + 40) % (W + 40)) - 20;
      const cy = 10 + k * 13;
      c.fillRect(Math.round((cx - 8) * q), Math.round(cy * q), 16 * q, 4 * q);
      c.fillRect(Math.round((cx - 4) * q), Math.round((cy - 3) * q), 9 * q, 3 * q);
    }
  }
  c.restore();
}

export function prepareHd(canvas: HTMLCanvasElement, c: Ctx, w: number, h: number, q?: number, dy = 0) {
  if (q === undefined) {
    // Resolusi mengikuti ukuran layar (kelipatan bulat dari piksel logis) agar piksel dan teks tajam, tidak blur.
    const cw = canvas.getBoundingClientRect().width;
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    q = cw > 0 ? Math.min(6, Math.max(1, Math.round((cw * dpr) / w))) : Q;
  }
  canvas.width = w * q;
  canvas.height = h * q;
  canvas.style.imageRendering = "pixelated";
  c.setTransform(q, 0, 0, q, 0, dy * q);
  c.imageSmoothingEnabled = false;
  c.lineJoin = "round";
  c.lineCap = "butt";
}

let fontCache = "";
/** Huruf tebal yang sama dengan judul situs (dibaca dari CSS), dengan cadangan. */
export function displayFont(size: number) {
  if (!fontCache && typeof document !== "undefined") {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
    fontCache = v ? `${v}, ` : "";
  }
  return `${size}px ${fontCache}"Archivo Black", Impact, "Arial Black", sans-serif`;
}

const tint = (color: string) => (color === "#111111" || color === "#111" ? INK : color);
const HEX = /^#[0-9a-f]{6}$/i;

function luma(color: string) {
  if (!HEX.test(color)) return 0;
  return 0.299 * parseInt(color.slice(1, 3), 16) + 0.587 * parseInt(color.slice(3, 5), 16) + 0.114 * parseInt(color.slice(5, 7), 16);
}

/** Warna (r, g, b) di posisi t (0..1) pada deretan warna heksa. */
function rgbAt(stops: readonly string[], t: number): [number, number, number] {
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  if (stops.length === 1) return [ch(stops[0] as string, 0), ch(stops[0] as string, 1), ch(stops[0] as string, 2)];
  const pos = Math.min(Math.max(t, 0), 1) * (stops.length - 1);
  const i = Math.min(Math.floor(pos), stops.length - 2);
  const f = pos - i;
  const a = stops[i] as string;
  const b = stops[i + 1] as string;
  return [0, 1, 2].map((k) => ch(a, k) + (ch(b, k) - ch(a, k)) * f) as [number, number, number];
}

/** Matriks Bayer 4 x 4 untuk dither berpola (gaya piksel lama). */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;

/** Lingkaran bertepi kotak-kotak (garis demi garis, tanpa anti-alias). */
function fillCircle(c: Ctx, cx: number, cy: number, r: number) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  if (r < 1) {
    c.fillRect(x, y, 1, 1);
    return;
  }
  const n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy += 1) {
    const w2 = r * r - dy * dy;
    if (w2 < 0) continue;
    const half = Math.round(Math.sqrt(w2));
    c.fillRect(x - half, y + dy, half * 2 + 1, 1);
  }
}

/** Elips bertepi kotak-kotak. */
function fillEllipse(c: Ctx, cx: number, cy: number, rx: number, ry: number) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  if (rx < 1 || ry < 1) {
    c.fillRect(x, y, Math.max(1, Math.round(rx * 2)), 1);
    return;
  }
  const n = Math.ceil(ry);
  for (let dy = -n; dy <= n; dy += 1) {
    const k = 1 - (dy * dy) / (ry * ry);
    if (k < 0) continue;
    const half = Math.round(rx * Math.sqrt(k));
    c.fillRect(x - half, y + dy, half * 2 + 1, 1);
  }
}

/** Persegi panjang tajam di kisi piksel. */
export function rect(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = tint(color);
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const rw = Math.max(Math.round(x + w) - x0, 1);
  const rh = Math.max(Math.round(y + h) - y0, 1);
  c.fillRect(x0, y0, rw, rh);
  shade(c, color, x0, y0, rw, rh, 0);
}

/** Revision 168: kilau satu baris di tepi atas dan bayangan satu baris di tepi bawah tiap objek berukuran sedang, supaya tampak bervolume (bukan datar). */
function shade(c: Ctx, color: string, x: number, y: number, w: number, h: number, n: number) {
  if (w < 5 || h < 5 || w > 100 || h > 110) return;
  const k = color.toLowerCase();
  if (k.startsWith("rgba") || k.startsWith("rgb(") || k === INK || k === "#000" || k === "#000000" || k.startsWith("#1b12") || k.startsWith("#0")) return;
  c.fillStyle = "rgba(255,255,255,0.17)";
  c.fillRect(x + n, y, w - n * 2, 1);
  c.fillStyle = "rgba(20,8,40,0.24)";
  c.fillRect(x + n, y + h - 1, w - n * 2, 1);
  if (w >= 9 && h >= 9) {
    c.fillStyle = "rgba(255,255,255,0.09)";
    c.fillRect(x, y + n + 1, 1, h - n * 2 - 2);
    c.fillStyle = "rgba(20,8,40,0.12)";
    c.fillRect(x + w - 1, y + n + 1, 1, h - n * 2 - 2);
  }
}

/** Persegi panjang dengan sudut dipotong satu atau dua piksel (gaya 8-bit). */
export function rrect(c: Ctx, color: string, x: number, y: number, w: number, h: number, r = 3) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const rw = Math.round(x + w) - x0;
  const rh = Math.round(y + h) - y0;
  if (rw <= 0 || rh <= 0) return;
  c.fillStyle = color;
  const n = Math.min(r >= 6 ? 2 : r >= 2 ? 1 : 0, Math.floor(Math.min(rw, rh) / 2));
  if (n === 0) {
    c.fillRect(x0, y0, rw, rh);
    shade(c, color, x0, y0, rw, rh, 0);
    return;
  }
  c.fillRect(x0 + n, y0, rw - n * 2, rh);
  c.fillRect(x0, y0 + n, rw, rh - n * 2);
  shade(c, color, x0, y0, rw, rh, n);
}

const gradCache = new Map<string, HTMLCanvasElement>();
/** Tingkat warna per kanal pada gradasi; makin kecil makin tampak pola dither. */
const GRAD_LEVELS = 8;

/** Gradasi vertikal ber-dither (pola kotak-kotak antar warna), dibuat sekali lalu disalin. */
function stepped(c: Ctx, stops: readonly string[], x: number, y: number, w: number, h: number) {
  const list = stops.map(tint);
  const iw = Math.max(1, Math.round(w));
  const ih = Math.max(1, Math.round(h));
  if (list.length === 0) return;
  if (!list.every((s) => HEX.test(s)) || typeof document === "undefined") {
    c.fillStyle = list[0] as string;
    c.fillRect(Math.round(x), Math.round(y), iw, ih);
    return;
  }
  const key = `${list.join(",")}|${iw}x${ih}`;
  let cv = gradCache.get(key);
  if (!cv) {
    if (gradCache.size > 40) gradCache.clear();
    cv = document.createElement("canvas");
    cv.width = iw;
    cv.height = ih;
    const g = cv.getContext("2d");
    if (!g) return;
    const img = g.createImageData(iw, ih);
    for (let yy = 0; yy < ih; yy += 1) {
      const rgb = rgbAt(list, ih > 1 ? yy / (ih - 1) : 0);
      for (let xx = 0; xx < iw; xx += 1) {
        const thr = ((BAYER4[(yy & 3) * 4 + (xx & 3)] as number) + 0.5) / 16;
        const o = (yy * iw + xx) * 4;
        for (let k = 0; k < 3; k += 1) {
          const v = ((rgb[k] as number) / 255) * (GRAD_LEVELS - 1);
          const lo = Math.floor(v);
          const q = Math.min(GRAD_LEVELS - 1, lo + (v - lo > thr ? 1 : 0));
          img.data[o + k] = Math.round((q * 255) / (GRAD_LEVELS - 1));
        }
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    gradCache.set(key, cv);
  }
  c.drawImage(cv, Math.round(x), Math.round(y));
}

/** Isi persegi dengan gradasi ber-dither dari atas ke bawah. */
export function vgrad(c: Ctx, from: string, to: string, x: number, y: number, w: number, h: number) {
  stepped(c, [from, to], x, y, w, h);
}

/** Cahaya berlapis (tiga lingkaran kotak-kotak) untuk lampu, bintang, matahari. */
export function glow(c: Ctx, color: string, cx: number, cy: number, r: number, alpha = 0.6) {
  c.save();
  c.fillStyle = color;
  [1, 0.68, 0.36].forEach((k, i) => {
    c.globalAlpha = alpha * (0.2 + i * 0.12);
    fillCircle(c, cx, cy, r * k);
  });
  c.restore();
}

/** Bayangan lonjong di lantai. */
export function shadow(c: Ctx, cx: number, cy: number, rx: number, ry: number, alpha = 0.28) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = "#000000";
  fillEllipse(c, cx, cy, rx, ry);
  c.restore();
}

/** Lingkaran piksel dengan satu kilau kecil di kiri atas. */
export function disc(c: Ctx, color: string, cx: number, cy: number, r: number) {
  const fill = tint(color);
  c.fillStyle = fill;
  fillCircle(c, cx, cy, r + 0.5);
  if (r >= 4 && luma(fill) > 90) {
    c.fillStyle = "rgba(255,255,255,0.45)";
    const k = Math.max(1, Math.round(r * 0.28));
    c.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.55), k + 1, k);
    c.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.55) + k, k, k);
  }
}

/** Sprite berwarna-warni: tiap sel digambar sebagai kotak piksel (sel berurutan digabung per baris). */
export function sprite(c: Ctx, rows: readonly string[], x: number, y: number, s: number, colors: Record<string, string>) {
  rows.forEach((row, cy) => {
    const y0 = Math.round(y + cy * s);
    const y1 = Math.round(y + (cy + 1) * s);
    let cx = 0;
    while (cx < row.length) {
      const ch = row[cx] as string;
      let end = cx + 1;
      while (end < row.length && row[end] === ch) end += 1;
      const color = colors[ch];
      if (color) {
        const x0 = Math.round(x + cx * s);
        c.fillStyle = tint(color);
        c.fillRect(x0, y0, Math.max(1, Math.round(x + end * s) - x0), Math.max(1, y1 - y0));
      }
      cx = end;
    }
  });
}

/** Sprite satu warna dengan garis tepi tinta satu piksel. */
export function bits(c: Ctx, rows: readonly string[], x: number, y: number, s: number, color: string, outline = true) {
  const cells = (dx: number, dy: number, fill: string) => {
    c.fillStyle = fill;
    rows.forEach((row, cy) => {
      let cx = 0;
      while (cx < row.length) {
        if (row[cx] !== "1") {
          cx += 1;
          continue;
        }
        let end = cx + 1;
        while (end < row.length && row[end] === "1") end += 1;
        const x0 = Math.round(x + cx * s);
        const y0 = Math.round(y + cy * s);
        c.fillRect(x0 + dx, y0 + dy, Math.max(1, Math.round(x + end * s) - x0), Math.max(1, Math.round(y + (cy + 1) * s) - y0));
        cx = end;
      }
    });
  };
  if (outline) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cells(dx, dy, INK);
  }
  cells(0, 0, tint(color));
}

/** Awan kotak-kotak dari tiga elips (lebar w, tinggi h). */
export function cloudAt(c: Ctx, color: string, x: number, y: number, w = 30, h = 8) {
  c.fillStyle = tint(color);
  fillEllipse(c, x + w * 0.5, y + h * 0.55, w * 0.5, h * 0.55);
  fillEllipse(c, x + w * 0.32, y + h * 0.1, w * 0.23, h * 0.75);
  fillEllipse(c, x + w * 0.62, y + h * 0.05, w * 0.27, h * 0.85);
}

/** Punggung bukit: tepi atas mengikuti top(x), digambar kolom demi kolom, diisi sampai bawah. */
export function ridge(c: Ctx, color: string, top: (x: number) => number, bottom: number) {
  c.fillStyle = tint(color);
  for (let x = -2; x <= W + 2; x += 1) {
    const t = Math.round(top(x));
    c.fillRect(x, t, 1, Math.max(0, Math.round(bottom) - t));
  }
}

/** Bintang lima sudut sebagai jalur (untuk piñata dan hiasan). */
export function starPath(c: Ctx, cx: number, cy: number, outer: number, inner: number) {
  c.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outer : inner;
    if (i === 0) c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.closePath();
}

/** Langit ber-dither melewati warna-warna yang diberikan. */
export function bands(c: Ctx, colors: readonly string[], y0: number, h: number) {
  stepped(c, colors, 0, y0, W, Math.ceil(h) + 1);
}

/** Angka tebal (kotak 3 x 5 sel, diperbesar sesuai skala s). */
export function digit(c: Ctx, n: number, x: number, y: number, s: number, color: string) {
  c.font = displayFont(s * 6.6);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillStyle = tint(color);
  c.fillText(String(((n % 10) + 10) % 10), x + 1.5 * s, y + 5 * s);
}

export function label(c: Ctx, text: string, x: number, y: number, color = "#FFFFFF", size = 8, width?: number) {
  if (topState.up > 0 && y >= 0 && y <= 24) y -= topState.up;
  const room = width ?? Math.max(24, Math.min(2 * x, 2 * (W - x)) - 10);
  pixelText(c, text, x, y, tint(color), size, room, INK);
}

export type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; grav: number };

export function burst(list: Spark[], x: number, y: number, colors: readonly string[], n: number, power = 70, grav = 220) {
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = power * (0.3 + Math.random() * 0.8);
    const max = 0.5 + Math.random() * 0.7;
    list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.3, life: max, max, color: colors[i % colors.length] ?? "#fff", size: Math.random() < 0.3 ? 3 : 2, grav });
  }
}

export function stepSparks(list: Spark[], dt: number) {
  for (const p of list) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.grav * dt;
    p.life -= dt;
  }
  for (let i = list.length - 1; i >= 0; i -= 1) if ((list[i]?.life ?? 0) <= 0) list.splice(i, 1);
}

/** Percikan berupa kotak piksel yang memudar. */
export function drawSparks(c: Ctx, list: readonly Spark[]) {
  for (const p of list) {
    if (p.life <= 0) continue;
    c.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
    c.fillStyle = p.color;
    const side = p.size >= 3 ? 2 : 1;
    c.fillRect(Math.round(p.x), Math.round(p.y), side, side);
    c.globalAlpha = 1;
  }
}

export function loop(step: (dt: number, t: number) => void, pausable = true): () => void {
  let raf = 0;
  let last = performance.now();
  let t = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!(pausable && pauseState.paused)) {
      t += dt;
      step(dt, t);
    }
    raf = window.requestAnimationFrame(frame);
  };
  raf = window.requestAnimationFrame(frame);
  return () => window.cancelAnimationFrame(raf);
}


/* ------------------------------------------------------------------ */
/* Lapisan suasana bersama: burung terbang, kunang-kunang, bintang jatuh */
/* digambar di kanvas terpisah di atas game, tidak menyentuh kode game.  */
/* ------------------------------------------------------------------ */
const BIRD_UP = ["X.....X", ".X...X.", "..XXX.."] as const;
const BIRD_DOWN = ["..XXX..", ".X...X.", "X.....X"] as const;
type Bird = { x: number; y: number; v: number; ph: number; wait: number; base: number };

function drawBird(a: Ctx, x: number, y: number, up: boolean, day: boolean) {
  const rows = up ? BIRD_UP : BIRD_DOWN;
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] !== "X") continue;
      a.fillStyle = "rgba(20,10,40,0.28)";
      a.fillRect(Math.round(x) + rx + 1, Math.round(y) + ry + 1, 1, 1);
      a.fillStyle = day ? "#FFFFFF" : "#DCE4FF";
      a.fillRect(Math.round(x) + rx, Math.round(y) + ry, 1, 1);
    }
  });
}

function runAmbient(canvas: HTMLCanvasElement, main: HTMLCanvasElement, fx: SceneFx | null, h: number = TH, dy = 0): () => void {
  const a = canvas.getContext("2d");
  const m = main.getContext("2d", { willReadFrequently: true });
  if (!a || !m) return () => {};
  prepareHd(canvas, a, W, h, undefined, dy);
  const birds: Bird[] = [0, 1, 2].map((i) => ({ x: -20, y: 30, v: 12, ph: i * 2, wait: i * 2.2 + 0.5, base: 30 }));
  let day = true;
  let tAmb = 0;
  let sample = 0;
  let star = { x: 0, y: 0, k: -1, wait: 6 };
  type Fz = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string };
  const fz: Fz[] = [];
  const rings: { x: number; y: number; k: number }[] = [];
  const COLS = ["#FFD84D", "#FFFFFF", "#FF8FB8", "#7CE8FF"] as const;
  let pressed = false;
  let trailWait = 0;
  let seed = 1;
  const rnd = () => {
    seed += 1;
    return hash01(seed * 3.7);
  };
  const at = (e: PointerEvent) => {
    const r = main.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * h - dy };
  };
  const spark = (x: number, y: number, n: number, power: number) => {
    for (let i = 0; i < n; i += 1) {
      const ang = rnd() * Math.PI * 2;
      const sp = power * (0.4 + rnd() * 0.8);
      fz.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 8, life: 0, max: 0.45 + rnd() * 0.35, c: COLS[Math.floor(rnd() * 4)]! });
    }
  };
  const onDown = (e: PointerEvent) => {
    pressed = true;
    const p = at(e);
    rings.push({ x: p.x, y: p.y, k: 0 });
    spark(p.x, p.y, 7, 34);
  };
  const onMove = (e: PointerEvent) => {
    if (!pressed || trailWait > 0) return;
    trailWait = 0.04;
    const p = at(e);
    spark(p.x, p.y, 1, 10);
  };
  const onUp = () => {
    pressed = false;
  };
  main.addEventListener("pointerdown", onDown);
  main.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  const raf = loop((dt, t) => {
    tAmb = t;
    sample -= dt;
    if (sample <= 0) {
      sample = 0.6;
      try {
        const q = main.width / W;
        const px = m.getImageData(Math.floor(q * 80), Math.floor(q * (4 + dy)), 1, 1).data;
        day = (px[0]! * 299 + px[1]! * 587 + px[2]! * 114) / 1000 > 105;
      } catch {
        day = true;
      }
    }
    a.clearRect(0, -dy, W, h);
    if (fx) drawFx(a, fx, t, day);
    trailWait = Math.max(0, trailWait - dt);
    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const rg = rings[i]!;
      rg.k += dt * 2.6;
      if (rg.k >= 1) {
        rings.splice(i, 1);
        continue;
      }
      const r0 = 2 + rg.k * 12;
      a.fillStyle = `rgba(255,255,255,${(1 - rg.k) * 0.8})`;
      for (let j = 0; j < 12; j += 1) {
        const an = (j / 12) * Math.PI * 2;
        a.fillRect(Math.round(rg.x + Math.cos(an) * r0), Math.round(rg.y + Math.sin(an) * r0), 1, 1);
      }
    }
    for (let i = fz.length - 1; i >= 0; i -= 1) {
      const f = fz[i]!;
      f.life += dt;
      if (f.life >= f.max) {
        fz.splice(i, 1);
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 40 * dt;
      const al = 1 - f.life / f.max;
      a.globalAlpha = al;
      a.fillStyle = f.c;
      a.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
      if (al > 0.5) {
        a.fillRect(Math.round(f.x) - 1, Math.round(f.y), 3, 1);
        a.fillRect(Math.round(f.x), Math.round(f.y) - 1, 1, 3);
      }
      a.globalAlpha = 1;
    }
    if (day) {
      birds.forEach((b, i) => {
        if (b.wait > 0) {
          b.wait -= dt;
          if (b.wait <= 0) {
            const dir = hash01(i + Math.floor(t)) > 0.5 ? 1 : -1;
            b.v = dir * (9 + hash01(i * 7 + Math.floor(t)) * 9);
            b.x = dir > 0 ? -8 : W + 8;
            b.base = 26 + hash01(i * 3 + Math.floor(t * 2)) * 46;
            b.ph = hash01(i + 5) * 6;
          }
          return;
        }
        b.x += b.v * dt;
        const y = b.base + Math.sin(t * 1.6 + b.ph) * 3;
        drawBird(a, b.x, y, Math.sin(t * 9 + b.ph) > 0, true);
        if ((b.v > 0 && b.x > W + 10) || (b.v < 0 && b.x < -10)) b.wait = 2 + hash01(i + Math.floor(t)) * 5;
      });
      for (let i = 0; i < 8; i += 1) {
        const x = (hash01(i) * W + t * (3 + hash01(i + 9) * 4)) % W;
        const y = 24 + hash01(i + 3) * 110 + Math.sin(t * 0.8 + i) * 4;
        const tw = Math.sin(t * 2.2 + i * 1.9);
        if (tw > 0.55) {
          a.fillStyle = "rgba(255,255,255,0.7)";
          a.fillRect(Math.round(x), Math.round(y), 1, 1);
          a.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
          a.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
        }
      }
    } else {
      for (let i = 0; i < 9; i += 1) {
        const x = (hash01(i + 40) * W + Math.sin(t * 0.5 + i) * 10 + W) % W;
        const y = 70 + hash01(i + 50) * 90 + Math.cos(t * 0.7 + i * 1.3) * 8;
        const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.8 + i * 2.1));
        a.fillStyle = `rgba(255,236,140,${0.14 * pulse})`;
        a.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
        a.fillStyle = `rgba(255,244,170,${0.9 * pulse})`;
        a.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      star.wait -= dt;
      if (star.k < 0 && star.wait <= 0) star = { x: 30 + hash01(Math.floor(t)) * 100, y: 22 + hash01(Math.floor(t) + 2) * 30, k: 0, wait: 0 };
      if (star.k >= 0) {
        star.k += dt * 1.6;
        for (let j = 0; j < 8; j += 1) {
          const kk = star.k - j * 0.03;
          if (kk < 0 || kk > 1) continue;
          a.fillStyle = `rgba(255,255,255,${(1 - kk) * (1 - j / 8)})`;
          a.fillRect(Math.round(star.x + kk * 40), Math.round(star.y + kk * 22), 1, 1);
        }
        if (star.k > 1.2) star = { x: 0, y: 0, k: -1, wait: 7 + hash01(Math.floor(t)) * 8 };
      }
    }
  }, false);
  void tAmb;
  return () => {
    raf();
    main.removeEventListener("pointerdown", onDown);
    main.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
}

function hash01(i: number) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

type CanvasProps = { aria: string; caption: string; setup: SceneSetup; onWin: () => void; theme: PixelTheme; code?: readonly number[]; native?: boolean };

/** Kanvas adegan: menyiapkan loop game sekali, lalu membersihkannya saat ditutup. Digambar piksel asli lalu diperbesar tanpa penghalusan. */
export function SceneCanvas({ aria, caption, setup, onWin, theme, code = [1, 4, 3], native = false }: CanvasProps) {
  const h = TH;
  const dy = native ? 0 : DY;
  const ref = useRef<HTMLCanvasElement>(null);
  const ambRef = useRef<HTMLCanvasElement>(null);
  const bloomRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<SceneFx | null>(useContext(SceneFxContext));
  const opts = useRef({ onWin, theme, code });
  useEffect(() => {
    opts.current = { onWin, theme, code };
  });
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    prepareHd(canvas, c, W, h, undefined, dy);
    pauseState.paused = false;
    topState.own = false;
    topState.up = native ? 0 : TOPUP;
    const block = (e: Event) => {
      if (pauseState.paused) e.stopImmediatePropagation();
    };
    canvas.addEventListener("pointerdown", block);
    canvas.addEventListener("pointermove", block);
    const to = (e: PointerEvent): Pt => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * h - dy };
    };
    // Revision 167: isi atas otomatis digambar lebih dulu tiap frame, sehingga teks game di atasnya tetap terlihat
    const stopExt = native ? () => {} : loop(() => {
          if (!topState.own) autoTop(canvas, c, dy);
        }, false);
    const cleanup = setup(c, canvas, to, opts);
    // Revision 168: cahaya lembut (bloom): salinan kecil adegan diperbesar halus lalu dicampur 'screen' di atas adegan
    const bl = bloomRef.current;
    const bc = bl?.getContext("2d");
    let bn = 0;
    const stopBloom = bl && bc ? loop(() => {
          bn += 1;
          if (bn % 2) return;
          try {
            bc.filter = "brightness(1.15) contrast(1.9) saturate(1.3)";
          } catch {
            /* filter tidak didukung */
          }
          bc.clearRect(0, 0, bl.width, bl.height);
          bc.drawImage(canvas, 0, 0, bl.width, bl.height);
        }, false) : () => {};
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const stopAmb = ambRef.current && !reduce ? runAmbient(ambRef.current, canvas, fxRef.current, h, dy) : () => {};
    // Revision 147: bila ukuran layar baru siap (jendela demo, animasi buka), tajamkan ulang kanvas agar tidak blur
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            const cw = canvas.getBoundingClientRect().width;
            const q = cw > 0 ? Math.min(6, Math.max(1, Math.round((cw * (window.devicePixelRatio || 1)) / W))) : 0;
            if (!q || q === Math.round(canvas.width / W)) return;
            prepareHd(canvas, c, W, h, undefined, dy);
            const amb = ambRef.current;
            const ac = amb?.getContext("2d");
            if (amb && ac) prepareHd(amb, ac, W, h, undefined, dy);
          });
    ro?.observe(canvas);
    return () => {
      pauseState.paused = false;
      topState.own = false;
      topState.up = 0;
      canvas.removeEventListener("pointerdown", block);
      canvas.removeEventListener("pointermove", block);
      ro?.disconnect();
      stopExt();
      stopBloom();
      stopAmb();
      cleanup();
    };
  }, [setup, native]);
  return (
    <div className="flex w-full flex-col items-center [&_.scene-cap]:hidden">
      <div className="relative block aspect-[160/240] w-full overflow-hidden rounded-2xl bg-paper">
        <canvas
          ref={ref}
          width={W * Q}
          height={h * Q}
          role="img"
          aria-label={aria}
          style={{ touchAction: "none", imageRendering: "pixelated" }}
          className="block size-full"
        />
        <canvas
          ref={ambRef}
          width={W * Q}
          height={h * Q}
          aria-hidden="true"
          style={{ touchAction: "none", imageRendering: "pixelated" }}
          className="pointer-events-none absolute inset-0 block size-full"
        />
        <canvas
          ref={bloomRef}
          width={40}
          height={Math.round(TH / 4)}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block size-full"
          style={{ mixBlendMode: "screen", opacity: 0.5 }}
        />
        {/* Vinyet lembut seperti thumbnail galeri */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,10,30,0.26) 100%)" }}
        />
      </div>
      <p className="scene-cap mt-3 max-w-[270px] text-xs font-bold">{caption}</p>
    </div>
  );
}
