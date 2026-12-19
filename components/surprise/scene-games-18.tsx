"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, W, INK, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, vgrad, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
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
/* Kotak Pos Tengah Malam: surat melayang, hanya terlihat di cahaya lampu  */
/* ------------------------------------------------------------------ */
const POS_WORDS = ["AKU", "TULIS", "UNTUK", "KAMU"] as const;
const BOX = { x: 36, y: 122 };
/** Rasio 2:3 (160 x 240): adegan lama digeser ke bawah 48 px, langit malam diperpanjang ke atas. */
const DY = 48;
type Letter = { x: number; base: number; dir: number; ph: number; mode: "drift" | "fly" | "wait"; k: number; fx: number; fy: number; wait: number };

const setupKotakPos: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const L: Letter = { x: -8, base: 78, dir: 1, ph: 0, mode: "drift", k: 0, fx: 0, fy: 0, wait: 0 };
  let lamp = { x: 100, y: 78, r: 34 };
  let count = 0;
  let touched = false;
  let tip = 0;
  let thump = 0;
  let nowT = 0;

  const ly = (t: number) => L.base + Math.sin(t * 3 + L.ph) * 11;
  const respawn = (n: number) => {
    L.dir = n % 2 === 0 ? 1 : -1;
    L.x = L.dir > 0 ? -8 : W + 8;
    L.base = 62 + hash(n + 3) * 38;
    L.ph = hash(n + 9) * 6;
    L.mode = "drift";
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    if (L.mode !== "drift") return;
    const p0 = to(e);
    const p = { x: p0.x, y: p0.y - DY };
    const y = ly(nowT);
    if (Math.hypot(p.x - L.x, p.y - y) > 15) return;
    if (Math.hypot(L.x - lamp.x, y - lamp.y) > lamp.r) {
      tip = 1.4;
      sfx("oops");
      return;
    }
    L.mode = "fly";
    L.k = 0;
    L.fx = L.x;
    L.fy = y;
    sfx("swish");
  };
  canvas.addEventListener("pointerdown", onDown);

  const stop = loop((dt, t) => {
    nowT = t;
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    tip = Math.max(0, tip - dt);
    thump = Math.max(0, thump - dt * 3);
    lamp = { x: 100 + Math.sin(t * 0.9) * 24, y: 80 + Math.sin(t * 0.6 + 1) * 6, r: 36 };
    if (count < 4) {
      if (L.mode === "drift") {
        L.x += L.dir * (22 + count * 4) * dt;
        if ((L.dir > 0 && L.x > W + 10) || (L.dir < 0 && L.x < -10)) respawn(count + (L.dir > 0 ? 1 : 0));
      } else if (L.mode === "fly") {
        L.k = Math.min(1, L.k + dt * 1.6);
        if (L.k >= 1) {
          L.mode = "wait";
          L.wait = 0.7;
          thump = 1;
          count += 1;
          sfx("note");
          advance(count, 4, sparks, BOX.x + 14, BOX.y, fx, opts.current.onWin);
        }
      } else {
        L.wait -= dt;
        if (L.wait <= 0 && count < 4) respawn(count);
      }
    }

    c.save();
    c.translate(0, DY);
    // Revision 171: gambar ulang adegan Kotak Pos (langit senja malam, dua lapis kota, pagar, jalan basah, tiang lampu berukir)
    const fr = (col: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    vgrad(c, "#0A0E2A", "#3B4A8A", 0, -DY, W, 152 + DY);
    vgrad(c, "rgba(255,150,120,0)", "rgba(255,150,120,0.18)", 0, 100, W, 52);
    for (let i = 0; i < 40; i += 1) disc(c, "#FFFFFF", hash(i) * W, hash(i + 7) * (90 + DY) - DY, 0.5 + (Math.sin(t * 2 + i) > 0.7 ? 0.5 : 0));
    // bulan purnama berkawah dan awan tipis yang bergeser
    glow(c, "#DDE8FF", 30, 8, 32, 0.4);
    disc(c, "#EEF3FF", 30, 8, 9);
    disc(c, "rgba(160,175,215,0.6)", 27, 6, 1.8);
    disc(c, "rgba(160,175,215,0.6)", 33, 11, 1.3);
    disc(c, "rgba(160,175,215,0.5)", 32, 4, 1);
    for (let k = 0; k < 4; k += 1) {
      const cx = ((k * 47 + t * 4) % (W + 60)) - 30;
      const cy = -20 + k * 24;
      fr("rgba(120,140,200,0.16)", cx, cy, 36, 3);
      fr("rgba(120,140,200,0.12)", cx + 7, cy - 2, 20, 2);
    }
    // kota jauh dan kota dekat
    for (let i = 0; i < 10; i += 1) {
      const h = 30 + hash(i + 70) * 42;
      fr("#1E2759", i * 17 - 3, 152 - h, 16, h);
      fr("#2A3470", i * 17 - 3, 152 - h, 16, 1);
    }
    for (let i = 0; i < 12; i += 1) {
      const h = 22 + hash(i + 20) * 34;
      fr("#141A3D", i * 14, 152 - h, 13, h);
      fr("#232C5E", i * 14, 152 - h, 13, 1);
      if (hash(i + 33) > 0.6) fr("#141A3D", i * 14 + 6, 152 - h - 6, 1, 6);
      for (let j = 0; j < 3; j += 1) {
        if (hash(i * 7 + j + 50) > 0.45 && Math.sin(t * 0.7 + i * 3 + j) > -0.5) fr("#FFD98A", i * 14 + 3 + (j % 2) * 5, 152 - h + 6 + j * 8, 3, 3);
      }
    }
    // pagar besi di belakang trotoar
    fr("#232A55", 0, 143, W, 1);
    for (let i = 0; i < 27; i += 1) {
      fr("#1F2650", i * 6 + 1, 138, 2, 14);
      fr("#3A4478", i * 6 + 1, 137, 2, 1);
    }
    // jalan, tepi trotoar, marka, pantulan lampu di aspal basah
    vgrad(c, "#232A52", "#141830", 0, 150, W, 22);
    fr("#4A5690", 0, 150, W, 2);
    fr("rgba(255,255,255,0.12)", 0, 150, W, 1);
    for (let i = 0; i < 6; i += 1) fr("#58639A", i * 28 + 6, 164, 14, 2);
    glow(c, "#FFE08A", lamp.x, 160, 26, 0.14);
    // tiang lampu berukir dan lampu gantung
    fr("#2B2F4D", 130, 40, 4, 112);
    fr("#4A5080", 130, 40, 1, 112);
    fr("rgba(0,0,0,0.3)", 133, 40, 1, 112);
    fr("#3A4070", 129, 60, 6, 2);
    fr("#3A4070", 129, 100, 6, 2);
    rrect(c, "#2B2F4D", 127, 140, 10, 12, 1);
    fr("#4A5080", 127, 140, 10, 1);
    rrect(c, "#2B2F4D", 96, 38, 38, 4, 2);
    fr("#4A5080", 96, 38, 38, 1);
    for (let k = 0; k < 6; k += 1) fr("#2B2F4D", 126 - k, 42 + k, 2, 2);
    rrect(c, "#2B2F4D", 99, 40, 1, 8, 0);
    glow(c, "#FFE08A", lamp.x, 44, 12, 0.7);
    rrect(c, "#3A3F66", 94, 42, 10, 4, 1);
    disc(c, "#FFF2B0", 99, 49, 4);
    disc(c, "#FFFFFF", 98, 48, 1.2);

    // surat yang melayang
    if (count < 4 && L.mode !== "wait") {
      const px = L.mode === "fly" ? L.fx + (BOX.x + 14 - L.fx) * L.k : L.x;
      const py = L.mode === "fly" ? L.fy + (BOX.y - L.fy) * L.k - Math.sin(L.k * Math.PI) * 22 : ly(t);
      c.save();
      c.translate(px, py);
      c.rotate(L.mode === "fly" ? L.k * 5 : Math.sin(t * 3 + L.ph) * 0.4);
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
    }
    // kotak pos merah: bayangan tanah, tiang, badan berkilau, celah surat, paku keling, bendera
    fr("rgba(0,0,0,0.35)", BOX.x - 4, BOX.y + 48, 32, 3);
    rrect(c, "#3A3A58", BOX.x + 10, BOX.y + 14, 8, 36, 0);
    fr("#5A5A82", BOX.x + 10, BOX.y + 14, 1, 36);
    fr("#2A2A44", BOX.x + 17, BOX.y + 14, 1, 36);
    rrect(c, "#2A2A44", BOX.x + 7, BOX.y + 46, 14, 4, 1);
    const bump = Math.sin(thump * Math.PI) * 2;
    rrect(c, INK, BOX.x - 5, BOX.y - 10 - bump, 38, 26, 9);
    rrect(c, "#D73A52", BOX.x - 4, BOX.y - 9 - bump, 36, 24, 8);
    fr("rgba(60,0,20,0.28)", BOX.x - 2, BOX.y + 9 - bump, 32, 5);
    rrect(c, "#FF6A80", BOX.x - 1, BOX.y - 8 - bump, 30, 3, 1);
    fr("rgba(255,255,255,0.35)", BOX.x - 2, BOX.y - 5 - bump, 2, 9);
    rrect(c, "#5A1030", BOX.x + 4, BOX.y + 1 - bump, 20, 3, 1);
    fr("#FF9AAA", BOX.x + 4, BOX.y - bump, 20, 1);
    for (let k = 0; k < 4; k += 1) disc(c, "#FFB0BC", BOX.x + 3 + k * 7.5, BOX.y + 11 - bump, 0.9);
    rrect(c, "#FFD24A", BOX.x + 30, BOX.y - 14 - bump, 3, 12, 0);
    rrect(c, "#FFD24A", BOX.x + 30, BOX.y - 14 - bump, 8, 4, 0);
    fr("#FFF0A0", BOX.x + 30, BOX.y - 14 - bump, 8, 1);
    if (thump > 0) glow(c, "#FFE08A", BOX.x + 14, BOX.y, 20, thump * 0.6);
    // tokoh utama menunggu surat
    const happy = count >= 4;
    chibi(c, 78, 152, 1.6, { shirt: "#E5487D", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", handR: happy ? undefined : { x: 90, y: 128 } });
    // gelap malam dengan lingkaran cahaya lampu
    const g = c.createRadialGradient(lamp.x, lamp.y, lamp.r * 0.45, lamp.x, lamp.y, lamp.r);
    g.addColorStop(0, "rgba(6,8,26,0)");
    g.addColorStop(1, "rgba(6,8,26,0.42)");
    c.fillStyle = g;
    c.fillRect(0, -DY, W, 172 + DY);
    c.fillStyle = "rgba(6,8,26,0.42)";
    c.save();
    c.beginPath();
    c.rect(0, -DY, W, 172 + DY);
    c.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2, true);
    c.clip("evenodd");
    c.fillRect(0, -DY, W, 172 + DY);
    c.restore();
    glow(c, "#FFE08A", lamp.x, lamp.y, lamp.r, 0.1);
    // ngengat mengitari lampu
    for (let i = 0; i < 4; i += 1) {
      const a = t * (1.6 + i * 0.3) + i * 1.7;
      disc(c, "#FFF2D0", 99 + Math.cos(a) * (6 + i * 2), 49 + Math.sin(a * 1.3) * (4 + i), 0.9);
    }
    drawSparks(c, sparks);
    board(c, POS_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
    c.restore();
    if (tip > 0) label(c, "Surat harus di cahaya", 80, 14, "#FFFFFF", 5, 120);
    else if (!touched && t < 14) label(c, "Ketuk surat di cahaya", 80, 14, "#FFFFFF", 5, 120);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
  };
};
export function KotakPos({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kotak pos tengah malam" caption={t("Surat melayang di malam gelap. Ketuk surat saat ia lewat di bawah cahaya lampu jalan yang bergoyang, lalu ia terbang ke kotak pos. Tiap surat membuka satu kata.")} setup={setupKotakPos} onWin={onWin} theme={theme} native />;
}
