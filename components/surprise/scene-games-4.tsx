"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { SceneCanvas, W, H, INK, bands, burst, disc, drawSparks, glow, label, loop, rect, rrect, starPath, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Roket Cita-Cita (desain wisuda): game pendaratan sungguhan. Tahan layar untuk menyalakan mesin,
 * geser jari untuk mengarahkan, lalu daratkan roket pelan-pelan tepat di landasan berbendera.
 * Tiga planet berurutan; landasan makin sempit dan gravitasi makin kuat. Gagal tiga kali di satu planet,
 * landasan dan batas kecepatan sedikit dilonggarkan supaya tidak buntu.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const GROUND_Y = 150;
const BOT = 12;
const MAX_VY = 30;
const MAX_VX = 15;

type Stage = { name: string; full: string; sky: string[]; ground: [string, string]; pad: number; padW: number; startX: number; g: number; deco: "bumi" | "cincin" | "bintang" };

const STAGES: readonly Stage[] = [
  { name: "BULAN", full: "Bulan", sky: ["#070A24", "#101444", "#1E2A72"], ground: ["#A3A3B2", "#6F6F82"], pad: 112, padW: 40, startX: 36, g: 20, deco: "bumi" },
  { name: "MARS", full: "Mars", sky: ["#1A0B2E", "#3A1650", "#7A2E5A"], ground: ["#D2693A", "#9A3F22"], pad: 46, padW: 34, startX: 124, g: 23, deco: "cincin" },
  { name: "IMPIAN", full: "Planet Impian", sky: ["#06222E", "#0B3B4F", "#1B6B7A"], ground: ["#35BBA5", "#17806F"], pad: 100, padW: 28, startX: 40, g: 26, deco: "bintang" },
];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function tri(c: Ctx, color: string, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fill();
}

function drawRocket(c: Ctx, x: number, y: number, tilt: number, flame: number, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  if (flame > 0) {
    const len = 6 + flame * 7 + Math.sin(t * 42) * 2;
    glow(c, "#FFB347", 0, 14, 13, 0.55 * flame);
    tri(c, "#FF8A2B", -3.4, 11, 3.4, 11, 0, 11 + len);
    tri(c, "#FFE680", -1.9, 11, 1.9, 11, 0, 11 + len * 0.62);
  }
  tri(c, "#E5487D", -5, 3, -10, 13, -5, 11);
  tri(c, "#E5487D", 5, 3, 10, 13, 5, 11);
  rrect(c, "#F4F1FA", -5, -9, 10, 20, 4.5);
  rect(c, "#D5CEE6", 1.8, -8, 2.6, 18);
  tri(c, "#E5487D", -5, -6.4, 5, -6.4, 0, -16);
  rect(c, "#E5487D", -5, 5.2, 10, 1.7);
  disc(c, INK, 0, -1.4, 3.4);
  disc(c, "#2B7BB3", 0, -1.4, 2.7);
  disc(c, "#8ED8FF", 0, -1.4, 1.9);
  disc(c, "#FFFFFF", -0.8, -2.2, 0.7);
  rrect(c, "#4A4060", -2.8, 10.6, 5.6, 2.2, 0.8);
  c.restore();
}

function drawDeco(c: Ctx, st: Stage, t: number) {
  if (st.deco === "bumi") {
    glow(c, "#6EC3FF", 126, 56, 22, 0.35);
    disc(c, "#3A7BD5", 126, 56, 12);
    disc(c, "#4FAE5A", 122, 53, 4.4);
    disc(c, "#4FAE5A", 130, 61, 3.4);
    disc(c, "rgba(255,255,255,0.55)", 124, 60, 2.4);
  } else if (st.deco === "cincin") {
    disc(c, "#E8B27A", 124, 56, 10);
    disc(c, "rgba(120,70,40,0.3)", 121, 58, 6);
    c.strokeStyle = "#F6D9A8";
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(124, 56, 19, 5.2, -0.35, 0, Math.PI * 2);
    c.stroke();
    disc(c, "#E8B27A", 124, 52.6, 4.6);
  } else {
    glow(c, "#FFE680", 120, 54, 26 + Math.sin(t * 2) * 2, 0.5);
    starPath(c, 120, 54, 13, 5.6);
    c.fillStyle = "#FFD84D";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.stroke();
  }
}

