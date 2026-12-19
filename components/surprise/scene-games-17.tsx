"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topMercusuar, topAwan, topJembatan } from "@/components/surprise/scene-top";
import { topState, reportStep, SceneCanvas, W, INK, burst, disc, drawSparks, glow, label, loop, ridge, rrect, stepSparks, vgrad, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { board, CELLC } from "@/components/surprise/scene-games-13";
import { chibi } from "@/components/surprise/scene-chibi";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Campur dua warna hex (#RRGGBB) sebesar k (0 sampai 1). */
const mix = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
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
const clearFx = (fx: Fx) => {
  window.clearTimeout(fx.t1);
  window.clearTimeout(fx.t2);
};

/* ------------------------------------------------------------------ */
/* Hujan Reda: peras awan hujan sampai reda, pelangi muncul di atas halte */
/* ------------------------------------------------------------------ */
const AWAN_WORDS = ["MAAF", "AKU", "SAYANG", "KAMU"] as const;
const RAINBOW = ["#FF5C5C", "#FFB13B", "#FFE14A", "#6AD86A", "#5CC8FF", "#7C7CFF"] as const;
type Cloud = { bx: number; y: number; w: number; sp: number; ph: number; drain: number; gone: number };

const setupAwan: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const clouds: Cloud[] = [
    { bx: 34, y: 26, w: 46, sp: 0.5, ph: 0, drain: 0, gone: 0 },
    { bx: 120, y: 32, w: 46, sp: 0.4, ph: 2, drain: 0, gone: 0 },
    { bx: 78, y: 56, w: 50, sp: 0.6, ph: 4, drain: 0, gone: 0 },
    { bx: 132, y: 72, w: 40, sp: 0.7, ph: 1, drain: 0, gone: 0 },
  ];
  let now = 0;
  let count = 0;
  let down = false;
  let touched = false;
  let ptr = { x: 0, y: 0 };
  let drip = 0;
  let last = -1;
  const cx = (k: Cloud) => k.bx + Math.sin(now * k.sp + k.ph) * 14;

  const onDown = (e: PointerEvent) => {
    touched = true;
    down = true;
    ptr = to(e);
  };
  const onMove = (e: PointerEvent) => {
    if (down) ptr = to(e);
  };
  const onUp = () => {
    down = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const stop = loop((dt, t) => {
    now = t;
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    drip += dt;
    // peras awan yang ditekan
    let hold = -1;
    if (down && count < 4) {
      let bd = 1e9;
      clouds.forEach((k, i) => {
        if (k.gone > 0) return;
        const d = Math.hypot(ptr.x - cx(k), ptr.y - k.y);
        if (d < k.w / 2 + 8 && d < bd) {
          bd = d;
          hold = i;
        }
      });
    }
    if (hold !== last) {
      if (hold >= 0) sfx("swish");
      last = hold;
    }
    if (hold >= 0) {
      const k = clouds[hold]!;
      k.drain = Math.min(1, k.drain + dt / 1.0);
      if (drip > 0.12) {
        drip = 0;
        burst(sparks, cx(k), k.y + 8, ["#8AD0FF", "#FFFFFF"], 3, 26, 200);
      }
      if (k.drain >= 1) {
        k.gone = 0.001;
        count += 1;
        sfx("ting");
        advance(count, 4, sparks, cx(k), k.y, fx, opts.current.onWin);
      }
    }
    for (const k of clouds) if (k.gone > 0) k.gone += dt;
    const pr = clouds.reduce((s, k) => s + (k.gone > 0 ? 1 : k.drain), 0) / 4;

    // langit yang makin cerah
    topAwan(c, t, mix("#4A5878", "#8AD0FF", pr), pr);
    vgrad(c, mix("#4A5878", "#8AD0FF", pr), mix("#7A8AA8", "#FFF0D8", pr), 0, 0, W, 152);
    glow(c, "#FFF4C0", 122, 36, 54, pr * 0.8);
    // pelangi muncul bertahap
    const s = pr * 6;
    c.lineWidth = 4.4;
    RAINBOW.forEach((col, j) => {
      const a = clamp(s - j, 0, 1);
      if (a <= 0) return;
      c.globalAlpha = a * 0.9;
      c.strokeStyle = col;
      c.beginPath();
      c.arc(80, 152, 78 - j * 4.6, Math.PI, Math.PI * 2);
      c.stroke();
    });
    c.globalAlpha = 1;
    // gedung kota
    for (let i = 0; i < 12; i += 1) {
      const h = 18 + hash(i) * 34;
      rrect(c, mix("#3A4A6A", "#7A8FB8", pr), i * 14, 152 - h, 13, h, 0);
      if (i % 2 === 0) rrect(c, "#FFE9A8", i * 14 + 4, 152 - h + 5, 3, 3, 0);
    }
    rrect(c, mix("#4A5068", "#8A8EA8", pr), 0, 150, W, 22, 0);
    rrect(c, mix("#6A7088", "#B8BCD0", pr), 0, 150, W, 2, 0);
    // hujan dari tiap awan
    c.lineWidth = 1;
    clouds.forEach((k, idx) => {
      if (k.gone > 0) return;
      const n = Math.ceil(11 * (1 - k.drain));
      for (let i = 0; i < n; i += 1) {
        const x = cx(k) + (hash(i + idx * 13) - 0.5) * k.w * 0.9;
        const yy = k.y + 8 + ((t * 85 + hash(i * 3 + idx) * 140) % 140);
        if (yy > 150) continue;
        c.strokeStyle = "rgba(170,210,255,0.85)";
        c.beginPath();
        c.moveTo(x, yy);
        c.lineTo(x - 1.5, yy + 5);
        c.stroke();
      }
    });
    // halte
    rrect(c, "#4A4A68", 43, 104, 3, 46, 0);
    rrect(c, "#4A4A68", 119, 104, 3, 46, 0);
    rrect(c, INK, 36, 96, 94, 9, 2);
    rrect(c, "#E5487D", 37, 97, 92, 7, 2);
    label(c, "HALTE", 83, 103, "#FFFFFF", 5, 44);
    rrect(c, "#8A6A44", 58, 138, 52, 4, 1);
    // tokoh utama dan sahabat berteduh
    const happy = count >= 4;
    chibi(c, 66, 150, 1.6, { shirt: "#4A8AE8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile" });
    chibi(c, 98, 150, 1.6, { shirt: "#FF9EC0", pants: "#4A3A6A", hair: "#5A2A1A", flip: true, pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile" });
    // awan hujan
    clouds.forEach((k) => {
      const x = cx(k);
      const fade = k.gone > 0 ? Math.max(0, 1 - k.gone / 1.3) : 1;
      if (fade <= 0) return;
      const y = k.y - Math.max(0, k.gone) * 14;
      const sc = 1 - k.drain * 0.35;
      c.globalAlpha = fade;
      const col = mix("#3C4660", "#FFFFFF", k.drain);
      disc(c, col, x - k.w * 0.25 * sc, y, 10 * sc);
      disc(c, col, x, y - 5 * sc, 13 * sc);
      disc(c, col, x + k.w * 0.25 * sc, y, 10 * sc);
      rrect(c, col, x - (k.w / 2) * sc, y, k.w * sc, 8 * sc, 4);
      c.globalAlpha = 1;
      if (hold >= 0 && clouds[hold] === k) glow(c, "#FFFFFF", x, y, 26, 0.3);
    });
    // kilat saat masih deras
    if (pr < 0.55 && Math.sin(t * 0.9) > 0.985) glow(c, "#FFFFFF", 80, 40, 120, 0.4);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Tahan awan sampai reda", 80, 12, "#FFFFFF", 5.2, 120);
    board(c, AWAN_WORDS, (i) => i < count);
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
export function Awan({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game hujan reda" caption={t("Tahan awan hujan sampai airnya habis dan awan memutih. Tiap awan yang reda menambah pelangi dan membuka satu kata.")} setup={setupAwan} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Jembatan Damai: dua tokoh berjalan dari dua tepi, bertemu di tengah    */
/* ------------------------------------------------------------------ */
const JEM_WORDS = ["MAAF", "KITA", "BAIKAN", "LAGI"] as const;
const LANT = [38, 64, 96, 122] as const;
const deckY = (x: number) => 120 - 32 * Math.sin((Math.PI * (clamp(x, 8, 152) - 8)) / 144);

const setupJembatan: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const lit = LANT.map(() => false);
  const holds = new Map<number, "m" | "f">();
  let xm = 14;
  let xf = 146;
  let count = 0;
  let touched = false;
  let finished = false;
  let gustAt = 5;
  let leaf = 0;

  const onDown = (e: PointerEvent) => {
    touched = true;
    holds.set(e.pointerId, to(e).x < 80 ? "m" : "f");
  };
  const onUp = (e: PointerEvent) => {
    holds.delete(e.pointerId);
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onUp);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    const sides = [...holds.values()];
    const hm = sides.includes("m");
    const hf = sides.includes("f");
    const warn = t > gustAt - 0.9 && t < gustAt;
    const gust = t >= gustAt && t < gustAt + 1.4;
    if (t >= gustAt + 1.4) gustAt += 6;
    if (!finished) {
      if (hm) xm += (gust ? -22 : 17) * dt;
      if (hf) xf += (gust ? 22 : -17) * dt;
      xm = clamp(xm, 10, 78);
      xf = clamp(xf, 82, 150);
      if (gust && (hm || hf) && Math.floor(t * 10) % 4 === 0) sfx("swish");
      LANT.forEach((lx, i) => {
        if (lit[i]) return;
        if (Math.abs(xm - lx) < 5 || Math.abs(xf - lx) < 5) {
          lit[i] = true;
          count += 1;
          advance(count, 4, sparks, lx, deckY(lx) - 16, fx, opts.current.onWin);
          if (count >= 4) finished = true;
        }
      });
    } else {
      xm = Math.min(xm + 14 * dt, 72);
      xf = Math.max(xf - 14 * dt, 88);
    }
    leaf += dt * (gust ? 4 : 1);

    // langit senja dan matahari
    topJembatan(c, t);
    vgrad(c, "#FFB3A0", "#FFD9B0", 0, 0, W, 120);
    glow(c, "#FFF2B0", 80, 112, 64, 0.55);
    disc(c, "#FFF2B0", 80, 112, 15);
    for (let i = 0; i < 3; i += 1) {
      const x = ((i * 70 + t * (3 + i)) % 210) - 25;
      disc(c, "rgba(255,255,255,0.7)", x, 26 + i * 18, 6);
      rrect(c, "rgba(255,255,255,0.7)", x - 12, 27 + i * 18, 26, 5, 3);
    }
    ridge(c, "#6AA86A", (x) => 112 + Math.sin(x * 0.06) * 7, 140);
    ridge(c, "#88C47A", (x) => 124 + Math.sin(x * 0.09 + 2) * 5, 140);
    // sungai
    rrect(c, "#4A90C8", 0, 136, W, 34, 0);
    glow(c, "#FFF2B0", 80, 140, 30, 0.3);
    c.lineWidth = 1;
    for (let r = 0; r < 3; r += 1) {
      c.strokeStyle = "rgba(191,230,255,0.6)";
      c.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const y = 144 + r * 9 + Math.sin(x * 0.12 + t * 1.6 + r) * 1.4;
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    // jembatan lengkung
    for (const px of [10, 44, 80, 116, 150]) rrect(c, "#6A4A2E", px - 1.5, deckY(px) + 6, 3, 136 - deckY(px) - 6, 0);
    c.fillStyle = "#A8784A";
    c.beginPath();
    for (let x = 8; x <= 152; x += 4) {
      if (x === 8) c.moveTo(x, deckY(x));
      else c.lineTo(x, deckY(x));
    }
    for (let x = 152; x >= 8; x -= 4) c.lineTo(x, deckY(x) + 6);
    c.closePath();
    c.fill();
    c.strokeStyle = "#6A4A2E";
    c.lineWidth = 1.6;
    c.beginPath();
    for (let x = 8; x <= 152; x += 4) {
      if (x === 8) c.moveTo(x, deckY(x));
      else c.lineTo(x, deckY(x));
    }
    c.stroke();
    for (let x = 14; x < 152; x += 8) rrect(c, "rgba(74,46,20,0.5)", x, deckY(x), 1, 6, 0);
    // tali pagar
    c.strokeStyle = "#6A4A2E";
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = 8; x <= 152; x += 4) {
      if (x === 8) c.moveTo(x, deckY(x) - 11);
      else c.lineTo(x, deckY(x) - 11);
    }
    c.stroke();
    for (let x = 10; x <= 150; x += 14) rrect(c, "#6A4A2E", x, deckY(x) - 11, 1.6, 11, 0);
    // lampion di pagar
    LANT.forEach((lx, i) => {
      const ly = deckY(lx) - 17;
      rrect(c, "#6A4A2E", lx - 0.5, ly - 3, 1, 5, 0);
      if (lit[i]) glow(c, "#FFE08A", lx, ly + 4, 15, 0.7);
      rrect(c, INK, lx - 5, ly + 1, 10, 11, 4);
      rrect(c, lit[i] ? "#FFD24A" : "#8A6A3A", lx - 4, ly + 2, 8, 9, 3);
      if (lit[i]) disc(c, "#E5487D", lx, ly + 6, 1.8);
    });
    // dua tokoh dari dua tepi
    const wm = hm && !finished;
    const wf = hf && !finished;
    chibi(c, xm, deckY(xm), 1.6, { shirt: "#4A8AE8", pants: "#2B2B55", pose: finished ? "cheer" : wm ? "walk" : "stand", step: t * 2, mouth: finished ? "open" : "smile" });
    chibi(c, xf, deckY(xf), 1.6, { shirt: "#FF9EC0", pants: "#4A3A6A", hair: "#5A2A1A", flip: true, pose: finished ? "cheer" : wf ? "walk" : "stand", step: t * 2, mouth: finished ? "open" : "smile" });
    // daun terbawa angin
    if (warn || gust) {
      for (let i = 0; i < 9; i += 1) {
        const a = leaf * 2 + i;
        disc(c, i % 2 ? "#E8A83A" : "#C8553A", 80 + Math.cos(a) * (30 + i * 6), 70 + Math.sin(a * 1.3) * 22 + i * 3, 1.6);
      }
      if (!finished) label(c, warn ? "ANGIN! Lepas jari" : "Tunggu angin lewat", 80, 14, "#7A1A44", 5.4, 120);
    }
    drawSparks(c, sparks);
    if (!touched && t < 16) {
      label(c, "Tahan dua sisi layar", 80, 12, "#FFFFFF", 5.2, 120);
      label(c, "KIRI", 28, 162, "#FFFFFF", 5);
      label(c, "KANAN", 132, 162, "#FFFFFF", 5);
    }
    board(c, JEM_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointerleave", onUp);
  };
};
export function Jembatan({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game jembatan damai" caption={t("Tahan sisi kiri untuk menjalankan tokohmu dan sisi kanan untuk sahabatmu. Nyalakan empat lampion di jembatan sampai kalian bertemu, dan lepas jari saat angin berembus.")} setup={setupJembatan} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Jendela Seberang: ketuk jendela yang mengirim sinyal hati            */
/* ------------------------------------------------------------------ */
const JND_WORDS = ["AKU", "SUKA", "SAMA", "KAMU"] as const;
const WIN_W = 36;
const WIN_H = 22;
const WIN_COL = ["#FFD98A", "#A8E0FF", "#FFB3C8", "#C9FFC2", "#CDB8FF"] as const;
const winPos = (i: number) => ({ x: 12 + (i % 3) * 48, y: 16 + Math.floor(i / 3) * 28 });

const setupJendela: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const kind = Array.from({ length: 12 }, (_, i) => Math.floor(hash(i + 5) * 5));
  const swap = Array.from({ length: 12 }, (_, i) => 1 + hash(i + 40) * 3);
  const wrong = Array.from({ length: 12 }, () => 0);
  let tg = 4;
  let life = 3.4;
  let wait = 0;
  let count = 0;
  let touched = false;
  let beam = { x: 0, y: 0, a: 0 };

  const spawn = () => {
    let n = Math.floor(Math.random() * 12);
    if (n === tg) n = (n + 5) % 12;
    tg = n;
    life = Math.max(1.8, 3.4 - count * 0.4);
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    const p = to(e);
    for (let i = 0; i < 12; i += 1) {
      const w = winPos(i);
      if (p.x < w.x - 3 || p.x > w.x + WIN_W + 3 || p.y < w.y - 3 || p.y > w.y + WIN_H + 3) continue;
      if (i === tg && wait <= 0) {
        count += 1;
        tg = -1;
        wait = 0.7;
        beam = { x: w.x + WIN_W / 2, y: w.y + WIN_H / 2, a: 0.6 };
        advance(count, 4, sparks, w.x + WIN_W / 2, w.y + WIN_H / 2, fx, opts.current.onWin);
      } else {
        wrong[i] = 0.4;
        sfx("oops");
      }
      return;
    }
  };
  canvas.addEventListener("pointerdown", onDown);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    beam.a = Math.max(0, beam.a - dt);
    for (let i = 0; i < 12; i += 1) {
      wrong[i] = Math.max(0, wrong[i]! - dt);
      swap[i] = swap[i]! - dt;
      if (swap[i]! <= 0) {
        kind[i] = Math.floor(Math.random() * 5);
        swap[i] = 2 + Math.random() * 3;
      }
    }
    if (count < 4) {
      if (tg < 0) {
        wait -= dt;
        if (wait <= 0) spawn();
      } else {
        life -= dt;
        if (life <= 0) {
          tg = -1;
          wait = 0.5;
        }
      }
    }

    // Revision 170: gambar ulang adegan Jendela Seberang (tembok bata, jendela berisi siluet, lampu jalan, pagar balkon)
    const fr = (col: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    // langit malam, bulan berpendar, bintang
    vgrad(c, "#120F2E", "#5A3A78", 0, 0, W, 172);
    for (let i = 0; i < 18; i += 1) disc(c, "rgba(255,255,255,0.8)", hash(i) * W, hash(i + 9) * 12, 0.6 + (Math.sin(t * 2 + i) > 0.6 ? 0.5 : 0));
    glow(c, "#BFD4FF", 144, 7, 16, 0.32);
    disc(c, "#E8F0FF", 144, 7, 4);
    disc(c, "rgba(150,170,210,0.55)", 142.5, 6, 1.1);
    disc(c, "rgba(150,170,210,0.55)", 145.5, 8.5, 0.8);
    // gedung tetangga di kiri dan kanan
    fr("#3A2447", 0, 6, 4, 126);
    fr("#3A2447", 156, 6, 4, 126);
    // tembok bata
    fr("#7A3F52", 4, 10, 152, 120);
    for (let r = 0; r < 24; r += 1) {
      const ry = 10 + r * 5;
      fr("rgba(30,10,24,0.28)", 4, ry + 4, 152, 1);
      for (let k = 0; k < 11; k += 1) {
        const vx = 4 + ((k * 14 + (r % 2) * 7) % 152);
        fr("rgba(30,10,24,0.22)", vx, ry, 1, 4);
      }
      if (r % 3 === 0) fr("rgba(255,190,170,0.07)", 4 + ((r * 37) % 120), ry + 1, 14, 2);
    }
    fr("rgba(0,0,0,0.20)", 4, 10, 152, 120);
    vgrad(c, "rgba(255,200,160,0.00)", "rgba(20,8,36,0.30)", 4, 80, 152, 50);
    // lis atap bergerigi dan lisplang
    fr("#CDB391", 2, 8, 156, 4);
    fr("#EBD6B6", 2, 8, 156, 1);
    fr("#7A6248", 2, 12, 156, 1);
    for (let k = 0; k < 19; k += 1) fr("#B59A78", 5 + k * 8, 13, 4, 3);
    // pipa air di antara kolom jendela
    for (const px of [54, 102]) {
      fr("#4C3F66", px, 16, 3, 114);
      fr("rgba(255,255,255,0.18)", px, 16, 1, 114);
      fr("rgba(0,0,0,0.30)", px + 2, 16, 1, 114);
      for (let y = 26; y < 124; y += 28) fr("#2A2040", px - 1, y, 5, 2);
    }
    // jendela
    for (let i = 0; i < 12; i += 1) {
      const w = winPos(i);
      const isT = i === tg;
      const k = kind[i]! % 5;
      const cx = w.x + WIN_W / 2;
      const cy = w.y + WIN_H / 2;
      if (isT) {
        const pulse = 0.5 + Math.sin(t * 8) * 0.5;
        glow(c, "#FF7AA8", cx, cy, 34 + pulse * 6, 0.45);
        rrect(c, `rgba(255,122,168,${0.25 + pulse * 0.35})`, w.x - 5, w.y - 5, WIN_W + 10, WIN_H + 12, 5);
      } else if (k !== 0) {
        glow(c, WIN_COL[k]!, cx, cy, 26, 0.16);
      }
      // bingkai batu, ambang atas dan bawah
      fr("#2A1530", w.x - 3, w.y - 3, WIN_W + 6, WIN_H + 6);
      fr("#D9BFA0", w.x - 2, w.y - 2, WIN_W + 4, WIN_H + 4);
      fr("#F0DEC0", w.x - 2, w.y - 2, WIN_W + 4, 1);
      fr("#CDB391", w.x - 4, w.y - 5, WIN_W + 8, 2);
      fr("#EBD6B6", w.x - 4, w.y - 5, WIN_W + 8, 1);
      fr("#CDB391", w.x - 4, w.y + WIN_H + 2, WIN_W + 8, 3);
      fr("rgba(0,0,0,0.30)", w.x - 3, w.y + WIN_H + 5, WIN_W + 6, 1);
      // isi jendela
      if (isT) {
        vgrad(c, "#FFD6E3", "#FF9DBB", w.x, w.y, WIN_W, WIN_H);
        const pulse = 0.5 + Math.sin(t * 8) * 0.5;
        const hx = cx;
        const hy = cy + 1;
        const hs = 1 + pulse * 0.25;
        disc(c, "#E5487D", hx - 3 * hs, hy - 2 * hs, 3.6 * hs);
        disc(c, "#E5487D", hx + 3 * hs, hy - 2 * hs, 3.6 * hs);
        c.fillStyle = "#E5487D";
        c.beginPath();
        c.moveTo(hx - 6.4 * hs, hy - 0.5 * hs);
        c.lineTo(hx, hy + 7 * hs);
        c.lineTo(hx + 6.4 * hs, hy - 0.5 * hs);
        c.closePath();
        c.fill();
        disc(c, "rgba(255,255,255,0.7)", hx - 4 * hs, hy - 3.4 * hs, 1);
      } else if (k === 0) {
        vgrad(c, "#1B1633", "#2E2448", w.x, w.y, WIN_W, WIN_H);
        fr("rgba(255,170,190,0.55)", w.x, w.y, 7, WIN_H);
        fr("rgba(255,170,190,0.35)", w.x + WIN_W - 6, w.y, 6, WIN_H);
        fr("rgba(255,255,255,0.12)", w.x + 10, w.y + 2, 3, WIN_H - 4);
      } else if (k === 1) {
        vgrad(c, "#FFE2A0", "#FF9E5E", w.x, w.y, WIN_W, WIN_H);
        glow(c, "#FFF2C8", w.x + 28, w.y + 7, 9, 0.5);
        fr("rgba(255,170,190,0.6)", w.x, w.y, 5, WIN_H);
        fr("rgba(255,170,190,0.6)", w.x + WIN_W - 5, w.y, 5, WIN_H);
        disc(c, "#4A2634", w.x + 15, w.y + 9, 4);
        rrect(c, "#4A2634", w.x + 8, w.y + 13, 14, 9, 4);
      } else if (k === 2) {
        const f = 0.5 + Math.sin(t * 9 + i) * 0.3;
        vgrad(c, mix("#2A5AA8", "#A8D8FF", f), "#16306A", w.x, w.y, WIN_W, WIN_H);
        rrect(c, "rgba(8,6,24,0.7)", w.x + 5, w.y + 13, 24, 9, 3);
        disc(c, "rgba(8,6,24,0.7)", w.x + 12, w.y + 10, 3.6);
        fr("rgba(255,255,255,0.10)", w.x + 24, w.y + 3, 8, 6);
      } else if (k === 3) {
        vgrad(c, "#E2FFD8", "#7FD08A", w.x, w.y, WIN_W, WIN_H);
        rrect(c, "#8A5A34", w.x + 21, w.y + 14, 10, 8, 1);
        fr("#6A4220", w.x + 21, w.y + 14, 10, 1);
        disc(c, "#2E9A46", w.x + 26, w.y + 9, 4.6);
        disc(c, "#3AB858", w.x + 22, w.y + 12, 3.4);
        disc(c, "#3AB858", w.x + 30, w.y + 12, 3.2);
        disc(c, "#FF8FB0", w.x + 26, w.y + 6, 1.4);
      } else {
        vgrad(c, "#DCCBFF", "#8F78D8", w.x, w.y, WIN_W, WIN_H);
        rrect(c, "#2E2147", w.x + 9, w.y + 14, 16, 8, 3);
        disc(c, "#2E2147", w.x + 22, w.y + 12, 4);
        c.fillStyle = "#2E2147";
        c.beginPath();
        c.moveTo(w.x + 19.5, w.y + 9.5);
        c.lineTo(w.x + 20.5, w.y + 5.5);
        c.lineTo(w.x + 22.5, w.y + 9);
        c.lineTo(w.x + 24, w.y + 5.5);
        c.lineTo(w.x + 25.5, w.y + 10);
        c.closePath();
        c.fill();
        fr("#2E2147", w.x + 7, w.y + 15, 2, 5);
      }
      // kilau kaca miring, palang tengah, dan ambang bawah
      if (!isT) {
        c.fillStyle = "rgba(255,255,255,0.10)";
        c.beginPath();
        c.moveTo(w.x + 4, w.y + WIN_H);
        c.lineTo(w.x + 12, w.y);
        c.lineTo(w.x + 16, w.y);
        c.lineTo(w.x + 8, w.y + WIN_H);
        c.closePath();
        c.fill();
      }
      fr("#E8D2B8", w.x + WIN_W / 2 - 0.8, w.y, 1.6, WIN_H);
      fr("#E8D2B8", w.x, w.y + 6, WIN_W, 1);
      if (k === 3 && !isT) {
        fr("#7A4A2A", w.x - 2, w.y + WIN_H - 1, WIN_W + 4, 3);
        for (let f = 0; f < 6; f += 1) disc(c, ["#FF6F9C", "#FFD84D", "#FFFFFF"][f % 3]!, w.x + 2 + f * 6.5, w.y + WIN_H - 2, 1.3);
      }
      if (wrong[i]! > 0) fr(`rgba(255,70,90,${wrong[i]! * 0.9})`, w.x, w.y, WIN_W, WIN_H);
    }
    // lampu jalan di kanan, cahaya jatuh ke tembok
    c.fillStyle = "rgba(255,230,160,0.07)";
    c.beginPath();
    c.moveTo(146, 100);
    c.lineTo(122, 130);
    c.lineTo(160, 130);
    c.closePath();
    c.fill();
    fr("#2A2540", 145, 100, 2, 36);
    fr("#4A4068", 145, 100, 1, 36);
    glow(c, "#FFE9A0", 146, 97, 20, 0.5 + Math.sin(t * 3) * 0.04);
    rrect(c, "#FFE9A0", 142, 93, 8, 7, 2);
    fr("#2A2540", 141, 91, 10, 2);
    // trotoar berubin, tepi trotoar, jalan
    vgrad(c, "#3A2A52", "#201233", 0, 132, W, 40);
    fr("#6A5A82", 0, 132, W, 2);
    fr("rgba(255,255,255,0.18)", 0, 132, W, 1);
    for (let i = 0; i < 9; i += 1) {
      fr("rgba(0,0,0,0.28)", i * 20 + 4, 134, 1, 12);
      fr("rgba(255,255,255,0.05)", i * 20 + 5, 134, 1, 12);
    }
    fr("rgba(0,0,0,0.28)", 0, 140, W, 1);
    glow(c, "#FFE9A0", 146, 140, 16, 0.22);
    // pagar balkon: pegangan, tiang, dan alas
    fr("#7A6A92", 0, 146, W, 3);
    fr("#A898C2", 0, 146, W, 1);
    for (let i = 0; i < 20; i += 1) {
      fr("#5A4A72", 3 + i * 8, 149, 2, 11);
      fr("rgba(255,255,255,0.14)", 3 + i * 8, 149, 1, 11);
    }
    fr("#7A6A92", 0, 160, W, 3);
    fr("rgba(0,0,0,0.35)", 0, 163, W, 3);
    // berkas senter ke jendela terakhir
    if (beam.a > 0) {
      c.fillStyle = `rgba(255,236,160,${beam.a * 0.45})`;
      c.beginPath();
      c.moveTo(34, 138);
      c.lineTo(beam.x - 8, beam.y);
      c.lineTo(beam.x + 8, beam.y);
      c.closePath();
      c.fill();
    }
    const happy = count >= 4;
    chibi(c, 30, 170, 1.6, { shirt: "#E5487D", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", handR: happy ? undefined : { x: 38, y: 142 } });
    glow(c, "#FFE9A0", 38, 142, 10, 0.5);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Ketuk jendela berhati", 80, 8, "#FFFFFF", 5, 120);
    board(c, JND_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    clearFx(fx);
    canvas.removeEventListener("pointerdown", onDown);
  };
};
export function Jendela({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game jendela seberang" caption={t("Dua belas jendela menyala di seberang. Ketuk jendela yang berdenyut hati sebelum redup. Tiap sinyal yang kamu temukan membuka satu kata.")} setup={setupJendela} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Mercusuar Senja: arahkan cahaya mercusuar menuntun kapal ke dermaga   */
/* ------------------------------------------------------------------ */
const MER_WORDS = ["KAMU", "ARAHKU", "PULANG", "SELALU"] as const;
const LAMP = { x: 128, y: 28 } as const;
const HORIZON = 90;
const ROW_Y = [112, 124, 104, 118] as const;
type Boat = { x: number; dir: number; lit: number; port: number };

const setupMercusuar: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const boat: Boat = { x: -8, dir: 1, lit: 0, port: 0 };
  let ang = Math.PI * 0.8;
  let target = ang;
  let down = false;
  let touched = false;
  let count = 0;
  let sailing = false;
  let sx = 0;
  let sy = 0;

  const aim = (e: PointerEvent) => {
    const p = to(e);
    let a = Math.atan2(p.y - LAMP.y, p.x - LAMP.x);
    if (a < 0) a += Math.PI * 2;
    target = clamp(a, Math.PI * 0.52, Math.PI * 0.98);
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    down = true;
    aim(e);
  };
  const onMove = (e: PointerEvent) => {
    if (down) aim(e);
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
    if (!down) target = Math.PI * 0.76 + Math.sin(t * 0.8) * Math.PI * 0.2;
    ang += (target - ang) * Math.min(1, dt * 5);
    const row = ROW_Y[Math.min(count, 3)]!;
    const bob = Math.sin(t * 2.2) * 1.2;
    const bx = boat.x;
    const by = row + bob;
    // kapal yang belum terpandu hanyut bolak-balik di dekat karang
    if (count < 4 && !sailing) {
      boat.x += boat.dir * (7 + count * 1.5) * dt;
      if (boat.x > 108) boat.dir = -1;
      if (boat.x < -8) boat.dir = 1;
      let da = Math.atan2(by - LAMP.y, bx - LAMP.x);
      if (da < 0) da += Math.PI * 2;
      const inBeam = Math.abs(da - ang) < 0.13 && bx > 0;
      boat.lit = clamp(boat.lit + (inBeam ? dt / 1.2 : -dt / 3), 0, 1);
      if (boat.lit >= 1) {
        sailing = true;
        sx = bx;
        sy = by;
        sfx("ting");
      }
    } else if (sailing) {
      const gx = 76 + boat.port * 24;
      sx += (gx - sx) * Math.min(1, dt * 1.6);
      sy += (138 - sy) * Math.min(1, dt * 1.6);
      if (Math.abs(sx - gx) < 1.5 && Math.abs(sy - 138) < 1.5) {
        sailing = false;
        count += 1;
        boat.port = count;
        boat.x = -8;
        boat.dir = 1;
        boat.lit = 0;
        advance(count, 4, sparks, gx, 134, fx, opts.current.onWin);
      }
    }
    const pr = count / 4;
    const moored: number[] = [];
    for (let i = 0; i < count; i += 1) moored.push(i);

    // langit senja yang menuju malam
    topMercusuar(c, t, mix("#3A2A7A", "#161040", pr), pr);
    vgrad(c, mix("#3A2A7A", "#161040", pr), mix("#FF8A7A", "#7A3A7A", pr), 0, 0, W, HORIZON);
    rrect(c, mix("#FFD9A0", "#E89A8A", pr), 0, 64, W, HORIZON - 64, 0);
    for (let i = 0; i < 20; i += 1) disc(c, "#FFFFFF", hash(i) * W, hash(i + 7) * 52, 0.7 * (0.2 + pr));
    glow(c, "#FFF2B0", 34, HORIZON - pr * 4, 38, 0.6 - pr * 0.3);
    disc(c, "#FFF2B0", 34, HORIZON - 4 + pr * 8, 13);
    // laut
    vgrad(c, mix("#3A6AA8", "#1A2A5A", pr), mix("#2A4A88", "#0E1A3A", pr), 0, HORIZON, W, 56);
    c.lineWidth = 1;
    for (let r = 0; r < 5; r += 1) {
      c.strokeStyle = `rgba(255,217,160,${0.55 - r * 0.08})`;
      c.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const y = HORIZON + 6 + r * 10 + Math.sin(x * 0.1 + t * 1.5 + r * 2) * 1.2;
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    rrect(c, "rgba(255,242,176,0.25)", 26, HORIZON + 2, 16, 40, 8);
    // pantai
    c.fillStyle = "#E8C88A";
    c.beginPath();
    c.moveTo(0, 146);
    c.quadraticCurveTo(50, 138, 100, 150);
    c.quadraticCurveTo(130, 154, W, 146);
    c.lineTo(W, 172);
    c.lineTo(0, 172);
    c.closePath();
    c.fill();
    // karang dan mercusuar
    disc(c, "#5A4A6A", 128, 102, 14);
    disc(c, "#6A5A7A", 114, 104, 9);
    c.fillStyle = INK;
    c.beginPath();
    c.moveTo(119, 33);
    c.lineTo(137, 33);
    c.lineTo(142, 102);
    c.lineTo(114, 102);
    c.closePath();
    c.fill();
    c.fillStyle = "#FFF4E0";
    c.beginPath();
    c.moveTo(120.5, 34);
    c.lineTo(135.5, 34);
    c.lineTo(140.5, 101);
    c.lineTo(115.5, 101);
    c.closePath();
    c.fill();
    for (const y of [48, 68, 88]) rrect(c, "#E5487D", 117 + (y - 48) * -0.05, y, 22 + (y - 48) * 0.1, 8, 0);
    rrect(c, INK, 117, 20, 22, 14, 3);
    rrect(c, "#FFE08A", 120, 23, 16, 7, 1);
    c.fillStyle = INK;
    c.beginPath();
    c.moveTo(114, 21);
    c.lineTo(128, 8);
    c.lineTo(142, 21);
    c.closePath();
    c.fill();
    c.fillStyle = "#E5487D";
    c.beginPath();
    c.moveTo(117, 20);
    c.lineTo(128, 11);
    c.lineTo(139, 20);
    c.closePath();
    c.fill();
    // berkas cahaya
    glow(c, "#FFF2B0", LAMP.x, LAMP.y, 22, 0.8);
    for (const [half, al] of [[0.13, 0.22], [0.07, 0.3]] as const) {
      c.fillStyle = `rgba(255,242,176,${al})`;
      c.beginPath();
      c.moveTo(LAMP.x, LAMP.y);
      c.lineTo(LAMP.x + Math.cos(ang - half) * 200, LAMP.y + Math.sin(ang - half) * 200);
      c.lineTo(LAMP.x + Math.cos(ang + half) * 200, LAMP.y + Math.sin(ang + half) * 200);
      c.closePath();
      c.fill();
    }
    // dermaga dan kapal-kapal yang sudah tertambat
    rrect(c, "#6A4A2E", 64, 143, 96, 3, 0);
    for (const i of moored) {
      const mx = 76 + i * 24;
      boatArt(c, mx, 138 + Math.sin(t * 2 + i) * 0.8, true, t);
    }
    // kapal yang sedang dituntun
    if (count < 4) {
      const px = sailing ? sx : bx;
      const py = sailing ? sy : by;
      if (boat.lit > 0.05 || sailing) glow(c, "#FFF2B0", px, py - 4, 16 + boat.lit * 6, 0.35 + boat.lit * 0.4);
      boatArt(c, px, py, sailing || boat.lit > 0.5, t);
      if (!sailing && boat.lit > 0.02) {
        rrect(c, INK, px - 9, py + 5, 18, 4, 1.5);
        rrect(c, SUN, px - 8, py + 6, 16 * boat.lit, 2, 1);
      }
    }
    // tokoh utama dan sahabat di pantai
    const happy = count >= 4;
    chibi(c, 26, 171, 1.6, { shirt: "#4A8AE8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile", handR: happy ? undefined : { x: 44, y: 150 } });
    chibi(c, 52, 171, 1.6, { shirt: "#FF7AA8", pants: "#4A3A6A", hair: "#5A2A1A", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile" });
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Geser, arahkan cahaya", 80, 12, "#FFFFFF", 5, 120);
    board(c, MER_WORDS, (i) => i < count);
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

/** Kapal kecil berlayar: lambung, tiang, layar, dan lentera bila menyala. */
function boatArt(c: Ctx, x: number, y: number, on: boolean, t: number) {
  c.fillStyle = INK;
  c.beginPath();
  c.moveTo(x - 10, y);
  c.lineTo(x + 10, y);
  c.lineTo(x + 7, y + 5);
  c.lineTo(x - 7, y + 5);
  c.closePath();
  c.fill();
  c.fillStyle = "#C9783A";
  c.beginPath();
  c.moveTo(x - 9, y + 0.8);
  c.lineTo(x + 9, y + 0.8);
  c.lineTo(x + 6.4, y + 4.2);
  c.lineTo(x - 6.4, y + 4.2);
  c.closePath();
  c.fill();
  rrect(c, INK, x - 0.7, y - 14, 1.4, 14, 0);
  c.fillStyle = "#FFF4E0";
  c.beginPath();
  c.moveTo(x + 1.6, y - 13);
  c.lineTo(x + 9, y - 2);
  c.lineTo(x + 1.6, y - 2);
  c.closePath();
  c.fill();
  disc(c, on ? "#FFE08A" : "#8A6A3A", x - 7, y - 2, 1.6 + (on ? Math.sin(t * 6) * 0.3 : 0));
}
export function Mercusuar({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game mercusuar senja" caption={t("Geser jari untuk mengarahkan cahaya mercusuar ke kapal sampai ia terpandu ke dermaga. Tiap kapal yang selamat membuka satu kata.")} setup={setupMercusuar} onWin={onWin} theme={theme} />;
}
