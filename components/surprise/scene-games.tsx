"use client";

import { sfx, startPour, startRoll } from "@/lib/scene-sound";
import { photoArt } from "@/components/surprise/scene-toga";
import { bust, chibi } from "@/components/surprise/scene-chibi";
import { ball } from "@/components/surprise/scene-rocket-art";
import { SPRITES, type PixelTheme } from "@/lib/pixel-themes";
import {
  SceneCanvas, reportStep, setCaption, W, H, bands, bits, burst, digit, disc, drawSparks, glow, label, loop, rect, rrect, stepSparks, vgrad,
  type Ctx, type Spark, type SceneSetup,
  cloudAt,
  ridge,
  starPath,
  topState,
} from "@/components/surprise/scene-kit";
import { topKelereng, topSiram } from "@/components/surprise/scene-top";
import { topPinata } from "@/components/surprise/scene-top-b";

/** Lima game 8-bit bergaya adegan penuh. Tiap game punya mekanik dan efek suara sesuai tema. */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const INK = "#111111";
const PAPER = "#FFF4E0";
const SUN = "#FFD84D";
const mod10 = (n: number) => ((n % 10) + 10) % 10;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function mix(a: string, b: string, k: number) {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = (i: number) => Math.round(lerp(p(a, i), p(b, i), clamp(k, 0, 1))).toString(16).padStart(2, "0");
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

/* ───────────── 1. Pengakuan: Brankas Surat (kunci angka, roda berdetak) ───────────── */

const WX = [40, 68, 96];
const WY = 94;
const WH = 34;
const WD = 24;
const STEP = 22;
const BIRD = ["...bbb.", "..bkbbo", ".bbbbb.", ".bwwwb.", "..y.y.."];

const ITEMS = [
  { x: 31, y: 84, w: 34, h: 44 },
  { x: 71, y: 98, w: 24, h: 30 },
  { x: 103, y: 108, w: 28, h: 20 },
] as const;

/** Tampilan isi brankas diperbesar: foto kenangan, buku catatan (halaman terbalik), dan surat yang ditarik dari amplop. */
function drawViewer(c: Ctx, which: number, vt: number, t: number, accent: string) {
  const ease = clamp(vt / 0.35, 0, 1);
  rect(c, "rgba(10,4,20,0.72)", 0, 0, W, H);
  const k = 0.3 + 0.7 * ease;
  c.save();
  c.translate(80, 100);
  c.scale(k, k);
  c.translate(-80, -100);
  if (which === 0) {
    rect(c, INK, 20, 46, 120, 100);
    rect(c, "#B8864B", 22, 48, 116, 96);
    rect(c, "#8B5E2E", 22, 48, 116, 3);
    rect(c, INK, 30, 56, 100, 80);
    rect(c, PAPER, 32, 58, 96, 76);
    photoArt(c, 40, 66, 80, 60);
    rect(c, "#FFE9A8", 74, 43, 12, 5);
    for (let i = 0; i < 3; i += 1) bits(c, SPRITES.hati, 36 + i * 44, 52 - Math.round(Math.sin(t * 3 + i) * 3), 2, accent);
  } else if (which === 1) {
    rect(c, INK, 18, 58, 124, 84);
    rect(c, "#3F6FD1", 20, 60, 120, 80);
    rect(c, "#FFF4E0", 24, 64, 55, 72);
    rect(c, "#FFF4E0", 81, 64, 55, 72);
    rect(c, INK, 79, 62, 2, 76);
    for (let r = 0; r < 7; r += 1) {
      rect(c, "#C9B287", 30, 72 + r * 9, 40 - (r % 3) * 7, 2);
      rect(c, "#C9B287", 87, 72 + r * 9, 40 - ((r + 1) % 3) * 7, 2);
    }
    bits(c, SPRITES.hati, 104, 120, 2, "#FF8FB8");
    const ft = (t * 0.7) % 1;
    const wf = Math.round(55 * Math.cos(ft * Math.PI));
    if (Math.abs(wf) > 1) {
      rect(c, INK, wf >= 0 ? 81 : 81 + wf, 63, Math.abs(wf) + 1, 74);
      rect(c, "#FFFDF4", wf >= 0 ? 81 : 82 + wf, 64, Math.abs(wf), 72);
    }
  } else {
    const slide = clamp((vt - 0.4) / 0.9, 0, 1);
    rect(c, INK, 28, 100, 104, 56);
    rect(c, "#E2C592", 30, 102, 100, 52);
    const py = 104 - Math.round(slide * 62);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, 154);
    c.clip();
    rect(c, INK, 40, py, 80, 80);
    rect(c, PAPER, 42, py + 2, 76, 76);
    for (let r = 0; r < 7; r += 1) rect(c, "#C9B287", 48, py + 12 + r * 9, 64 - (r % 3) * 9, 2);
    bits(c, SPRITES.hati, 104, py + 62, 2, accent);
    c.restore();
    rect(c, INK, 28, 124, 104, 32);
    rect(c, "#F6E3C5", 30, 126, 100, 28);
    for (let i = 0; i < 24; i += 1) {
      rect(c, "#D8B98A", 30 + i, 126 + i, 1, 1);
      rect(c, "#D8B98A", 129 - i, 126 + i, 1, 1);
    }
    if (slide < 0.2) disc(c, "#E5487D", 80, 130, 7);
  }
  c.restore();
  label(c, ["FOTO KENANGAN", "BUKU KENANGAN", "SURAT UNTUKMU"][which] ?? "", 80, 32, "#FFE9A8", 8);
  if (vt > 0.9 && Math.floor(t * 2) % 2) label(c, "Ketuk untuk menutup", 80, 176, "#FFFFFF", 6);
}

