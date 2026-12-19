"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topIjazah } from "@/components/surprise/scene-top";
import { reportStep, SceneCanvas, W, H, INK, topState, bands, burst, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Gulungan Ijazah (desain wisuda): peti kayu bergembok emas. Ketuk roda angka (atas = naik, bawah = turun) sampai cocok
 * dengan kode angkatan di kertas. Peti terbuka, gulungan ijazah, topi toga, dan medali muncul; ketuk satu per satu
 * untuk membuka satu kata kenangan. Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["IJAZAH", "TOGA", "BANGGA"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
const WX = [44, 72, 100] as const;
const WY = 104;
const ITEM = [
  { x: 42, y: 62 },
  { x: 118, y: 60 },
  { x: 80, y: 38 },
] as const;
const mod10 = (n: number) => ((n % 10) + 10) % 10;

function drawScroll(c: CanvasRenderingContext2D, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.14);
  c.scale(k, k);
  rrect(c, "#FFF4E0", -26, -8, 52, 16, 8);
  rrect(c, "#E8DCC4", 16, -8, 10, 16, 5);
  rrect(c, "#E8DCC4", -26, -8, 10, 16, 5);
  rrect(c, "#E5487D", -4, -8, 8, 16, 2);
  c.restore();
}

function drawCap(c: CanvasRenderingContext2D, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  rrect(c, "#2A2A5A", -11, 0, 22, 9, 3);
  c.fillStyle = "#1B1A3A";
  c.beginPath();
  c.moveTo(0, -12);
  c.lineTo(26, -2);
  c.lineTo(0, 8);
  c.lineTo(-26, -2);
  c.closePath();
  c.fill();
  rrect(c, SUN, 22, -2, 1.6, 14, 0.8);
  rrect(c, SUN, 20.5, 11, 4.6, 4, 2);
  c.restore();
}

function drawMedal(c: CanvasRenderingContext2D, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  rrect(c, "#E5487D", -5, -16, 4.5, 14, 1);
  rrect(c, "#5CC8FF", 0.5, -16, 4.5, 14, 1);
  c.fillStyle = "#E8A020";
  c.beginPath();
  c.arc(0, 4, 10, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = SUN;
  c.beginPath();
  c.arc(0, 4, 7.4, 0, Math.PI * 2);
  c.fill();
  rrect(c, "#FFF2B0", -2.4, -0.6, 4.8, 9, 2);
  c.restore();
}

const setupIjazah: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const CODE = [...opts.current.code].slice(0, 3);
  while (CODE.length < 3) CODE.push(0);
  const wheels = CODE.map((_, i) => ({ v: (i * 3 + 2) % 10, disp: 0 }));
  wheels.forEach((w) => (w.disp = w.v));
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  const found = new Set<number>();
  let solved = false;
  let open = 0;
  let card = -1;
  let cardT = 0;
  let done = false;
  let flash = 0;
  let timer = 0;

  const step = (i: number, d: number) => {
    const w = wheels[i];
    if (!w || solved) return;
    w.v += d;
    sfx("tick", mod10(w.v));
    if (wheels.every((x, k) => mod10(x.v) === CODE[k])) {
      solved = true;
      sfx("unlock");
      burst(sparks, 80, 110, [SUN, "#FFFFFF", "#FF8FB8"], 40, 90, 160);
    }
  };

  const down = (e: PointerEvent) => {
    if (done || card >= 0) return;
    const p = to(e);
    if (!solved) {
      const i = WX.findIndex((x) => p.x >= x - 13 && p.x <= x + 13);
      if (i >= 0 && p.y > WY - 16 && p.y < WY + 40) step(i, p.y < WY + 12 ? 1 : -1);
      return;
    }
    if (open < 0.9) return;
    const hit = ITEM.findIndex((it, i) => !found.has(i) && Math.hypot(p.x - it.x, p.y - it.y) < 22);
    if (hit < 0) return;
    card = hit;
    cardT = 1.5;
    sfx("note");
  };
  canvas.addEventListener("pointerdown", down);

  const finishCard = () => {
    const w = card;
    card = -1;
    found.add(w);
    flyers.push({ word: w, age: 0 });
    sfx("ting");
    burst(sparks, 80, 100, [SUN, "#FF8FB8", "#FFFFFF"], 22, 60, 120);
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
    for (const f of flyers) f.age += dt;
    for (const w of wheels) w.disp += (w.v - w.disp) * Math.min(1, dt * 14);
    if (solved) open = Math.min(1, open + dt * 1.1);
    if (card >= 0) {
      cardT -= dt;
      if (cardT <= 0) finishCard();
    }

    // langit malam dan bintang
    bands(c, ["#1A2A5A", "#2A3A8A", "#5A6AC0"], 0, 150);
    for (let i = 0; i < 26; i += 1) {
      const k = 0.5 + 0.5 * Math.sin(t * 2 + i);
      glow(c, "#FFE8A0", (i * 41) % W, (i * 23) % 110, i % 6 === 0 ? 2.6 : 1.4, 0.3 + k * 0.5);
    }
    topIjazah(c, t, open);
    glow(c, SUN, 80, 100, 70, 0.3 + open * 0.3);
    rrect(c, "#1A2040", 0, 146, W, 12, 0);
    rrect(c, "#2A3260", 0, 146, W, 3, 0);

    // peti: badan
    rrect(c, "#8A4A2A", 30, 96, 100, 50, 4);
    for (const px of [48, 80, 112]) rrect(c, "rgba(106,58,26,0.55)", px - 8, 96, 16, 50, 0);
    rrect(c, SUN, 30, 108, 100, 6, 0);
    rrect(c, SUN, 30, 128, 100, 6, 0);
    if (open > 0) glow(c, "#FFE08A", 80, 98, 40, open * 0.8);

    // roda angka
    if (open < 1) {
      c.globalAlpha = 1 - open;
      rrect(c, "#E8A020", 36, WY - 8, 88, 38, 6);
      WX.forEach((x, i) => {
        const w = wheels[i];
        rrect(c, PLUM, x - 12, WY - 4, 24, 30, 4);
        label(c, String(mod10(Math.round(w?.disp ?? 0))), x, WY + 17, "#FFE08A", 13);
        if (!solved) {
          c.fillStyle = "#FFE08A";
          c.beginPath();
          c.moveTo(x, WY - 2);
          c.lineTo(x - 4, WY + 3);
          c.lineTo(x + 4, WY + 3);
          c.fill();
          c.beginPath();
          c.moveTo(x, WY + 24);
          c.lineTo(x - 4, WY + 19);
          c.lineTo(x + 4, WY + 19);
          c.fill();
        }
      });
      c.globalAlpha = 1;
    }

    // tutup peti membuka dengan engsel di kiri
    c.save();
    c.translate(30, 96);
    c.rotate(-open * 1.6);
    rrect(c, "#9A5A32", 0, -18, 100, 18, 7);
    rrect(c, SUN, 0, -10, 100, 5, 0);
    c.restore();

    // isi peti: gulungan, topi, medali melayang naik
    if (open > 0) {
      const k = Math.min(1, open);
      ITEM.forEach((it, i) => {
        if (found.has(i)) return;
        const bob = Math.sin(t * 3 + i * 2) * 2;
        const x = 80 + (it.x - 80) * k;
        const y = 100 + (it.y - 100) * k + bob;
        if (open >= 0.9) glow(c, "#FFE8A0", x, y, 20, 0.35 + Math.sin(t * 5 + i) * 0.1);
        if (i === 0) drawScroll(c, x, y, 0.5 + 0.5 * k);
        else if (i === 1) drawCap(c, x, y, 0.5 + 0.5 * k);
        else drawMedal(c, x, y, 0.5 + 0.5 * k);
      });
    }

    // kertas kode angkatan
    if (!solved) {
      rrect(c, "#FFF4E0", 36, 14, 88, 26, 4);
      label(c, "KODE ANGKATAN", 80, 24, PLUM, 5.5);
      CODE.forEach((d, i) => label(c, String(d), 58 + i * 22, 37, "#E5487D", 11));
    }
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#2A1B3D", 4, 158, W - 8, 30, 5);
    WORDS.forEach((w, i) => {
      const got = found.has(i) && !flyers.some((f) => f.word === i && f.age < 0.8);
      rrect(c, got ? (SLOT[i] ?? SUN) : "#3B3050", 9 + i * 49, 164, 46, 20, 4);
      if (got) label(c, w, 32 + i * 49, 178, INK, 6.5, 42);
      else label(c, "?", 32 + i * 49, 179, "#7C6F95", 9);
    });
    for (const f of flyers) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = 80 + (32 + f.word * 49 - 80) * e;
      const y = 100 + (174 - 100) * e - Math.sin(k * Math.PI) * 16;
      if (k < 1) label(c, WORDS[f.word] ?? "", x, y, "#FFFFFF", 9);
    }
    if (solved && found.size === 0 && card < 0 && open >= 0.9) label(c, "Ketuk isi peti", 80, 10, "#FFFFFF", 7);

    if (card >= 0) {
      const k = Math.min(1, (1.5 - cardT) / 0.35);
      const e = 1 - (1 - k) ** 3;
      c.save();
      c.translate(80, 90);
      c.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
      c.translate(-80, -90);
      rrect(c, "rgba(0,0,0,0.5)", 0, 0, W, 150, 0);
      rrect(c, SUN, 28, 56, 104, 66, 8);
      rrect(c, PLUM, 31, 59, 98, 60, 6);
      label(c, ["GULUNGAN IJAZAH", "TOPI TOGA", "MEDALI"][card] ?? "", 80, 74, "#FFE8A0", 6, 90);
      label(c, WORDS[card] ?? "", 80, 98, SLOT[card] ?? SUN, 13, 90);
      label(c, `Wisuda ${card + 1} dari ${WORDS.length}`, 80, 114, "#FFFFFF", 5.5, 90);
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

export function Ijazah({ onWin, t, theme, code }: P) {
  return <SceneCanvas aria="Game gulungan ijazah: putar roda angka peti" caption={t("Ketuk roda angka sampai cocok dengan kode angkatan di kertas, lalu buka isi peti.")} setup={setupIjazah} onWin={onWin} theme={theme} code={code} />;
}
