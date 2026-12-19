"use client";

import { useEffect, useRef } from "react";
import type { PixelTheme } from "@/lib/pixel-themes";
import { gridLoops } from "@/lib/smooth-grid";
import { vectorOfRows } from "@/lib/vector-icons";

/**
 * Perkakas bersama game adegan penuh. Kanvas logis 160 x 192, digambar HD (4x) dan halus:
 * lingkaran asli, tepi berpinggir membulat, langit bergradasi, tanpa kotak piksel.
 */
export const W = 160;
export const H = 192;
/** Faktor resolusi internal kanvas (640 x 768). */
export const Q = 4;
/** Warna tinta yang sama dengan thumbnail galeri. */
export const INK = "#1b1226";

export type Ctx = CanvasRenderingContext2D;
export type Pt = { x: number; y: number };
export type SceneOpts = { current: { onWin: () => void; theme: PixelTheme; code: readonly number[] } };
export type SceneSetup = (c: Ctx, canvas: HTMLCanvasElement, to: (e: PointerEvent) => Pt, opts: SceneOpts) => () => void;

/** Menyiapkan kanvas beresolusi tinggi: ukuran internal Q kali, koordinat tetap W x H. */
export function prepareHd(canvas: HTMLCanvasElement, c: Ctx, w: number, h: number, q = Q) {
  canvas.width = w * q;
  canvas.height = h * q;
  c.setTransform(q, 0, 0, q, 0, 0);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.lineJoin = "round";
  c.lineCap = "round";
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
const snap = (v: number) => Math.round(v * Q) / Q;
const HEX = /^#[0-9a-f]{6}$/i;

function luma(color: string) {
  if (!HEX.test(color)) return 0;
  return 0.299 * parseInt(color.slice(1, 3), 16) + 0.587 * parseInt(color.slice(3, 5), 16) + 0.114 * parseInt(color.slice(5, 7), 16);
}

/** Persegi panjang halus: yang kecil dibulatkan sudutnya, yang besar dirapatkan ke kisi HD agar tanpa garis sambungan. */
export function rect(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = tint(color);
  const x0 = snap(x);
  const y0 = snap(y);
  const x1 = snap(x + w);
  const y1 = snap(y + h);
  const rw = Math.max(x1 - x0, 1 / Q);
  const rh = Math.max(y1 - y0, 1 / Q);
  if (rw <= 8 && rh <= 8) {
    c.beginPath();
    c.roundRect(x0, y0, rw, rh, Math.min(rw, rh) * 0.34);
    c.fill();
  } else {
    c.fillRect(x0, y0, rw, rh);
  }
}

/** Persegi panjang sudut membulat (anti-alias halus). */
export function rrect(c: Ctx, color: string, x: number, y: number, w: number, h: number, r = 3) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** Isi persegi dengan gradasi vertikal dari atas ke bawah. */
export function vgrad(c: Ctx, from: string, to: string, x: number, y: number, w: number, h: number) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** Cahaya lembut berbentuk lingkaran (lampu, bintang, matahari). */
export function glow(c: Ctx, color: string, cx: number, cy: number, r: number, alpha = 0.6) {
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, `${color}00`);
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** Bayangan lonjong lembut di lantai. */
export function shadow(c: Ctx, cx: number, cy: number, rx: number, ry: number, alpha = 0.28) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = "#000000";
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** Lingkaran asli dengan kilau lembut di kiri atas. */
export function disc(c: Ctx, color: string, cx: number, cy: number, r: number) {
  const fill = tint(color);
  c.fillStyle = fill;
  c.beginPath();
  c.arc(cx, cy, r + 0.5, 0, Math.PI * 2);
  c.fill();
  if (r >= 4 && luma(fill) > 90) {
    const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 0, cx - r * 0.35, cy - r * 0.4, r * 1.1);
    g.addColorStop(0, "rgba(255,255,255,0.5)");
    g.addColorStop(0.45, "rgba(255,255,255,0.1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r + 0.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(27,18,38,0.16)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(cx, cy, r, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
  }
}

/* ───── Bentuk dari kisi: kisi bit digambar sebagai satu bentuk yang dihaluskan ───── */

type Shape = { path: Path2D };

const shapeCache = new Map<string, Shape>();

/** Bentuk halus untuk sel-sel kisi yang menyala (satuan = 1 sel). */
function gridShape(lit: (cx: number, cy: number) => boolean, cols: number, rows: number): Path2D {
  const path = new Path2D();
  for (const loop of gridLoops(lit, cols, rows)) {
    loop.forEach((p, i) => (i === 0 ? path.moveTo(p[0], p[1]) : path.lineTo(p[0], p[1])));
    path.closePath();
  }
  return path;
}

function shapeOf(key: string, build: () => Path2D): Shape {
  const hit = shapeCache.get(key);
  if (hit) return hit;
  if (shapeCache.size > 400) shapeCache.clear();
  const shape = { path: build() };
  shapeCache.set(key, shape);
  return shape;
}

/** Sprite berwarna-warni sebagai bentuk halus per warna (bukan kotak piksel). */
export function sprite(c: Ctx, rows: readonly string[], x: number, y: number, s: number, colors: Record<string, string>) {
  const cols = Math.max(...rows.map((r) => r.length), 1);
  const keys = Object.keys(colors).filter((ch) => rows.some((r) => r.includes(ch)));
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = "round";
  const all = shapeOf(`u|${rows.join("/")}|${keys.join("")}`, () => gridShape((cx, cy) => keys.includes(rows[cy]?.[cx] ?? " "), cols, rows.length));
  // alas: warna utama menutup celah antar-warna
  const base = keys.reduce((best, ch) => (rows.join("").split(ch).length > rows.join("").split(best).length ? ch : best), keys[0] ?? "");
  if (base && colors[base]) {
    c.fillStyle = tint(colors[base] as string);
    c.strokeStyle = tint(colors[base] as string);
    c.lineWidth = 0.18;
    c.fill(all.path);
    c.stroke(all.path);
  }
  for (const ch of keys) {
    const color = colors[ch];
    if (!color) continue;
    const shape = shapeOf(`g|${rows.join("/")}|${ch}`, () => gridShape((cx, cy) => rows[cy]?.[cx] === ch, cols, rows.length));
    c.fillStyle = tint(color);
    c.strokeStyle = tint(color);
    c.lineWidth = 0.14;
    c.fill(shape.path);
    c.stroke(shape.path);
  }
  c.restore();
}

/** Sprite satu warna dengan garis tepi tinta, bentuknya dihaluskan. */
export function bits(c: Ctx, rows: readonly string[], x: number, y: number, s: number, color: string, outline = true) {
  const cols = Math.max(...rows.map((r) => r.length), 1);
  const vec = vectorOfRows(rows);
  const rule: CanvasFillRule = vec?.rule ?? "nonzero";
  const shape = vec
    ? shapeOf(`v|${vec.d}`, () => new Path2D(vec.d))
    : shapeOf(`b|${rows.join("/")}`, () => gridShape((cx, cy) => rows[cy]?.[cx] === "1", cols, rows.length));
  const high = vec ? 7 : rows.length;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = "round";
  if (outline) {
    c.strokeStyle = INK;
    c.lineWidth = 0.2 + 2.2 / s;
    c.stroke(shape.path);
  }
  c.fillStyle = tint(color);
  c.strokeStyle = tint(color);
  c.lineWidth = 0.1;
  c.fill(shape.path, rule);
  c.stroke(shape.path);
  // kilau lembut di bagian atas
  if (s >= 3 && luma(tint(color)) > 80) {
    c.save();
    c.clip(shape.path, rule);
    const g = c.createLinearGradient(0, 0, 0, high);
    g.addColorStop(0, "rgba(255,255,255,0.34)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(27,18,38,0.16)");
    c.fillStyle = g;
    c.fillRect(-1, -1, cols + 2, high + 2);
    c.restore();
  }
  c.restore();
}

/** Awan lembut dari tiga elips (lebar w, tinggi h). */
export function cloudAt(c: Ctx, color: string, x: number, y: number, w = 30, h = 8) {
  c.fillStyle = tint(color);
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h * 0.55, w * 0.5, h * 0.55, 0, 0, Math.PI * 2);
  c.ellipse(x + w * 0.32, y + h * 0.1, w * 0.23, h * 0.75, 0, 0, Math.PI * 2);
  c.ellipse(x + w * 0.62, y + h * 0.05, w * 0.27, h * 0.85, 0, 0, Math.PI * 2);
  c.fill();
}

