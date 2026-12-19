"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topRasi, topCincin } from "@/components/surprise/scene-top";
import { topState, reportStep, SceneCanvas, W, INK, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, vgrad, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { topBendera } from "@/components/surprise/scene-top-c";
import { topLampion } from "@/components/surprise/scene-top-d";
import { board, CELLC } from "@/components/surprise/scene-games-13";
import { chibi } from "@/components/surprise/scene-chibi";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Fx = { flash: number; t1: number; t2: number };
function advance(n: number, total: number, sparks: Spark[], x: number, y: number, fx: Fx, onWin: () => void) {
  sfx("plink", n);
  burst(sparks, x, y, [SUN, "#FFFFFF", CELLC[n % 4] ?? SUN], 14, 50, 80);
  if (n >= total) {
    fx.t1 = window.setTimeout(() => {
      sfx("cheer");
      fx.flash = 1;
      burst(sparks, 80, 70, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
    }, 700);
    fx.t2 = window.setTimeout(onWin, 2400);
  } else reportStep(n, total);
}

/* ------------------------------------------------------------------ */
/* Rasi Kita: teleskop di atap, geser lensa ke bintang sampai jadi hati   */
/* ------------------------------------------------------------------ */
const RASI_WORDS = ["KITA", "SELALU", "BERDUA", "BINTANG"] as const;
const HEART = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  const s = Math.sin(a);
  return { x: 80 + 16 * s * s * s * 1.7, y: 62 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 1.7 };
});

