"use client";

import { useMemo, useRef } from "react";
import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { topToga } from "@/components/surprise/scene-top";
import { INK, W, H, topState, bands, burst, disc, drawSparks, label, loop, rect, reportStep, SceneCanvas, setCaption, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { chibi } from "@/components/surprise/scene-chibi";

/**
 * Hari Toga (wisuda): seremoni bertahap. 1) tarik tali tirai, 2) antar wisudawan berjalan ke tiga tanda sorotan sampai meja
 * hakim (tiap tanda memunculkan kata), 3) tarik layar proyektor, foto kenangan tampil. Lalu halaman foto, dan penutup
 * (scene-finale: pindahkan tali toga, lempar topi) sebelum surat dan kartu kenangan.
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const FLOOR = 126;
const FEET = 160;
const MARKS = [52, 80, 106] as const;
/** Dosen berdiri sejajar wisudawan (garis kaki sama), tepat di sebelah tanda terakhir. */
const JUDGE_X = 134;
const TOTAL = 4;
const KNOB_TOP = 64;
const KNOB_END = 146;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const TIMES = ["07.30 TIRAI", "08.00 MASUK", "08.20 SOROTAN", "08.40 SOROTAN", "09.00 PROYEKTOR"];

let stageCv: HTMLCanvasElement | null = null;

/** Foto kenangan piksel kecil (bukit senja, dua wisudawan) untuk layar proyektor. */
/** Foto kenangan bawaan yang dipotong rapi ke kotaknya (aman dipakai di mana saja). */
export function photoArt(c: Ctx, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  memoryArt(c, x, y, w, h);
  c.restore();
}

export function memoryArt(c: Ctx, x: number, y: number, w: number, h: number) {
  bands(c, ["#FF6A3D", "#FF8E5E", "#FF93BE"], y, h);
  disc(c, "#FFF2B0", x + w - 14, y + 13, 7);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let i = 0; i < w; i += 1) {
    const top = Math.round(y + h - 14 - Math.sin(i * 0.1) * 4);
    rect(c, "#8FD13A", x + i, top, 1, y + h - top);
  }
  c.restore();
  for (const [gx, body] of [[x + 22, "#1B1A3A"], [x + 31, "#E5487D"]] as const) {
    rect(c, INK, gx - 3, y + h - 22, 7, 11);
    rect(c, body, gx - 2, y + h - 17, 5, 6);
    rect(c, "#F1C9A5", gx - 1, y + h - 21, 3, 3);
    rect(c, "#22264B", gx - 3, y + h - 24, 7, 2);
  }
}