/** Punggung bukit halus: tepi atas mengikuti top(x), diisi sampai bawah. */
export function ridge(c: Ctx, color: string, top: (x: number) => number, bottom: number, step = 3) {
  c.fillStyle = tint(color);
  c.beginPath();
  c.moveTo(-2, bottom);
  for (let x = -2; x <= W + 2; x += step) c.lineTo(x, top(x));
  c.lineTo(W + 2, bottom);
  c.closePath();
  c.fill();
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

/** Langit bergradasi halus melewati warna-warna yang diberikan. */
export function bands(c: Ctx, colors: readonly string[], y0: number, h: number) {
  if (colors.length === 0) return;
  const g = c.createLinearGradient(0, y0, 0, y0 + h);
  colors.forEach((color, i) => g.addColorStop(colors.length === 1 ? 0 : i / (colors.length - 1), tint(color)));
  c.fillStyle = g;
  c.fillRect(0, snap(y0), W, Math.ceil(h) + 1);
}

/** Angka tebal (kotak 3 x 5 sel, diperbesar sesuai skala s). */
export function digit(c: Ctx, n: number, x: number, y: number, s: number, color: string) {
  c.font = displayFont(s * 6.6);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillStyle = tint(color);
  c.fillText(String(((n % 10) + 10) % 10), x + 1.5 * s, y + 5 * s);
}

export function label(c: Ctx, text: string, x: number, y: number, color = "#FFFFFF", size = 8) {
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  c.font = displayFont(size);
  const room = Math.min(2 * x, 2 * (W - x)) - 6;
  const wide = c.measureText(text).width;
  const fit = wide > room && room > 20 ? size * (room / wide) : size;
  c.font = displayFont(fit);
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.4, fit * 0.32);
  c.strokeText(text, x, y);
  c.fillStyle = color;
  c.fillText(text, x, y);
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

export function drawSparks(c: Ctx, list: readonly Spark[]) {
  for (const p of list) {
    if (p.life <= 0) continue;
    c.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
    c.fillStyle = p.color;
    c.beginPath();
    c.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = Math.min(0.4, c.globalAlpha * 0.4);
    c.beginPath();
    c.arc(p.x, p.y, p.size * 1.1, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
}

export function loop(step: (dt: number, t: number) => void): () => void {
  let raf = 0;
  let last = performance.now();
  let t = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    step(dt, t);
    raf = window.requestAnimationFrame(frame);
  };
  raf = window.requestAnimationFrame(frame);
  return () => window.cancelAnimationFrame(raf);
}

type CanvasProps = { aria: string; caption: string; setup: SceneSetup; onWin: () => void; theme: PixelTheme; code?: readonly number[] };

/** Kanvas adegan: menyiapkan loop game sekali, lalu membersihkannya saat ditutup. Digambar HD, tanpa pikselasi. */
export function SceneCanvas({ aria, caption, setup, onWin, theme, code = [1, 4, 3] }: CanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const opts = useRef({ onWin, theme, code });
  useEffect(() => {
    opts.current = { onWin, theme, code };
  });
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    prepareHd(canvas, c, W, H);
    const to = (e: PointerEvent): Pt => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    return setup(c, canvas, to, opts);
  }, [setup]);
  return (
    <div className="flex w-full flex-col items-center [&_.scene-cap]:hidden">
      <div className="relative block aspect-[160/192] w-full overflow-hidden rounded-2xl bg-paper">
        <canvas
          ref={ref}
          width={W * Q}
          height={H * Q}
          role="img"
          aria-label={aria}
          style={{ touchAction: "none" }}
          className="block size-full"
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