const setupRasi: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const lens = { x: 80, y: 110, tx: 80, ty: 110 };
  const prog = HEART.map(() => 0);
  const got = HEART.map(() => false);
  let locked = 0;
  let touched = false;
  let drag = false;
  const aim = (e: PointerEvent) => {
    const p = to(e);
    lens.tx = Math.max(24, Math.min(136, p.x));
    lens.ty = Math.max(30, Math.min(124, p.y - 10));
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    drag = true;
    aim(e);
  };
  const onMove = (e: PointerEvent) => {
    if (drag) aim(e);
  };
  const onUp = () => {
    drag = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    lens.x += (lens.tx - lens.x) * Math.min(1, dt * 7);
    lens.y += (lens.ty - lens.y) * Math.min(1, dt * 7);
    HEART.forEach((s, i) => {
      if (got[i]) return;
      if (Math.hypot(lens.x - s.x, lens.y - s.y) < 9) prog[i] = (prog[i] ?? 0) + dt / 0.45;
      else prog[i] = Math.max(0, (prog[i] ?? 0) - dt);
      if ((prog[i] ?? 0) >= 1) {
        got[i] = true;
        locked += 1;
        sfx("ting");
        burst(sparks, s.x, s.y, [SUN, "#FFFFFF", "#FF8FB8"], 8, 36, 40);
        if (locked % 2 === 0) advance(locked / 2, 4, sparks, s.x, s.y, fx, opts.current.onWin);
      }
    });

    topRasi(c, t);
    vgrad(c, "#0A0A22", "#6A3A7A", 0, 0, W, 150);
    for (let i = 0; i < 48; i += 1) disc(c, "#FFFFFF", hash(i) * W, hash(i + 9) * 120, 0.4 + (Math.sin(t * 2 + i) > 0.6 ? 0.5 : 0));
    glow(c, "#FFD8F0", 134, 24, 20, 0.3);
    disc(c, "#FFF4E0", 134, 24, 7);
    for (let i = 0; i < 12; i += 1) {
      const h = 14 + hash(i + 30) * 24;
      rrect(c, "#150F33", i * 14, 146 - h, 13, h, 0);
      if (hash(i + 60) > 0.5) rrect(c, "#FFCF80", i * 14 + 4, 146 - h + 5, 3, 3, 0);
    }
    rrect(c, "#1C1536", 0, 146, W, 26, 0);
    rrect(c, "#33284F", 0, 146, W, 2, 0);
    // bintang samar di luar lensa, garis antar bintang yang sudah terkunci
    HEART.forEach((s, i) => {
      const nx = HEART[(i + 1) % 8]!;
      if (got[i] && got[(i + 1) % 8]) {
        c.strokeStyle = "#FF9EC0";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(s.x, s.y);
        c.lineTo(nx.x, nx.y);
        c.stroke();
      }
      const near = Math.hypot(lens.x - s.x, lens.y - s.y) < 30;
      glow(c, got[i] ? SUN : "#FFFFFF", s.x, s.y, got[i] ? 9 : near ? 8 : 4, got[i] ? 0.7 : near ? 0.55 : 0.18);
      disc(c, got[i] ? SUN : "#FFFFFF", s.x, s.y, got[i] ? 2.4 : near ? 2 : 1);
      if (!got[i] && (prog[i] ?? 0) > 0) {
        c.strokeStyle = SUN;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(s.x, s.y, 5, -Math.PI / 2, -Math.PI / 2 + (prog[i] ?? 0) * Math.PI * 2);
        c.stroke();
      }
    });
    if (locked >= 8) glow(c, "#FF8FB8", 80, 66, 40, 0.25 + Math.sin(t * 4) * 0.08);
    // teleskop mengikuti lensa
    c.strokeStyle = "#8A94C4";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(44, 142);
    c.lineTo(34, 164);
    c.moveTo(44, 142);
    c.lineTo(44, 166);
    c.moveTo(44, 142);
    c.lineTo(56, 164);
    c.stroke();
    c.save();
    c.translate(44, 140);
    c.rotate(Math.atan2(lens.y - 140, lens.x - 44));
    rrect(c, "#CFD6EE", -2, -4, 34, 8, 3);
    rrect(c, "#8A94C4", 28, -5, 10, 10, 2);
    rrect(c, "#FFD84D", -4, -5, 3, 10, 1);
    c.restore();
    // lensa
    c.save();
    c.beginPath();
    c.arc(lens.x, lens.y, 22, 0, Math.PI * 2);
    c.clip();
    glow(c, "#B9A8FF", lens.x, lens.y, 24, 0.22);
    HEART.forEach((s, i) => {
      if (Math.hypot(lens.x - s.x, lens.y - s.y) < 24) {
        const k = 1 + Math.sin(t * 5 + i) * 0.1;
        disc(c, got[i] ? SUN : "#FFFFFF", lens.x + (s.x - lens.x) * 1.5, lens.y + (s.y - lens.y) * 1.5, 3 * k);
      }
    });
    c.restore();
    c.strokeStyle = "#D8B25A";
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(lens.x, lens.y, 22, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(lens.x, lens.y, 19, 3.6, 4.6);
    c.stroke();
    const happy = locked >= 8;
    chibi(c, 100, 164, 1.5, { shirt: "#FF7AA8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile" });
    chibi(c, 124, 165, 1.5, { shirt: "#7AB2FF", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", flip: true });
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Geser lensa ke bintang", 80, 12, "#FFFFFF", 5, 120);
    board(c, RASI_WORDS, (i) => locked >= (i + 1) * 2);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
  };
};
export function Teleskop({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game teleskop rasi bintang" caption={t("Geser lensa teleskop ke tiap bintang dan tahan sebentar sampai terkunci. Bintang-bintang tersambung jadi hati, tiap dua bintang membuka satu kata.")} setup={setupRasi} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Lampion Malam: jentik kelereng ke atas, nyalakan lampion bergoyang   */
/* ------------------------------------------------------------------ */
const LAMP_WORDS = ["LAMPION", "MALAM", "UNTUK", "KAMU"] as const;
const LAMP_COL = ["#FF6A6A", "#FFB84A", "#FF8FB8", "#7CD8FF"] as const;
const M0 = { x: 26, y: 146 };
const GRAV = 110;

const setupLampion: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const lit = [false, false, false, false];
  let count = 0;
  let aim: { x: number; y: number } | null = null;
  let ball: { x: number; y: number; vx: number; vy: number } | null = null;
  let rest = 0;
  let touched = false;
  const pos = (i: number, t: number) => ({ x: 28 + i * 35 + Math.sin(t * 1.3 + i * 1.7) * 6, y: 54 + (i % 2) * 16 + Math.cos(t * 1.1 + i) * 3 });
  let nowT = 0;
  const pull = (e: PointerEvent) => {
    const p = to(e);
    let dx = M0.x - p.x;
    let dy = M0.y - p.y;
    const len = Math.hypot(dx, dy);
    if (len > 34) {
      dx = (dx / len) * 34;
      dy = (dy / len) * 34;
    }
    aim = { x: dx, y: dy };
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    if (ball || count >= 4) return;
    pull(e);
  };
  const onMove = (e: PointerEvent) => {
    if (aim) pull(e);
  };
  const onUp = () => {
    if (!aim) return;
    const len = Math.hypot(aim.x, aim.y);
    if (len > 8 && !ball) {
      ball = { x: M0.x, y: M0.y, vx: aim.x * 5.5, vy: aim.y * 5.5 };
      sfx("launch");
    }
    aim = null;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);

  const stop = loop((dt, t) => {
    nowT = t;
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    if (ball) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.vy += GRAV * dt;
      for (let i = 0; i < 4; i += 1) {
        const q = pos(i, nowT);
        if (!lit[i] && Math.hypot(ball.x - q.x, ball.y - q.y - 6) < 13) {
          lit[i] = true;
          count += 1;
          sfx("ting");
          burst(sparks, q.x, q.y, [LAMP_COL[i]!, "#FFFFFF", SUN], 16, 46, 50);
          advance(count, 4, sparks, q.x, q.y, fx, opts.current.onWin);
          ball = null;
          rest = 0.4;
          break;
        }
      }
      if (ball && (ball.y > 168 || ball.x < -6 || ball.x > W + 6)) {
        ball = null;
        rest = 0.4;
        sfx("clink");
      }
    } else rest = Math.max(0, rest - dt);

    topLampion(c, t);
    vgrad(c, "#150A2A", "#7A2A58", 0, 0, W, 156);
    for (let i = 0; i < 40; i += 1) disc(c, "#FFFFFF", hash(i) * W, hash(i + 4) * 100, 0.4 + (Math.sin(t * 2 + i) > 0.7 ? 0.5 : 0));
    glow(c, "#FFE8C0", 136, 20, 18, 0.3);
    disc(c, "#FFF4E0", 136, 20, 6);
    // tali lampion
    c.strokeStyle = "#2A1B3D";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-4, 26);
    c.quadraticCurveTo(80, 52, 164, 22);
    c.stroke();
    for (let i = 0; i < 4; i += 1) {
      const q = pos(i, t);
      const col = LAMP_COL[i]!;
      c.strokeStyle = "#2A1B3D";
      c.beginPath();
      c.moveTo(28 + i * 35, 36 + Math.sin(i) * 1);
      c.lineTo(q.x, q.y - 8);
      c.stroke();
      if (lit[i]) glow(c, col, q.x, q.y + 6, 26, 0.55 + Math.sin(t * 5 + i) * 0.1);
      rrect(c, "#6A2A1A", q.x - 7, q.y - 8, 14, 3, 1);
      rrect(c, lit[i] ? col : "#6A3A4A", q.x - 9, q.y - 5, 18, 22, 8);
      if (lit[i]) rrect(c, "#FFF4C8", q.x - 4, q.y - 1, 5, 12, 3);
      else rrect(c, "#8A4A5A", q.x - 6, q.y - 2, 3, 12, 2);
      rrect(c, "#6A2A1A", q.x - 7, q.y + 17, 14, 3, 1);
      c.strokeStyle = SUN;
      c.beginPath();
      c.moveTo(q.x, q.y + 20);
      c.lineTo(q.x + Math.sin(t * 3 + i) * 2, q.y + 28);
      c.stroke();
    }
    // tanah dan tokoh
    rrect(c, "#2A1038", 0, 150, W, 22, 0);
    rrect(c, "#4A2060", 0, 150, W, 2, 0);
    for (let i = 0; i < 6; i += 1) disc(c, SUN, 14 + i * 28 + Math.sin(t + i) * 4, 130 + Math.sin(t * 1.3 + i * 2) * 8, 0.8);
    const happy = count >= 4;
    chibi(c, 14, 160, 1.6, { shirt: "#FF7AA8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", handR: happy ? undefined : { x: M0.x - 2, y: M0.y + 6 } });
    chibi(c, 120, 162, 1.4, { shirt: "#7AB2FF", pants: "#2B2B55", pose: happy ? "cheer" : "stand", flip: true });
    chibi(c, 142, 162, 1.4, { shirt: "#FFD24A", pants: "#2B2B55", pose: happy ? "cheer" : "stand", flip: true });
    // bidikan
    if (aim) {
      for (let k = 1; k <= 12; k += 1) {
        const tt = k * 0.08;
        disc(c, "rgba(255,255,255,0.6)", M0.x + aim.x * 5.5 * tt, M0.y + aim.y * 5.5 * tt + 0.5 * GRAV * tt * tt, 1);
      }
      c.strokeStyle = "rgba(255,255,255,0.5)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(M0.x + 5, M0.y);
      c.lineTo(M0.x - aim.x, M0.y - aim.y);
      c.stroke();
    }
    if (!ball && rest <= 0) {
      const ax = aim ? M0.x - aim.x : M0.x;
      const ay = aim ? M0.y - aim.y : M0.y;
      disc(c, INK, ax, ay, 4);
      disc(c, "#5CC8FF", ax, ay, 3.2);
      disc(c, "#FFFFFF", ax - 1, ay - 1, 0.9);
    }
    if (ball) {
      disc(c, INK, ball.x, ball.y, 4);
      disc(c, "#FF8FB8", ball.x, ball.y, 3.2);
      disc(c, "#FFFFFF", ball.x - 1, ball.y - 1, 0.9);
    }
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Tarik kelereng, lepas", 80, 12, "#FFFFFF", 5, 120);
    board(c, LAMP_WORDS, (i) => lit[i] === true);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
  };
};
export function Lampion({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game lampion malam" caption={t("Tarik kelereng ke belakang lalu lepas untuk menjentiknya ke atas. Kenai lampion yang bergoyang sampai menyala, tiap lampion membuka satu kata.")} setup={setupLampion} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Kotak Cincin: putar pita kotak sampai terlepas, cincin berkilau muncul  */
/* ------------------------------------------------------------------ */
const RING_WORDS = ["MAUKAH", "KAMU", "JALAN", "BERSAMAKU"] as const;
const CX = 80;
const CY = 108;
const TURN = 5.2;

const setupCincin: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  let rot = 0;
  let spin = 0;
  let count = 0;
  let last: number | null = null;
  let open = 0;
  let touched = false;
  const trail: { x: number; y: number; a: number }[] = [];
  const ang = (e: PointerEvent) => {
    const p = to(e);
    return { a: Math.atan2(p.y - CY, p.x - CX), d: Math.hypot(p.x - CX, p.y - CY), p };
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    last = ang(e).a;
  };
  const onMove = (e: PointerEvent) => {
    if (last === null || count >= 4) return;
    const q = ang(e);
    if (q.d < 12) return;
    let d = q.a - last;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    last = q.a;
    rot += Math.abs(d);
    spin += d;
    trail.push({ x: q.p.x, y: q.p.y, a: 1 });
    if (rot >= TURN * (count + 1)) {
      count += 1;
      sfx(count >= 4 ? "unlock" : "snip");
      advance(count, 4, sparks, CX, CY - 8, fx, opts.current.onWin);
    }
  };
  const onUp = () => {
    last = null;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    if (count >= 4) open = Math.min(1, open + dt * 1.2);
    for (const p of trail) p.a -= dt * 2.2;
    while (trail.length && trail[0]!.a <= 0) trail.shift();

    topCincin(c, t);
    vgrad(c, "#2A0F2A", "#A83A68", 0, 0, W, 150);
    glow(c, "#FFD0E0", CX, 96, 70, 0.3);
    for (let i = 0; i < 14; i += 1) {
      const x = hash(i) * W;
      const y = (hash(i + 5) * 150 + t * (6 + hash(i + 2) * 6)) % 150;
      glow(c, i % 2 ? "#FFD8A8" : "#FFB8D0", x, y, 6 + hash(i + 8) * 6, 0.22);
    }
    // meja bertaplak dengan dua lilin
    rrect(c, "#3A1030", 0, 134, W, 38, 0);
    rrect(c, "#5A1A48", 0, 134, W, 3, 0);
    for (const cx of [30, 130]) {
      rrect(c, "#FFF4E0", cx - 3, 120, 6, 16, 1);
      const f = 1 + Math.sin(t * 9 + cx) * 0.15;
      glow(c, "#FFC870", cx, 114, 16 * f, 0.55);
      disc(c, "#FFE08A", cx, 116, 2.6 * f);
    }
    // kotak
    rrect(c, "#000000", CX - 34, 130, 68, 5, 2);
    rrect(c, "#E5487D", CX - 32, 108, 64, 26, 4);
    rrect(c, "#C9305F", CX - 32, 126, 64, 8, 3);
    const lidY = 98 - open * 24;
    if (open > 0) {
      rrect(c, "#2A0A20", CX - 28, 108, 56, 6, 2);
      const rx = CX;
      const ry = 108 - open * 22 + Math.sin(t * 3) * 1.5;
      glow(c, "#FFFFFF", rx, ry, 22 + open * 8, 0.55);
      c.strokeStyle = SUN;
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(rx, ry + 3, 8, 4.5, 0, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = "#E8F6FF";
      c.beginPath();
      c.moveTo(rx - 4, ry - 1);
      c.lineTo(rx, ry - 8);
      c.lineTo(rx + 4, ry - 1);
      c.lineTo(rx, ry + 2);
      c.closePath();
      c.fill();
      if (Math.sin(t * 12) > 0.6) disc(c, "#FFFFFF", rx + 5, ry - 8, 1.3);
    }
    rrect(c, "#FF7AA0", CX - 34, lidY + 4, 68, 12, 4);
    rrect(c, "#FFA8C0", CX - 30, lidY + 5, 60, 2, 1);
    // pita yang tersisa: tiap putaran melepas satu lapis
    const left = 4 - count;
    for (let k = 0; k < left; k += 1) {
      const yy = 112 + k * 5;
      rrect(c, INK, CX - 33, yy - 1, 66, 5, 1);
      rrect(c, k % 2 ? "#FFD84D" : "#FFF4E0", CX - 32, yy, 64, 3, 1);
    }
    if (left > 0) {
      rrect(c, "#FFD84D", CX - 2, lidY + 3, 4, 16, 1);
      c.save();
      c.translate(CX, lidY + 2);
      c.rotate(spin * 0.5);
      for (const s of [-1, 1]) {
        c.fillStyle = "#FFD84D";
        c.beginPath();
        c.ellipse(s * 8, -3, 8, 4, s * 0.5, 0, Math.PI * 2);
        c.fill();
      }
      disc(c, "#E5A82A", 0, -2, 2.4);
      c.restore();
    }
    // jejak jari dan petunjuk lingkaran
    if (!touched || (count < 4 && rot < 2)) {
      c.strokeStyle = `rgba(255,255,255,${0.35 + Math.sin(t * 4) * 0.15})`;
      c.setLineDash([3, 4]);
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(CX, CY, 44, t, t + Math.PI * 1.6);
      c.stroke();
      c.setLineDash([]);
    }
    for (const p of trail) disc(c, `rgba(255,232,150,${Math.max(0, p.a)})`, p.x, p.y, 2);
    const happy = count >= 4;
    chibi(c, 22, 164, 1.7, { shirt: "#7AB2FF", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", handR: happy ? undefined : { x: CX - 24, y: 124 } });
    chibi(c, 138, 164, 1.7, { shirt: "#FF7AA8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", flip: true });
    for (let i = 0; i < 3; i += 1) {
      const hp = (t * 0.25 + i / 3) % 1;
      const hx = 80 + Math.sin(hp * 6 + i) * 30;
      const hy = 60 - hp * 40 + 40;
      disc(c, `rgba(255,143,184,${(1 - hp) * 0.7})`, hx, hy, 2);
    }
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Putar jari mengitari kotak", 80, 12, "#FFFFFF", 5, 130);
    board(c, RING_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
  };
};
export function Cincin({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kotak cincin" caption={t("Putar jari mengitari kotak cincin untuk melepas pita, satu lapis tiap putaran. Tiap lapis terlepas membuka satu kata, lalu tutup kotak terbuka dan cincin berkilau muncul.")} setup={setupCincin} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Lari Merah Putih: estafet bendera, ketuk cepat untuk berlari          */
/* ------------------------------------------------------------------ */
const FLAG_WORDS = ["MERDEKA", "BERSAMA", "KITA", "SELALU"] as const;
const GATE = [150, 300, 450, 600] as const;

const setupBendera: SceneSetup = (c, canvas, _to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  let x = 0;
  let spd = 0;
  let count = 0;
  let step = 0;
  let rise = 0;
  let touched = false;
  const onDown = () => {
    touched = true;
    if (count >= 4) return;
    x = Math.min(GATE[count]!, x + 11);
    spd = Math.min(1, spd + 0.35);
    sfx("tick");
    if (x >= GATE[count]!) {
      count += 1;
      sfx(count >= 4 ? "applause" : "note");
      advance(count, 4, sparks, 70, 120, fx, opts.current.onWin);
    }
  };
  canvas.addEventListener("pointerdown", onDown);

  const flag = (fx0: number, fy: number, w: number, h: number, t: number) => {
    c.fillStyle = "#C8102E";
    c.beginPath();
    c.moveTo(fx0, fy);
    for (let i = 0; i <= 8; i += 1) c.lineTo(fx0 + (w * i) / 8, fy + Math.sin(t * 6 + i * 0.8) * 2 * (i / 8));
    for (let i = 8; i >= 0; i -= 1) c.lineTo(fx0 + (w * i) / 8, fy + h / 2 + Math.sin(t * 6 + i * 0.8) * 2 * (i / 8));
    c.closePath();
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(fx0, fy + h / 2);
    for (let i = 0; i <= 8; i += 1) c.lineTo(fx0 + (w * i) / 8, fy + h / 2 + Math.sin(t * 6 + i * 0.8) * 2 * (i / 8));
    for (let i = 8; i >= 0; i -= 1) c.lineTo(fx0 + (w * i) / 8, fy + h + Math.sin(t * 6 + i * 0.8) * 2 * (i / 8));
    c.closePath();
    c.fill();
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    spd = Math.max(0, spd - dt * 1.4);
    step += spd * dt * 3;
    if (count >= 4) rise = Math.min(1, rise + dt * 0.6);
    const cam = x - 46;

    topBendera(c, t);
    vgrad(c, "#BFE6FF", "#FFF4F0", 0, 0, W, 150);
    glow(c, "#FFF4C0", 130, 26, 22, 0.5);
    disc(c, "#FFE9A0", 130, 26, 9);
    for (let i = 0; i < 4; i += 1) {
      const cxp = (((i * 70 - cam * 0.2) % 240) + 240) % 240 - 40;
      rrect(c, "#FFFFFF", cxp, 24 + i * 12, 36, 8, 4);
      rrect(c, "#FFFFFF", cxp + 8, 20 + i * 12, 20, 8, 4);
    }
    for (let i = 0; i < 5; i += 1) {
      const hx = (((i * 60 - cam * 0.45) % 300) + 300) % 300 - 60;
      disc(c, "#78C86A", hx + 30, 140, 34);
    }
    rrect(c, "#58A85A", 0, 134, W, 20, 0);
    rrect(c, "#C8B8A0", 0, 146, W, 26, 0);
    rrect(c, "#E0D0B8", 0, 146, W, 2, 0);
    for (let i = -1; i < 7; i += 1) rrect(c, "#FFFFFF", i * 30 - (cam % 30), 160, 16, 2, 1);
    // gapura tiap pos dan teman yang menunggu
    GATE.forEach((g, i) => {
      const sx = g - cam;
      if (sx < -30 || sx > W + 30) return;
      if (i < 3) {
        rrect(c, "#C8102E", sx - 14, 96, 3, 54, 0);
        rrect(c, "#FFFFFF", sx + 11, 96, 3, 54, 0);
        rrect(c, "#C8102E", sx - 14, 94, 28, 5, 2);
        for (let k = 0; k < 5; k += 1) rrect(c, k % 2 ? "#FFFFFF" : "#C8102E", sx - 12 + k * 6, 99, 5, 4, 1);
        const done = count > i;
        chibi(c, sx + 22, 160, 1.4, { shirt: i % 2 === 0 ? "#FFFFFF" : "#C8102E", pants: "#2B2B55", pose: done ? "walk" : "cheer", step: t * 2 + i, mouth: "open" });
      } else {
        rrect(c, "#CFD6EE", sx + 8, 50, 3, 100, 0);
        disc(c, SUN, sx + 9.5, 49, 2.4);
        flag(sx + 11, 52 + (1 - rise) * 70, 34, 18, t);
      }
    });
    // pelari membawa bendera kecil, bergantian merah dan putih
    const runnerShirt = count % 2 === 0 ? "#C8102E" : "#F4F4F4";
    const rx = count >= 4 ? Math.min(46, GATE[3] - cam - 22) : 46;
    chibi(c, rx, 160, 1.7, { shirt: runnerShirt, pants: "#2B2B55", pose: count >= 4 ? "cheer" : spd > 0.05 ? "walk" : "stand", step, mouth: count >= 4 ? "open" : "smile", handR: count >= 4 ? undefined : { x: rx + 8, y: 134 } });
    if (count < 4) {
      rrect(c, "#CFD6EE", rx + 8, 126, 1.6, 20, 0);
      flag(rx + 9.6, 127, 14, 8, t);
    }
    if (spd > 0.3) for (let i = 0; i < 3; i += 1) rrect(c, "rgba(255,255,255,0.7)", rx - 18 - i * 6, 152 + i * 3, 10 - i * 2, 1.4, 1);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Ketuk cepat untuk berlari", 80, 12, INK, 5, 130);
    board(c, FLAG_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
  };
};
export function Bendera({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game lari merah putih" caption={t("Ketuk layar cepat-cepat untuk berlari membawa bendera. Serahkan ke teman di tiap gapura, tiap pos membuka satu kata, sampai bendera berkibar di tiang terakhir.")} setup={setupBendera} onWin={onWin} theme={theme} />;
}
