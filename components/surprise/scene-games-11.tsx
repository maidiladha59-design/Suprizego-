"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topToples } from "@/components/surprise/scene-top-b";
import { reportStep, SceneCanvas, topState, W, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Toples Permen (desain ulang tahun): toples kaca besar berisi permen di meja, tutupnya diletakkan di samping.
 * Permen berayun di atas toples. Ketuk untuk menjatuhkannya tepat ke mulut toples; permen yang masuk menumpuk
 * makin tinggi. Tiap tiga permen masuk, satu doa muncul. Permen yang meleset memantul ke meja. Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["MANIS", "CERIA", "SUKSES"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
const CANDY = ["#FF5C8A", "#FFD24A", "#5CC8FF", "#7CFFB2", "#A58CFF", "#FF9A5C"] as const;
const NEED = 9;
const JX = 44; // tepi kiri toples
const JW = 72;
const TABLE = 146;
const MOUTH = 22; // setengah lebar mulut toples

const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Posisi permen ke-n di dalam toples (baris dasar 4 sudah terisi). */
function slot(n: number) {
  const row = 4 + Math.floor(n / 7);
  const col = n % 7;
  return { x: JX + 8 + col * 9 + (row % 2) * 3, y: TABLE - 6 - row * 8 };
}

function candy(c: CanvasRenderingContext2D, x: number, y: number, col: string, r = 4) {
  disc(c, INK, x, y, r + 0.8);
  disc(c, col, x, y, r);
  rrect(c, "rgba(255,255,255,0.7)", x - r * 0.6, y - r * 0.6, 1.6, 1.6, 0.8);
}

const setupToples: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  void to;
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  const junk: { x: number; y: number; vx: number; vy: number; col: string; age: number }[] = [];
  const pile: { x: number; y: number; col: string }[] = [];
  let phase = 0;
  let count = 0;
  let drop: { x: number; y: number; vx: number; vy: number; col: string; into: boolean } | null = null;
  let open = -1;
  let openT = 0;
  let missT = 0;
  let flash = 0;
  let done = false;
  let timer = 0;

  const down = () => {
    if (drop || open >= 0 || done) return;
    const x = 80 + 54 * Math.sin(phase);
    drop = { x, y: 30, vx: 0, vy: 0, col: CANDY[count % CANDY.length] ?? "#FF5C8A", into: Math.abs(x - 80) <= MOUTH };
    sfx("page");
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    missT = Math.max(0, missT - dt);
    if (!drop && open < 0 && !done) phase += dt * (1.6 + count * 0.18);
    for (const j of junk) {
      j.age += dt;
      j.vy += 420 * dt;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      if (j.y > TABLE - 4) {
        j.y = TABLE - 4;
        j.vy *= -0.4;
        j.vx *= 0.7;
      }
    }
    while (junk.length && (junk[0]?.age ?? 0) > 1.6) junk.shift();

    if (drop) {
      const d = drop;
      d.vy += 420 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.into) {
        const s = slot(count);
        if (d.y >= s.y) {
          pile.push({ x: s.x, y: s.y, col: d.col });
          drop = null;
          count += 1;
          sfx("plink", count);
          burst(sparks, s.x, s.y - 4, ["#FFFFFF", d.col, SUN], 8, 40, 80);
          if (count % 3 === 0) {
            open = count / 3 - 1;
            openT = 1.6;
          }
          if (count >= NEED) {
            done = true;
          }
          if (!done && count % 3 !== 0) reportStep(Math.floor(count / 3), WORDS.length);
        } else d.x += (s.x - d.x) * Math.min(1, dt * 6);
      } else if (d.y > 60 && d.y < 66 && d.vx === 0 && d.x > JX - 4 && d.x < JX + JW + 4) {
        // kena bibir toples: memantul ke luar
        d.vx = d.x < 80 ? -55 : 55;
        d.vy = -90;
        missT = 1.2;
        sfx("clink");
        burst(sparks, d.x, 60, ["#FFFFFF", d.col], 5, 30, 60);
      }
      if (drop && !d.into && d.y > TABLE - 4) {
        junk.push({ x: d.x, y: TABLE - 4, vx: d.vx * 0.4, vy: -70, col: d.col, age: 0 });
        if (d.vx === 0) missT = 1.2;
        drop = null;
      }
    }

    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) {
        const w = open;
        open = -1;
        flyers.push({ word: w, age: 0 });
        sfx("ting");
        burst(sparks, 80, 90, [SUN, "#FF8FB8", "#FFFFFF"], 24, 60, 120);
        if (done) {
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 100, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
          }, 800);
          timer = window.setTimeout(() => opts.current.onWin(), 2400);
        } else reportStep(w + 1, WORDS.length);
      }
    }
    for (const f of flyers) f.age += dt;

    // toko permen: dinding merah muda, bulatan permen samar, meja
    topToples(c, t);
    bands(c, ["#FFE9F2", "#FFD0E4", "#FFB8D4"], 0, 150);
    for (let i = 0; i < 12; i += 1) disc(c, "rgba(255,255,255,0.35)", (i * 53) % W, 14 + ((i * 37) % 120), 2 + (i % 3));
    for (let i = 0; i < 8; i += 1) disc(c, CANDY[i % 6] ?? "#FF5C8A", 8 + ((i * 41) % 150), 18 + ((i * 29) % 110), 2.4);
    rrect(c, "#C27A8A", 0, TABLE, W, 12, 0);
    rrect(c, "#E098A8", 0, TABLE, W, 3, 0);

    // penjepit permen yang berayun
    if (!drop && open < 0 && !done) {
      const x = 80 + 54 * Math.sin(phase);
      rrect(c, "#8A5A3A", x - 0.5, 0, 1, 24, 0);
      rrect(c, "#8A5A3A", x - 3, 22, 6, 3, 1);
      candy(c, x, 30, CANDY[count % CANDY.length] ?? "#FF5C8A");
    }

    // toples kaca: tepi, isi permen, kilau
    rrect(c, "rgba(255,255,255,0.9)", JX - 1.5, 58, JW + 3, 90, 17);
    rrect(c, "#FFE6F0", JX + 1, 60, JW - 2, 86, 15);
    for (let i = 0; i < 28; i += 1) {
      const row = Math.floor(i / 7);
      const col = i % 7;
      candy(c, JX + 8 + col * 9 + (row % 2) * 3, TABLE - 6 - row * 8, CANDY[Math.floor(hash(i + 3) * 6)] ?? "#FF5C8A");
    }
    for (const p of pile) candy(c, p.x, p.y, p.col);
    if (drop) candy(c, drop.x, drop.y, drop.col);
    rrect(c, "rgba(255,255,255,0.3)", JX + 5, 66, 6, 70, 3);
    rrect(c, "rgba(255,255,255,0.55)", JX + 7, 70, 2.4, 40, 1);

    // tutup di samping, permen meleset di meja
    rrect(c, "#FF5C8A", 124, TABLE - 8, 30, 8, 3);
    rrect(c, "#FF8FB8", 124, TABLE - 8, 30, 2.4, 2);
    disc(c, SUN, 139, TABLE - 10, 4);
    for (const j of junk) candy(c, j.x, j.y, j.col, 3.4);
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#6A3A3A", 4, 158, W - 8, 30, 5);
    rrect(c, "#8A5A4A", 4, 158, W - 8, 4, 3);
    WORDS.forEach((w, i) => {
      const got = i < Math.floor(count / 3) && !(open === i) && !flyers.some((f) => f.word === i && f.age < 0.8);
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
    if (count === 0 && !drop && t < 12) label(c, "Ketuk saat permen tepat di atas toples", 80, 52, "#8A2A5A", 6);
    if (missT > 0) label(c, "Meleset! Coba lagi", 80, 52, "#8A2A5A", 7);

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
      label(c, "DOA DI TOPLES", 80, 64, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 88, SLOT[open] ?? SUN, 13, 90);
      label(c, `Toples ${open + 1} dari ${WORDS.length}`, 80, 104, "#FFFFFF", 5.5, 90);
      c.restore();
    }
    if (flash > 0) {
      glow(c, "#FFFFFF", 80, 100, 90, flash * 0.5);
    }
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Toples({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game toples permen" caption={t("Ketuk saat permen tepat di atas toples. Tiap tiga permen masuk, satu doa muncul.")} setup={setupToples} onWin={onWin} theme={theme} />;
}
