"use client";

import { useEffect, useRef } from "react";
import type { PixelTheme } from "@/lib/pixel-themes";

/** Perkakas bersama game piksel bergaya adegan penuh (kanvas 160 x 192). */
export const W = 160;
export const H = 192;

export type Ctx = CanvasRenderingContext2D;
export type Pt = { x: number; y: number };
export type SceneOpts = { current: { onWin: () => void; theme: PixelTheme; code: readonly number[] } };
export type SceneSetup = (c: Ctx, canvas: HTMLCanvasElement, to: (e: PointerEvent) => Pt, opts: SceneOpts) => () => void;

export function rect(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function disc(c: Ctx, color: string, cx: number, cy: number, r: number) {
  c.fillStyle = color;
  for (let dy = -r; dy <= r; dy += 1) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy + 0.25));
    c.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1);
  }
}

export function sprite(c: Ctx, rows: readonly string[], x: number, y: number, s: number, colors: Record<string, string>) {
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      const color = colors[ch];
      if (color) rect(c, color, x + rx * s, y + ry * s, s, s);
    });
  });
}

/** Sprite satu warna dengan garis tepi tinta. */
export function bits(c: Ctx, rows: readonly string[], x: number, y: number, s: number, color: string, outline = true) {
  const draw = (dx: number, dy: number, fill: string) =>
    rows.forEach((row, ry) =>
      [...row].forEach((bit, rx) => {
        if (bit === "1") rect(c, fill, x + rx * s + dx, y + ry * s + dy, s, s);
      }),
    );
  if (outline) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) draw(dx, dy, "#111111");
  draw(0, 0, color);
}

export function bands(c: Ctx, colors: readonly string[], y0: number, h: number) {
  const step = h / colors.length;
  colors.forEach((color, i) => rect(c, color, 0, y0 + i * step, W, Math.ceil(step) + 1));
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
  c.font = `bold ${size}px monospace`;
  c.textAlign = "center";
  c.fillStyle = "#111111";
  c.fillText(text, x + 1, y + 1);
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
  for (const p of list) if (p.life > 0.12 || Math.floor(p.life * 30) % 2) rect(c, p.color, p.x, p.y, p.size, p.size);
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
    c.imageSmoothingEnabled = false;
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
        width={W}
        height={H}
        role="img"
        aria-label={aria}
        style={{ imageRendering: "pixelated", touchAction: "none" }}
        className="block aspect-[160/192] w-full bg-paper"
      />
      <p className="scene-cap mt-3 max-w-[270px] text-xs font-bold">{caption}</p>
    </div>
  );
}