export function ceremonyStage(): HTMLCanvasElement {
  if (stageCv) return stageCv;
  const e = document.createElement("canvas");
  e.width = W;
  e.height = H;
  const c = e.getContext("2d") as Ctx;
  bands(c, ["#0F1233", "#161B48", "#1F2660", "#161B48"], 0, FLOOR + 4);
  // lantai kayu
  bands(c, ["#6A3C32", "#5A3028", "#4A2620"], FLOOR, 40);
  for (let y = FLOOR + 7; y < FLOOR + 40; y += 7 + ((y - FLOOR) >> 4)) rect(c, "rgba(20,10,20,0.5)", 0, y, W, 1);
  for (let k = 0; k < 18; k += 1) rect(c, "rgba(20,10,20,0.4)", (k * 37) % W, FLOOR + 2 + (k % 5) * 7, 1, 6);
  rect(c, INK, 0, FLOOR - 1, W, 1);
  // spanduk marun dengan lambang
  for (const bx of [26, 112]) {
    rect(c, INK, bx - 1, 12, 24, 62);
    rect(c, "#7A1230", bx, 12, 22, 60);
    rect(c, "#C9A24A", bx, 12, 22, 3);
    rect(c, INK, bx, 72, 22, 1);
    for (let k = 0; k < 4; k += 1) rect(c, "#5A0E24", bx + k * 6, 72, 3, 3);
    disc(c, "#C9A24A", bx + 11, 36, 7);
    disc(c, "#7A1230", bx + 11, 36, 4);
    rect(c, "#C9A24A", bx + 10, 30, 2, 12);
  }
  // meja hakim (podium di belakang dosen)
  rect(c, INK, 119, 98, 31, 30);
  rect(c, "#8A5A32", 120, 99, 29, 28);
  rect(c, "#6A4222", 120, 99, 29, 3);
  disc(c, "#E0B050", 134, 114, 5);
  disc(c, "#8A5A32", 134, 114, 3);
  // tirai samping + kain atas
  for (const [x0, x1] of [[0, 17], [143, 159]] as const) {
    for (let x = x0; x <= x1; x += 1) {
      const f = x % 6;
      rect(c, f === 0 ? "#7A0E20" : f === 1 ? "#94122A" : f === 3 ? "#D42A44" : "#B8182E", x, 0, 1, FLOOR + 6);
    }
  }
  for (let x = 0; x < W; x += 1) {
    const f = x % 6;
    rect(c, f === 0 ? "#7A0E20" : f === 3 ? "#D42A44" : "#B8182E", x, 0, 1, 10);
  }
  rect(c, "#FFD24A", 0, 10, W, 1);
  for (let x = 0; x < W; x += 3) rect(c, "#FFD24A", x, 11, 1, 2);
  // lampu depan + penonton
  rect(c, INK, 0, 176, W, 16);
  for (let k = 0; k < 14; k += 1) {
    rect(c, "#3A2A4A", 4 + k * 11, 170, 5, 2);
    disc(c, "#1B1228", 8 + k * 11, 186, 7);
    disc(c, "#1B1228", 3 + k * 11, 190, 6);
  }
  rect(c, "#2A1A34", 0, 166, W, 4);
  stageCv = e;
  return e;
}

function curtainHalf(c: Ctx, x0: number, x1: number, left: boolean) {
  for (let x = Math.max(0, x0); x < Math.min(W, x1); x += 1) {
    const f = (left ? x : W - x) % 8;
    rect(c, f === 0 ? "#6A0A1C" : f === 1 ? "#8E1028" : f === 4 ? "#D42A44" : "#B01630", x, 0, 1, H);
  }
  const edge = left ? x1 - 1 : x0;
  rect(c, INK, edge, 0, 1, H);
  rect(c, "#FFD24A", left ? x1 - 2 : x0 + 1, 0, 1, H);
  for (let y = 150; y < H; y += 1) for (let x = Math.max(0, x0); x < Math.min(W, x1); x += 2) if ((x + y) % 4 === 0) rect(c, "#4A0814", x, y, 1, 1);
}

