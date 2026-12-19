"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topRumah, topBianglala, topPiknik } from "@/components/surprise/scene-top";
import { topState, reportStep, SceneCanvas, W, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const CELLC = ["#FF8FB8", "#5CC8FF", "#7CFFB2", "#FFD24A"] as const;

/** Papan kata di bawah kanvas (y 172 sampai 190), kolom mengikuti jumlah kata. */
export function board(c: CanvasRenderingContext2D, words: readonly string[], got: (i: number) => boolean) {
  const sp = (W - 8) / words.length;
  rrect(c, PLUM, 4, 172, W - 8, 18, 4);
  words.forEach((w, i) => {
    const on = got(i);
    rrect(c, on ? (CELLC[i % 4] ?? SUN) : "#3B3050", 5.5 + i * sp, 175, sp - 3, 12, 3);
    if (on) label(c, w, 4 + sp * (i + 0.5), 184, INK, 5.2, sp - 5);
    else label(c, "?", 4 + sp * (i + 0.5), 185, "#7C6F95", 7);
  });
}

/* ------------------------------------------------------------------ */
/* Rumah Kita: susun lantai rumah dari derek, lantai terakhir beratap hati */
/* ------------------------------------------------------------------ */
const WORDS_R = ["SETIA", "HANGAT", "SELALU", "BERDUA"] as const;
const FLOOR_H = 13;
const FLOOR_W = 42;
const GROUND = 150;

const setupRumah: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  void to;
  const sparks: Spark[] = [];
  const stack: { x: number; col: string }[] = [];
  const junk: { x: number; y: number; vy: number; vx: number; col: string; age: number }[] = [];
  let phase = 0;
  let drop: { x: number; y: number; vy: number; col: string } | null = null;
  let roof = 0;
  let miss = 0;
  let flash = 0;
  let finished = false;
  let timer = 0;

  const down = () => {
    if (drop || finished) return;
    drop = { x: 80 + 46 * Math.sin(phase), y: 36, vy: 0, col: CELLC[stack.length % 4] ?? "#FF8FB8" };
    sfx("page");
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    miss = Math.max(0, miss - dt);
    if (!drop && !finished) phase += dt * (1.7 + stack.length * 0.25);
    for (const j of junk) {
      j.age += dt;
      j.vy += 400 * dt;
      j.y += j.vy * dt;
      j.x += j.vx * dt;
    }
    while (junk.length && (junk[0]?.age ?? 0) > 1.2) junk.shift();
    const baseX = stack.length ? stack[stack.length - 1]!.x : 80;
    const topY = GROUND - (stack.length + 1) * FLOOR_H;
    if (drop) {
      const d = drop;
      d.vy += 420 * dt;
      d.y += d.vy * dt;
      if (d.y >= topY) {
        if (Math.abs(d.x - baseX) <= 15) {
          stack.push({ x: d.x, col: d.col });
          drop = null;
          sfx("plink", stack.length);
          burst(sparks, d.x, topY + FLOOR_H, ["#FFFFFF", d.col, SUN], 10, 40, 80);
          const n = stack.length;
          if (n >= WORDS_R.length) {
            finished = true;
            timer = window.setTimeout(() => {
              roof = 1;
              sfx("ting");
            }, 500);
            timer = window.setTimeout(() => {
              sfx("cheer");
              flash = 1;
              burst(sparks, 80, GROUND - 60, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
            }, 1300);
            timer = window.setTimeout(() => opts.current.onWin(), 3000);
          } else reportStep(n, WORDS_R.length);
        } else {
          junk.push({ x: d.x, y: d.y, vy: -60, vx: d.x < baseX ? -40 : 40, col: d.col, age: 0 });
          drop = null;
          miss = 1.2;
          sfx("clink");
        }
      }
    }

    // langit, awan, rumput
    topRumah(c, t);
    bands(c, ["#7AB8F0", "#BFE0FF", "#F0F6FF"], 0, GROUND);
    for (const [x, y] of [[26, 30], [118, 56], [88, 18]] as const) {
      disc(c, "#FFFFFF", x, y, 6);
      disc(c, "#FFFFFF", x + 8, y + 1, 5);
      disc(c, "#FFFFFF", x - 7, y + 2, 4);
    }
    rrect(c, "#58B86A", 0, GROUND, W, 24, 0);
    rrect(c, "#7AD07A", 0, GROUND, W, 3, 0);
    // pondasi
    rrect(c, "#8A5A3A", 80 - FLOOR_W / 2 - 3, GROUND - 2, FLOOR_W + 6, 4, 1);

    // lantai tersusun dengan jendela
    stack.forEach((f, i) => {
      const y = GROUND - (i + 1) * FLOOR_H;
      rrect(c, INK, f.x - FLOOR_W / 2 - 1, y - 1, FLOOR_W + 2, FLOOR_H + 2, 1);
      rrect(c, f.col, f.x - FLOOR_W / 2, y, FLOOR_W, FLOOR_H, 1);
      for (let w = 0; w < 3; w += 1) {
        rrect(c, "#FFF4E0", f.x - FLOOR_W / 2 + 5 + w * 12, y + 3, 7, 7, 1);
        rrect(c, "#8A5A3A", f.x - FLOOR_W / 2 + 5 + w * 12, y + 8.5, 7, 1.5, 0);
      }
    });
    if (stack.length >= WORDS_R.length) {
      const lx = stack[stack.length - 1]!.x;
      const ry = GROUND - stack.length * FLOOR_H;
      const k = Math.min(1, roof);
      c.save();
      c.translate(0, -12 * (1 - k));
      c.globalAlpha = k;
      c.beginPath();
      c.moveTo(lx - 27, ry);
      c.lineTo(lx, ry - 22);
      c.lineTo(lx + 27, ry);
      c.closePath();
      c.fillStyle = "#E5487D";
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = INK;
      c.stroke();
      disc(c, "#FFFFFF", lx - 2.4, ry - 8, 2.6);
      disc(c, "#FFFFFF", lx + 2.4, ry - 8, 2.6);
      c.beginPath();
      c.moveTo(lx - 4.8, ry - 7);
      c.lineTo(lx, ry - 2);
      c.lineTo(lx + 4.8, ry - 7);
      c.closePath();
      c.fillStyle = "#FFFFFF";
      c.fill();
      c.restore();
    }
    for (const j of junk) rrect(c, j.col, j.x - FLOOR_W / 2, j.y, FLOOR_W, FLOOR_H, 1);

    // derek dengan lantai yang berayun
    if (!finished) {
      const x = drop ? drop.x : 80 + 46 * Math.sin(phase);
      if (!drop) {
        rrect(c, "#6A4A2E", x - 0.5, 0, 1, 34, 0);
        rrect(c, "#FFD24A", x - 5, 32, 10, 3, 1);
        const col = CELLC[stack.length % 4] ?? "#FF8FB8";
        rrect(c, INK, x - FLOOR_W / 2 - 1, 35, FLOOR_W + 2, FLOOR_H + 2, 1);
        rrect(c, col, x - FLOOR_W / 2, 36, FLOOR_W, FLOOR_H, 1);
        for (let w = 0; w < 3; w += 1) rrect(c, "#FFF4E0", x - FLOOR_W / 2 + 5 + w * 12, 39, 7, 7, 1);
      } else {
        rrect(c, INK, drop.x - FLOOR_W / 2 - 1, drop.y - 1, FLOOR_W + 2, FLOOR_H + 2, 1);
        rrect(c, drop.col, drop.x - FLOOR_W / 2, drop.y, FLOOR_W, FLOOR_H, 1);
      }
    }
    drawSparks(c, sparks);
    if (stack.length === 0 && !drop) label(c, "Ketuk saat lantai tepat di atas rumah", 80, 20, "#1F5FA0", 6);
    if (miss > 0) label(c, "Miring! Coba lagi", 80, 20, "#B0382A", 7);
    board(c, WORDS_R, (i) => i < stack.length);
    if (flash > 0) glow(c, "#FFFFFF", 80, 100, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Rumah({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game rumah kita" caption={t("Ketuk saat lantai tepat di atas rumah. Tiap lantai yang rapi membuka satu kata.")} setup={setupRumah} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Bianglala Berdua: ketuk saat gondola merah muda lewat peron         */
/* ------------------------------------------------------------------ */
const WORDS_B = ["BERDUA", "MALAM", "BINTANG", "SELALU"] as const;
const N_G = 8;
const WX = 80;
const WY = 64;
const WR = 46;

const setupBianglala: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  void to;
  const sparks: Spark[] = [];
  const boarded = Array.from({ length: N_G }, () => false);
  let rot = 0;
  let tgt = 0;
  let count = 0;
  let miss = 0;
  let flash = 0;
  let cool = 0;
  let finished = false;
  let timer = 0;

  const angOf = (i: number) => rot + (i / N_G) * Math.PI * 2;
  const down = () => {
    if (finished || cool > 0) return;
    cool = 0.35;
    let d = (angOf(tgt) - Math.PI / 2) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) <= 0.3) {
      boarded[tgt] = true;
      count += 1;
      const gx = WX + Math.cos(angOf(tgt)) * WR;
      const gy = WY + Math.sin(angOf(tgt)) * WR;
      sfx("plink", count);
      burst(sparks, gx, gy + 6, ["#FFFFFF", "#FF8FB8", SUN], 12, 40, 70);
      if (count >= WORDS_B.length) {
        finished = true;
        timer = window.setTimeout(() => {
          sfx("cheer");
          flash = 1;
          burst(sparks, 80, 50, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
        }, 800);
        timer = window.setTimeout(() => opts.current.onWin(), 2600);
      } else {
        const free = boarded.map((b, i) => (b ? -1 : i)).filter((i) => i >= 0);
        tgt = free[Math.floor(Math.random() * free.length)] ?? 0;
        reportStep(count, WORDS_B.length);
      }
    } else {
      miss = 1;
      sfx("clink");
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    miss = Math.max(0, miss - dt);
    cool = Math.max(0, cool - dt);
    rot += dt * (0.55 + count * 0.12) * (finished ? 0.25 : 1);

    topBianglala(c, t);
    bands(c, ["#1A1050", "#6A2A8A", "#FF8AA8"], 0, 150);
    for (let i = 0; i < 24; i += 1) disc(c, "rgba(255,255,255,0.7)", (i * 47 + 5) % W, 4 + ((i * 29) % 60), 0.8);
    disc(c, "#FFF2B0", 140, 22, 7);
    // kota jauh dan tanah
    for (let i = 0; i < 12; i += 1) {
      const h = 10 + ((i * 17) % 22);
      rrect(c, "#2A1850", i * 14, 138 - h, 13, h + 12, 0);
      if (i % 2 === 0) rrect(c, "#FFD98A", i * 14 + 4, 138 - h + 4, 3, 3, 0);
    }
    rrect(c, "#2A1038", 0, 148, W, 24, 0);
    rrect(c, "#4A2060", 0, 148, W, 3, 0);
    // tiang dan peron
    c.strokeStyle = "#FFD0E0";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(WX, WY);
    c.lineTo(WX - 30, 148);
    c.moveTo(WX, WY);
    c.lineTo(WX + 30, 148);
    c.stroke();
    rrect(c, "#8A5A4A", WX - 18, WY + WR + 14, 36, 5, 1);
    rrect(c, "#E5487D", WX - 18, WY + WR + 14, 36, 1.5, 0);
    // roda
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(WX, WY, WR, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 1;
    c.globalAlpha = 0.5;
    c.beginPath();
    c.arc(WX, WY, WR * 0.55, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
    for (let i = 0; i < N_G; i += 1) {
      const a = angOf(i);
      const gx = WX + Math.cos(a) * WR;
      const gy = WY + Math.sin(a) * WR;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(WX, WY);
      c.lineTo(gx, gy);
      c.stroke();
      const isT = i === tgt && !finished;
      const col = boarded[i] ? "#FFD24A" : isT ? "#FF5C8A" : (["#5CC8FF", "#7CFFB2", "#A58CFF", "#FF9A5C"][i % 4] ?? "#5CC8FF");
      if (isT || boarded[i]) glow(c, isT ? "#FF8FB8" : "#FFE08A", gx, gy + 6, 14, 0.55 + 0.2 * Math.sin(t * 6));
      rrect(c, INK, gx - 6.5, gy, 13, 11, 3);
      rrect(c, col, gx - 5.5, gy + 1, 11, 9, 2);
      rrect(c, "#FFF4E0", gx - 3.5, gy + 3, 7, 3.4, 1);
      if (boarded[i]) {
        disc(c, "#E5487D", gx - 1.5, gy - 4, 1.8);
        disc(c, "#E5487D", gx + 1.5, gy - 4, 1.8);
      }
    }
    disc(c, INK, WX, WY, 6);
    disc(c, "#FF5C8A", WX, WY, 5);
    drawSparks(c, sparks);
    if (count === 0 && t < 14) label(c, "Ketuk saat gondola merah muda di peron", 80, 12, "#FFE08A", 5.6);
    if (miss > 0) label(c, "Belum pas, tunggu putarannya", 80, 12, "#FFB8D4", 6);
    board(c, WORDS_B, (i) => i < count);
    if (flash > 0) glow(c, "#FFFFFF", 80, 80, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Bianglala({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game bianglala berdua" caption={t("Ketuk saat gondola merah muda tepat di peron bawah. Tiap pasangan yang naik membuka satu kata.")} setup={setupBianglala} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Piknik Senja: jaga makanan di tikar dari burung sampai matahari terbenam */
/* ------------------------------------------------------------------ */
const WORDS_K = ["SENJA", "BERDUA", "SELALU"] as const;
const ITEMS = [{ x: 52, col: "#FFB8D4" }, { x: 80, col: "#FF7A5C" }, { x: 108, col: "#FFE08A" }] as const;
const TOTAL_T = 27;

const setupPiknik: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const have = [true, true, true];
  type Bird = { x: number; y: number; target: number; carry: number; flee: boolean; away: number; vx: number };
  const birds: Bird[] = [];
  let prog = 0;
  let spawn = 1;
  let paused = false;
  let stage = 0;
  let flash = 0;
  let finished = false;
  let timer = 0;
  let touched = false;

  const down = (e: PointerEvent) => {
    touched = true;
    const p = to(e);
    let best: Bird | null = null;
    let bd = 16;
    for (const b of birds) {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
    if (best) {
      const b = best;
      if (b.carry >= 0) {
        have[b.carry] = true;
        b.carry = -1;
      }
      b.flee = true;
      b.vx = b.x < 80 ? -70 : 70;
      sfx("clink");
      burst(sparks, b.x, b.y, ["#FFFFFF", "#FFE08A"], 8, 40, 60);
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    if (!paused && !finished) {
      prog = Math.min(1, prog + dt / TOTAL_T);
      spawn -= dt;
      if (spawn <= 0 && prog < 0.96) {
        spawn = 1.9 - prog * 0.7;
        const free = have.map((h, i) => (h ? i : -1)).filter((i) => i >= 0);
        const tgt = free[Math.floor(Math.random() * free.length)];
        if (tgt !== undefined) {
          const left = Math.random() < 0.5;
          birds.push({ x: left ? -8 : W + 8, y: 20 + Math.random() * 30, target: tgt, carry: -1, flee: false, away: 0, vx: 0 });
        }
      }
      if (prog >= (stage + 1) / 3 && stage < 2) {
        stage += 1;
        sfx("ting");
        burst(sparks, 80, 60, [SUN, "#FF8FB8", "#FFFFFF"], 20, 60, 100);
        paused = true;
        const shown = reportStep(stage, WORDS_K.length, () => {
          paused = false;
        });
        if (!shown) paused = false;
      }
      if (prog >= 1 && !finished) {
        finished = true;
        stage = 3;
        birds.length = 0;
        for (let i = 0; i < 3; i += 1) have[i] = true;
        timer = window.setTimeout(() => {
          sfx("cheer");
          flash = 1;
          burst(sparks, 80, 110, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
        }, 600);
        timer = window.setTimeout(() => opts.current.onWin(), 2400);
      }
      for (const b of birds) {
        if (b.flee) {
          b.x += b.vx * dt;
          b.y -= 40 * dt;
          b.away += dt;
        } else if (b.carry >= 0) {
          b.y -= 48 * dt;
          b.x += (b.x < 80 ? -1 : 1) * 24 * dt;
          if (b.y < -10) {
            b.away = 99;
            have[b.carry] = true; // makanan dikembalikan oleh penjaga piknik
            b.carry = -1;
          }
        } else {
          const tx = ITEMS[b.target]?.x ?? 80;
          const ty = 120;
          const dx = tx - b.x;
          const dy = ty - b.y;
          const d = Math.hypot(dx, dy) || 1;
          b.x += (dx / d) * 34 * dt;
          b.y += (dy / d) * 34 * dt;
          if (d < 4 && have[b.target]) {
            have[b.target] = false;
            b.carry = b.target;
            sfx("oops");
          } else if (d < 4) b.flee = true;
        }
      }
      for (let i = birds.length - 1; i >= 0; i -= 1) {
        const b = birds[i]!;
        if (b.x < -20 || b.x > W + 20 || b.y < -14 || b.away > 8) birds.splice(i, 1);
      }
    }

    // langit senja dan matahari yang turun
    topPiknik(c, t);
    bands(c, ["#FF9A7A", "#FFC08A", "#FFE9B0"], 0, 128);
    const sy = 52 + prog * 60;
    glow(c, "#FFF2B0", 120, sy, 40, 0.5);
    disc(c, "#FFF2B0", 120, sy, 14);
    // bukit dan tikar
    rrect(c, "#4A9A50", 0, 112, W, 12, 0);
    disc(c, "#58A85A", 30, 122, 30);
    disc(c, "#78C86A", 130, 128, 34);
    rrect(c, "#78C86A", 0, 124, W, 50, 0);
    rrect(c, INK, 30, 126, 100, 26, 2);
    rrect(c, "#E5487D", 31, 127, 98, 24, 2);
    for (let i = 0; i < 6; i += 1) rrect(c, "#FFF4E0", 31 + i * 17, 127, 8, 24, 0);
    // makanan di tikar
    ITEMS.forEach((it, i) => {
      if (!have[i]) return;
      rrect(c, "#FFFFFF", it.x - 8, 139, 16, 4, 2);
      if (i === 0) {
        rrect(c, it.col, it.x - 5, 132, 10, 7, 2);
        disc(c, "#E5487D", it.x, 131, 2);
      } else if (i === 1) {
        disc(c, it.col, it.x - 2.6, 135, 3.4);
        disc(c, "#7CFFB2", it.x + 3, 136, 3);
      } else {
        rrect(c, it.col, it.x - 4, 132, 8, 8, 2);
        rrect(c, INK, it.x + 4, 134, 3, 4, 1);
      }
    });
    // pasangan di tikar
    disc(c, "#F2C8A0", 38, 128, 3.4);
    rrect(c, "#7AB2FF", 35, 131, 7, 8, 2);
    disc(c, "#F2C8A0", 122, 128, 3.4);
    rrect(c, "#FF7AA8", 119, 131, 7, 8, 2);
    // burung
    for (const b of birds) {
      const flap = Math.sin(t * 16 + b.x) > 0 ? -2.6 : 2;
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(b.x - 6, b.y + flap);
      c.lineTo(b.x, b.y + 1);
      c.lineTo(b.x + 6, b.y + flap);
      c.stroke();
      disc(c, "#5A4A6A", b.x, b.y + 1.6, 2.6);
      if (b.carry >= 0) rrect(c, ITEMS[b.carry]?.col ?? "#FFFFFF", b.x - 2.5, b.y + 4, 5, 4, 1);
    }
    drawSparks(c, sparks);
    if (!touched && prog < 0.2) label(c, "Ketuk burung yang mengincar makanan", 80, 12, "#8A3A2A", 5.8);
    // pita matahari terbenam
    rrect(c, "rgba(0,0,0,0.25)", 4, 160, W - 8, 4, 2);
    rrect(c, SUN, 4, 160, (W - 8) * prog, 4, 2);
    label(c, "Matahari terbenam", 80, 158, "#FFFFFF", 5, 90);
    rrect(c, PLUM, 4, 168, W - 8, 22, 4);
    WORDS_K.forEach((w, i) => {
      const on = i < stage;
      rrect(c, on ? (CELLC[i] ?? SUN) : "#3B3050", 7 + i * 50, 171, 47, 16, 3);
      if (on) label(c, w, 30.5 + i * 50, 183, INK, 6, 42);
      else label(c, "?", 30.5 + i * 50, 184, "#7C6F95", 8);
    });
    if (flash > 0) glow(c, "#FFFFFF", 80, 100, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Piknik({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game piknik senja" caption={t("Ketuk burung yang mengincar makanan di tikar sampai matahari terbenam. Tiap sepertiga senja membuka satu kata.")} setup={setupPiknik} onWin={onWin} theme={theme} />;
}