const setupRoket: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const r = { x: 36, y: 22, vx: 0, vy: 0, fuel: 1 };
  let stage = 0;
  let fails = 0;
  let mode: "fly" | "landed" | "crash" = "fly";
  let holding = false;
  let started = false;
  let tx = r.x;
  let msg = "";
  let flame = 0;
  let timer = 0;
  let done = false;
  let leftover = 0;

  const cur = () => STAGES[stage] ?? STAGES[0]!;
  const assist = () => 1 + Math.min(0.6, fails * 0.2);

  const reset = () => {
    const st = cur();
    r.x = st.startX;
    r.y = 22;
    r.vx = 0;
    r.vy = 0;
    r.fuel = 1;
    tx = r.x;
    mode = "fly";
    msg = "";
    flame = 0;
  };
  reset();

  const down = (e: PointerEvent) => {
    if (done) return;
    holding = true;
    tx = to(e).x;
    if (!started) started = true;
    sfx("whoosh");
  };
  const move = (e: PointerEvent) => {
    if (holding) tx = to(e).x;
  };
  const up = () => {
    holding = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", up);

  const land = () => {
    const st = cur();
    const a = assist();
    const half = (st.padW * a) / 2;
    const onPad = Math.abs(r.x - st.pad) + 4.5 <= half;
    const slow = r.vy <= MAX_VY * a;
    const straight = Math.abs(r.vx) <= MAX_VX * a;
    r.y = GROUND_Y - BOT;
    holding = false;
    if (onPad && slow && straight) {
      mode = "landed";
      msg = `Mendarat di ${st.full}!`;
      fails = 0;
      r.vx = 0;
      r.vy = 0;
      sfx("ting");
      burst(sparks, r.x, GROUND_Y - 6, ["#FFD84D", "#FF8FB8", "#5CC8FF", "#FFFFFF"], 30, 70, 160);
      if (stage >= STAGES.length - 1) {
        done = true;
        timer = window.setTimeout(() => {
          sfx("cheer");
          burst(sparks, 80, 90, ["#FFD84D", "#FF8FB8", "#5CC8FF", "#7CFFB2", "#FFFFFF"], 60, 80, 170);
        }, 700);
        leftover = window.setTimeout(() => opts.current.onWin(), 2300);
      } else {
        timer = window.setTimeout(() => {
          stage += 1;
          reset();
        }, 1500);
      }
    } else {
      mode = "crash";
      fails += 1;
      msg = !onPad ? "Meleset dari landasan!" : !slow ? "Terlalu cepat! Tahan mesinnya." : "Terlalu miring! Geser pelan.";
      sfx("oops");
      burst(sparks, r.x, GROUND_Y - 6, ["#FF8A2B", "#FFD84D", "#FFFFFF", "#FF5C5C"], 36, 90, 200);
      timer = window.setTimeout(reset, 1600);
    }
  };

  const stop = loop((dt, t) => {
    const st = cur();
    const a = assist();
    stepSparks(sparks, dt);

    if (mode === "fly") {
      const thrust = holding && r.fuel > 0;
      const ax = clamp((tx - r.x) * 7, -45, 45) - r.vx * 2.2;
      r.vx += ax * dt;
      r.vy += (st.g - (thrust ? 54 : 0)) * dt;
      if (thrust) {
        r.fuel = Math.max(0, r.fuel - 0.13 * dt);
        if (Math.random() < 0.7) sparks.push({ x: r.x + (Math.random() - 0.5) * 3, y: r.y + 15, vx: (Math.random() - 0.5) * 14, vy: 30 + Math.random() * 22, life: 0.35, max: 0.35, color: "#FFD84D", size: 2, grav: 0 });
      }
      r.x = clamp(r.x + r.vx * dt, 8, W - 8);
      r.y += r.vy * dt;
      if (r.y < 10) {
        r.y = 10;
        if (r.vy < 0) r.vy = 0;
      }
      flame = thrust ? 1 : Math.max(0, flame - dt * 6);
      if (r.y + BOT >= GROUND_Y) land();
    }

    // langit dan hiasan
    bands(c, st.sky, 0, GROUND_Y + 4);
    for (let i = 0; i < 46; i += 1) {
      const k = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      glow(c, "#FFF4E0", (i * 37) % W, (i * 23) % (GROUND_Y - 12), i % 7 === 0 ? 2.6 : 1.4, 0.25 + k * 0.5);
    }
    drawDeco(c, st, t);

    // permukaan planet
    c.fillStyle = st.ground[1];
    c.beginPath();
    c.moveTo(0, GROUND_Y + 2);
    for (let x = 0; x <= W; x += 4) c.lineTo(x, GROUND_Y - 3 - Math.abs(Math.sin(x * 0.05 + stage)) * 5);
    c.lineTo(W, GROUND_Y + 2);
    c.closePath();
    c.fill();
    const g = c.createLinearGradient(0, GROUND_Y, 0, H);
    g.addColorStop(0, st.ground[0]);
    g.addColorStop(1, st.ground[1]);
    c.fillStyle = g;
    c.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    for (let i = 0; i < 7; i += 1) {
      c.fillStyle = "rgba(27,18,38,0.22)";
      c.beginPath();
      c.ellipse(14 + ((i * 47) % 140), GROUND_Y + 12 + ((i * 17) % 24), 7 + (i % 3) * 3, 2.2 + (i % 2), 0, 0, Math.PI * 2);
      c.fill();
    }

    // landasan
    const half = (st.padW * a) / 2;
    rrect(c, "#F4F1FA", st.pad - half, GROUND_Y - 1.5, half * 2, 4.5, 1.6);
    rect(c, "#E5487D", st.pad - half, GROUND_Y - 1.5, 4, 4.5);
    rect(c, "#E5487D", st.pad + half - 4, GROUND_Y - 1.5, 4, 4.5);
    const blink = Math.sin(t * 6) > 0;
    glow(c, "#FFD84D", st.pad - half + 2, GROUND_Y - 3, blink ? 5 : 2, 0.7);
    glow(c, "#FFD84D", st.pad + half - 2, GROUND_Y - 3, blink ? 2 : 5, 0.7);
    const fx = st.pad + half - 5;
    rect(c, "#F4F1FA", fx, GROUND_Y - 21, 1, 20);
    const wave = Math.sin(t * 5) * 1.2;
    c.fillStyle = "#FF5C8A";
    c.beginPath();
    c.moveTo(fx + 1, GROUND_Y - 21);
    c.quadraticCurveTo(fx + 6, GROUND_Y - 22 + wave, fx + 11, GROUND_Y - 20);
    c.lineTo(fx + 11, GROUND_Y - 14);
    c.quadraticCurveTo(fx + 6, GROUND_Y - 16 + wave, fx + 1, GROUND_Y - 15);
    c.fill();
    if (mode === "fly") {
      const bob = Math.sin(t * 4) * 2;
      c.save();
      c.globalAlpha = 0.85;
      tri(c, "#FFD84D", st.pad - 4, GROUND_Y - 36 + bob, st.pad + 4, GROUND_Y - 36 + bob, st.pad, GROUND_Y - 29 + bob);
      c.restore();
    }
    label(c, "LANDASAN", st.pad, GROUND_Y + 12, "#FFFFFF", 5.5);

    if (mode !== "crash") drawRocket(c, r.x, r.y, clamp(r.vx / 60, -0.35, 0.35), mode === "fly" ? flame : 0, t);
    drawSparks(c, sparks);

    // papan bahan bakar (kiri) dan laju (kanan)
    rrect(c, "rgba(27,18,38,0.75)", 5, 24, 11, 70, 3);
    const lit = Math.ceil(r.fuel * 10 - 0.001);
    for (let i = 0; i < 10; i += 1) {
      const on = 9 - i < lit;
      rect(c, on ? (r.fuel < 0.3 ? "#FF5C5C" : "#7CFFB2") : "#3B3050", 8, 27 + i * 6.4, 5, 4.4);
    }
    label(c, "BBM", 10.5, 102, "#FFFFFF", 5);
    label(c, `${st.name} ${stage + 1}/${STAGES.length}`, 50, 13, "#FFFFFF", 6.5);
    rrect(c, "rgba(27,18,38,0.75)", 98, 6, 56, 13, 4);
    const maxV = MAX_VY * a;
    const fill = clamp(r.vy / (maxV * 2), 0, 1);
    rect(c, "#3B3050", 102, 10, 48, 5);
    rect(c, r.vy <= maxV ? "#7CFFB2" : "#FF5C5C", 102, 10, 48 * fill, 5);
    rect(c, "#FFFFFF", 125.6, 8.5, 0.9, 8);
    label(c, "LAJU", 126, 28, "#FFFFFF", 5);

    if (!started && mode === "fly") {
      label(c, "Tahan layar: mesin menyala", 80, 66, "#FFFFFF", 7);
      label(c, "Geser jari: roket ikut bergeser", 80, 78, "#FFFFFF", 6.5);
      label(c, "Mendarat pelan di landasan!", 80, 90, "#FFD84D", 6.5);
    }
    if (mode !== "fly" && msg) label(c, msg, 80, 112, mode === "landed" ? "#7CFFB2" : "#FF8F8F", 8);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    window.clearTimeout(leftover);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    canvas.removeEventListener("pointerleave", up);
  };
};

export function Roket({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game roket cita-cita" caption={t("Tahan layar untuk menyalakan mesin, geser jari untuk mengarahkan. Daratkan roket pelan-pelan di landasan.")} setup={setupRoket} onWin={onWin} theme={theme} />;
}
