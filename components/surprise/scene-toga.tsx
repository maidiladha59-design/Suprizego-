"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, W, burst, drawSparks, label, loop, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { chibi } from "@/components/surprise/scene-chibi";
import { FEET_Y, drawBalloon, drawCap, drawTally, togaBeam, togaStage } from "@/components/surprise/scene-toga-art";

/**
 * Hari Toga (desain wisuda): panggung bertirai merah dengan spanduk, bingkai latar, sorotan lampu, dan balon-balon
 * seperti di thumbnail. Ketuk di mana saja: wisudawan berlari ke arah ketukan lalu melempar topi toganya lurus ke atas.
 * Topi yang menyentuh balon memecahkannya. Pecahkan 3 balon, lalu topi-topi berhamburan dan penonton bersorak.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const NEED = 3;
const HAND_Y = FEET_Y - 48;
const CAP_V = -300;
const CAP_G = 420;
const COLORS = ["#5CC8FF", "#FFD24A", "#7CFFB2", "#FF9EC0"] as const;

type Balloon = { x: number; y: number; color: string; vy: number; sway: number; ph: number; wait: number };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const setupToga: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const balloons: Balloon[] = COLORS.map((color, i) => ({
    x: 40 + i * 28 + (i % 2) * 6,
    y: [128, 96, 70, 112][i] ?? 100,
    color,
    vy: 12 + i * 2,
    sway: 4 + (i % 3) * 2,
    ph: i * 1.7,
    wait: 0,
  }));
  const cap = { x: 80, y: HAND_Y, vy: 0, fly: false, spin: 0, hit: false };
  const g = { x: 80, tx: 80, throwPending: false };
  const confetti: { x: number; y: number; vx: number; vy: number; color: string }[] = [];
  let hits = 0;
  let misses = 0;
  let cheerT = 0;
  let timer = 0;
  let done = false;
  let flash = 0;
  const popped: string[] = [];

  const down = (e: PointerEvent) => {
    const p = to(e);
    if (done) return;
    g.tx = clamp(p.x, 34, W - 34);
    if (!cap.fly) g.throwPending = true;
  };
  canvas.addEventListener("pointerdown", down);

  const launch = () => {
    cap.fly = true;
    cap.hit = false;
    cap.x = g.x;
    cap.y = HAND_Y;
    cap.vy = CAP_V;
    g.throwPending = false;
    sfx("whoosh");
  };

  const respawn = (b: Balloon) => {
    b.x = 36 + Math.random() * (W - 72);
    b.y = 160;
    b.wait = 0.5;
    b.color = COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#5CC8FF";
  };

  const stop = loop((dt, t) => {
    const theme = opts.current.theme;
    cheerT = Math.max(0, cheerT - dt);
    flash = Math.max(0, flash - dt);

    // wisudawan berlari ke arah ketukan
    const dx = g.tx - g.x;
    const run = Math.abs(dx) > 1.5;
    if (run) g.x += Math.sign(dx) * Math.min(Math.abs(dx), 190 * dt);
    if (g.throwPending && !cap.fly && !done && !run) launch();

    // balon naik pelan sambil bergoyang
    for (const b of balloons) {
      if (b.wait > 0) {
        b.wait -= dt;
        continue;
      }
      b.y -= b.vy * dt;
      if (b.y < -22) respawn(b);
    }

    if (cap.fly) {
      cap.vy += CAP_G * dt;
      cap.y += cap.vy * dt;
      cap.spin += dt * 16;
      if (cap.vy > 0) cap.x += clamp(g.x - cap.x, -120 * dt, 120 * dt);
      const tolX = 9 + Math.min(8, misses * 3);
      const tolY = 11 + Math.min(6, misses * 2);
      for (const b of balloons) {
        if (done || b.wait > 0) continue;
        const bx = b.x + Math.sin(t * 1.4 + b.ph) * b.sway;
        if (Math.abs(cap.x - bx) < tolX && Math.abs(cap.y - b.y) < tolY) {
          cap.hit = true;
          hits += 1;
          popped.push(b.color);
          cheerT = 1.1;
          flash = 0.18;
          sfx("pop");
          sfx("applause", hits);
          burst(sparks, bx, b.y, [b.color, "#FFFFFF", "#FFD24A", theme.color], 26, 80, 170);
          respawn(b);
          if (hits >= NEED) {
            done = true;
            sfx("cheer");
            for (let i = 0; i < 30; i += 1) confetti.push({ x: 30 + Math.random() * 100, y: -6 - Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: 30 + Math.random() * 50, color: ["#FFD24A", "#FF9EC0", "#5CC8FF", "#7CFFB2", "#FFFFFF"][i % 5] ?? "#FFFFFF" });
            burst(sparks, 80, 60, ["#FFD24A", "#FFFFFF", "#FF8FB8", "#5CC8FF", "#7CFFB2", theme.color], 70, 120, 120);
            timer = window.setTimeout(() => opts.current.onWin(), 1800);
            break;
          }
          reportStep(hits, NEED);
        }
      }
      if (cap.vy > 0 && cap.y >= HAND_Y) {
        cap.fly = false;
        sfx("catch");
        if (!cap.hit) misses += 1;
      }
    }
    stepSparks(sparks, dt);
    for (const f of confetti) {
      f.x += (f.vx + Math.sin(t * 4 + f.y * 0.1) * 12) * dt;
      f.y += f.vy * dt;
    }

    // ── gambar ──
    c.drawImage(togaStage(), 0, 0);
    c.globalAlpha = done ? 1 : 0.8 + Math.sin(t * 3) * 0.2;
    c.drawImage(togaBeam(), 0, 0);
    c.globalAlpha = 1;

    for (const b of balloons) {
      if (b.wait > 0) continue;
      drawBalloon(c, b.x + Math.sin(t * 1.4 + b.ph) * b.sway, b.y, b.color, t);
    }

    // petunjuk arah lempar
    if (!cap.fly && !done) {
      for (let y = HAND_Y - 8; y > 40; y -= 12) if (Math.floor(t * 3 + y / 12) % 2) {
        c.fillStyle = "#FFFFFF";
        c.fillRect(Math.round(g.x), y, 1, 4);
      }
    }

    // wisudawan: topi di kepala bila belum dilempar
    const pose = cap.fly || cheerT > 0 || done ? "cheer" : run ? "walk" : "stand";
    chibi(c, g.x, FEET_Y, 2, { shirt: "#1B1A3A", pants: "#1B1A3A", hair: "#2A1B3D", hat: cap.fly ? "none" : "toga", pose, step: (t * 2.4) % 1, flip: dx < -1.5, mouth: cheerT > 0 || done ? "open" : "smile" });
    if (cap.fly) drawCap(c, cap.x, cap.y, cap.spin);

    for (const f of confetti) {
      c.fillStyle = f.color;
      c.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
    }
    if (done) {
      for (const [x, y, s] of [[44, 44, 0], [118, 58, 1.7], [82, 30, 3.1]] as const) drawCap(c, x + Math.sin(t * 2 + s) * 4, y + ((t * 40 + s * 30) % 20), t * 6 + s);
    }
    drawSparks(c, sparks);
    if (flash > 0) {
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(0, 0, W, 192);
    }

    for (let i = 0; i < NEED; i += 1) drawTally(c, 4 + i * 9, 3, popped[i] ?? "#FFFFFF", i < hits);
    if (t < 6 && hits === 0) label(c, "Ketuk! Pecahkan balon", 80, 122, "#FFFFFF", 7);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Toga({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game lempar toga" caption={t("Ketuk di bawah balon: wisudawan berlari dan melempar topinya. Pecahkan 3 balon!")} setup={setupToga} onWin={onWin} theme={theme} />;
}
