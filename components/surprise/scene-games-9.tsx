"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topKue } from "@/components/surprise/scene-top-b";
import { reportStep, SceneCanvas, topState, W, H, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Kue Tengah Malam (desain ulang tahun): dapur jam 23.40, enam lemari. Tiga lemari menyimpan lilin, kue, dan kartu doa.
 * Ketuk lemari untuk membukanya. Lemari kosong berderit; tiga derit membuat si tidur menggeliat (meteran berisik kembali nol).
 * Tidak ada kalah. Setelah tiga ditemukan, jam berdentang tengah malam.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["LILIN", "KUE", "DOA"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
/** Lemari berisi (indeks lemari 0..5 -> kata), lainnya kosong. */
const TAG_AT = [-1, 0, -1, 1, 2, -1] as const;

type Cab = { x: number; y: number; w: number; h: number; tag: number; swing: number; want: number; hold: number; junk: number };

function buildCabs(): Cab[] {
  const list: Cab[] = [];
  for (let i = 0; i < 6; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    list.push({ x: 10 + col * 48, y: 56 + row * 44, w: 44, h: 38, tag: TAG_AT[i] ?? -1, swing: 0, want: 0, hold: 0, junk: i % 3 });
  }
  return list;
}

function item(c: CanvasRenderingContext2D, kind: number, junk: boolean, cx: number, by: number, t: number) {
  if (junk) {
    if (kind === 0) {
      rrect(c, "#8A8FA8", cx - 9, by - 9, 18, 9, 2);
      rrect(c, "#8A8FA8", cx + 8, by - 7, 6, 2, 1);
    } else if (kind === 1) {
      rrect(c, "#FFF4E0", cx - 5, by - 8, 10, 8, 2);
      rrect(c, "#FFF4E0", cx + 4, by - 6, 4, 4, 2);
    } else {
      rrect(c, "#9AD8FF", cx - 6, by - 12, 12, 12, 3);
      rrect(c, "#7C5CFF", cx - 7, by - 14, 14, 3, 1);
    }
    return;
  }
  if (kind === 0) {
    [-6, 0, 6].forEach((dx, i) => {
      rrect(c, ["#5CC8FF", "#FFD24A", "#FF7AA8"][i] ?? "#5CC8FF", cx + dx - 1.5, by - 14, 3, 14, 0);
      glow(c, "#FFD98A", cx + dx, by - 17, 5, 0.6 + Math.sin(t * 8 + i) * 0.2);
      disc(c, "#FFD24A", cx + dx, by - 16.5, 1.6);
    });
  } else if (kind === 1) {
    rrect(c, "#E2A870", cx - 11, by - 10, 22, 10, 2);
    rrect(c, "#FFB3D0", cx - 11, by - 13, 22, 4, 2);
    rrect(c, "#5CC8FF", cx - 1, by - 20, 2, 7, 0);
    glow(c, "#FFD98A", cx, by - 22, 5, 0.7);
    disc(c, "#FFD24A", cx, by - 21.5, 1.6);
  } else {
    rrect(c, "#FFF4E0", cx - 10, by - 15, 20, 15, 2);
    disc(c, "#FF5C8A", cx - 2.6, by - 9, 2.6);
    disc(c, "#FF5C8A", cx + 2.6, by - 9, 2.6);
    c.fillStyle = "#FF5C8A";
    c.beginPath();
    c.moveTo(cx - 5, by - 8);
    c.lineTo(cx + 5, by - 8);
    c.lineTo(cx, by - 2.5);
    c.closePath();
    c.fill();
  }
}

function drawCab(c: CanvasRenderingContext2D, k: Cab, t: number, found: boolean) {
  rrect(c, "#2A1B3D", k.x - 1, k.y - 1, k.w + 2, k.h + 2, 4);
  if (k.swing > 0.02) {
    rrect(c, "#150E24", k.x + 2, k.y + 2, k.w - 4, k.h - 4, 3);
    rrect(c, "#3A2A55", k.x + 2, k.y + k.h * 0.55, k.w - 4, 2, 0);
    const cx = k.x + k.w / 2 + 5;
    const by = k.y + k.h * 0.55;
    if (k.tag >= 0 && !found) item(c, k.tag, false, cx, by, t);
    else if (k.tag < 0) item(c, k.junk, true, cx, by, t);
  }
  // pintu terbuka menyempit di engsel kiri
  const dw = Math.max(5, (k.w - 2) * (1 - k.swing * 0.85));
  {
    rrect(c, "#B98A5A", k.x, k.y, dw, k.h, 3);
    rrect(c, "#D8AE7E", k.x + 2, k.y + 2, Math.max(1, dw - 4), k.h - 4, 2);
    rrect(c, "#9A6C42", k.x + 2, k.y + k.h - 5, Math.max(1, dw - 4), 3, 1);
    if (dw > 18) disc(c, SUN, k.x + dw - 6, k.y + k.h / 2, 2);
  }
  if (found) rrect(c, SUN, k.x + 4, k.y + 3, k.w - 8, 2.4, 1);
}

const setupKue: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const cabs = buildCabs();
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  const found = new Set<number>();
  let open = -1;
  let openT = 0;
  let wrongT = 0;
  let wrongX = 80;
  let wrongY = 90;
  let creak = 0;
  let stirT = 0;
  let flash = 0;
  let done = false;
  let doneT = 0;
  let timer = 0;

  const down = (e: PointerEvent) => {
    if (done || open >= 0 || stirT > 0) return;
    const p = to(e);
    const hit = cabs.find((g) => p.x >= g.x && p.x <= g.x + g.w && p.y >= g.y && p.y <= g.y + g.h);
    if (!hit || hit.want > 0) return;
    sfx("page");
    hit.want = 1;
    hit.hold = 0.9;
    if (hit.tag >= 0 && !found.has(hit.tag)) {
      open = hit.tag;
      openT = 1.6;
      burst(sparks, hit.x + hit.w / 2, hit.y + hit.h / 2, [SUN, "#FF8FB8", "#FFFFFF"], 16, 50, 70);
      return;
    }
    wrongT = 1.1;
    wrongX = hit.x + hit.w / 2;
    wrongY = hit.y - 4;
    creak += 1;
    if (creak >= 3) {
      creak = 0;
      stirT = 1.4;
    }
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
      }, 1200);
      timer = window.setTimeout(() => opts.current.onWin(), 2800);
    } else reportStep(found.size, WORDS.length);
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    wrongT = Math.max(0, wrongT - dt);
    stirT = Math.max(0, stirT - dt);
    if (done) doneT += dt;
    for (const f of flyers) f.age += dt;
    for (const k of cabs) {
      if (k.hold > 0 && open < 0) k.hold -= dt;
      if (k.want > 0 && k.hold <= 0 && !(k.tag >= 0 && open === k.tag)) k.want = 0;
      k.swing += (k.want - k.swing) * Math.min(1, dt * 10);
      if (k.swing < 0.01 && k.want === 0) k.swing = 0;
    }
    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) finishOpen();
    }

    // dapur malam: dinding ungu tua, jendela berbulan, jam dinding, lemari, meja dan lantai
    topKue(c, t);
    bands(c, ["#1B1A44", "#2E2A62", "#4A3E7A"], 0, 150);
    rrect(c, "#C9B8A0", 9, 19, 38, 32, 3);
    rrect(c, "#0E0B2A", 12, 22, 32, 26, 2);
    glow(c, "#FFF4C8", 30, 34, 9, 0.5);
    disc(c, "#FFF4C8", 30, 34, 4.5);
    disc(c, "#0E0B2A", 32, 33, 4);
    for (const [sx, sy] of [[18, 28], [38, 27], [22, 42], [40, 44]] as const) rrect(c, "#FFFFFF", sx, sy + Math.sin(t * 3 + sx) * 0.4, 1, 1, 0);
    const cx0 = 130;
    const cy0 = 31;
    disc(c, "#8A6A50", cx0, cy0, 13);
    disc(c, "#F5EEE0", cx0, cy0, 11);
    const mk = done ? 40 + 20 * Math.min(1, doneT / 1.1) : 40;
    const ma = (mk / 60) * Math.PI * 2 - Math.PI / 2;
    const ha = ((11 + mk / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = INK;
    c.lineCap = "round";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(cx0, cy0);
    c.lineTo(cx0 + Math.cos(ma) * 8, cy0 + Math.sin(ma) * 8);
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(cx0, cy0);
    c.lineTo(cx0 + Math.cos(ha) * 5, cy0 + Math.sin(ha) * 5);
    c.stroke();
    c.lineCap = "butt";

    // meteran berisik
    label(c, "BERISIK", 77, 45, "#FFE8A0", 5);
    rrect(c, "rgba(0,0,0,0.5)", 52, 47, 50, 4, 2);
    if (creak > 0) rrect(c, "#FF8F8F", 52, 47, (50 * creak) / 3, 4, 2);

    for (const k of cabs) drawCab(c, k, t, k.tag >= 0 && found.has(k.tag));
    rrect(c, "#5A3A60", 0, 144, W, 12, 0);
    rrect(c, "#8A6090", 0, 144, W, 3, 0);
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#3A2A4A", 4, 158, W - 8, 30, 5);
    rrect(c, "#5A4A6A", 4, 158, W - 8, 4, 3);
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
    if (found.size === 0 && open < 0 && t < 10) label(c, "Cari kue di lemari dapur", 80, 12, "#FFFFFF", 7);
    if (wrongT > 0 && stirT <= 0) label(c, "Kosong... kreek!", wrongX, wrongY - (1.1 - wrongT) * 6, "#FFFFFF", 6);
    if (stirT > 0) {
      c.globalAlpha = Math.min(0.3, stirT * 0.3);
      c.fillStyle = "#FFE8A0";
      c.fillRect(0, 0, W, 150);
      c.globalAlpha = 1;
      label(c, "Dia menggeliat! Pelan-pelan...", 80, 100, "#FFFFFF", 8);
    }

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
      label(c, "DARI LEMARI", 80, 74, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 98, SLOT[open] ?? SUN, 13, 90);
      label(c, `Temuan ${open + 1} dari ${WORDS.length}`, 80, 114, "#FFFFFF", 5.5, 90);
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

export function Lemari({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kue tengah malam" caption={t("Buka lemari dapur, temukan lilin, kue, dan kartu doa sebelum dia bangun.")} setup={setupKue} onWin={onWin} theme={theme} />;
}
