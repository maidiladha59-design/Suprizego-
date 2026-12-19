"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topPanggung, topPiala } from "@/components/surprise/scene-top";
import { reportStep, SceneCanvas, W, INK, topState, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/* Panggung Selamat: sorot lampu ke tiap huruf spanduk SELAMAT!        */
/* ------------------------------------------------------------------ */
const BANNER = "SELAMAT!";
const PAIRS = ["SE", "LA", "MA", "T!"] as const;
const WORDS_P = ["BANGGA", "HEBAT", "TERBAIK", "SUKSES"] as const;
const SLOT_P = ["#FF8FB8", "#5CC8FF", "#7CFFB2", "#FFD24A"] as const;
const BAL = [["#FF5C8A", 22, 96], ["#FFD24A", 56, 112], ["#5CC8FF", 112, 104], ["#7CFFB2", 140, 92], ["#A58CFF", 84, 88]] as const;
const LX = (i: number) => 19 + i * 17.4;
const LY = 66;

const setupSorot: SceneSetup = (c, canvas, to, opts) => {
  void opts;
  topState.own = true;
  const sparks: Spark[] = [];
  const lit = Array.from({ length: BANNER.length }, () => 0); // 0..1 tiap huruf
  const done = Array.from({ length: PAIRS.length }, () => false);
  const fly: { word: number; age: number }[] = [];
  let sx = 80;
  let sy = 100;
  let touched = false;
  let active = false;
  let flash = 0;
  let finished = false;
  let timer = 0;

  const place = (e: PointerEvent) => {
    const p = to(e);
    sx = clamp(p.x, 6, W - 6);
    sy = clamp(p.y, 40, 140);
  };
  const down = (e: PointerEvent) => {
    touched = true;
    active = true;
    place(e);
  };
  const move = (e: PointerEvent) => {
    if (active || e.pointerType === "mouse") {
      touched = true;
      place(e);
    }
  };
  const up = () => {
    active = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    if (!touched && !finished) {
      // lampu menyapu sendiri sampai jari menyentuh layar
      sx = 80 + 62 * Math.sin(t * 0.7);
      sy = 70 + 8 * Math.sin(t * 1.3);
    }
    if (!finished) {
      for (let i = 0; i < BANNER.length; i += 1) {
        if ((lit[i] ?? 0) >= 1) continue;
        const near = Math.hypot(sx - LX(i), sy - LY) < 14;
        lit[i] = clamp((lit[i] ?? 0) + (near ? dt * 1.7 : -dt * 0.5), 0, 1);
        if ((lit[i] ?? 0) >= 1) {
          sfx("plink", i + 1);
          burst(sparks, LX(i), LY, [SUN, "#FFFFFF", "#FF8FB8"], 8, 40, 60);
        }
      }
      PAIRS.forEach((_, k) => {
        if (done[k] || (lit[k * 2] ?? 0) < 1 || (lit[k * 2 + 1] ?? 0) < 1) return;
        done[k] = true;
        fly.push({ word: k, age: 0 });
        sfx("ting");
        burst(sparks, LX(k * 2 + 0.5), LY, [SUN, SLOT_P[k] ?? SUN, "#FFFFFF"], 20, 60, 110);
        const n = done.filter(Boolean).length;
        if (n >= PAIRS.length) {
          finished = true;
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 60, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
          }, 900);
          timer = window.setTimeout(() => opts.current.onWin(), 2600);
        } else reportStep(n, PAIRS.length);
      });
    }
    for (const f of fly) f.age += dt;

    // langit malam, tirai samping, lantai panggung
    topPanggung(c, t);
    bands(c, ["#1A0F3A", "#2E1A5C", "#4A2A7A"], 0, 150);
    for (let i = 0; i < 18; i += 1) disc(c, "rgba(255,255,255,0.6)", (i * 47 + 9) % W, 6 + ((i * 29) % 30), 0.8);
    rrect(c, "#7A1F3A", 0, 0, 12, 150, 0);
    rrect(c, "#7A1F3A", W - 12, 0, 12, 150, 0);
    rrect(c, "#A82A4A", 8, 0, 4, 150, 0);
    rrect(c, "#A82A4A", W - 12, 0, 4, 150, 0);
    // papan spanduk
    rrect(c, "#3B2358", 10, 46, W - 20, 40, 4);
    rrect(c, "#5A3A82", 10, 46, W - 20, 3, 2);
    // balon bertali
    BAL.forEach(([col, x, y], i) => {
      const sway = Math.sin(t * 1.1 + i) * 2;
      rrect(c, "rgba(255,255,255,0.5)", x + sway / 2, y + 10, 0.8, 38, 0);
      disc(c, INK, x + sway, y, 8.6);
      disc(c, col, x + sway, y, 7.6);
      rrect(c, "rgba(255,255,255,0.55)", x + sway - 3.5, y - 4.5, 2, 3, 1);
    });
    rrect(c, "#7A3A6A", 0, 148, W, 12, 0);
    rrect(c, "#9A4A82", 0, 148, W, 3, 0);
    // wisudawan di panggung
    const gx = 124 + 3 * Math.sin(t * 1.5);
    rrect(c, INK, gx - 5, 126, 10, 22, 3);
    rrect(c, "#1B1A3A", gx - 4, 128, 8, 20, 2);
    disc(c, "#F2C8A0", gx, 122, 4.6);
    rrect(c, INK, gx - 6, 116, 12, 2.6, 0);
    rrect(c, INK, gx - 3.5, 118, 7, 2.4, 0);
    rrect(c, SUN, gx + 5, 117, 1, 6, 0);
    // huruf spanduk: redup sampai tersorot
    for (let i = 0; i < BANNER.length; i += 1) {
      const k = lit[i] ?? 0;
      const cx = LX(i);
      if (k >= 1) {
        glow(c, "#FFE08A", cx, LY, 14, 0.5 + 0.2 * Math.sin(t * 5 + i));
        label(c, BANNER[i] ?? "", cx, LY + 6, SUN, 17);
      } else {
        label(c, BANNER[i] ?? "", cx, LY + 6, `rgba(255,224,138,${0.14 + k * 0.6})`, 17);
      }
    }
    // kerucut sorot dari lampu atas ke jari
    const lampX = clamp(sx * 0.6 + 32, 20, 140);
    c.save();
    c.beginPath();
    c.moveTo(lampX - 3, -14);
    c.lineTo(lampX + 3, -14);
    c.lineTo(sx + 16, sy + 8);
    c.lineTo(sx - 16, sy + 8);
    c.closePath();
    c.fillStyle = "rgba(255,244,190,0.16)";
    c.fill();
    c.restore();
    glow(c, "#FFF2B0", sx, sy, 20, 0.45);
    rrect(c, "#2A2A4A", lampX - 6, -20, 12, 7, 2);
    rrect(c, "#FFF2B0", lampX - 3, -15, 6, 2, 1);
    // penonton
    for (let i = 0; i < 9; i += 1) {
      const y = 162 + (i % 2) * 3 + Math.max(0, Math.sin(t * 2 + i)) * 1.2;
      disc(c, "#150C26", 10 + i * 17.5, y, 8);
    }
    rrect(c, "#150C26", 0, 168, W, 24, 0);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Geser jari, sorot tiap huruf", 80, 38, "#FFE08A", 6);

    // papan kata
    rrect(c, PLUM, 4, 172, W - 8, 18, 4);
    for (let i = 0; i < WORDS_P.length; i += 1) {
      const got = done[i] && !fly.some((f) => f.word === i && f.age < 0.8);
      rrect(c, got ? (SLOT_P[i] ?? SUN) : "#3B3050", 7 + i * 37.5, 175, 35, 12, 3);
      if (got) label(c, WORDS_P[i] ?? "", 24.5 + i * 37.5, 184, INK, 5.2, 33);
      else label(c, "?", 24.5 + i * 37.5, 185, "#7C6F95", 7);
    }
    for (const f of fly) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = LX(f.word * 2 + 0.5) + (24.5 + f.word * 37.5 - LX(f.word * 2 + 0.5)) * e;
      const y = LY + (181 - LY) * e - Math.sin(k * Math.PI) * 14;
      if (k < 1) label(c, WORDS_P[f.word] ?? "", x, y, "#FFFFFF", 8);
    }
    if (flash > 0) glow(c, "#FFFFFF", 80, 70, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Sorot({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game sorot panggung selamat" caption={t("Geser jari untuk menyorotkan lampu ke tiap huruf SELAMAT! Tiap dua huruf menyala, satu kata muncul.")} setup={setupSorot} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Piala Juara: gosok debu sampai piala emas berkilau                  */
/* ------------------------------------------------------------------ */
const WORDS_C = ["TEKUN", "TANGGUH", "JUARA"] as const;
const SLOT_C = ["#FF8FB8", "#5CC8FF", "#FFD24A"] as const;
const CX = 80;
const CELL = 4;
const CUP_TOP = 26;
const CUP_BOT = 116;

/** Apakah titik berada di badan piala (mangkuk, tangkai, alas). */
function inCup(x: number, y: number) {
  const dx = Math.abs(x - CX);
  if (y >= 28 && y < 78) {
    const half = 30 - Math.max(0, y - 52) * 0.85;
    return dx <= half;
  }
  if (y >= 78 && y < 98) return dx <= 6;
  if (y >= 98 && y < 116) return dx <= 24 - (116 - y) * 0.2 && y >= 100;
  return false;
}
const region = (y: number) => (y < 80 ? 0 : y < 100 ? 1 : 2);

const setupPoles: SceneSetup = (c, canvas, to, opts) => {
  void opts;
  topState.own = true;
  const sparks: Spark[] = [];
  type Cell = { x: number; y: number; dust: number; reg: number };
  const cells: Cell[] = [];
  for (let y = CUP_TOP; y < CUP_BOT; y += CELL) {
    for (let x = CX - 32; x < CX + 32; x += CELL) {
      const mx = x + CELL / 2;
      const my = y + CELL / 2;
      if (inCup(mx, my)) cells.push({ x, y, dust: 1, reg: region(my) });
    }
  }
  const total = [0, 1, 2].map((r) => cells.filter((cl) => cl.reg === r).length);
  const done = [false, false, false];
  const fly: { word: number; age: number }[] = [];
  let px = 80;
  let py = 60;
  let touched = false;
  let active = false;
  let rub = 0;
  let flash = 0;
  let finished = false;
  let timer = 0;

  const place = (e: PointerEvent) => {
    const p = to(e);
    px = clamp(p.x, 0, W);
    py = clamp(p.y, 0, 150);
  };
  const down = (e: PointerEvent) => {
    touched = true;
    active = true;
    place(e);
  };
  const move = (e: PointerEvent) => {
    if (active) place(e);
  };
  const up = () => {
    active = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    rub = Math.max(0, rub - dt);
    if (active && !finished) {
      for (const cl of cells) {
        if (cl.dust > 0 && Math.hypot(cl.x + CELL / 2 - px, cl.y + CELL / 2 - py) < 10) {
          cl.dust = Math.max(0, cl.dust - dt * 3.2);
          if (rub <= 0) {
            rub = 0.12;
            burst(sparks, px + (Math.random() - 0.5) * 10, py + (Math.random() - 0.5) * 10, ["#FFFFFF", "#FFF2B0"], 1, 20, 40);
          }
        }
      }
      for (let r = 0; r < 3; r += 1) {
        if (done[r]) continue;
        const left = cells.filter((cl) => cl.reg === r && cl.dust > 0.12).length;
        if (left > total[r]! * 0.06) continue;
        done[r] = true;
        for (const cl of cells) if (cl.reg === r) cl.dust = 0;
        fly.push({ word: r, age: 0 });
        sfx("ting");
        burst(sparks, 80, 38 + r * 30, [SUN, "#FFFFFF", SLOT_C[r] ?? SUN], 22, 60, 100);
        const n = done.filter(Boolean).length;
        if (n >= 3) {
          finished = true;
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 60, [SUN, "#FF8FB8", "#FFFFFF"], 50, 60, 170);
          }, 800);
          timer = window.setTimeout(() => opts.current.onWin(), 2500);
        } else reportStep(n, 3);
      }
    }
    for (const f of fly) f.age += dt;

    // ruang piala: langit ungu ke merah muda, sinar emas, alas
    bands(c, ["#4A1428", "#7A2A3A", "#B0583E"], 0, 150);
    const shine = done.filter(Boolean).length / 3;
    topPiala(c, t, shine);
    for (let i = 0; i < 10; i += 1) {
      c.save();
      c.beginPath();
      c.moveTo(80, 70);
      c.lineTo(80 + Math.cos(i * 0.63 + t * 0.1) * 220 - 6, 70 + Math.sin(i * 0.63 + t * 0.1) * 220);
      c.lineTo(80 + Math.cos(i * 0.63 + t * 0.1) * 220 + 6, 70 + Math.sin(i * 0.63 + t * 0.1) * 220);
      c.closePath();
      c.fillStyle = `rgba(255,232,160,${0.03 + shine * 0.08})`;
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 14; i += 1) disc(c, "rgba(255,232,160,0.7)", (i * 53 + 11) % W, 6 + ((i * 31) % 80), 0.8);
    glow(c, "#FFD24A", 80, 70, 70, 0.25 + shine * 0.4);
    rrect(c, "#3A1A2A", 0, 148, W, 12, 0);
    rrect(c, "#5A2A3A", 0, 148, W, 3, 0);
    rrect(c, "#3A2A5A", 44, 115, 72, 33, 3);
    rrect(c, "#5A4A82", 44, 115, 72, 5, 2);

    // piala emas: gagang, mangkuk, tangkai, alas
    rrect(c, "#E8A020", 42, 36, 8, 30, 4);
    rrect(c, "#E8A020", W - 50, 36, 8, 30, 4);
    rrect(c, "#7A3A9A", 46, 40, 4, 22, 2);
    rrect(c, "#7A3A9A", W - 50, 40, 4, 22, 2);
    for (let y = 28; y < 78; y += 2) {
      const half = 30 - Math.max(0, y - 52) * 0.85;
      rrect(c, y < 36 ? "#FFE680" : "#FFD24A", CX - half, y, half * 2, 2.4, 0);
    }
    rrect(c, "#FFF2B0", CX - 26, 30, 7, 30, 3);
    rrect(c, "#E8A020", CX - 6, 78, 12, 24, 0);
    rrect(c, "#FFD24A", CX - 24, 100, 48, 16, 3);
    rrect(c, "#E8A020", CX - 24, 110, 48, 6, 3);
    rrect(c, "#E5487D", CX - 5, 44, 10, 9, 3);
    disc(c, "#E5487D", CX - 2.6, 45, 3.2);
    disc(c, "#E5487D", CX + 2.6, 45, 3.2);

    // debu abu-abu di atas piala
    for (const cl of cells) {
      if (cl.dust <= 0.02) continue;
      rrect(c, `rgba(120,108,130,${0.2 + cl.dust * 0.72})`, cl.x, cl.y, CELL, CELL, 0);
    }
    if (shine > 0 || finished) {
      for (let i = 0; i < 5; i += 1) {
        const a = t * 2 + i * 1.3;
        const sx = 80 + Math.cos(a) * 34 * (0.5 + shine * 0.5);
        const sy = 70 + Math.sin(a * 1.2) * 38 * (0.5 + shine * 0.5);
        rrect(c, "rgba(255,255,255,0.85)", sx - 0.6, sy - 2.4, 1.2, 4.8, 0);
        rrect(c, "rgba(255,255,255,0.85)", sx - 2.4, sy - 0.6, 4.8, 1.2, 0);
      }
    }
    // kain gosok mengikuti jari
    if (active || !touched) {
      const kx = touched ? px : 80 + 20 * Math.sin(t * 2);
      const ky = touched ? py : 62 + 10 * Math.sin(t * 3);
      rrect(c, INK, kx - 7, ky - 5, 14, 10, 3);
      rrect(c, "#FFFFFF", kx - 6, ky - 4, 12, 8, 2);
      rrect(c, "#FFB8D4", kx - 6, ky + 1, 12, 3, 2);
    }
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Gosok piala dengan jarimu", 80, 16, "#FFE08A", 6.5);
    else if (touched && !finished && done.every((v) => !v) && t < 40) label(c, "Gosok mangkuk, tangkai, lalu alas", 80, 16, "#FFE08A", 5.5);

    // papan kata
    rrect(c, "#6A3A3A", 4, 158, W - 8, 30, 5);
    rrect(c, "#8A5A4A", 4, 158, W - 8, 4, 3);
    WORDS_C.forEach((w, i) => {
      const got = done[i] && !fly.some((f) => f.word === i && f.age < 0.8);
      rrect(c, got ? (SLOT_C[i] ?? SUN) : "#3B3050", 9 + i * 49, 165, 46, 19, 4);
      if (got) label(c, w, 32 + i * 49, 178, INK, 6.5, 42);
      else label(c, "?", 32 + i * 49, 179, "#7C6F95", 9);
    });
    for (const f of fly) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = 80 + (32 + f.word * 49 - 80) * e;
      const y = 60 + (175 - 60) * e - Math.sin(k * Math.PI) * 16;
      if (k < 1) label(c, WORDS_C[f.word] ?? "", x, y, "#FFFFFF", 9);
    }
    if (flash > 0) glow(c, "#FFFFFF", 80, 70, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Poles({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game poles piala juara" caption={t("Gosok piala berdebu dengan jarimu sampai berkilau. Tiap bagian yang bersih memunculkan satu kata.")} setup={setupPoles} onWin={onWin} theme={theme} />;
}
