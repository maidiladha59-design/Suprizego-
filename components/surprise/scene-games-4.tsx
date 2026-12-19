"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { SceneCanvas, reportStep, W, burst, drawSparks, glow, label, loop, rect, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { INTRO_GY, LEVER_BOT, LEVER_TOP, LEVER_X, PAD_X, backdrop, drawArrow, drawIntro, drawPad, drawRocketPx } from "@/components/surprise/scene-rocket-art";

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

export const setupRoket: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const r = { x: 36, y: 22, vx: 0, vy: 0, fuel: 1 };
  let stage = 0;
  let fails = 0;
  let mode: "fly" | "landed" | "crash" | "lift" = "fly";
  let holding = false;
  let started = false;
  let tx = r.x;
  let msg = "";
  let flame = 0;
  let timer = 0;
  let done = false;
  let leftover = 0;
  // adegan awal: dorong tuas ke atas untuk meluncurkan roket
  let phase: "intro" | "launch" | "play" = "intro";
  let knob = LEVER_BOT;
  let grab = 0;
  let dragging = false;
  let notch = 0;
  let launchT = 0;
  let rocketBottom = INTRO_GY - 6;
  let rocketV = 0;
  let fade = 0;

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
    if (phase !== "play") {
      const p = to(e);
      if (phase === "intro" && p.x > 96 && p.y > 70) {
        dragging = true;
        grab = knob - p.y;
        if (Math.abs(grab) > 14) grab = 0;
        knob = clamp(p.y + grab, LEVER_TOP, LEVER_BOT);
      }
      return;
    }
    holding = true;
    tx = to(e).x;
    if (!started) started = true;
    sfx("whoosh");
  };
  const move = (e: PointerEvent) => {
    if (dragging && phase === "intro") knob = clamp(to(e).y + grab, LEVER_TOP, LEVER_BOT);
    else if (holding) tx = to(e).x;
  };
  const up = () => {
    holding = false;
    dragging = false;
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
        // catatan muncul setelah mendarat; "Terbang ke planet lain" membuat roket lepas landas sendiri
        timer = window.setTimeout(() => {
          const resume = () => {
            mode = "lift";
            r.vy = 0;
            sfx("whoosh");
          };
          if (!reportStep(stage + 1, STAGES.length, resume, "Terbang ke planet lain")) resume();
        }, 1100);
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

    if (phase !== "play") {
      let shake = 0;
      let fl = 0;
      if (phase === "intro") {
        if (!dragging) knob += (LEVER_BOT - knob) * Math.min(1, dt * 7);
        const n = Math.floor(((LEVER_BOT - knob) / (LEVER_BOT - LEVER_TOP)) * 6);
        if (n > notch) sfx("tick", n);
        notch = n;
        if (knob <= LEVER_TOP + 2) {
          phase = "launch";
          dragging = false;
          knob = LEVER_TOP;
          sfx("whoosh");
        }
      } else {
        launchT += dt;
        const smoke = () => sparks.push({ x: PAD_X + (Math.random() - 0.5) * 16, y: INTRO_GY - 4, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 14, life: 0.8, max: 0.8, color: Math.random() < 0.5 ? "#C9C2D8" : "#FFD84D", size: 3, grav: 0 });
        if (launchT < 1.3) {
          shake = Math.round(Math.sin(launchT * 70));
          fl = Math.min(1, launchT / 0.6);
          if (Math.random() < 0.8) smoke();
        } else {
          rocketV += 240 * dt;
          rocketBottom -= rocketV * dt;
          fl = 1;
          if (Math.random() < 0.9) smoke();
          if (rocketBottom < -40) {
            phase = "play";
            fade = 1;
            reset();
          }
        }
      }
      if (phase !== "play") {
        drawIntro(c, { t, knob, showHint: phase === "intro" && !dragging && knob > LEVER_BOT - 3, rocketBottom, shake, flame: fl, launching: phase === "launch" });
        drawSparks(c, sparks);
        return;
      }
    }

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
    } else if (mode === "lift") {
      // lepas landas otomatis: roket naik makin cepat keluar layar, lalu muncul di planet berikutnya
      r.vy -= 170 * dt;
      r.y += r.vy * dt;
      flame = 1;
      if (Math.random() < 0.9) sparks.push({ x: r.x + (Math.random() - 0.5) * 4, y: r.y + 15, vx: (Math.random() - 0.5) * 18, vy: 40 + Math.random() * 30, life: 0.4, max: 0.4, color: Math.random() < 0.5 ? "#FFD84D" : "#FF8A2B", size: 2, grav: 0 });
      if (r.y < -30) {
        stage += 1;
        reset();
        fade = 1;
      }
    }

    // latar diam (langit ber-dither, planet, bukit, kawah) disalin dari cache
    c.drawImage(backdrop(st, stage, GROUND_Y), 0, 0);
    for (let i = 0; i < 12; i += 1) {
      if (Math.sin(t * 2.4 + i * 1.9) > 0.2) {
        const x = (i * 71 + 13) % W;
        const y = (i * 41 + 9) % (GROUND_Y - 30);
        rect(c, "#FFFFFF", x - 1, y, 3, 1);
        rect(c, "#FFFFFF", x, y - 1, 1, 3);
      }
    }
    if (st.deco === "bintang") glow(c, "#FFE680", 120, 54, 20 + Math.sin(t * 2) * 3, 0.4);

    // landasan dan bendera
    const half = (st.padW * a) / 2;
    drawPad(c, st.pad, half, GROUND_Y, t);
    if (mode === "fly") drawArrow(c, st.pad, GROUND_Y - 34 + Math.round(Math.sin(t * 4) * 2));
    label(c, "LANDASAN", st.pad, GROUND_Y + 12, "#FFFFFF", 5.5);

    if (mode !== "crash") drawRocketPx(c, r.x, r.y + BOT, clamp(r.vx / 60, -0.35, 0.35), mode === "fly" || mode === "lift" ? flame : 0, t);
    drawSparks(c, sparks);

    // papan bahan bakar (kiri) dan laju (kanan)
    rect(c, "#5CC8FF", 4, 23, 13, 72);
    rect(c, "#102040", 5, 24, 11, 70);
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
      label(c, "Tahan: mesin menyala", 82, 62, "#FFFFFF", 7);
      label(c, "Geser: arahkan roket", 82, 74, "#FFFFFF", 7);
      label(c, "Mendarat di landasan!", 82, 86, "#FFD84D", 7);
    }
    if ((mode === "landed" || mode === "crash") && msg) label(c, msg, 80, 112, mode === "landed" ? "#7CFFB2" : "#FF8F8F", 8);
    if (fade > 0) {
      c.globalAlpha = fade;
      rect(c, "#1B1226", 0, 0, W, 192);
      c.globalAlpha = 1;
      fade = Math.max(0, fade - dt * 2.2);
    }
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
  return <SceneCanvas aria="Game roket cita-cita" caption={t("Dorong tuas ke atas untuk meluncurkan roket. Lalu tahan layar untuk menyalakan mesin, geser jari untuk mengarahkan, dan daratkan pelan-pelan di landasan.")} setup={setupRoket} onWin={onWin} theme={theme} />;
}