export const makeToga = (t: (text: string) => string): SceneSetup => (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  let phase: "curtain" | "walk" | "screen" | "end" = "curtain";
  let open = 0;
  let knob = KNOB_TOP;
  let drag = false;
  let paused = false;
  let k = 0;
  let timer = 0;
  const g = { x: 26, tx: 26, face: 1 };
  let walking = false;
  let beamX = MARKS[0] as number;
  let pull = 0;
  let pullDrag = false;
  let shown = 0;
  let cheer = 0;
  const lit: boolean[] = [false, false, false];

  const down = (e: PointerEvent) => {
    const p = to(e);
    if (paused) return;
    if (phase === "curtain") {
      if (Math.abs(p.x - 146) < 22 && p.y > knob - 24 && p.y < knob + 26) drag = true;
    } else if (phase === "walk") {
      drag = true;
      g.tx = p.x;
    } else if (phase === "screen") {
      if (p.y < 110) pullDrag = true;
    }
  };
  const move = (e: PointerEvent) => {
    const p = to(e);
    if (paused) return;
    if (phase === "curtain" && drag) {
      const nk = clamp(p.y, KNOB_TOP, KNOB_END);
      if (nk > knob + 2) sfx("tick", Math.floor((nk - KNOB_TOP) / 8));
      knob = Math.max(knob, nk);
      open = (knob - KNOB_TOP) / (KNOB_END - KNOB_TOP);
    } else if (phase === "walk" && drag) g.tx = p.x;
    else if (phase === "screen" && pullDrag) {
      const np = clamp((p.y - 36) / 52, 0, 1);
      if (np > pull + 0.04) sfx("tick", Math.floor(np * 8));
      pull = Math.max(pull, np);
    }
  };
  const up = () => {
    drag = false;
    pullDrag = false;
    if (phase === "curtain" && open < 0.95) {
      knob = KNOB_TOP + (knob - KNOB_TOP) * 0.5;
      open = (knob - KNOB_TOP) / (KNOB_END - KNOB_TOP);
    }
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(ev, up);

  const resume = () => {
    paused = false;
  };
  const cap = (n: number) => {
    if (phase === "curtain") setCaption(t("Tarik tali tirainya ke bawah ↓"), true);
    else if (phase === "walk") setCaption(`${t("Geser wisudawan ke tanda sorotan →")}\n${t("Sorotan")} ${n}/3`);
    else if (phase === "screen") setCaption(t("Tarik layar proyektornya turun ↓"));
  };
  cap(0);

  const stop = loop((dt, t) => {
    if (phase === "curtain" && open >= 0.95) {
      open = 1;
      phase = "walk";
      cap(0);
      sfx("whoosh");
      sfx("applause", 1);
      drag = false;
    }
    if (phase === "walk" && !paused) {
      const limit = MARKS[Math.min(k, 2)] as number;
      const target = clamp(g.tx, 26, limit);
      const dx = target - g.x;
      walking = Math.abs(dx) > 1;
      if (walking) {
        g.face = dx > 0 ? 1 : -1;
        g.x += Math.sign(dx) * Math.min(Math.abs(dx), 62 * dt);
      }
      beamX = MARKS[Math.min(k, 2)] as number;
      if (Math.abs(g.x - limit) < 3 && k < 3) {
        lit[k] = true;
        sfx("ting");
        burst(sparks, limit, FEET + 4, ["#FFD24A", "#FFFFFF", "#FF8FB8"], 22, 60, 120);
        cheer = 0.9;
        k += 1;
        walking = false;
        drag = false;
        if (k >= 3) {
          phase = "screen";
          sfx("applause", 2);
        }
        paused = reportStep(k, TOTAL, resume, k >= 3 ? "Tarik layar" : "Lanjut");
        cap(k);
      }
    }
    if (phase === "screen" && !paused && pull >= 0.97 && shown === 0) {
      shown = 1;
      sfx("note");
      sfx("cheer");
      burst(sparks, 80, 60, ["#FFD24A", "#FFFFFF", "#FF8FB8", "#5CC8FF"], 40, 90, 140);
      timer = window.setTimeout(() => {
        phase = "end";
        opts.current.onWin();
      }, 1700);
    }
    if (cheer > 0) cheer -= dt;
    stepSparks(sparks, dt);

    // ── gambar ──
    c.drawImage(ceremonyStage(), 0, 0);
    topToga(c, t);
    // sorotan ke tanda berikutnya
    if (phase === "walk" || phase === "screen") {
      const bx = phase === "screen" ? MARKS[2] : beamX;
      c.fillStyle = `rgba(255,248,220,${0.1 + Math.sin(t * 3) * 0.02})`;
      c.beginPath();
      c.moveTo(bx - 4, 14);
      c.lineTo(bx + 4, 14);
      c.lineTo(bx + 20, FEET + 8);
      c.lineTo(bx - 20, FEET + 8);
      c.fill();
    }
    // tanda sorotan di lantai
    MARKS.forEach((mx, i) => {
      const on = lit[i];
      const col = on ? "#FFD24A" : "#C9A24A";
      for (let d = -3; d <= 3; d += 1) {
        rect(c, col, mx + d, FEET + 6 + d, 1, 1);
        rect(c, col, mx + d, FEET + 6 - d, 1, 1);
      }
      if (!on && phase === "walk" && i === k) rect(c, "#FFFFFF", mx - 1, FEET + 3 + Math.round(Math.sin(t * 6) * 2), 3, 1);
    });
    // layar proyektor
    const sh = Math.round(pull * 50);
    rect(c, "#888AA0", 46, 30, 68, 3);
    rect(c, INK, 46, 33, 68, 1);
    if (sh > 0) {
      rect(c, INK, 49, 33, 62, sh + 2);
      rect(c, "#FFF8E8", 50, 34, 60, sh);
      if (sh > 8) {
        c.save();
        c.beginPath();
        c.rect(50, 34, 60, sh);
        c.clip();
        memoryArt(c, 52, 36, 56, 46);
        c.restore();
        if (shown === 0) rect(c, "rgba(255,248,232,0.55)", 50, 34, 60, sh);
      }
    }
    if (phase === "screen" && shown === 0) {
      const cy = 34 + sh;
      rect(c, "#FFD24A", 79, cy, 2, 6);
      rect(c, "#FFD24A", 77, cy + 6, 6, 3);
      for (let y = cy + 12; y < cy + 40; y += 6) if (Math.floor(t * 4 + y / 6) % 2) rect(c, "#FFFFFF", 80, y, 1, 3);
    }
    // dosen penguji: berdiri di garis lantai yang sama dengan wisudawan, menghadap ke kiri, membalik tali topi saat wisudawan tiba
    if (phase !== "curtain") {
      const flipping = k >= 3;
      chibi(c, JUDGE_X, FEET, 2, { shirt: "#7A1230", pants: "#3A1020", hair: "#8A8A9A", hat: "toga", pose: "stand", flip: true, mouth: flipping ? "open" : "smile", handR: flipping ? { x: g.x + 9, y: FEET - 31 + Math.sin(t * 8) * 2 } : undefined });
    }
    // wisudawan
    if (phase !== "curtain") {
      const pose = cheer > 0 || phase === "screen" ? "cheer" : walking ? "walk" : "stand";
      chibi(c, g.x, FEET, 2, { shirt: "#1B1A3A", pants: "#1B1A3A", hair: "#2A1B3D", hat: "toga", pose, step: (t * 2.4) % 1, flip: g.face < 0, mouth: cheer > 0 ? "open" : "smile" });
    }
    drawSparks(c, sparks);
    // tirai pembuka
    if (phase === "curtain" || open < 1) {
      const half = 80 - 62 * open;
      curtainHalf(c, 0, Math.round(half), true);
      curtainHalf(c, Math.round(W - half), W, false);
      // tali tirai di kanan
      rect(c, INK, 145, 0, 3, Math.round(knob));
      rect(c, "#FFD24A", 146, 0, 1, Math.round(knob));
      rect(c, INK, 142, Math.round(knob), 9, 10);
      rect(c, "#FFD24A", 143, Math.round(knob) + 1, 7, 8);
      for (let x = 143; x < 150; x += 2) rect(c, "#FFF2B0", x, Math.round(knob) + 10, 1, 6);
      if (phase === "curtain" && open === 0) {
        for (let y = KNOB_TOP + 24; y < KNOB_END - 6; y += 8) if (Math.floor(t * 4 + y / 8) % 2) rect(c, "#FFFFFF", 146, y, 1, 4);
      }
    }
    // jam acara + petunjuk
    const ti = phase === "curtain" ? 0 : phase === "walk" ? 1 + Math.min(k, 2) : 4;
    label(c, TIMES[ti] ?? "", 80, 7, "#FFF4E0", 6);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.removeEventListener(ev, up);
  };
};

export function Toga({ onWin, t, theme }: P) {
  const tRef = useRef(t);
  tRef.current = t;
  const setup = useMemo(() => makeToga((s) => tRef.current(s)), []);
  return <SceneCanvas aria="Game hari toga" caption={t("Tarik tali tirai, antar wisudawan ke tiap sorotan sampai meja hakim, lalu tarik layar proyektor.")} setup={setup} onWin={onWin} theme={theme} />;
}
