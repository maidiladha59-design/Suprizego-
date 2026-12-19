"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, topState, W, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, starPath, stepSparks, vgrad, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { topLoteng, topSalju, topTamanIbu, topKapur, topSurat } from "@/components/surprise/scene-top-c";
import { board, CELLC } from "@/components/surprise/scene-games-13";
import { chibi } from "@/components/surprise/scene-chibi";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };
type Pt = { x: number; y: number };

const SUN = "#FFD84D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Pengatur kemenangan bersama: efek tahap, lalu sorak dan onWin setelah tahap terakhir. */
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
const clearFx = (fx: Fx) => {
  window.clearTimeout(fx.t1);
  window.clearTimeout(fx.t2);
};

/* ------------------------------------------------------------------ */
/* Kotak di Loteng: kelupas pita kardus tua, buka tutupnya, ambil isinya  */
/* ------------------------------------------------------------------ */
const LOT_WORDS = ["DULU", "KINI", "NANTI", "SELALU"] as const;
const LOT_AT: readonly Pt[] = [{ x: 30, y: 52 }, { x: 62, y: 34 }, { x: 98, y: 38 }, { x: 130, y: 56 }];
const BOX = { x: 44, y: 92, w: 72, h: 56 };

const setupLoteng: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const got = LOT_WORDS.map(() => false);
  let peel = 0;
  let open = 0;
  let count = 0;
  let down = false;
  let lastX = 0;
  let touched = false;
  let peeled = false;

  const onDown = (e: PointerEvent) => {
    const p = to(e);
    touched = true;
    down = true;
    lastX = p.x;
    if (!peeled) return;
    if (open < 0.9) return;
    let best = -1;
    let bd = 20;
    LOT_AT.forEach((a, i) => {
      if (got[i]) return;
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) {
      got[best] = true;
      count += 1;
      advance(count, LOT_WORDS.length, sparks, LOT_AT[best]!.x, LOT_AT[best]!.y, fx, opts.current.onWin);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!down || peeled) return;
    const p = to(e);
    if (Math.abs(p.y - (BOX.y + 24)) < 22 && p.x > lastX) {
      peel = clamp(peel + (p.x - lastX) / (BOX.w + 8), 0, 1);
      if (Math.floor(peel * 12) !== Math.floor((peel - (p.x - lastX) / (BOX.w + 8)) * 12)) sfx("page");
      if (peel >= 1) {
        peeled = true;
        sfx("snip");
        burst(sparks, 80, BOX.y + 24, ["#FF7AA8", "#FFFFFF", SUN], 18, 55, 90);
      }
    }
    lastX = p.x;
  };
  const onUp = () => {
    down = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    if (peeled) open = Math.min(1, open + dt * 1.2);
    topLoteng(c, t);
    // dinding kayu loteng
    vgrad(c, "#3A2418", "#6A4A30", 0, 0, W, 170);
    for (let i = 0; i < 11; i += 1) rrect(c, "rgba(26,14,6,0.4)", i * 15, 0, 1.4, 170, 0);
    c.fillStyle = "rgba(42,22,8,0.55)";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(80, 50);
    c.lineTo(160, 0);
    c.closePath();
    c.fill();
    // jendela bulan
    rrect(c, "#C8A878", 106, 14, 40, 46, 2);
    rrect(c, "#1A2A5A", 109, 17, 34, 40, 1);
    disc(c, "#FFF2B0", 128, 34, 7);
    for (let i = 0; i < 6; i += 1) disc(c, "#FFFFFF", 112 + hash(i) * 28, 20 + hash(i + 9) * 34, 0.8);
    rrect(c, "#C8A878", 125.5, 17, 1.6, 40, 0);
    rrect(c, "#C8A878", 109, 36, 34, 1.6, 0);
    // berkas cahaya bulan dan debu
    c.fillStyle = "rgba(255,236,160,0.1)";
    c.beginPath();
    c.moveTo(112, 58);
    c.lineTo(144, 58);
    c.lineTo(100, 160);
    c.lineTo(30, 160);
    c.closePath();
    c.fill();
    glow(c, "#FFB86A", 80, 120, 70, 0.28);
    for (let i = 0; i < 16; i += 1) {
      const dx = (hash(i) * 150 + Math.sin(t * 0.6 + i) * 6 + t * (3 + (i % 3))) % 160;
      const dy = 30 + hash(i + 40) * 120 + Math.cos(t * 0.5 + i) * 5;
      disc(c, "rgba(255,240,200,0.55)", dx, dy, 0.9);
    }
    // lantai papan
    rrect(c, "#8A6A44", 0, 150, W, 22, 0);
    rrect(c, "#A8885A", 0, 150, W, 2, 0);
    for (let i = 0; i < 8; i += 1) rrect(c, "rgba(42,22,8,0.3)", i * 22 + 6, 152, 1.2, 20, 0);
    // barang tua di sudut
    rrect(c, "#7A5230", 6, 132, 22, 18, 2);
    rrect(c, "#C9985A", 8, 134, 18, 4, 1);
    rrect(c, "#5A3A26", 132, 134, 20, 16, 2);
    rrect(c, "#D8C8A0", 135, 128, 14, 7, 2);
    // tokoh utama dengan senter
    chibi(c, 22, 168, 1.6, { shirt: "#E5487D", pants: "#2B2B55", hair: "#3B2314", pose: count >= 4 ? "cheer" : "stand", step: 0, mouth: peeled ? "open" : "smile", handR: { x: 36, y: 128 } });
    glow(c, "#FFE9A0", 38, 128, 14, 0.5);
    // kotak kardus
    const bx = BOX.x;
    const by = BOX.y;
    rrect(c, "rgba(0,0,0,0.25)", bx - 2, by + BOX.h - 2, BOX.w + 6, 7, 3);
    // isi kotak melayang keluar
    if (open > 0) {
      LOT_AT.forEach((a, i) => {
        if (got[i]) return;
        const k = clamp(open * 1.2 - i * 0.05, 0, 1);
        const x = 80 + (a.x - 80) * k;
        const y = by + 8 + (a.y + Math.sin(t * 1.6 + i) * 2 - (by + 8)) * k;
        glow(c, SUN, x, y, 14, 0.4 * k);
        itemArt(c, i, x, y, t);
      });
    }
    rrect(c, INK, bx - 1, by - 1, BOX.w + 2, BOX.h + 2, 4);
    rrect(c, "#C9985A", bx, by, BOX.w, BOX.h, 3);
    rrect(c, "#A8783A", bx, by + 18, BOX.w, 4, 0);
    rrect(c, "#B8884A", bx, by + BOX.h - 6, BOX.w, 6, 2);
    rrect(c, "#FFF4E0", bx + 18, by + 28, 36, 20, 3);
    label(c, "KENANGAN", bx + 36, by + 41, "#6A3A1A", 5, 34);
    // tutup kardus membuka
    for (const side of [-1, 1] as const) {
      c.save();
      c.translate(side < 0 ? bx : bx + BOX.w, by);
      c.rotate(side * open * 1.9);
      c.fillStyle = "#B8884A";
      c.strokeStyle = INK;
      c.lineWidth = 1.2;
      c.beginPath();
      c.rect(side < 0 ? 0 : -BOX.w / 2, -5, BOX.w / 2, 6);
      c.fill();
      c.stroke();
      c.restore();
    }
    // pita merah muda yang dikelupas
    if (!peeled) {
      const px = bx + peel * BOX.w;
      rrect(c, "#E5487D", px, by + 20, BOX.w - peel * BOX.w, 6, 1);
      rrect(c, "#C93A64", px, by + 24, BOX.w - peel * BOX.w, 2, 0);
      rrect(c, "#E5487D", bx + 32, by - 3, 8, BOX.h, 0);
      if (peel > 0.02) {
        c.save();
        c.translate(px, by + 22);
        c.rotate(-0.5 - Math.sin(t * 8) * 0.05);
        rrect(c, "#FF7AA8", 0, -3, 12, 6, 2);
        c.restore();
      }
      if (peel < 0.5) {
        disc(c, "#FF7AA8", bx + 36 - 6, by - 4, 4);
        disc(c, "#FF7AA8", bx + 36 + 6, by - 4, 4);
        disc(c, "#C93A64", bx + 36, by - 3, 2.4);
      }
    }
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Geser di pita untuk mengelupas", 80, 12, "#FFE08A", 5.6, 150);
    else if (peeled && open > 0.9 && count === 0 && t < 40) label(c, "Ketuk barang yang keluar", 80, 12, "#FFE08A", 5.6, 150);
    board(c, LOT_WORDS, (i) => !!got[i]);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
  };
};
function itemArt(c: Ctx, i: number, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 1.3 + i) * 0.12);
  if (i === 0) {
    rrect(c, INK, -9, -8, 18, 16, 2);
    rrect(c, "#FFFFFF", -8, -7, 16, 14, 1);
    rrect(c, "#A8D8F0", -6, -5, 12, 8, 1);
    disc(c, "#E5487D", 0, -1, 2.4);
  } else if (i === 1) {
    rrect(c, INK, -10, -7, 20, 14, 2);
    rrect(c, "#FFF4E0", -9, -6, 18, 12, 1);
    c.strokeStyle = "#E5487D";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-9, -6);
    c.lineTo(0, 1);
    c.lineTo(9, -6);
    c.stroke();
    disc(c, "#E5487D", 0, 3, 1.8);
  } else if (i === 2) {
    starPath(c, 0, 0, 10, 4.5);
    c.fillStyle = SUN;
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = INK;
    c.stroke();
    rrect(c, "#E5487D", -2, 8, 4, 6, 1);
  } else {
    disc(c, INK, 0, 0, 9);
    disc(c, "#C9985A", 0, 0, 8);
    disc(c, "#FFF4E0", 0, 0, 5.4);
    disc(c, "#E5487D", 0, 0.4, 2.6);
    rrect(c, INK, -1, -13, 2, 5, 1);
  }
  c.restore();
}
export function Loteng({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kotak di loteng" caption={t("Kelupas pita kardus tua, buka tutupnya, lalu ketuk tiap kenangan yang melayang keluar. Tiap barang membuka satu kata.")} setup={setupLoteng} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Bola Salju: kocok bola kaca, ketuk kepingan emas sebelum mengendap    */
/* ------------------------------------------------------------------ */
const SAL_WORDS = ["SELALU", "HANGAT", "DI", "HATI"] as const;
const GC = { x: 98, y: 76, r: 44 };
type Flake = { x: number; y: number; vx: number; vy: number; gold: boolean; live: boolean; got: boolean };

const setupSalju: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const flakes: Flake[] = Array.from({ length: 44 }, (_, i) => ({ x: GC.x + (hash(i) - 0.5) * 70, y: GC.y + (hash(i + 7) - 0.5) * 60, vx: 0, vy: 0, gold: false, live: true, got: false }));
  const golds: Flake[] = SAL_WORDS.map(() => ({ x: GC.x, y: GC.y, vx: 0, vy: 0, gold: true, live: false, got: false }));
  let energy = 0;
  let down = false;
  let lastX = 0;
  let count = 0;
  let touched = false;
  let shakeT = 0;

  const onDown = (e: PointerEvent) => {
    const p = to(e);
    touched = true;
    down = true;
    lastX = p.x;
    let best = -1;
    let bd = 16;
    golds.forEach((g, i) => {
      if (!g.live || g.got) return;
      const d = Math.hypot(g.x - p.x, g.y - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) {
      const g = golds[best]!;
      g.got = true;
      g.live = false;
      count += 1;
      advance(count, SAL_WORDS.length, sparks, g.x, g.y, fx, opts.current.onWin);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const p = to(e);
    const dx = Math.abs(p.x - lastX);
    lastX = p.x;
    energy = clamp(energy + dx * 0.012, 0, 1.4);
    shakeT += dx;
    if (shakeT > 26) {
      shakeT = 0;
      sfx("tick", Math.floor(energy * 6));
    }
  };
  const onUp = () => {
    down = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    energy = Math.max(0, energy - dt * 0.35);
    // kepingan emas muncul saat dikocok cukup kuat
    if (energy > 0.45) {
      const next = golds.find((g) => !g.live && !g.got);
      const live = golds.filter((g) => g.live).length;
      if (next && live < 2 && Math.random() < dt * 2) {
        next.live = true;
        next.x = GC.x + (Math.random() - 0.5) * 50;
        next.y = GC.y + 8 + Math.random() * 14;
        next.vx = (Math.random() - 0.5) * 40;
        next.vy = -40 - Math.random() * 30;
      }
    }
    const step = (f: Flake, fall: number) => {
      f.vy += (fall - f.vy) * Math.min(1, dt * 1.5);
      f.vx *= 1 - Math.min(1, dt * 1.2);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const dx = f.x - GC.x;
      const dy = f.y - GC.y;
      const d = Math.hypot(dx, dy);
      if (d > GC.r - 5) {
        f.x = GC.x + (dx / d) * (GC.r - 5);
        f.y = GC.y + (dy / d) * (GC.r - 5);
        f.vx *= -0.5;
      }
      if (f.y > GC.y + 33) {
        f.y = GC.y + 33;
        f.vy = 0;
      }
    };
    for (const f of flakes) {
      if (energy > 0.05 && Math.random() < energy * dt * 14) {
        f.vx += (Math.random() - 0.5) * 120 * energy;
        f.vy -= Math.random() * 90 * energy;
      }
      step(f, 9 + (f.x % 5));
    }
    for (const g of golds) {
      if (!g.live) continue;
      if (energy > 0.05) g.vx += (Math.random() - 0.5) * 60 * energy;
      step(g, 11);
      if (g.y >= GC.y + 30) {
        g.live = false; // mengendap: kocok lagi untuk memunculkannya
        burst(sparks, g.x, g.y, ["#FFFFFF"], 4, 18, 30);
      }
    }
    // kamar malam di musim dingin
    topSalju(c, t);
    bands(c, ["#0E1A3A", "#1A2A5A", "#2A3A6A"], 0, 150);
    rrect(c, "#0A1228", 8, 14, 40, 52, 2);
    rrect(c, "#C8A878", 7, 13, 42, 54, 2);
    rrect(c, "#0E1A3A", 10, 16, 36, 48, 1);
    for (let i = 0; i < 7; i += 1) disc(c, "#FFFFFF", 12 + hash(i + 3) * 32, 18 + hash(i + 11) * 44, 0.8 + (Math.sin(t * 2 + i) + 1) * 0.3);
    rrect(c, "#C8A878", 27, 16, 1.4, 48, 0);
    // meja kayu
    rrect(c, "#6A4A30", 0, 128, W, 44, 0);
    rrect(c, "#8A6A44", 0, 128, W, 3, 0);
    // tokoh utama menonton dari kiri
    chibi(c, 28, 150, 1.5, { shirt: "#C93A3A", pants: "#2B2B55", hair: "#3B2314", hat: "santa", pose: count >= 4 ? "cheer" : "stand", step: 0, mouth: count > 0 ? "open" : "smile" });
    // kotak musik dan bola kaca (bergetar saat dikocok)
    const jx = down ? Math.sin(t * 50) * energy * 1.4 : 0;
    const gx = GC.x + jx;
    rrect(c, "rgba(0,0,0,0.3)", GC.x - 38, 126, 78, 6, 3);
    rrect(c, "#7A2A2A", GC.x - 38, 108, 76, 20, 4);
    rrect(c, "#9A3A3A", GC.x - 38, 108, 76, 5, 2);
    label(c, "UNTUK AYAH", GC.x, 123, "#FFD24A", 5.4, 66);
    disc(c, "rgba(168,208,240,0.28)", gx, GC.y, GC.r);
    c.save();
    c.beginPath();
    c.arc(gx, GC.y, GC.r - 1, 0, Math.PI * 2);
    c.clip();
    // salju menumpuk, pohon, rumah kecil
    c.fillStyle = "#F4FAFF";
    c.beginPath();
    c.moveTo(gx - 46, GC.y + 22);
    c.quadraticCurveTo(gx, GC.y + 10, gx + 46, GC.y + 22);
    c.lineTo(gx + 46, GC.y + 50);
    c.lineTo(gx - 46, GC.y + 50);
    c.closePath();
    c.fill();
    for (const [dx, h, col] of [[-6, 40, "#1F7A4A"], [-6, 30, "#2E9A5A"], [-6, 20, "#3AAA6A"]] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(gx + dx - h * 0.5, GC.y + 20);
      c.lineTo(gx + dx, GC.y + 20 - h);
      c.lineTo(gx + dx + h * 0.5, GC.y + 20);
      c.closePath();
      c.fill();
    }
    starPath(c, gx - 6, GC.y - 22, 4.4, 2);
    c.fillStyle = SUN;
    c.fill();
    rrect(c, "#A8483A", gx + 14, GC.y + 6, 16, 14, 1);
    c.fillStyle = "#E8E0D0";
    c.beginPath();
    c.moveTo(gx + 12, GC.y + 7);
    c.lineTo(gx + 22, GC.y - 3);
    c.lineTo(gx + 32, GC.y + 7);
    c.closePath();
    c.fill();
    rrect(c, "#FFD24A", gx + 20, GC.y + 12, 4, 8, 0);
    for (const f of flakes) disc(c, "rgba(255,255,255,0.92)", f.x + jx, f.y, 1.2);
    c.restore();
    for (const g of golds) {
      if (!g.live) continue;
      glow(c, SUN, g.x + jx, g.y, 12, 0.6);
      starPath(c, g.x + jx, g.y, 5.2 + Math.sin(t * 8) * 0.8, 2.4);
      c.fillStyle = SUN;
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = INK;
      c.stroke();
    }
    c.lineWidth = 1.6;
    c.strokeStyle = "rgba(216,236,255,0.9)";
    c.beginPath();
    c.arc(gx, GC.y, GC.r, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(gx, GC.y, GC.r - 6, Math.PI * 1.15, Math.PI * 1.45);
    c.stroke();
    // ukuran kocokan
    rrect(c, INK, 6, 160, 48, 6, 3);
    rrect(c, energy > 0.45 ? SUN : "#8AB8F0", 7, 161, Math.max(0, 46 * Math.min(1, energy)), 4, 2);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Geser kiri-kanan: kocok bola", 80, 10, "#FFE08A", 5.4, 156);
    else if (count === 0 && t < 40) label(c, "Ketuk bintang emas", 80, 10, "#FFE08A", 5.4, 150);
    board(c, SAL_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
  };
};
export function Salju({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game bola salju" caption={t("Geser jari kiri-kanan untuk mengocok bola salju, lalu ketuk bintang emas yang melayang sebelum mengendap. Tiap bintang membuka satu kata.")} setup={setupSalju} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Taman Ibu: geser kaleng penyiram, siram lima bunga layu sampai mekar  */
/* ------------------------------------------------------------------ */
const TAM_WORDS = ["IBU", "TERIMA", "KASIH", "SAYANG", "SELALU"] as const;
const TAM_X = [18, 49, 80, 111, 142] as const;
const TAM_C = ["#FF7AA8", "#FFD24A", "#FFFFFF", "#C59AFF", "#FF9A5C"] as const;

const setupTaman: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const drops: { x: number; y: number; v: number }[] = [];
  const water = TAM_X.map(() => 0);
  const done = TAM_X.map(() => false);
  let canX = 80;
  let want = 80;
  let holding = false;
  let count = 0;
  let touched = false;
  let acc = 0;

  const onDown = (e: PointerEvent) => {
    const p = to(e);
    touched = true;
    holding = true;
    want = clamp(p.x - 38, -20, 110);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!holding) return;
    want = clamp(to(e).x - 38, -20, 110);
  };
  const onUp = () => {
    holding = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    canX += (want - canX) * Math.min(1, dt * 7);
    if (holding) {
      acc += dt;
      while (acc > 0.035) {
        acc -= 0.035;
        drops.push({ x: canX + 38 + (Math.random() - 0.5) * 4, y: 91, v: 40 + Math.random() * 20 });
      }
    }
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i]!;
      d.v += 260 * dt;
      d.y += d.v * dt;
      let used = false;
      TAM_X.forEach((fxp, k) => {
        if (used || done[k]) return;
        if (d.y > 118 && Math.abs(d.x - fxp) < 11) {
          water[k] = Math.min(1, (water[k] ?? 0) + 0.025);
          used = true;
          if ((water[k] ?? 0) >= 1) {
            done[k] = true;
            count += 1;
            advance(count, TAM_WORDS.length, sparks, fxp, 124, fx, opts.current.onWin);
            burst(sparks, fxp, 124, [TAM_C[k] ?? "#FF7AA8", "#FFFFFF"], 12, 40, 40);
          }
        }
      });
      if (used || d.y > 160) {
        if (used) burst(sparks, d.x, d.y, ["#9AD8FF"], 1, 14, 60);
        drops.splice(i, 1);
      }
    }
    // langit, bukit, kebun
    topTamanIbu(c, t);
    bands(c, ["#9AD4FF", "#BFE6FF", "#E6F4FF"], 0, 110);
    glow(c, "#FFF2B0", 134, 24, 36, 0.5);
    disc(c, SUN, 134, 24, 11);
    for (const [cx, cy, w] of [[30, 22, 34], [86, 36, 28]] as const) {
      const sx = (cx + t * 3) % 200 - 20;
      rrect(c, "#FFFFFF", sx, cy, w, 9, 4);
      rrect(c, "#FFFFFF", sx + 6, cy - 5, w * 0.5, 8, 4);
    }
    c.fillStyle = "#6AB86A";
    c.beginPath();
    c.moveTo(0, 104);
    c.quadraticCurveTo(50, 84, 100, 100);
    c.quadraticCurveTo(140, 110, 160, 92);
    c.lineTo(160, 130);
    c.lineTo(0, 130);
    c.closePath();
    c.fill();
    rrect(c, "#8AD47A", 0, 112, W, 20, 0);
    // pagar kayu
    for (let i = 0; i < 12; i += 1) rrect(c, "#F2E0C0", 2 + i * 14, 96, 8, 26, 2);
    rrect(c, "#D8C098", 0, 106, W, 3, 0);
    // tanah
    rrect(c, "#6A4A2E", 0, 130, W, 42, 0);
    rrect(c, "#8A6A46", 0, 130, W, 3, 0);
    for (let i = 0; i < 18; i += 1) rrect(c, "rgba(42,22,8,0.3)", 4 + i * 9, 140 + (i % 3) * 8, 4, 1.4, 0);
    // bunga: layu menunduk, lalu mekar bila air cukup
    TAM_X.forEach((x, k) => {
      const w = water[k] ?? 0;
      const sway = Math.sin(t * 1.4 + k) * (done[k] ? 1.6 : 0.6);
      const droop = (1 - w) * 14;
      const hx = x + sway + droop * 0.8;
      const hy = 118 + droop * 0.9;
      c.strokeStyle = w > 0.5 ? "#4A8A3A" : "#7A8A4A";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(x, 152);
      c.quadraticCurveTo(x, 132, hx, hy + 4);
      c.stroke();
      rrect(c, w > 0.5 ? "#5AA84A" : "#7A8A4A", x - 9, 144, 9, 3, 2);
      const petal = w > 0.5 ? (TAM_C[k] ?? "#FF7AA8") : "#B8A888";
      const open = 3 + w * 4.5;
      for (let a = 0; a < 5; a += 1) {
        const ang = (a / 5) * Math.PI * 2 + 0.3;
        disc(c, INK, hx + Math.cos(ang) * open, hy + Math.sin(ang) * open, 4.2);
      }
      for (let a = 0; a < 5; a += 1) {
        const ang = (a / 5) * Math.PI * 2 + 0.3;
        disc(c, petal, hx + Math.cos(ang) * open, hy + Math.sin(ang) * open, 3.4);
      }
      disc(c, w > 0.5 ? "#FFB13B" : "#8A7A5A", hx, hy, 3);
      if (done[k]) glow(c, TAM_C[k] ?? "#FF7AA8", hx, hy, 14, 0.35);
      if (!done[k] && w > 0) {
        rrect(c, INK, x - 9, 164, 18, 4, 2);
        rrect(c, "#6AC8FF", x - 8, 165, 16 * w, 2, 1);
      }
    });
    // kupu-kupu dan lebah
    for (let i = 0; i < 2; i += 1) {
      const bx = 20 + ((t * (14 + i * 6) + i * 70) % 140);
      const by = 66 + Math.sin(t * 2 + i * 3) * 10 + i * 14;
      const fl = Math.abs(Math.sin(t * 14 + i));
      disc(c, i ? "#FFD24A" : "#FF7AA8", bx - 2, by, 2 + fl * 2);
      disc(c, i ? "#FFD24A" : "#FF7AA8", bx + 2, by, 2 + fl * 2);
      rrect(c, INK, bx - 0.5, by - 2, 1.2, 4, 0);
    }
    // tetesan air
    for (const d of drops) disc(c, "#7ACBFF", d.x, d.y, 1.6);
    // kaleng penyiram di tangan tokoh utama kecil di atas awan
    rrect(c, "rgba(255,255,255,0.9)", canX - 6, 85, 32, 7, 3);
    chibi(c, canX + 8, 86, 1.1, { shirt: "#E5487D", pants: "#2B2B55", hair: "#3B2314", pose: holding ? "cheer" : "stand", step: 0, mouth: holding ? "open" : "smile", handR: { x: canX + 18, y: 70 } });
    const tilt = holding ? 0.35 : 0;
    c.save();
    c.translate(canX + 20, 72);
    c.rotate(tilt);
    rrect(c, INK, -2, -2, 20, 17, 3);
    rrect(c, "#7AA8D8", 0, 0, 16, 13, 3);
    rrect(c, "#5A88B8", 0, 0, 16, 3, 1);
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(16, 4);
    c.lineTo(24, 12);
    c.stroke();
    c.strokeStyle = "#7AA8D8";
    c.lineWidth = 1.6;
    c.stroke();
    c.restore();
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Tahan, geser kaleng ke bunga", 80, 10, "#3A6A9A", 5.2, 156);
    board(c, TAM_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
  };
};
export function Taman({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game taman ibu" caption={t("Tahan dan geser kaleng penyiram ke atas tiap bunga layu sampai kelimanya mekar. Tiap bunga membuka satu kata.")} setup={setupTaman} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Papan Tulis Guru: ikuti titik kapur, gambar gelombang, hati, bintang */
/* ------------------------------------------------------------------ */
const KAP_WORDS = ["TERIMA", "KASIH", "GURU"] as const;
const BX = { x: 12, y: 16, w: 136, h: 108 };

function lerpPath(pts: readonly Pt[], per: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    for (let k = 0; k < per; k += 1) out.push({ x: a.x + ((b.x - a.x) * k) / per, y: a.y + ((b.y - a.y) * k) / per });
  }
  out.push(pts[pts.length - 1]!);
  return out;
}
const KAP_SHAPES: readonly Pt[][] = (() => {
  const wave: Pt[] = Array.from({ length: 22 }, (_, i) => ({ x: 26 + i * 5.4, y: 70 + Math.sin(i * 0.65) * 18 }));
  const heart: Pt[] = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 27) * Math.PI * 2 + Math.PI;
    return { x: 80 + 2.7 * 16 * Math.pow(Math.sin(a), 3) * 0.95, y: 64 - 2.1 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.95 };
  });
  const verts: Pt[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const r = i % 2 === 0 ? 38 : 16;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    verts.push({ x: 80 + Math.cos(a) * r, y: 72 + Math.sin(a) * r });
  }
  return [wave, heart, lerpPath(verts, 3)];
})();

const setupKapur: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  let stage = 0;
  let idx = 0;
  let down = false;
  let pen: Pt = { x: 120, y: 100 };
  let touched = false;
  let hold = 0;
  const trail: Pt[][] = [[], [], []];

  const hit = (p: Pt) => {
    const shape = KAP_SHAPES[stage];
    if (!shape || hold > 0) return;
    for (let k = 0; k < 3; k += 1) {
      const q = shape[idx + k];
      if (q && Math.hypot(q.x - p.x, q.y - p.y) < 12) {
        idx += k + 1;
        trail[stage]!.push({ x: q.x, y: q.y });
        if (idx % 6 === 0) sfx("tick", idx);
        burst(sparks, q.x, q.y, ["#FFFFFF", "#FFF2B0"], 2, 14, 30);
        break;
      }
    }
    if (idx >= shape.length) {
      const n = stage + 1;
      stage += 1;
      idx = 0;
      hold = 0.9;
      advance(n, KAP_WORDS.length, sparks, pen.x, pen.y, fx, opts.current.onWin);
    }
  };
  const onDown = (e: PointerEvent) => {
    pen = to(e);
    down = true;
    touched = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
    hit(pen);
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    pen = to(e);
    hit(pen);
  };
  const onUp = () => {
    down = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    hold = Math.max(0, hold - dt);
    topKapur(c, t);
    // Revision 175: gambar ulang kelas (dinding berpapan bawah, papan tulis berdebu kapur, bingkai kayu, rak kapur, lantai kayu)
    const fr = (col: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    vgrad(c, "#EFE0B8", "#C8A878", 0, 0, W, 138);
    for (let k = 0; k < 9; k += 1) fr("rgba(120,80,40,0.07)", k * 20 + 3, 0, 1, 138);
    fr("rgba(255,255,255,0.35)", 0, 0, W, 2);
    // lis dinding berpapan di bawah dan lantai kayu berperspektif
    vgrad(c, "#A87E4E", "#8A6238", 0, 126, W, 12);
    fr("#D8B888", 0, 126, W, 2);
    fr("rgba(0,0,0,0.25)", 0, 137, W, 1);
    vgrad(c, "#C9A06A", "#9A7040", 0, 138, W, 34);
    fr("#D8B888", 0, 138, W, 2);
    for (let r = 0; r < 4; r += 1) {
      const py = 142 + r * 8;
      fr("rgba(60,30,10,0.28)", 0, py, W, 1);
      for (let k = 0; k < 8; k += 1) fr("rgba(60,30,10,0.2)", (k * 24 + (r % 2) * 12 + r * 5) % W, py - 8 + (r === 0 ? 4 : 0), 1, r === 0 ? 4 : 8);
    }
    fr("rgba(255,255,255,0.10)", 20, 150, 50, 2);
    fr("rgba(255,255,255,0.08)", 90, 162, 40, 2);
    // bayangan papan di dinding
    fr("rgba(60,30,10,0.22)", BX.x - 3, BX.y - 2, BX.w + 12, BX.h + 14);
    // bingkai kayu bersudut berpaku
    rrect(c, INK, BX.x - 6, BX.y - 6, BX.w + 12, BX.h + 12, 4);
    rrect(c, "#8A5A3A", BX.x - 5, BX.y - 5, BX.w + 10, BX.h + 10, 3);
    fr("rgba(255,220,170,0.35)", BX.x - 5, BX.y - 5, BX.w + 10, 1);
    fr("rgba(40,20,10,0.35)", BX.x - 5, BX.y + BX.h + 4, BX.w + 10, 1);
    for (const [qx, qy] of [[BX.x - 3, BX.y - 3], [BX.x + BX.w + 1, BX.y - 3], [BX.x - 3, BX.y + BX.h + 1], [BX.x + BX.w + 1, BX.y + BX.h + 1]] as const) disc(c, "#C9A878", qx + 1, qy + 1, 1.1);
    // permukaan papan tulis: gradasi dither, bekas hapusan, garis lama, debu kapur
    vgrad(c, "#255A48", "#1B4234", BX.x, BX.y, BX.w, BX.h);
    for (let k = 0; k < 4; k += 1) fr("rgba(255,255,255,0.045)", BX.x + 8 + k * 30, BX.y + 10 + (k % 2) * 30, 34, 10);
    rrect(c, "rgba(255,255,255,0.05)", BX.x + 6, BX.y + 8, BX.w - 30, 16, 6);
    for (let k = 0; k < 5; k += 1) fr("rgba(255,255,255,0.05)", BX.x + 6, BX.y + 22 + k * 18, BX.w - 12, 1);
    for (let k = 0; k < 18; k += 1) fr("rgba(255,255,255,0.10)", BX.x + 6 + ((k * 47) % (BX.w - 14)), BX.y + 4 + ((k * 29) % (BX.h - 8)), 2, 1);
    fr("rgba(255,255,255,0.07)", BX.x, BX.y, BX.w, 1);
    // rak kapur dengan kapur dan penghapus
    rrect(c, "#6A4228", BX.x - 5, BX.y + BX.h + 3, BX.w + 10, 5, 1);
    fr("#8A5A3A", BX.x - 5, BX.y + BX.h + 3, BX.w + 10, 1);
    fr("rgba(0,0,0,0.3)", BX.x - 5, BX.y + BX.h + 8, BX.w + 10, 2);
    rrect(c, "#FFFFFF", 30, BX.y + BX.h + 1, 20, 4, 1);
    rrect(c, "#FFB3D0", 56, BX.y + BX.h + 1, 12, 4, 1);
    rrect(c, "#FFE08A", 72, BX.y + BX.h + 2, 9, 3, 1);
    rrect(c, "#4A3A6A", 100, BX.y + BX.h - 2, 22, 7, 2);
    fr("#C9A878", 100, BX.y + BX.h - 2, 22, 2);
    fr("rgba(255,255,255,0.35)", 102, BX.y + BX.h + 1, 8, 1);
    // hasil gambar tiap tahap yang selesai
    const cols = ["#FFD24A", "#FF9AC0", "#9AE8FF"];
    for (let s = 0; s < 3; s += 1) {
      const pts = KAP_SHAPES[s]!;
      const drawn = s < stage ? pts.length : s === stage ? idx : 0;
      if (drawn < 1) continue;
      c.strokeStyle = cols[s]!;
      c.lineWidth = 2.4;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.globalAlpha = s < stage ? 0.9 : 1;
      c.beginPath();
      pts.slice(0, drawn).forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
      c.globalAlpha = 1;
    }
    // titik panduan tahap berjalan
    const shape = KAP_SHAPES[stage];
    if (shape) {
      shape.forEach((q, i) => {
        if (i < idx) return;
        const next = i === idx;
        disc(c, next ? "#FFFFFF" : "rgba(255,255,255,0.55)", q.x, q.y, next ? 2.4 + Math.sin(t * 8) * 0.6 : 1.3);
      });
      if (shape[idx]) glow(c, "#FFFFFF", shape[idx]!.x, shape[idx]!.y, 12, 0.4);
    }
    // kata kapur muncul di papan setelah tahap selesai
    KAP_WORDS.forEach((w, i) => {
      if (i < stage) label(c, w, BX.x + 28 + i * 40, BX.y + BX.h - 8, cols[i]!, 5.2, 36);
    });
    // tokoh utama menggambar dengan kapur
    const hx = clamp(pen.x, 20, 140);
    chibi(c, 132, 168, 1.5, { shirt: "#4A8AE8", pants: "#2B2B55", hair: "#3B2314", pose: stage >= 3 ? "cheer" : "stand", step: 0, mouth: down ? "open" : "smile", flip: true, handR: down ? { x: hx, y: clamp(pen.y, 20, 120) } : undefined });
    if (down) {
      rrect(c, "#FFFFFF", pen.x - 1, pen.y - 1, 5, 2, 1);
      glow(c, "#FFFFFF", pen.x, pen.y, 8, 0.4);
    }
    drawSparks(c, sparks);
    if (!touched && t < 16) label(c, "Seret kapur ikuti titik putih", 80, 8, "#2A1B3D", 5.2, 154);
    board(c, KAP_WORDS, (i) => i < stage);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
  };
};
export function Kapur({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game papan tulis guru" caption={t("Seret kapur melewati titik-titik putih di papan tulis: gelombang, hati, lalu bintang. Tiap gambar membuka satu kata.")} setup={setupKapur} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Kotak Surat Merah Muda: tarik dan lepas, lempar surat ke kotak surat   */
/* ------------------------------------------------------------------ */
const SUR_WORDS = ["UNTUK", "KAMU", "YANG", "KUSAYANG"] as const;
const SUR_BOX: readonly Pt[] = [{ x: 126, y: 112 }, { x: 112, y: 76 }, { x: 138, y: 96 }, { x: 104, y: 64 }];
const HAND_P = { x: 34, y: 128 };
const GRAV = 150;

const setupSurat: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  let count = 0;
  let aim: Pt | null = null;
  let fly: { x: number; y: number; vx: number; vy: number; r: number } | null = null;
  let touched = false;
  let miss = 0;

  const vel = (p: Pt) => {
    const dx = HAND_P.x - p.x;
    const dy = HAND_P.y - p.y;
    const m = Math.hypot(dx, dy) || 1;
    const k = Math.min(m, 52) / m;
    return { vx: dx * k * 3.3, vy: dy * k * 3.3 };
  };
  const onDown = (e: PointerEvent) => {
    if (fly || count >= SUR_WORDS.length) return;
    aim = to(e);
    touched = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  const onMove = (e: PointerEvent) => {
    if (aim) aim = to(e);
  };
  const onUp = () => {
    if (!aim) return;
    const v = vel(aim);
    aim = null;
    if (Math.hypot(v.vx, v.vy) < 40) return;
    fly = { x: HAND_P.x, y: HAND_P.y, vx: v.vx, vy: v.vy, r: 0 };
    sfx("swish");
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    const target = SUR_BOX[Math.min(count, SUR_BOX.length - 1)]!;
    const ty = target.y + Math.sin(t * 1.6) * 2;
    if (fly) {
      fly.vy += GRAV * dt;
      fly.x += fly.vx * dt;
      fly.y += fly.vy * dt;
      fly.r += dt * 9;
      if (fly.x > target.x - 20 && fly.x < target.x + 20 && fly.y > ty - 16 && fly.y < ty + 16) {
        const n = count + 1;
        count = n;
        advance(n, SUR_WORDS.length, sparks, target.x, ty, fx, opts.current.onWin);
        burst(sparks, target.x, ty, ["#FF7AA8", "#FFFFFF", "#FFE08A"], 12, 40, 50);
        fly = null;
        miss = 0;
      } else if (fly.y > 168 || fly.x > 175 || fly.x < -15) {
        fly = null;
        miss += 1;
        sfx("oops");
      }
    }
    // langit senja merah muda, hati melayang, kota
    topSurat(c, t);
    bands(c, ["#FFD0E0", "#FFB0CC", "#FF8AAF"], 0, 150);
    for (let i = 0; i < 10; i += 1) {
      const hx = (hash(i) * 160 + t * (3 + (i % 3))) % 170;
      const hy = 150 - ((hash(i + 5) * 160 + t * (6 + (i % 4) * 2)) % 150);
      disc(c, "rgba(255,255,255,0.5)", hx - 1.2, hy, 1.8);
      disc(c, "rgba(255,255,255,0.5)", hx + 1.2, hy, 1.8);
    }
    for (let i = 0; i < 9; i += 1) {
      const h = 40 + ((i * 37) % 44);
      rrect(c, "#C85A88", i * 18, 150 - h, 16, h, 0);
      for (let w = 0; w < 4; w += 1) if (hash(i * 7 + w) > 0.45) rrect(c, "#FFF0C0", i * 18 + 3 + (w % 2) * 7, 150 - h + 6 + Math.floor(w / 2) * 10, 4, 5, 0);
    }
    rrect(c, "#A0486A", 0, 150, W, 22, 0);
    rrect(c, "#C86088", 0, 150, W, 3, 0);
    // tiang dan kotak surat merah muda
    rrect(c, "#8A3A58", target.x - 3, ty + 8, 6, 150 - ty, 0);
    rrect(c, INK, target.x - 17, ty - 10, 34, 24, 7);
    rrect(c, "#FF5C8A", target.x - 16, ty - 9, 32, 22, 6);
    c.fillStyle = "#FF7AA0";
    c.beginPath();
    c.moveTo(target.x - 16, ty);
    c.quadraticCurveTo(target.x, ty - 24, target.x + 16, ty);
    c.closePath();
    c.fill();
    rrect(c, "#5A1030", target.x - 11, ty + 1, 22, 3, 1);
    disc(c, "#FFFFFF", target.x, ty + 8, 2.4);
    rrect(c, "#FFE08A", target.x + 12, ty - 20, 5, 10, 1);
    glow(c, "#FFFFFF", target.x, ty, 20 + Math.sin(t * 4) * 2, 0.22);
    // tokoh utama kurir surat
    chibi(c, 24, 160, 1.6, { shirt: "#4A8AE8", pants: "#2B2B55", hair: "#3B2314", hat: "ikat", pose: aim ? "walk" : count >= 4 ? "cheer" : "stand", step: aim ? t * 2 : 0, mouth: aim ? "open" : "smile", handR: aim || !fly ? { x: HAND_P.x, y: HAND_P.y } : undefined });
    // lintasan bidik
    if (aim) {
      const v = vel(aim);
      let x = HAND_P.x;
      let y = HAND_P.y;
      let vy = v.vy;
      for (let i = 0; i < 26; i += 1) {
        x += v.vx * 0.045;
        vy += GRAV * 0.045;
        y += vy * 0.045;
        if (y > 168) break;
        disc(c, "rgba(255,255,255,0.85)", x, y, i % 2 ? 1 : 1.6);
      }
    }
    // surat siap dilempar atau sedang terbang
    const lx = fly ? fly.x : aim ? aim.x : HAND_P.x;
    const ly = fly ? fly.y : aim ? aim.y : HAND_P.y;
    c.save();
    c.translate(lx, ly);
    c.rotate(fly ? fly.r : 0);
    rrect(c, INK, -7, -5, 14, 10, 2);
    rrect(c, "#FFF4E0", -6, -4, 12, 8, 1);
    c.strokeStyle = "#E5487D";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-6, -4);
    c.lineTo(0, 0.5);
    c.lineTo(6, -4);
    c.stroke();
    disc(c, "#E5487D", 0, 2, 1.2);
    c.restore();
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Tarik ke belakang, lalu lepas", 80, 10, "#7A1A44", 5.2, 156);
    else if (miss >= 2 && count < 4) label(c, "Tarik lebih jauh agar lebih tinggi", 80, 10, "#7A1A44", 5.2, 156);
    board(c, SUR_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
  };
};
export function Surat({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kotak surat merah muda" caption={t("Tarik surat ke belakang lalu lepas untuk melemparnya ke kotak surat merah muda yang berpindah-pindah. Tiap surat masuk membuka satu kata.")} setup={setupSurat} onWin={onWin} theme={theme} />;
}
