"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topKereta } from "@/components/surprise/scene-top-b";
import { reportStep, SceneCanvas, topState, W, H, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Kereta Pesta (desain ulang tahun): kereta tiga gerbong di atas rel, balon dan bukit bergeser di belakang.
 * Tahan layar untuk menjalankan kereta, lepas untuk mengerem. Hentikan lokomotif tepat di peron tiga stasiun;
 * tiap stasiun memberi satu kata. Kalau kelewatan, kereta mundur pelan sendiri. Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["PESTA", "KUE", "DOA"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
/** Posisi dunia (piksel) tengah peron tiap stasiun. */
const STATION = [210, 470, 730] as const;
const FX = 124; // ujung depan lokomotif di layar
const RAIL = 118;
const CAR = ["#E5487D", "#5CC8FF", "#FFB13B"] as const;
const BAL = ["#FF5C8A", "#FFD24A", "#A58CFF", "#7CFFB2"] as const;

const mod = (n: number, m: number) => ((n % m) + m) % m;

function car(c: CanvasRenderingContext2D, x: number, i: number, spin: number) {
  const y = RAIL - 24;
  rrect(c, CAR[i] ?? "#E5487D", x, y, 34, 20, 3);
  rrect(c, "rgba(0,0,0,0.15)", x, y + 15, 34, 5, 2);
  if (i === 0) {
    // lokomotif: cerobong, kabin, lampu depan
    rrect(c, PLUM, x + 3, y - 8, 7, 9, 1);
    rrect(c, PLUM, x + 22, y - 6, 12, 8, 2);
    rrect(c, "#FFF4E0", x + 24, y - 4, 8, 4, 1);
    rrect(c, "#FFF4E0", x + 12, y + 3, 8, 7, 1);
    disc(c, "#FFE680", x + 33, y + 10, 2);
  } else {
    rrect(c, "#FFF4E0", x + 4, y + 4, 11, 8, 2);
    rrect(c, "#FFF4E0", x + 19, y + 4, 11, 8, 2);
  }
  for (const wx of [x + 8, x + 26]) {
    disc(c, PLUM, wx, RAIL - 2, 4);
    disc(c, SUN, wx, RAIL - 2, 1.6);
    c.strokeStyle = SUN;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(wx - Math.cos(spin) * 3, RAIL - 2 - Math.sin(spin) * 3);
    c.lineTo(wx + Math.cos(spin) * 3, RAIL - 2 + Math.sin(spin) * 3);
    c.stroke();
  }
}

const setupKereta: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  void to;
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  let pos = (STATION[0] ?? 210) - 170;
  let v = 0;
  let holding = false;
  let found = 0;
  let open = -1;
  let openT = 0;
  let back = -1;
  let backMsg = 0;
  let puff = 0;
  let flash = 0;
  let done = false;
  let timer = 0;

  const down = () => {
    holding = true;
  };
  const up = () => {
    holding = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointerleave", up);
  canvas.addEventListener("pointercancel", up);

  const finishOpen = () => {
    const w = open;
    open = -1;
    found += 1;
    flyers.push({ word: w, age: 0 });
    sfx("ting");
    burst(sparks, 80, 100, [SUN, "#FF8FB8", "#FFFFFF"], 24, 60, 120);
    if (found >= WORDS.length) {
      done = true;
      timer = window.setTimeout(() => {
        sfx("cheer");
        flash = 1;
        burst(sparks, 80, 100, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
      }, 800);
      timer = window.setTimeout(() => opts.current.onWin(), 2400);
    } else reportStep(found, WORDS.length);
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    backMsg = Math.max(0, backMsg - dt);
    for (const f of flyers) f.age += dt;
    const target = STATION[Math.min(found, WORDS.length - 1)] ?? 210;

    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) finishOpen();
    } else if (!done) {
      if (back >= 0) {
        // kelewatan: mundur pelan ke titik sebelum peron
        v = 0;
        pos = Math.max(back, pos - 45 * dt);
        if (pos <= back) back = -1;
      } else {
        if (holding) v = Math.min(62, v + 55 * dt);
        else v = Math.max(0, v - 75 * dt);
        pos += v * dt;
        if (v < 3 && !holding && Math.abs(target - pos) <= 14) {
          v = 0;
          pos = target;
          sfx("page");
          open = found;
          openT = 1.6;
          burst(sparks, FX - 40, RAIL - 30, [SUN, "#FF8FB8", "#FFFFFF"], 14, 50, 70);
        } else if (pos > target + 18) {
          back = target - 46;
          backMsg = 1.6;
          v = 0;
        }
      }
    } else v = Math.max(0, v - 75 * dt);

    puff -= dt;
    if (v > 6 && puff <= 0) {
      puff = 0.16;
      burst(sparks, FX - 28, RAIL - 34, ["#FFFFFF", "#DDE6F5"], 2, 10, -26);
    }

    // langit, awan, balon, bukit
    topKereta(c, t);
    bands(c, ["#7AD0FF", "#C5ECFF", "#FFF0C0"], 0, 112);
    for (const [cx, cy, s] of [[30, 26, 1], [100, 44, 0.8], [150, 18, 0.9]] as const) {
      const x = mod(cx - pos * 0.08, W + 50) - 25;
      disc(c, "rgba(255,255,255,0.9)", x, cy, 7 * s);
      disc(c, "rgba(255,255,255,0.9)", x + 8 * s, cy + 2, 6 * s);
      disc(c, "rgba(255,255,255,0.9)", x - 8 * s, cy + 2, 5 * s);
    }
    BAL.forEach((col, i) => {
      const x = mod(20 + i * 46 - pos * 0.22, W + 40) - 20;
      const y = 62 + (i % 2) * 14 + Math.sin(t * 1.5 + i) * 2;
      rrect(c, "rgba(255,255,255,0.8)", x, y + 8, 0.8, 14, 0);
      rrect(c, col, x - 5, y - 7, 10, 15, 5);
      rrect(c, "rgba(255,255,255,0.55)", x - 3, y - 5, 2.4, 5, 1);
    });
    for (let x = 0; x < W; x += 2) {
      const hh = 92 + Math.sin((x + pos * 0.3) / 18) * 6 + Math.sin((x + pos * 0.3) / 7) * 2;
      rrect(c, "#58B86A", x, hh, 2, RAIL + 2 - hh, 0);
    }
    for (let x = 0; x < W; x += 2) {
      const hh = 104 + Math.sin((x + pos * 0.6) / 12 + 2) * 3;
      rrect(c, "#7AD07A", x, hh, 2, RAIL + 2 - hh, 0);
    }

    // peron stasiun
    STATION.forEach((s, i) => {
      const sx = FX + (s - pos) - 6;
      if (sx < -30 || sx > W + 30) return;
      const got = i < found;
      rrect(c, "#B98A5A", sx - 20, RAIL - 8, 40, 8, 1);
      rrect(c, "#D8AE7E", sx - 20, RAIL - 8, 40, 2, 1);
      rrect(c, PLUM, sx - 1, RAIL - 30, 2, 22, 0);
      rrect(c, got ? (SLOT[i] ?? SUN) : "#FFD24A", sx + 1, RAIL - 30, 14, 8, 1);
      glow(c, "#FFE08A", sx, RAIL - 4, 14 + Math.sin(t * 4 + i) * 1.5, got ? 0.15 : 0.3);
    });

    // rel, bantalan, tanah
    rrect(c, "#8A5A3A", 0, RAIL + 2, W, 8, 0);
    for (let i = -1; i < 12; i += 1) rrect(c, "#6A4228", i * 14 - mod(pos, 14), RAIL + 10, 6, 12, 0);
    rrect(c, "#CFD6EE", 0, RAIL, W, 3, 0);
    rrect(c, "#7AD07A", 0, RAIL + 22, W, 38, 0);
    rrect(c, "#58B86A", 0, RAIL + 22, W, 3, 0);

    // kereta: lokomotif di kanan, dua gerbong menyusul
    const spin = pos / 3.4;
    car(c, FX - 108, 2, spin);
    car(c, FX - 72, 1, spin);
    car(c, FX - 36, 0, spin);
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#6A3A3A", 4, 158, W - 8, 30, 5);
    rrect(c, "#8A5A4A", 4, 158, W - 8, 4, 3);
    WORDS.forEach((w, i) => {
      const got = i < found && !flyers.some((f) => f.word === i && f.age < 0.8);
      rrect(c, got ? (SLOT[i] ?? SUN) : "#3B3050", 9 + i * 49, 165, 46, 19, 4);
      if (got) label(c, w, 32 + i * 49, 178, INK, 6.5, 42);
      else label(c, "?", 32 + i * 49, 179, "#7C6F95", 9);
    });
    for (const f of flyers) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = 80 + (32 + f.word * 49 - 80) * e;
      const y = 90 + (175 - 90) * e - Math.sin(k * Math.PI) * 16;
      if (k < 1) label(c, WORDS[f.word] ?? "", x, y, "#FFFFFF", 9);
    }
    if (found === 0 && open < 0 && t < 12) label(c, "Tahan layar untuk jalan, lepas untuk berhenti di peron", 80, 34, "#2A1B3D", 6);
    if (backMsg > 0) label(c, "Kelewatan! Mundur pelan...", 80, 36, "#2A1B3D", 7);

    if (open >= 0) {
      const k = Math.min(1, (1.6 - openT) / 0.35);
      const e = 1 - (1 - k) ** 3;
      c.save();
      c.translate(80, 80);
      c.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
      c.translate(-80, -80);
      rrect(c, "rgba(0,0,0,0.4)", 0, 0, W, 150, 0);
      rrect(c, SUN, 28, 46, 104, 66, 8);
      rrect(c, PLUM, 31, 49, 98, 60, 6);
      label(c, "DI STASIUN", 80, 64, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 88, SLOT[open] ?? SUN, 13, 90);
      label(c, `Stasiun ${open + 1} dari ${WORDS.length}`, 80, 104, "#FFFFFF", 5.5, 90);
      c.restore();
    }
    if (flash > 0) {
      c.globalAlpha = flash * 0.35;
      c.fillStyle = "#FFFFFF";
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointerleave", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Kereta({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kereta pesta" caption={t("Tahan layar untuk menjalankan kereta, lepas untuk berhenti tepat di peron stasiun.")} setup={setupKereta} onWin={onWin} theme={theme} />;
}