const setupKunci: SceneSetup = (c, canvas, to, opts) => {
  // Kode brankas diisi pembuat halaman (3 angka); bawaan 1-4-3. Dibekukan saat game dimulai.
  const CODE = [...opts.current.code].slice(0, 3);
  while (CODE.length < 3) CODE.push(0);
  const wheels = CODE.map(() => ({ v: 0, disp: 0 }));
  const sparks: Spark[] = [];
  let open = 0;
  let solved = false;
  let bestMatch = 0;
  let hint = -1;
  let hintT = 0;
  let birdT = 0;
  let timer = 0;
  const opened = new Set<number>();
  let viewing = -1;
  let viewT = 0;
  let drag: { i: number; acc: number; last: number; total: number } | null = null;

  const step = (i: number, d: number) => {
    const w = wheels[i];
    if (!w || solved) return;
    w.v += d;
    sfx("tick", mod10(w.v));
    if (hint === i) hint = -1;
    const mc = wheels.filter((x, k) => mod10(x.v) === CODE[k]).length;
    bestMatch = Math.max(bestMatch, mc);
    if (wheels.every((x, k) => mod10(x.v) === CODE[k])) {
      solved = true;
      sfx("unlock");
      burst(sparks, 80, 110, [opts.current.theme.color, SUN, "#FFFFFF", "#FF8FB8"], 40, 90, 160);
      setCaption("Brankasnya terbuka!\nKetuk bingkai, buku, dan surat satu per satu");
    }
  };

  const down = (e: PointerEvent) => {
    const p = to(e);
    if (solved) {
      if (open < 1) return;
      if (viewing >= 0) {
        if (viewT < 0.6) return;
        viewing = -1;
        sfx("page");
        if (opened.size >= 3) {
          setCaption("");
          timer = window.setTimeout(() => opts.current.onWin(), 500);
        } else setCaption(`Bagus! Tinggal ${3 - opened.size} lagi\nKetuk isi brankas yang belum dibuka`);
        return;
      }
      const hit = ITEMS.findIndex((it) => p.x >= it.x - 3 && p.x <= it.x + it.w + 3 && p.y >= it.y - 3 && p.y <= it.y + it.h + 3);
      if (hit >= 0) {
        viewing = hit;
        viewT = 0;
        sfx("ting");
        const first = !opened.has(hit);
        opened.add(hit);
        setCaption(["Foto kenangan kalian", "Buku catatan kalian", "Surat untukmu"][hit] ?? "");
        if (first) reportStep(opened.size, 3);
      }
      return;
    }
    if (p.x > 116 && p.x < 150 && p.y > 34 && p.y < 66) {
      sfx("chirp");
      birdT = 0.6;
      const wrong = wheels.findIndex((w, k) => mod10(w.v) !== CODE[k]);
      if (wrong >= 0) {
        hint = wrong;
        hintT = 3;
      }
      return;
    }
    const i = WX.findIndex((x) => p.x >= x - 3 && p.x <= x + WD + 3);
    if (i >= 0 && p.y > WY - 16 && p.y < WY + WH + 16) {
      drag = { i, acc: 0, last: p.y, total: 0 };
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // abaikan
      }
    }
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const p = to(e);
    const d = drag.last - p.y;
    drag.last = p.y;
    drag.acc += d;
    drag.total += Math.abs(d);
    while (drag.acc >= 9) {
      step(drag.i, 1);
      drag.acc -= 9;
    }
    while (drag.acc <= -9) {
      step(drag.i, -1);
      drag.acc += 9;
    }
  };
  const up = (e: PointerEvent) => {
    if (drag && drag.total < 5) step(drag.i, to(e).y < WY + WH / 2 ? 1 : -1);
    drag = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const stop = loop((dt, t) => {
    for (const w of wheels) w.disp += (w.v - w.disp) * Math.min(1, dt * 14);
    if (solved) open = Math.min(1, open + dt * 1.1);
    if (viewing >= 0) viewT += dt;
    hintT = Math.max(0, hintT - dt);
    birdT = Math.max(0, birdT - dt);
    stepSparks(sparks, dt);
    const theme = opts.current.theme;

    // Langit senja
    bands(c, ["#2B1B4E", "#3F2566", "#5C2F73", "#8A3F7A", "#C25A7C", "#E8795F", "#F6A66A"], 0, 98);
    for (let i = 0; i < 20; i += 1) {
      const sx = (i * 41) % W;
      const sy = (i * 17) % 48;
      const k = 0.5 + 0.5 * Math.sin(t * 2 + i);
      glow(c, "#FFF4E0", sx, sy, 2.2, 0.3 + k * 0.5);
    }
    glow(c, "#FFF2C9", 132, 22, 26, 0.5);
    disc(c, "#FFF2C9", 132, 22, 9);
    c.save();
    c.globalAlpha = 0.5;
    disc(c, "#EAD9A8", 129, 19, 2);
    disc(c, "#EAD9A8", 136, 26, 2);
    c.restore();
    // Garis kota
    for (let i = 0; i < 12; i += 1) {
      const bh = 14 + ((i * 29) % 26);
      vgrad(c, "#3A2458", "#1E1033", i * 14 - 2, 100 - bh, 13, bh);
      for (let k = 0; k < 3; k += 1) {
        if ((i + k) % 3 === 0) {
          glow(c, "#FFE680", i * 14 + 2 + k * 4, 100 - bh + 5 + (k % 2) * 8, 4, 0.4);
          rrect(c, "#FFE680", i * 14 + 1 + k * 4, 100 - bh + 4 + (k % 2) * 8, 2.4, 2.4, 0.6);
        }
      }
    }
    // Lantai
    rect(c, "#6B4A3A", 0, 160, W, 32);
    for (let i = 0; i < 8; i += 1) rect(c, "#8B5E48", i * 22 + ((i * 7) % 5), 164 + (i % 2) * 12, 18, 4);
    rect(c, INK, 0, 159, W, 2);
    // Bunga kecil
    for (const [fx, fy, fc] of [[8, 172, "#FF8FB8"], [18, 180, SUN], [140, 176, "#FF8FB8"], [150, 170, "#8FD6FF"]] as const) {
      rect(c, "#3FAE4A", fx + 1, fy + 2, 1, 4);
      rect(c, fc, fx, fy, 3, 3);
    }

    // Burung penolong
    const hop = birdT > 0 ? Math.abs(Math.sin(t * 24)) * 4 : Math.floor(t * 1.5) % 5 === 0 ? 1 : 0;
    bits(c, BIRD, 120, 40 - hop, 4, "#C98B5E");
    rect(c, "#F6E3C5", 124, 48 - hop, 12, 4);
    rect(c, INK, 130, 45 - hop, 2, 2);
    rect(c, "#FFB020", 148, 44 - hop, 3, 2);

    // Isi brankas (terlihat saat pintu terbuka)
    if (open > 0) {
      rect(c, INK, 22, 56, 116, 104);
      rect(c, "#3A1230", 25, 59, 110, 98);
      rect(c, "#5C2048", 25, 59, 110, 12);
      const rise = Math.min(1, open * 1.3);
      // rak kayu di dalam brankas; bingkai foto, buku, dan surat berdiri di atasnya
      rect(c, "#8B5E48", 25, 130, 110, 4);
      rect(c, INK, 25, 134, 110, 1);
      rect(c, "#2A0C24", 25, 135, 110, 22);
      glow(c, "#FFE9A8", 80, 100, 56, 0.16 + Math.sin(t * 3) * 0.04);
      ITEMS.forEach((it, i) => {
        const yy = it.y + Math.round((1 - rise) * 26);
        if (i === 0) {
          rect(c, INK, it.x, yy, it.w, it.h);
          rect(c, "#B8864B", it.x + 1, yy + 1, it.w - 2, it.h - 2);
          rect(c, PAPER, it.x + 4, yy + 4, it.w - 8, it.h - 8);
          photoArt(c, it.x + 6, yy + 6, it.w - 12, it.h - 12);
          rect(c, INK, it.x + 10, yy + it.h, it.w - 20, 3);
        } else if (i === 1) {
          rect(c, INK, it.x, yy, it.w, it.h);
          rect(c, "#3F6FD1", it.x + 1, yy + 1, it.w - 2, it.h - 2);
          rect(c, "#2B4FA0", it.x + 1, yy + 1, 4, it.h - 2);
          rect(c, "#FFE9A8", it.x + 9, yy + 6, it.w - 15, 3);
          rect(c, "#FFE9A8", it.x + 9, yy + 12, it.w - 20, 2);
          bits(c, SPRITES.hati, it.x + 12, yy + 18, 2, "#FF8FB8");
        } else {
          rect(c, INK, it.x, yy, it.w, it.h);
          rect(c, "#F6E3C5", it.x + 1, yy + 1, it.w - 2, it.h - 2);
          for (let k = 0; k < 9; k += 1) {
            rect(c, "#D8B98A", it.x + 1 + k, yy + 1 + k, 1, 1);
            rect(c, "#D8B98A", it.x + it.w - 2 - k, yy + 1 + k, 1, 1);
          }
          disc(c, "#E5487D", it.x + Math.round(it.w / 2), yy + 12, 4);
        }
        if (open >= 1 && !opened.has(i)) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 5 + i);
          glow(c, "#FFFFFF", it.x + it.w / 2, yy + it.h / 2, 18, 0.12 + pulse * 0.16);
          rect(c, "#FFFFFF", it.x + it.w - 3, yy - 4 - Math.round(pulse * 2), 2, 2);
        } else if (open >= 1) {
          rect(c, "#7CFFB2", it.x + it.w - 6, yy - 6, 2, 2);
          rect(c, "#7CFFB2", it.x + it.w - 4, yy - 8, 2, 2);
          rect(c, "#7CFFB2", it.x + it.w - 8, yy - 8, 2, 2);
        }
      });
    }

    // Pintu (bergeser membuka dari kanan)
    const dw = Math.max(0, Math.round(116 * (1 - open)));
    if (dw > 0) {
      c.save();
      c.beginPath();
      c.rect(22, 56, dw, 104);
      c.clip();
      rect(c, INK, 22, 56, 116, 104);
      rect(c, "#E8627C", 25, 59, 110, 98);
      rect(c, "#F59AAE", 25, 59, 110, 4);
      rect(c, "#C94A66", 25, 153, 110, 4);
      for (const [rx, ry] of [[29, 63], [126, 63], [29, 148], [126, 148]] as const) rect(c, "#FFE9A8", rx, ry, 3, 3);
      bits(c, SPRITES.hati, 112, 68, 2, theme.color, false);
      rect(c, PAPER, 54, 66, 52, 18);
      rect(c, INK, 54, 66, 52, 1);
      rect(c, INK, 54, 83, 52, 1);
      rect(c, SUN, 74, 62, 12, 5);
      CODE.forEach((n, i) => digit(c, n, 63 + i * 16, 71, 2, INK));
      rect(c, INK, 34, WY - 4, 92, WH + 8);
      rect(c, "#F2B13D", 36, WY - 2, 88, WH + 4);
      wheels.forEach((w, i) => {
        const x = WX[i] ?? 0;
        rect(c, PAPER, x, WY, WD, WH);
        const base = Math.floor(w.disp);
        const frac = w.disp - base;
        c.save();
        c.beginPath();
        c.rect(x, WY, WD, WH);
        c.clip();
        for (let k = -2; k <= 2; k += 1) {
          const cy = WY + WH / 2 + (k - frac) * STEP;
          digit(c, mod10(base + k), x + (WD - 9) / 2, cy - 7, 3, INK);
        }
        c.restore();
        rect(c, "#00000026", x, WY, WD, 7);
        rect(c, "#00000026", x, WY + WH - 7, WD, 7);
        rect(c, INK, x + 9, WY - 7, 7, 1);
        rect(c, INK, x + 10, WY - 6, 5, 1);
        rect(c, INK, x + 11, WY - 5, 3, 1);
        rect(c, INK, x + 9, WY + WH + 6, 7, 1);
        rect(c, INK, x + 10, WY + WH + 5, 5, 1);
        rect(c, INK, x + 11, WY + WH + 4, 3, 1);
      });
      rect(c, INK, 46, 138, 68, 14);
      rect(c, "#6B5B7B", 48, 140, 64, 10);
      rect(c, "#B9AEC9", 52, 144, 56, 3);
      c.restore();
    }

    // Petunjuk arah dari burung
    if (hintT > 0 && hint >= 0 && Math.floor(t * 5) % 2) {
      const w = wheels[hint];
      const x = WX[hint] ?? 0;
      const up = w ? mod10((CODE[hint] ?? 0) - mod10(w.v)) <= 5 : true;
      const ay = up ? WY - 16 : WY + WH + 8;
      for (let k = 0; k < 4; k += 1) rect(c, "#B6F22E", x + 12 - (up ? k : 3 - k) - 0, ay + k * (up ? 1 : -1) + (up ? 0 : 3), 1 + (up ? k : 3 - k) * 2, 1);
    }

    drawSparks(c, sparks);
    if (viewing >= 0) drawViewer(c, viewing, viewT, t, theme.color);
    if (t < 8 && !solved) label(c, "Geser angka. Butuh bantuan? Ketuk burung", 80, 182, "#FFE9A8", 6);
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

export function Kunci({ onWin, t, theme, code }: P) {
  return <SceneCanvas aria="Game brankas surat: putar roda angka" caption={t("Geser atau ketuk roda angka sampai cocok dengan kode di kertas.")} setup={setupKunci} onWin={onWin} theme={theme} code={code} />;
}

/* ───────────── 2. Ulang Tahun: Pukul Piñata (tongkat, permen berhamburan) ───────────── */

const PINATA_COLORS = ["#FF5C8A", SUN, "#5CC8FF", "#7CFFB2"];
const NEED_HITS = 5;

const setupPinata: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  let theta = 0.55;
  let omega = 0;
  let hits = 0;
  let swing = -1;
  let hitDone = false;
  let popped = false;
  let shake = 0;
  let timer = 0;
  const anchorX = 80;
  const anchorY = 12;
  const L = 76;
  const hand = { x: 34, y: 130 };

  const start = () => {
    if (swing >= 0 || popped) return;
    swing = 0;
    hitDone = false;
    sfx("swish");
  };
  const down = (e: PointerEvent) => {
    to(e);
    start();
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    omega += -14 * Math.sin(theta) * dt;
    omega *= 1 - 0.22 * dt;
    theta += omega * dt;
    const px = anchorX + L * Math.sin(theta);
    const py = anchorY + L * Math.cos(theta) + 13;

    let alpha = -0.7;
    if (swing >= 0) {
      swing += dt / 0.3;
      const k = Math.min(1, swing);
      alpha = -0.7 + 2.2 * (1 - (1 - k) * (1 - k));
      if (swing > 1) alpha = lerp(1.5, -0.7, Math.min(1, (swing - 1) / 0.5));
      const tipX = hand.x + 58 * Math.sin(alpha);
      const tipY = hand.y - 58 * Math.cos(alpha);
      if (!hitDone && !popped && swing > 0.2 && swing < 0.95 && Math.hypot(tipX - px, tipY - py) < 24) {
        hitDone = true;
        hits += 1;
        omega += 3.2;
        shake = 0.18;
        sfx("whack");
        if (hits >= NEED_HITS) {
          popped = true;
          sfx("pop");
          burst(sparks, px, py, [...PINATA_COLORS, "#FFFFFF", "#FF8FB8"], 70, 120, 200);
          timer = window.setTimeout(() => opts.current.onWin(), 1500);
        } else {
          reportStep(hits, NEED_HITS);
          window.setTimeout(() => sfx("candy"), 90);
          burst(sparks, px, py, PINATA_COLORS, 12, 55, 260);
        }
      }
      if (swing >= 1.5) swing = -1;
    }
    shake = Math.max(0, shake - dt);
    stepSparks(sparks, dt);

    topPinata(c, t);
    // Dinding pesta dan lantai
    for (let i = 0; i < 10; i += 1) rect(c, i % 2 ? "#FFD9E8" : "#FFF1B8", i * 16, 0, 16, 140);
    rect(c, "#B77B4A", 0, 140, W, 52);
    for (let i = 0; i < 6; i += 1) rect(c, "#9C6439", 0, 146 + i * 9, W, 1);
    rect(c, INK, 0, 139, W, 2);
    // Bunting
    for (let i = 0; i < 10; i += 1) {
      const col = PINATA_COLORS[i % 4] ?? SUN;
      for (let r = 0; r < 7; r += 1) rect(c, col, i * 16 + 2 + r, 5 + r, 12 - r * 2, 1);
    }
    rect(c, "#6B5B4B", 0, 4, W, 1);
    // Balon
    for (const [bx, by, bc] of [[10, 44, "#FF8FB8"], [26, 60, "#5CC8FF"], [150, 48, SUN], [136, 66, "#7CFFB2"]] as const) {
      const bob = Math.round(Math.sin(t * 2 + bx) * 2);
      rect(c, "#6B5B4B", bx, by + 8 + bob, 1, 22);
      disc(c, INK, bx, by + bob, 8);
      disc(c, bc, bx, by + bob, 7);
      rect(c, "#FFFFFF", bx - 3, by - 4 + bob, 2, 2);
    }
    // Kado di lantai
    bits(c, SPRITES.kado, 116, 136, 3, "#FF8FB8");
    bits(c, SPRITES.kado, 136, 144, 3, "#5CC8FF");

    c.save();
    if (shake > 0) c.translate(Math.round((Math.random() - 0.5) * 3), 0);
    // Tali dan piñata
    if (!popped) {
      c.strokeStyle = "#6B5B4B";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(anchorX, anchorY);
      c.lineTo(px, py - 13);
      c.stroke();
      // Piñata bintang: pinggir tinta, kertas warna-warni
      starPath(c, px, py, 15, 7);
      c.lineJoin = "round";
      c.strokeStyle = INK;
      c.lineWidth = 3.4;
      c.stroke();
      c.save();
      starPath(c, px, py, 15, 7);
      c.clip();
      for (let i = 0; i < 10; i += 1) {
        const a0 = -Math.PI / 2 + (i * Math.PI) / 5;
        const a1 = a0 + Math.PI / 5;
        c.fillStyle = PINATA_COLORS[i % 4] ?? SUN;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(a0) * 18, py + Math.sin(a0) * 18);
        c.lineTo(px + Math.cos(a1) * 18, py + Math.sin(a1) * 18);
        c.closePath();
        c.fill();
      }
      c.fillStyle = "rgba(255,255,255,0.5)";
      c.fillRect(Math.round(px - 7), Math.round(py - 8), 4, 2);
      c.fillRect(Math.round(px - 7), Math.round(py - 6), 2, 3);
      c.restore();
    }
    c.restore();

    // Anak dengan tongkat
    chibi(c, 22, 148, 1.55, { shirt: opts.current.theme.color, pants: "#3A5FA8", hair: "#5A3A22", hat: opts.current.theme.hat, pose: "stand", handR: { x: hand.x, y: hand.y }, mouth: popped ? "open" : "smile" });
    // Tongkat
    const tipX2 = hand.x + 58 * Math.sin(alpha);
    const tipY2 = hand.y - 58 * Math.cos(alpha);
    c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = 4.6;
    c.beginPath();
    c.moveTo(hand.x, hand.y);
    c.lineTo(tipX2, tipY2);
    c.stroke();
    c.strokeStyle = "#C98B5E";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(hand.x, hand.y);
    c.lineTo(tipX2, tipY2);
    c.stroke();
    c.strokeStyle = "#FF5C8A";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(hand.x + 48 * Math.sin(alpha), hand.y - 48 * Math.cos(alpha));
    c.lineTo(tipX2, tipY2);
    c.stroke();

    drawSparks(c, sparks);
    for (let i = 0; i < NEED_HITS; i += 1) {
      rect(c, INK, 5 + i * 11, 18, 10, 10);
      rect(c, i < hits ? SUN : "#FFFFFF", 6 + i * 11, 19, 8, 8);
    }
    if (t < 4 && hits === 0) label(c, "Ketuk untuk memukul!", 80, 176, "#FFFFFF", 8);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Pinata({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game pukul piñata" caption={t("Ketuk untuk mengayun tongkat saat piñata lewat. 5 pukulan sampai pecah!")} setup={setupPinata} onWin={onWin} theme={theme} />;
}

/* ───────────── 3. Anniversary: Jentik Kelereng (kelereng bergelinding) ───────────── */

type Peg = { x: number; y: number; r: number; color: string };
const CANDY = ["#FF5C8A", "#FFD24A", "#5CC8FF", "#7CFFB2", "#A58CFF", "#FF9A5C"];
/** Tiga nada (terang, dasar, gelap) untuk bola berbayang. */
const shade = (hex: string): [string, string, string] => [mix(hex, "#FFFFFF", 0.55), hex, mix(hex, "#1B1226", 0.4)];
const MARBLE_R = 5;
const JAR = { x: 80, y: 52 };
const START = { x: 80, y: 164 };
const PEGS: Peg[] = [
  { x: 60, y: 104, r: 8, color: "#FF6A9A" },
  { x: 106, y: 120, r: 8, color: "#5CC8FF" },
  { x: 126, y: 84, r: 5, color: "#B6F22E" },
];
const MARBLE_NEED = 3;

const setupKelereng: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const roll = startRoll();
  const sparks: Spark[] = [];
  const m = { x: START.x, y: START.y, vx: 0, vy: 0 };
  let mode: "ready" | "aim" | "roll" | "sink" | "wait" = "ready";
  let aim = { x: START.x, y: START.y };
  let count = 0;
  let sinkT = 0;
  let waitT = 0;
  let appear = 0;
  let clinkAt = 0;
  let timer = 0;
  const minX = 8 + MARBLE_R;
  const maxX = W - 8 - MARBLE_R;
  const minY = 26 + MARBLE_R;
  const maxY = H - 8 - MARBLE_R;

  const down = (e: PointerEvent) => {
    if (mode !== "ready") return;
    aim = to(e);
    mode = "aim";
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  const move = (e: PointerEvent) => {
    if (mode === "aim") aim = to(e);
  };
  const up = () => {
    if (mode !== "aim") return;
    const dx = m.x - aim.x;
    const dy = m.y - aim.y;
    const pull = Math.min(70, Math.hypot(dx, dy));
    if (pull < 8) {
      mode = "ready";
      return;
    }
    const n = Math.hypot(dx, dy) || 1;
    m.vx = (dx / n) * pull * 3.6;
    m.vy = (dy / n) * pull * 3.6;
    mode = "roll";
    sfx("launch");
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const clink = (t: number) => {
    if (t - clinkAt < 0.07) return;
    clinkAt = t;
    sfx("clink");
  };

  const stop = loop((dt, t) => {
    const theme = opts.current.theme;
    let speed = 0;
    if (mode === "roll") {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const damp = Math.exp(-0.95 * dt);
      m.vx *= damp;
      m.vy *= damp;
      speed = Math.hypot(m.vx, m.vy);
      if (m.x < minX || m.x > maxX) {
        m.x = clamp(m.x, minX, maxX);
        m.vx *= -0.78;
        if (speed > 40) clink(t);
      }
      if (m.y < minY || m.y > maxY) {
        m.y = clamp(m.y, minY, maxY);
        m.vy *= -0.78;
        if (speed > 40) clink(t);
      }
      for (const peg of PEGS) {
        const dx = m.x - peg.x;
        const dy = m.y - peg.y;
        const dist = Math.hypot(dx, dy);
        const gap = peg.r + MARBLE_R;
        if (dist > 0 && dist < gap) {
          const nx = dx / dist;
          const ny = dy / dist;
          const dot = m.vx * nx + m.vy * ny;
          if (dot < 0) {
            m.vx -= 1.85 * dot * nx;
            m.vy -= 1.85 * dot * ny;
          }
          m.x = peg.x + nx * gap;
          m.y = peg.y + ny * gap;
          if (speed > 30) clink(t);
          burst(sparks, m.x, m.y, ["#FFFFFF", peg.color], 4, 30, 0);
        }
      }
      const jd = Math.hypot(m.x - JAR.x, m.y - JAR.y);
      speed = Math.hypot(m.vx, m.vy);
      if (jd < 9 && speed < 240) {
        mode = "sink";
        sinkT = 0;
        sfx("plink", count);
        count += 1;
        burst(sparks, JAR.x, JAR.y, ["#FFFFFF", SUN, theme.color], 14, 60, 120);
      } else if (speed < 7) {
        mode = "wait";
        waitT = 0.45;
        m.vx = 0;
        m.vy = 0;
      }
    } else if (mode === "sink") {
      sinkT += dt;
      m.x = lerp(m.x, JAR.x, 0.25);
      m.y = lerp(m.y, JAR.y, 0.25);
      if (sinkT > 0.4) {
        if (count >= MARBLE_NEED) {
          reportStep(count, MARBLE_NEED);
          mode = "wait";
          waitT = 99;
          sfx("applause", 2);
          timer = window.setTimeout(() => opts.current.onWin(), 900);
        } else {
          reportStep(count, MARBLE_NEED);
          mode = "ready";
          m.x = START.x;
          m.y = START.y;
          appear = 0.3;
        }
      }
    } else if (mode === "wait" && waitT < 90) {
      waitT -= dt;
      if (waitT <= 0) {
        mode = "ready";
        m.x = START.x;
        m.y = START.y;
        appear = 0.3;
      }
    }
    roll.set(mode === "roll" ? Math.min(1, speed / 200) : 0);
    appear = Math.max(0, appear - dt);
    stepSparks(sparks, dt);

    // Alas pastel ber-dither (warna tema), konfeti kecil, bingkai meja
    const tone = theme.color;
    const frame = mix(tone, "#2B1B3D", 0.62);
    topKelereng(c, t, mix(tone, "#FFFFFF", 0.9));
    bands(c, [mix(tone, "#FFFFFF", 0.9), mix(tone, "#FFFFFF", 0.76), mix(tone, "#FFFFFF", 0.6)], 0, H);
    for (let i = 0; i < 26; i += 1) rect(c, CANDY[i % 6] as string, 12 + ((i * 47) % 134), 32 + ((i * 61) % 146), 2, 2 + (i % 2));
    rect(c, frame, 0, 0, W, 26);
    rect(c, frame, 0, 0, 8, H);
    rect(c, frame, W - 8, 0, 8, H);
    rect(c, frame, 0, H - 8, W, 8);
    rect(c, mix(tone, "#FFFFFF", 0.38), 8, 26, W - 16, 1);
    rect(c, INK, 8, 27, W - 16, 1);
    rect(c, mix(tone, "#FFFFFF", 0.3), 8, 8, 1, H - 16);
    // HUD kelereng terkumpul
    for (let i = 0; i < MARBLE_NEED; i += 1) {
      disc(c, INK, 16 + i * 14, 12, 6);
      disc(c, i < count ? theme.color : mix(frame, "#000000", 0.35), 16 + i * 14, 12, 5);
      if (i < count) rect(c, "#FFFFFF", 14 + i * 14, 9, 2, 2);
    }

    // Toples kaca (tampak atas): bibir kaca, isi permen yang makin penuh, kilau
    disc(c, "#00000026", JAR.x + 2, JAR.y + 3, 16);
    disc(c, INK, JAR.x, JAR.y, 16);
    disc(c, "#F4FBFF", JAR.x, JAR.y, 14);
    disc(c, mix(tone, "#2B1B4E", 0.55), JAR.x, JAR.y, 11);
    for (let i = 0; i < 5; i += 1) ball(c, JAR.x - 6 + ((i * 5) % 12), JAR.y - 5 + ((i * 7) % 10), 2.2, shade(CANDY[(i + 2) % 6] as string));
    for (let i = 0; i < count; i += 1) ball(c, JAR.x - 5 + i * 5, JAR.y + 2 - (i % 2) * 4, 3.4, shade(theme.color));
    rect(c, "#FFFFFF", JAR.x - 11, JAR.y - 9, 4, 2);
    rect(c, "#FFFFFF", JAR.x - 12, JAR.y - 6, 2, 3);

    // Pasak berupa permen bulat berbayang
    for (const peg of PEGS) {
      disc(c, "#00000033", peg.x + 2, peg.y + 3, peg.r);
      ball(c, peg.x, peg.y, peg.r, shade(peg.color));
    }

    // Garis bidik
    if (mode === "aim") {
      const dx = m.x - aim.x;
      const dy = m.y - aim.y;
      const pull = Math.min(70, Math.hypot(dx, dy));
      const n = Math.hypot(dx, dy) || 1;
      for (let i = 1; i <= Math.floor(pull / 7) + 1; i += 1) rect(c, frame, m.x + (dx / n) * i * 9 - 1, m.y + (dy / n) * i * 9 - 1, 3, 3);
      for (let i = 1; i <= 4; i += 1) rect(c, INK, m.x - (dx / n) * i * (pull / 5) - 1, m.y - (dy / n) * i * (pull / 5) - 1, 2, 2);
    }

    // Kelereng
    if (!(mode === "wait" && waitT > 90)) {
      const r = mode === "sink" ? Math.max(1, Math.round(MARBLE_R * (1 - sinkT / 0.45))) : appear > 0 ? Math.round(MARBLE_R * (1 - appear / 0.3) + 1) : MARBLE_R;
      disc(c, "#00000040", m.x + 1, m.y + 2, r);
      if (r > 2) ball(c, m.x, m.y, r + 1, shade(theme.color));
      else disc(c, theme.color, m.x, m.y, r);
    }
    drawSparks(c, sparks);
  });

  return () => {
    stop();
    roll.stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Kelereng({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game jentik kelereng" caption={t("Tarik kelereng ke belakang lalu lepas. Masukkan 3 kelereng ke toples hati.")} setup={setupKelereng} onWin={onWin} theme={theme} />;
}

/* ───────────── 4. Minta Maaf: Siram Bunga Layu (air mengalir) ───────────── */

const ZONES: ReadonlyArray<readonly [number, number]> = [[0.45, 0.65], [0.55, 0.72], [0.4, 0.55]];
const GAUGE = { x: 136, top: 72, h: 80 };

const setupSiram: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const pour = startPour();
  const sparks: Spark[] = [];
  const drops: Spark[] = [];
  let holding = false;
  let locked = false;
  let m = 0;
  let stage = 0;
  let drain = false;
  let pose = 0;
  let msg = "";
  let msgT = 0;
  let dropT = 0;
  let timer = 0;

  const say = (s: string) => {
    msg = s;
    msgT = 1.3;
  };
  const down = (e: PointerEvent) => {
    to(e);
    if (stage >= 3 || drain || locked) return;
    holding = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  const up = () => {
    locked = false;
    if (!holding) return;
    holding = false;
    if (m < 0.06) return;
    const [lo, hi] = ZONES[stage] ?? [0.5, 0.7];
    if (m >= lo && m <= hi) {
      stage += 1;
      sfx("grow");
      drain = true;
      burst(sparks, 80, 100, [opts.current.theme.color, SUN, "#FFFFFF", "#7CFFB2"], 36, 80, 90);
      reportStep(stage, 3);
      if (stage >= 3) timer = window.setTimeout(() => opts.current.onWin(), 1700);
    } else if (m < lo) {
      sfx("oops");
      say("Kurang sedikit lagi");
    }
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const stop = loop((dt, t) => {
    const theme = opts.current.theme;
    pose = clamp(pose + (holding ? dt * 6 : -dt * 6), 0, 1);
    pour.set(holding ? 1 : 0);
    if (holding) {
      m += 0.3 * dt;
      dropT -= dt;
      if (dropT <= 0) {
        dropT = 0.035;
        const tx = lerp(8, 50, pose) + 27;
        const ty = lerp(60, 84, pose) + 11;
        drops.push({ x: tx + (Math.random() - 0.5) * 2, y: ty, vx: 8 + Math.random() * 6, vy: 30, life: 2, max: 2, color: "#7CC8FF", size: 2, grav: 240 });
      }
      if (m >= 1) {
        holding = false;
        locked = true;
        m = 0;
        sfx("splash");
        burst(sparks, 80, 120, ["#7CC8FF", "#FFFFFF"], 24, 70, 260);
        say("Kebanyakan! Coba lagi");
      }
    }
    if (drain) {
      m = Math.max(0, m - dt * 0.9);
      if (m <= 0) drain = false;
    }
    stepSparks(sparks, dt);
    stepSparks(drops, dt);
    for (const d of drops) {
      if (d.y >= 119 && d.life > 0) {
        d.life = 0;
        if (Math.random() < 0.6) burst(sparks, d.x, 119, ["#BFE6FF", "#FFFFFF"], 2, 26, 160);
      }
    }
    msgT = Math.max(0, msgT - dt);

    // Langit mengikuti tahap bunga
    const SKY = [["#7C7A9A", "#A3A3C0", "#D5D3E4"], ["#98A8C8", "#BBCBE0", "#E2E9EF"], ["#7FC0E8", "#A9DDF5", "#EAF7FF"], ["#62C2FF", "#9FE0FF", "#FFF3C4"]];
    topSiram(c, t, (SKY[stage] ?? SKY[0] ?? [])[0] ?? "#BFE6FF");
    bands(c, SKY[stage] ?? SKY[0] ?? [], 0, 118);
    if (stage === 0) for (let i = 0; i < 26; i += 1) rect(c, "#8E9AC0", (i * 37) % W, (i * 53 + t * 80) % 112, 1, 4);
    if (stage >= 3) {
      disc(c, SUN, 130, 28, 11);
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + t * 0.5;
        rect(c, SUN, 130 + Math.cos(a) * 17, 28 + Math.sin(a) * 17, 3, 3);
      }
    }
    const cloud = stage === 0 ? "#6F788C" : "#FFFFFF";
    for (const [cx, cy] of [[20, 24], [92, 38], [118, 14]] as const) {
      const ox = Math.round(((cx + t * 3) % 190) - 15);
      cloudAt(c, cloud, ox, cy - 4, 30, 12);
    }
    // Bukit berlapis dan tanah: kering dan cokelat saat layu, makin hijau tiap tahap
    const HILL = ["#6B7A74", "#7FA088", "#8CCB8A", "#9BDB8A"][stage] ?? "#9BDB8A";
    ridge(c, mix(HILL, "#FFFFFF", 0.18), (x) => 100 + Math.sin(x * 0.045) * 9, 128);
    ridge(c, HILL, (x) => 112 + Math.sin(x * 0.08 + 1) * 6, 128);
    const LAND = [["#8A7A62", "#5E4E3C"], ["#7A9A5A", "#4F6B3C"], ["#8FD36B", "#58B86A"], ["#8FD36B", "#58B86A"]][stage] ?? ["#8FD36B", "#58B86A"];
    bands(c, LAND, 126, 66);
    rect(c, mix(LAND[0] as string, "#FFFFFF", 0.3), 0, 126, W, 2);
    for (let i = 0; i < 12; i += 1) {
      if (stage === 0) rect(c, "#4E4030", i * 14 + 6, 150 + (i % 4) * 9, 3, 2);
      else rect(c, "#3FAE4A", i * 14 + 4, 168 + (i % 3) * 6, 2, 5);
    }

    // Pot dan tanah
    for (let row = 0; row < 32; row += 1) {
      const w = 44 - Math.floor((row * 12) / 32);
      rect(c, INK, 80 - w / 2 - 1, 124 + row, w + 2, 1);
      rect(c, row < 3 ? "#E58B5C" : "#C4673A", 80 - w / 2, 124 + row, w, 1);
      if (row >= 3) {
        rect(c, "#E8956A", 80 - w / 2, 124 + row, 5, 1);
        rect(c, "#9C4E28", 80 + w / 2 - 6, 124 + row, 6, 1);
      }
    }
    rect(c, INK, 54, 120, 52, 8);
    rect(c, "#D9784A", 55, 121, 50, 6);
    rect(c, mix("#9B7B55", "#4B3322", m / 0.7), 60, 118, 40, 4);

    // Bunga sesuai tahap
    const bx = 80;
    const by = 118;
    const sway = Math.round(Math.sin(t * 2) * (stage >= 1 ? 1 : 0));
    const green = stage === 0 ? "#8A8F5A" : "#3FAE4A";
    if (stage === 0) {
      for (let i = 0; i < 18; i += 1) rect(c, green, bx - 1, by - i, 3, 1);
      for (let i = 0; i < 14; i += 1) rect(c, green, bx - 1 + i, by - 18 + Math.floor(i / 3), 3, 2);
      for (let i = 0; i < 5; i += 1) disc(c, INK, bx + 16 + Math.cos(i * 1.257 + 0.5) * 5, by - 10 + Math.sin(i * 1.257 + 0.5) * 5, 4);
      for (let i = 0; i < 5; i += 1) disc(c, "#D8A0B8", bx + 16 + Math.cos(i * 1.257 + 0.5) * 5, by - 10 + Math.sin(i * 1.257 + 0.5) * 5, 3);
      disc(c, INK, bx + 16, by - 10, 3.5);
      disc(c, "#9A7A5A", bx + 16, by - 10, 2.5);
      rect(c, "#8A8F5A", bx - 8, by - 6, 6, 3);
    } else {
      const top = [0, 22, 32, 40][stage] ?? 40;
      for (let i = 0; i < top; i += 1) rect(c, green, bx - 1 + sway, by - i, 3, 1);
      rect(c, green, bx - 9 + sway, by - 10, 8, 3);
      rect(c, green, bx + 3 + sway, by - 16, 8, 3);
      const hy = by - top;
      if (stage === 1) disc(c, "#7FD36B", bx + sway, hy, 3);
      if (stage === 2) {
        disc(c, "#3FAE4A", bx + sway, hy + 2, 5);
        disc(c, "#FF8FB8", bx + sway, hy - 1, 5);
      }
      if (stage === 3) {
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          disc(c, i % 2 ? theme.color : "#FF8FB8", bx + sway + Math.cos(a) * 9, hy + Math.sin(a) * 9, 5);
        }
        disc(c, INK, bx + sway, hy, 6);
        disc(c, SUN, bx + sway, hy, 5);
      }
    }

    // Poci
    const cx = Math.round(lerp(8, 50, pose));
    const cy = Math.round(lerp(60, 84, pose));
    rect(c, INK, cx - 6, cy + 1, 7, 11);
    rect(c, "#9CC4E8", cx - 4, cy + 3, 3, 7);
    rect(c, INK, cx - 1, cy - 1, 21, 16);
    rect(c, "#6FA8DC", cx + 1, cy + 1, 17, 12);
    rect(c, "#A8D0F0", cx + 1, cy + 1, 17, 3);
    for (let i = 0; i < 4; i += 1) {
      const sy = pose > 0.5 ? cy + 5 + i * 2 : cy + 3 - i * 2;
      rect(c, INK, cx + 19 + i * 3, sy - 1, 5, 5);
      rect(c, "#6FA8DC", cx + 20 + i * 3, sy, 3, 3);
    }

    // Tetes air
    for (const d of drops) if (d.life > 0) rect(c, d.color, d.x, d.y, 2, 4);
    drawSparks(c, sparks);

    // Pengukur air
    const [lo, hi] = ZONES[Math.min(stage, 2)] ?? [0.5, 0.7];
    rect(c, INK, GAUGE.x - 2, GAUGE.top - 2, 16, GAUGE.h + 4);
    rect(c, "#FFFFFF", GAUGE.x, GAUGE.top, 12, GAUGE.h);
    rect(c, "#7CFF8A", GAUGE.x, GAUGE.top + GAUGE.h * (1 - hi), 12, GAUGE.h * (hi - lo));
    rect(c, "#3A9BE8", GAUGE.x, GAUGE.top + GAUGE.h * (1 - Math.min(1, m)), 12, GAUGE.h * Math.min(1, m));
    rect(c, INK, GAUGE.x - 4, GAUGE.top + GAUGE.h * (1 - Math.min(1, m)) - 1, 4, 3);
    label(c, "AIR", GAUGE.x + 6, GAUGE.top - 6, "#FFFFFF", 7);
    for (let i = 0; i < 3; i += 1) {
      rect(c, INK, 5 + i * 11, 5, 10, 10);
      rect(c, i < stage ? "#FF8FB8" : "#FFFFFF", 6 + i * 11, 6, 8, 8);
    }
    if (msgT > 0) label(c, msg, 80, 100, "#FFFFFF", 8);
  });

  return () => {
    stop();
    pour.stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Siram({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game siram bunga layu" caption={t("Tahan layar untuk menyiram, lepas saat air tepat di zona hijau. Hidupkan bunganya 3 kali.")} setup={setupSiram} onWin={onWin} theme={theme} />;
}

/* Lempar Toga (Hari Toga) kini ada di scene-toga.tsx. */
export { Toga } from "@/components/surprise/scene-toga";
