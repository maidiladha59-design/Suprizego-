"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topKado } from "@/components/surprise/scene-top-b";
import { reportStep, SceneCanvas, topState, W, H, INK, bands, burst, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Kado Bertumpuk (desain ulang tahun): tumpukan kado berpita warna-warni, hanya tiga yang berpita emas.
 * Ketuk kado berpita emas: tutupnya terbuka dan satu doa muncul, lalu terbang ke meja. Kado lain isinya
 * cuma konfeti lalu tertutup lagi. Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["SEHAT", "BAHAGIA", "SUKSES"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
const BOX = ["#E5487D", "#5CC8FF", "#7C5CFF", "#FFB13B", "#2EC4A6", "#FF7A5C"] as const;
const RIB = ["#FFF4E0", "#FF8FB8", "#9AD8FF", "#FFFFFF"] as const;
/** Kado berpita emas: indeks kado dalam tumpukan (10 kado). */
const GOLD_AT = [2, 5, 9] as const;

type Gift = { x: number; y: number; w: number; h: number; c: string; rib: string; tag: number; pop: number };

function buildPile(): Gift[] {
  const list: Gift[] = [];
  const rows = [4, 3, 2, 1];
  const hs = [28, 26, 24, 22];
  let y = 148;
  let n = 0;
  rows.forEach((count, r) => {
    const h = hs[r] ?? 24;
    const w = 32;
    const x0 = (160 - count * w - (count - 1) * 3) / 2;
    for (let i = 0; i < count; i += 1) {
      const tag = GOLD_AT.indexOf(n as (typeof GOLD_AT)[number]);
      list.push({
        x: x0 + i * (w + 3),
        y: y - h,
        w,
        h,
        c: BOX[(n * 5 + r) % BOX.length] ?? BOX[0],
        rib: tag >= 0 ? "#FFD24A" : (RIB[n % RIB.length] ?? RIB[0]),
        tag,
        pop: 0,
      });
      n += 1;
    }
    y -= h;
  });
  return list;
}

function drawGift(c: CanvasRenderingContext2D, g: Gift, lift: number, t: number, shimmer: boolean) {
  const y = g.y;
  rrect(c, g.c, g.x, y, g.w, g.h, 3);
  rrect(c, "rgba(0,0,0,0.15)", g.x, y + g.h - 5, g.w, 5, 2);
  rrect(c, g.rib, g.x + g.w / 2 - 3, y, 6, g.h, 0);
  rrect(c, g.rib, g.x, y + g.h / 2 - 3, g.w, 6, 0);
  // tutup kado terangkat saat dibuka
  rrect(c, g.c, g.x - 1.5, y - 5 - lift, g.w + 3, 6, 2);
  rrect(c, g.rib, g.x + g.w / 2 - 3, y - 5 - lift, 6, 6, 0);
  // pita
  const by = y - 5 - lift;
  rrect(c, g.rib, g.x + g.w / 2 - 8, by - 5, 7, 6, 3);
  rrect(c, g.rib, g.x + g.w / 2 + 1, by - 5, 7, 6, 3);
  rrect(c, g.rib, g.x + g.w / 2 - 2, by - 3, 4, 4, 2);
  if (shimmer) glow(c, "#FFE08A", g.x + g.w / 2, by - 2, 9, 0.35 + Math.sin(t * 4 + g.x) * 0.2);
}

const setupKado: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const pile = buildPile();
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  const found = new Set<number>();
  let open = -1;
  let openT = 0;
  let wrongT = 0;
  let wrongX = 80;
  let wrongY = 90;
  let flash = 0;
  let done = false;
  let timer = 0;

  const down = (e: PointerEvent) => {
    if (done || open >= 0) return;
    const p = to(e);
    const hit = [...pile].reverse().find((g) => p.x >= g.x && p.x <= g.x + g.w && p.y >= g.y - 10 && p.y <= g.y + g.h);
    if (!hit) return;
    sfx("page");
    hit.pop = 1;
    if (hit.tag >= 0 && !found.has(hit.tag)) {
      open = hit.tag;
      openT = 1.6;
      burst(sparks, hit.x + hit.w / 2, hit.y - 4, [SUN, "#FF8FB8", "#FFFFFF"], 16, 50, 70);
      return;
    }
    wrongT = 1.1;
    wrongX = hit.x + hit.w / 2;
    wrongY = hit.y - 14;
    burst(sparks, hit.x + hit.w / 2, hit.y - 4, ["#FF5C8A", "#5CC8FF", "#7CFFB2", SUN], 14, 40, 70);
  };
  canvas.addEventListener("pointerdown", down);

  const finishOpen = () => {
    const w = open;
    open = -1;
    found.add(w);
    flyers.push({ word: w, age: 0 });
    sfx("ting");
    burst(sparks, 80, 100, [SUN, "#FF8FB8", "#FFFFFF"], 24, 60, 120);
    if (found.size >= WORDS.length) {
      done = true;
      timer = window.setTimeout(() => {
        sfx("cheer");
        flash = 1;
        burst(sparks, 80, 110, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
      }, 800);
      timer = window.setTimeout(() => opts.current.onWin(), 2400);
    } else reportStep(found.size, WORDS.length);
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    wrongT = Math.max(0, wrongT - dt);
    for (const f of flyers) f.age += dt;
    for (const g of pile) if (g.pop > 0 && !(g.tag >= 0 && open === g.tag)) g.pop = Math.max(0, g.pop - dt * 2.2);
    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) finishOpen();
    }

    // dinding peach, bunting, lantai
    topKado(c, t);
    bands(c, ["#FFD3A0", "#FFB08A", "#D97A8A"], 0, 150);
    for (let i = 0; i < 8; i += 1) {
      const x = 4 + i * 21;
      c.fillStyle = ["#FF5C8A", "#FFD24A", "#5CC8FF", "#7CFFB2"][i % 4] ?? "#FF5C8A";
      c.beginPath();
      c.moveTo(x, 10 + Math.sin(i) * 1.5);
      c.lineTo(x + 18, 10 + Math.sin(i) * 1.5);
      c.lineTo(x + 9, 26);
      c.closePath();
      c.fill();
    }
    rrect(c, "rgba(255,255,255,0.6)", 0, 9, W, 1.6, 0);
    for (const [sx, sy] of [[18, 52], [140, 64], [120, 38]] as const) glow(c, "#FFFFFF", sx, sy + Math.sin(t * 3 + sx) * 2, 5, 0.6);
    rrect(c, "#9A5A4A", 0, 148, W, 12, 0);
    rrect(c, "#C27A5A", 0, 148, W, 3, 0);

    for (const g of pile) {
      const lift = g.tag >= 0 && open === g.tag ? 12 : g.pop * 6;
      drawGift(c, g, lift, t, g.tag >= 0 && !found.has(g.tag) && open < 0);
      if (g.tag >= 0 && found.has(g.tag)) rrect(c, SUN, g.x, g.y, g.w, 3, 1);
    }
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#6A3A3A", 4, 158, W - 8, 30, 5);
    rrect(c, "#8A5A4A", 4, 158, W - 8, 4, 3);
    WORDS.forEach((w, i) => {
      const got = found.has(i) && !flyers.some((f) => f.word === i && f.age < 0.8);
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
    if (found.size === 0 && open < 0 && t < 10) label(c, "Cari kado berpita emas", 80, 40, "#FFFFFF", 7);
    if (wrongT > 0) label(c, "Cuma konfeti...", wrongX, wrongY - (1.1 - wrongT) * 8, "#FFFFFF", 6.5);

    if (open >= 0) {
      const k = Math.min(1, (1.6 - openT) / 0.35);
      const e = 1 - (1 - k) ** 3;
      c.save();
      c.translate(80, 90);
      c.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
      c.translate(-80, -90);
      rrect(c, "rgba(0,0,0,0.45)", 0, 0, W, 150, 0);
      rrect(c, SUN, 28, 56, 104, 66, 8);
      rrect(c, PLUM, 31, 59, 98, 60, 6);
      label(c, "DOA DALAM KADO", 80, 74, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 98, SLOT[open] ?? SUN, 13, 90);
      label(c, `Doa ${open + 1} dari ${WORDS.length}`, 80, 114, "#FFFFFF", 5.5, 90);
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
  };
};

export function Kado({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kado bertumpuk" caption={t("Cari tiga kado berpita emas di tumpukan, tiap kado menyimpan satu doa.")} setup={setupKado} onWin={onWin} theme={theme} />;
}
