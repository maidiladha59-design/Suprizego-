"use client";

import { useEffect, useRef } from "react";
import type { PixelTheme } from "@/lib/pixel-themes";

/** Perkakas bersama game piksel bergaya adegan penuh (kanvas 160 x 192). */
export const W = 160;
export const H = 192;
/** Faktor resolusi kanvas: koordinat game tetap 160 x 192, gambar dirender 4x (640 x 768) agar halus. */
export const Q = 4;

export type Ctx = CanvasRenderingContext2D;
export type Pt = { x: number; y: number };
export type SceneOpts = { current: { onWin: () => void; theme: PixelTheme; code: readonly number[] } };
export type SceneSetup = (c: Ctx, canvas: HTMLCanvasElement, to: (e: PointerEvent) => Pt, opts: SceneOpts) => () => void;

export function rect(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  const q = (v: number) => Math.round(v * Q) / Q;
  c.fillRect(q(x), q(y), Math.max(1 / Q, q(w)), Math.max(1 / Q, q(h)));
}

export function disc(c: Ctx, color: string, cx: number, cy: number, r: number) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(cx, cy, Math.max(0.2, r + 0.2), 0, Math.PI * 2);
  c.fill();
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

export function sprite(c: Ctx, rows: readonly string[], x: number, y: number, s: number, colors: Record<string, string>) {
  const r = s * 0.34;
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      const color = colors[ch];
      if (color) rrect(c, color, x + rx * s - 0.15, y + ry * s - 0.15, s + 0.3, s + 0.3, r);
    });
  });
}

/** Sprite satu warna dengan garis tepi tinta. */
export function bits(c: Ctx, rows: readonly string[], x: number, y: number, s: number, color: string, outline = true) {
  const r = s * 0.36;
  const draw = (dx: number, dy: number, fill: string, grow = 0) =>
    rows.forEach((row, ry) =>
      [...row].forEach((bit, rx) => {
        if (bit === "1") rrect(c, fill, x + rx * s + dx - grow, y + ry * s + dy - grow, s + grow * 2, s + grow * 2, r + grow);
      }),
    );
  if (outline) {
    c.save();
    c.globalAlpha = 0.22;
    draw(0.6, 1.2, "#000000", 0.3);
    c.restore();
    draw(0, 0, "#1A1226", Math.max(0.7, s * 0.22));
  }
  draw(0, 0, color, 0.12);
  if (outline && s >= 2) {
    c.save();
    c.globalAlpha = 0.3;
    rows.forEach((row, ry) => {
      const first = [...row].findIndex((b) => b === "1");
      if (first >= 0) rrect(c, "#FFFFFF", x + first * s + s * 0.1, y + ry * s + s * 0.1, s * 0.8, s * 0.35, s * 0.2);
    });
    c.restore();
  }
}

export function bands(c: Ctx, colors: readonly string[], y0: number, h: number) {
  const g = c.createLinearGradient(0, y0, 0, y0 + h);
  colors.forEach((color, i) => g.addColorStop(colors.length === 1 ? 0 : i / (colors.length - 1), color));
  c.fillStyle = g;
  c.fillRect(0, y0, W, h + 1);
}

const FONT3 = [
  "111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001",
  "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111",
];

/** Angka piksel 3 x 5 (diperbesar sesuai skala s). */
export function digit(c: Ctx, n: number, x: number, y: number, s: number, color: string) {
  const bitsRow = FONT3[((n % 10) + 10) % 10] ?? "";
  for (let i = 0; i < 15; i += 1) if (bitsRow[i] === "1") rect(c, color, x + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
}

export function label(c: Ctx, text: string, x: number, y: number, color = "#FFFFFF", size = 8) {
  c.font = `800 ${size}px ui-rounded, "Nunito", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = "center";
  c.lineJoin = "round";
  c.lineWidth = Math.max(1.6, size * 0.26);
  c.strokeStyle = "#1A1226";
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
    c.save();
    c.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
    disc(c, p.color, p.x, p.y, p.size * 0.6);
    c.restore();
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

/** Kanvas adegan: menyiapkan loop game sekali, lalu membersihkannya saat ditutup. */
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
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.setTransform(Q, 0, 0, Q, 0, 0);
    const to = (e: PointerEvent): Pt => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    return setup(c, canvas, to, opts);
  }, [setup]);
  return (
    <div className="flex w-full flex-col items-center [&_.scene-cap]:hidden">
      <canvas
        ref={ref}
        width={W * Q}
        height={H * Q}
        role="img"
        aria-label={aria}
        style={{ touchAction: "none" }}
        className="block aspect-[160/192] w-full rounded-2xl bg-paper"
      />
      <p className="scene-cap mt-3 max-w-[270px] text-xs font-bold">{caption}</p>
    </div>
  );
}
