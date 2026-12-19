"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { chibi } from "@/components/surprise/scene-chibi";
import { topGerbang } from "@/components/surprise/scene-top";
import { reportStep, SceneCanvas, W, H, INK, topState, bands, burst, drawSparks, glow, label, loop, rrect, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Gerbang Kampus (desain wisuda): tahan layar agar wisudawan berjalan menyusuri taman kampus.
 * Di tiap penanda (bangku, air mancur) berhenti sebentar, satu kata kenangan muncul. Di ujung jalan gerbang terbuka.
 * Tidak ada kalah.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PLUM = "#2A1B3D";
const WORDS = ["KELAS", "SIDANG", "LULUS"] as const;
const SLOT = ["#FF8FB8", "#5CC8FF", "#7CFFB2"] as const;
const MARK = [120, 235, 352] as const;
const END = 372;
/** Titik berhenti tiap penanda: di samping bangku/air mancur, dan di depan tengah gerbang. */
const STOP = [MARK[0] - 14, MARK[1] - 14, MARK[2] + 5] as const;
const SPEED = 42;
const GROUND = 150;

const setupGerbang: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const flyers: { word: number; age: number }[] = [];
  const got = new Set<number>();
  let pos = 20;
  let step = 0;
  let holding = false;
  let moved = false;
  let open = -1;
  let openT = 0;
  let gate = 0;
  let flash = 0;
  let done = false;
  let timer = 0;

  const down = (e: PointerEvent) => {
    void to(e);
    holding = true;
  };
  const up = () => {
    holding = false;
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  const arrive = (i: number) => {
    if (i === WORDS.length - 1) {
      done = true;
      got.add(i);
      flyers.push({ word: i, age: 0 });
      sfx("unlock");
      timer = window.setTimeout(() => {
        sfx("cheer");
        flash = 1;
        burst(sparks, 80, 110, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
      }, 900);
      timer = window.setTimeout(() => opts.current.onWin(), 2600);
      return;
    }
    open = i;
    openT = 1.5;
    sfx("note");
  };

  const finishOpen = () => {
    const w = open;
    open = -1;
    got.add(w);
    flyers.push({ word: w, age: 0 });
    sfx("ting");
    burst(sparks, 80, 100, [SUN, "#FF8FB8", "#FFFFFF"], 22, 60, 120);
    reportStep(got.size, WORDS.length);
  };

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    for (const f of flyers) f.age += dt;
    if (open >= 0) {
      openT -= dt;
      if (openT <= 0) finishOpen();
    }
    if (done) gate = Math.min(1, gate + dt * 0.9);
    const walking = holding && open < 0 && !done;
    if (walking) {
      moved = true;
      pos = Math.min(END, pos + SPEED * dt);
      step += dt * 2.2;
      MARK.forEach((m, i) => {
        if (!got.has(i) && open !== i && pos >= (STOP[i] ?? m - 14)) {
          pos = Math.max(pos, STOP[i] ?? m - 14);
          if (!done) arrive(i);
        }
      });
    }
    const cam = Math.max(0, Math.min(pos - 50, 260));
    const sx = (wx: number) => wx - cam;

    // langit, awan, bukit
    topGerbang(c, t, cam);
    bands(c, ["#7AC8FF", "#A8DCFF", "#D0EEFF", "#F2FAFF"], 0, 124);
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 90 - cam * 0.25 + t * 2) % 220) - 30;
      rrect(c, "rgba(255,255,255,0.9)", cx, 18 + (i % 2) * 20, 34, 9, 4.5);
      rrect(c, "rgba(255,255,255,0.9)", cx + 8, 12 + (i % 2) * 20, 20, 10, 5);
    }
    for (let x = -20; x < W + 20; x += 4) {
      const wx = x + cam * 0.5;
      rrect(c, "#6AC86A", x, 98 + Math.sin(wx * 0.04) * 8, 4, 30, 0);
    }
    // gedung kampus (atap biru, bendera)
    const bx = sx(150);
    rrect(c, "#D8C8A8", bx, 70, 130, 70, 0);
    rrect(c, "#B8A888", bx, 70, 130, 6, 0);
    c.fillStyle = "#3A5CC9";
    c.beginPath();
    c.moveTo(bx - 8, 70);
    c.lineTo(bx + 65, 36);
    c.lineTo(bx + 138, 70);
    c.closePath();
    c.fill();
    rrect(c, "#CFD6EE", bx + 63, 18, 3, 20, 0);
    rrect(c, "#E5487D", bx + 66, 18, 14, 8, 0);
    for (let i = 0; i < 4; i += 1) rrect(c, "#7AA8D8", bx + 10 + i * 30, 84, 16, 26, 8);
    rrect(c, "#5A3A2A", bx + 52, 104, 26, 36, 10);
    // pohon
    [60, 140, 300].forEach((tx) => {
      const x = sx(tx);
      rrect(c, "#6A4A2A", x - 2, 112, 5, 38, 0);
      rrect(c, "#3A8A4A", x - 15, 88, 31, 31, 15);
      rrect(c, "#4AAA5A", x - 9, 82, 20, 20, 10);
    });
    // rumput dan jalan
    rrect(c, "#4AA85A", 0, 128, W, 22, 0);
    rrect(c, "#6AC86A", 0, 128, W, 3, 0);
    rrect(c, "#E0D0B8", 0, GROUND - 14, W, 22, 0);
    rrect(c, "#C8B8A0", 0, GROUND - 14, W, 2, 0);

    // bangku
    {
      const x = sx(MARK[0]);
      rrect(c, "#8A5A38", x - 14, GROUND - 22, 28, 4, 1);
      rrect(c, "#8A5A38", x - 14, GROUND - 14, 28, 4, 1);
      rrect(c, "#4A2E1A", x - 12, GROUND - 10, 3, 9, 0);
      rrect(c, "#4A2E1A", x + 9, GROUND - 10, 3, 9, 0);
    }
    // air mancur
    {
      const x = sx(MARK[1]);
      rrect(c, "#B8C8D8", x - 18, GROUND - 10, 36, 11, 5);
      rrect(c, "#5CC8FF", x - 15, GROUND - 12, 30, 5, 2.5);
      rrect(c, "#B8C8D8", x - 2, GROUND - 30, 4, 20, 1);
      for (let i = 0; i < 6; i += 1) {
        const a = ((i / 6 + t * 0.7) % 1) * Math.PI;
        rrect(c, "rgba(200,240,255,0.9)", x + Math.cos(a) * 11 - 1, GROUND - 14 - Math.sin(a) * 14, 2, 2, 1);
      }
    }
    // gerbang akhir
    {
      const x = sx(MARK[2]);
      rrect(c, "#E8DCC4", x - 22, GROUND - 52, 10, 52, 1);
      rrect(c, "#E8DCC4", x + 22, GROUND - 52, 10, 52, 1);
      rrect(c, "#C8B898", x - 22, GROUND - 58, 54, 8, 2);
      label(c, "KAMPUS", x + 5, GROUND - 52, "#FFFFFF", 5);
      const wing = 18 * (1 - gate);
      rrect(c, "#3A5CC9", x - 12, GROUND - 46, wing, 46, 1);
      rrect(c, "#3A5CC9", x + 22 - wing, GROUND - 46, wing, 46, 1);
      if (gate > 0) glow(c, "#FFD98A", x + 5, GROUND - 22, 30, gate * 0.7);
    }
    // penanda berkilau
    MARK.slice(0, 2).forEach((m, i) => {
      if (got.has(i)) return;
      const x = sx(m);
      const bob = Math.sin(t * 4 + i) * 2;
      glow(c, "#FFE8A0", x, GROUND - 46 + bob, 9, 0.55);
      rrect(c, "#FF3D7A", x - 3, GROUND - 50 + bob, 6, 6, 3);
    });

    // wisudawan
    const px = sx(pos);
    chibi(c, px, GROUND, 1.2, { shirt: "#1B1A3A", hat: done ? "none" : "toga", pose: done ? "cheer" : walking ? "walk" : "stand", step });
    drawSparks(c, sparks);

    // meja kata
    rrect(c, "#6A4228", 4, 156, W - 8, 32, 5);
    rrect(c, "#8A5A38", 4, 156, W - 8, 4, 3);
    WORDS.forEach((w, i) => {
      const have = got.has(i) && !flyers.some((f) => f.word === i && f.age < 0.8);
      rrect(c, have ? (SLOT[i] ?? SUN) : "#3B3050", 9 + i * 49, 164, 46, 20, 4);
      if (have) label(c, w, 32 + i * 49, 178, INK, 6.5, 42);
      else label(c, "?", 32 + i * 49, 179, "#7C6F95", 9);
    });
    for (const f of flyers) {
      const k = Math.min(1, f.age / 0.8);
      const e = 1 - (1 - k) ** 3;
      const x = 80 + (32 + f.word * 49 - 80) * e;
      const y = 100 + (174 - 100) * e - Math.sin(k * Math.PI) * 16;
      if (k < 1) label(c, WORDS[f.word] ?? "", x, y, "#FFFFFF", 9);
    }
    if (!moved) label(c, "Tahan layar untuk berjalan", 80, 14, "#FFFFFF", 7);

    if (open >= 0) {
      const k = Math.min(1, (1.5 - openT) / 0.35);
      const e = 1 - (1 - k) ** 3;
      c.save();
      c.translate(80, 80);
      c.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
      c.translate(-80, -80);
      rrect(c, SUN, 28, 46, 104, 66, 8);
      rrect(c, PLUM, 31, 49, 98, 60, 6);
      label(c, open === 0 ? "DI BANGKU TAMAN" : "DI AIR MANCUR", 80, 64, "#FFE8A0", 6, 90);
      label(c, WORDS[open] ?? "", 80, 88, SLOT[open] ?? SUN, 13, 90);
      label(c, `Kampus ${open + 1} dari ${WORDS.length}`, 80, 104, "#FFFFFF", 5.5, 90);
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
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
};

export function Gerbang({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game gerbang kampus" caption={t("Tahan layar untuk berjalan menyusuri taman kampus sampai gerbang terakhir.")} setup={setupGerbang} onWin={onWin} theme={theme} />;
}
