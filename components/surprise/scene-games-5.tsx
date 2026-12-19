"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topPerpus } from "@/components/surprise/scene-top";
import { reportStep, SceneCanvas, W, H, INK, topState, bands, burst, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Perpustakaan Terakhir (desain wisuda): cari tiga buku berpita hati di rak yang penuh buku.
 * Ketuk buku yang benar, buku keluar dari rak dan terbuka, satu kata kenangan terbang ke meja.
 * Buku lain hanya berdebu lalu kembali ke rak. Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["BEGADANG", "REVISI", "LULUS"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
const SPINES = ["#E5487D", "#FFD24A", "#5CC8FF", "#7CC8A0", "#A58CFF", "#FF9A5C", "#2EC4A6", "#C9785A"] as const;
const ROW_TOP = [34, 72, 110] as const;
const ROW_H = 32;
/** Posisi buku bertanda pada tiap rak (urutan dari kiri). */
const TARGET_AT = [8, 3, 10] as const;

type Book = { x: number; y: number; w: number; h: number; c: string; tag: number; pull: number };

function buildShelf(): Book[] {
  let s = 17;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const list: Book[] = [];
  ROW_TOP.forEach((top, row) => {
    let x = 4;
    let idx = 0;
    while (x < 150) {
      const target = idx === TARGET_AT[row];
      const w = target ? 9 : 6 + Math.floor(rnd() * 5);
      const h = 22 + Math.floor(rnd() * 9);
      const c = SPINES[Math.floor(rnd() * SPINES.length)] ?? SPINES[0];
      list.push({ x, y: top + ROW_H - h, w, h, c, tag: target ? row : -1, pull: 0 });
      x += w + 1;
      idx += 1;
    }
  });
  return list;
}

const setupBuku: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const books = buildShelf();
  const sparks: Spark[] = [];
  const found = new Set<number>();
  const flyers: { word: number; age: number }[] = [];
  const motes = Array.from({ length: 16 }, (_, i) => ({ x: (i * 47) % W, y: 24 + ((i * 29) % 120), s: 0.5 + (i % 4) * 0.25 }));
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
    const hit = books.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y - 7 && p.y <= b.y + b.h);
    if (!hit) return;
    sfx("page");
    if (hit.tag >= 0 && !found.has(hit.tag)) {
      open = hit.tag;
      openT = 1.7;
      hit.pull = 1;
      burst(sparks, hit.x + hit.w / 2, hit.y, ["#FF8FB8", SUN, "#FFFFFF"], 14, 40, 60);
      return;
    }
    hit.pull = 1;
    wrongT = 1.1;
    wrongX = hit.x + hit.w / 2;
    wrongY = hit.y - 6;
    burst(sparks, hit.x + hit.w / 2, hit.y + 4, ["#D8C8A8", "#B8A888"], 8, 22, 40);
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
        burst(sparks, 80, 120, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
      }, 800);
      timer = window.setTimeout(() => opts.current.onWin(), 2400);
    } else reportStep(found.size, WORDS.length);
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    wrongT = Math.max(0, wrongT - dt);
    for (const f of flyers) f.age += dt;
    for (const b of books) if (b.pull > 0 && !(b.tag >= 0 && open === b.tag)) b.pull = Math.max(0, b.pull - dt * 2.4);
    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) finishOpen();
    }

    // dinding kayu dan balok atas
    bands(c, ["#2A1A0E", "#3A2414", "#4A2E1A"], 0, H);
    rrect(c, "#2A1608", 0, 0, W, 22, 0);
    // lampu baca berkap hijau
    [30, 80, 130].forEach((lx, i) => {
      const fl = 0.45 + Math.sin(t * 3 + i * 2) * 0.05;
      glow(c, "#FFD98A", lx, 36, 34, fl);
      rrect(c, "#2A2A2A", lx - 1.5, 4, 3, 8, 1);
      rrect(c, "#2E8A5A", lx - 11, 11, 22, 9, 3);
      rrect(c, "#4CC27A", lx - 11, 11, 22, 2.5, 1.2);
    });
    // rak dan buku
    ROW_TOP.forEach((top) => {
      rrect(c, "#2A1608", 0, top - 2, W, ROW_H + 4, 0);
    });
    for (const b of books) {
      const lift = b.tag >= 0 && open === b.tag ? 8 + Math.sin(t * 8) * 0.5 : b.pull * 5;
      const y = b.y - lift;
      rrect(c, b.c, b.x, y, b.w, b.h, 1.2);
      rrect(c, "rgba(255,255,255,0.35)", b.x + 1, y + 4, b.w - 2, 1.4, 0.7);
      rrect(c, "rgba(0,0,0,0.25)", b.x + 1, y + b.h - 6, b.w - 2, 1.4, 0.7);
      if (b.tag >= 0) {
        if (found.has(b.tag)) rrect(c, SUN, b.x, y, b.w, 2.4, 1);
        else {
          const pulse = 0.5 + Math.sin(t * 4 + b.tag) * 0.25;
          glow(c, "#FF8FB8", b.x + b.w / 2, y - 1, 7, pulse);
          rrect(c, "#FF3D7A", b.x + b.w / 2 - 1.4, y - 6, 2.8, 8, 1);
          rrect(c, "#FF8FB8", b.x + b.w / 2 - 1.4, y - 6, 2.8, 2.4, 1);
        }
      }
    }
    ROW_TOP.forEach((top) => {
      rrect(c, "#8A5A38", 0, top + ROW_H, W, 4, 0);
      rrect(c, "#B0784A", 0, top + ROW_H, W, 1.4, 0);
    });
    // debu melayang di cahaya lampu
    for (const m of motes) {
      const mx = (m.x + Math.sin(t * 0.6 + m.y) * 6 + t * 3 * m.s) % W;
      const my = m.y + Math.sin(t * 0.9 + m.x) * 4;
      rrect(c, "rgba(255,230,170,0.55)", mx, my, 1.4, 1.4, 0.7);
    }
    topPerpus(c, t);
    drawSparks(c, sparks);

    // meja kata di bawah
    rrect(c, "#24543A", 4, 156, W - 8, 32, 5);
    rrect(c, "#C8A04A", 4, 156, W - 8, 4, 3);
    WORDS.forEach((w, i) => {
      const got = found.has(i) && !flyers.some((f) => f.word === i && f.age < 0.8);
      rrect(c, got ? (SLOT[i] ?? SUN) : "#3B3050", 9 + i * 49, 164, 46, 20, 4);
      if (got) label(c, w, 32 + i * 49, 178, INK, w.length > 6 ? 5.5 : 6.5, 42);
      else label(c, "?", 32 + i * 49, 179, "#7C6F95", 9);
    });
    for (const f of flyers) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = 80 + (32 + f.word * 49 - 80) * e;
      const y = 100 + (174 - 100) * e - Math.sin(k * Math.PI) * 16;
      if (k < 1) label(c, WORDS[f.word] ?? "", x, y, "#FFFFFF", 9);
    }

    // petunjuk dan pesan salah
    if (found.size === 0 && open < 0 && t < 10) label(c, "Cari buku berpita hati", 80, 14, "#FFFFFF", 7);
    if (wrongT > 0) label(c, "Hanya debu...", wrongX, wrongY - (1.1 - wrongT) * 8, "#FFE8A0", 6.5);

    // buku terbuka: kartu kata di tengah
    if (open >= 0) {
      const k = Math.min(1, (1.7 - openT) / 0.35);
      const e = 1 - (1 - k) ** 3;
      c.save();
      c.translate(80, 100);
      c.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
      c.translate(-80, -100);
      rrect(c, "rgba(0,0,0,0.5)", 0, 0, W, 150, 0);
      rrect(c, SUN, 28, 62, 104, 70, 8);
      rrect(c, PLUM, 31, 65, 98, 64, 6);
      label(c, "BUKU KENANGAN", 80, 80, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 104, SLOT[open] ?? SUN, 13, 90);
      label(c, `Kuliah ${open + 1} dari ${WORDS.length}`, 80, 122, "#FFFFFF", 5.5, 90);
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

export function Buku({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game perpustakaan terakhir" caption={t("Cari tiga buku berpita hati di rak, tiap buku menyimpan satu kenangan kuliah.")} setup={setupBuku} onWin={onWin} theme={theme} />;
}
