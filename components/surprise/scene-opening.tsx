"use client";

import { sfx } from "@/lib/scene-sound";
import type { SceneKind } from "@/lib/scene-story";
import { H, W, bands, burst, drawSparks, glow, label, loop, rect, sprite, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Pembuka tiap game (pengganti "tarik amplop"): satu benda khas game yang bereaksi pada gestur
 * (ketuk, tahan, geser, atau dorong tuas). Gambar piksel 12 x 12 yang diperbesar tanpa penghalusan.
 */
type Gesture = "tap" | "hold" | "slide" | "lever";
type Fx = "shake" | "grow" | "lift" | "slide";
type Cfg = { g: Gesture; fx: Fx; prompt: string; sky: [string, string, string]; floor: string; icon: readonly string[] };

const PAL: Record<string, string> = {
  k: "#1b1226", w: "#FFF4E0", y: "#FFD84D", r: "#FF5C7A", p: "#FF8FB8", b: "#5CC8FF", g: "#4CC27A",
  o: "#FF9A3D", n: "#B9763A", s: "#9AA3B8", v: "#8E6BFF", d: "#3F55A8",
};

const ICONS: Record<string, readonly string[]> = {
  petualangan: ["....kkkk....", "...kyyyyk...", "..kyyyyyyk..", "..kwwwwwwk..", "..kwkwwkwk..", "..kwwwwwwk..", "...kkrrkk...", "..krrrrrrk..", "..krrrrrrk..", "...kbkkbk...", "..kbbk.kbbk.", "..kkk...kkk."],
  kunci: ["kkkkkkkkkkkk", "kssssssssssk", "ksbbbbbbbbsk", "ksbkkkkkkbsk", "ksbkyyyykbsk", "ksbkykkykbsk", "ksbkykkykbsk", "ksbkyyyykbsk", "ksbkkkkkkbsk", "ksbbbbbbbbsk", "kssssssssssk", ".kk......kk."],
  pinata: ["....kkkk....", "..kkyyyykk..", ".kyyrrrryyk.", "kyrrbbbbrryk", "kyrbbggbbryk", "kyrbbggbbryk", "kyrrbbbbrryk", ".kyyrrrryyk.", "..kkyyyykk..", "....k..k....", "....k..k....", "...kk..kk..."],
  kelereng: ["....kkkk....", "..kkbbbbkk..", ".kbbwwbbbbk.", ".kbwwbbbbbk.", "kbbbbbbbbbbk", "kbbbbbbbbvvk", "kbbbbbbbvvvk", "kbbbbbbvvvvk", ".kbbbbvvvvk.", ".kvvvvvvvvk.", "..kkvvvvkk..", "....kkkk...."],
  siram: ["...kk..kk...", "..kppkkppk..", ".kppyyyyppk.", "..kpyyyypk..", "...kppppk...", "....kggk....", "....kgk.....", "....kgk.....", "..kkkkkkkk..", "..knnnnnnk..", "...knnnnk...", "...kkkkkk..."],
  toga: ["............", "....kkkk....", "..kkddddkk..", "kkddddddddkk", "kddddddddddk", ".kkddddddkky", "..kdddddddky", "..kdddddddky", "...kddddkkyy", "....kkkk.yy.", "............", "............"],
  labirin: ["............", "kkkkkkkkkkkk", "kwwwwwwwwwwk", "kkwwwwwwwwkk", "kwkkwwwwkkwk", "kwwwkkkkwwwk", "kwwwwppwwwwk", "kwwwwppwwwwk", "kwwwwwwwwwwk", "kkkkkkkkkkkk", "............", "............"],
  tangkap: ["............", "..kkk..kkk..", ".kpppkkpppk.", "kpwppppppppk", "kppppppppppk", ".kppppppppk.", "..kppppppk..", "...kppppk...", "....kppk....", ".....kk.....", "............", "............"],
  kembar: [".kkkkkkkkkk.", ".kvvvvvvvvk.", ".kvwvvvvwvk.", ".kvvwvvwvvk.", ".kvvvwwvvvk.", ".kvvvwwvvvk.", ".kvvwvvwvvk.", ".kvwvvvvwvk.", ".kvvvvvvvvk.", ".kkkkkkkkkk.", "............", "............"],
  harta: ["............", "..kkkkkkkk..", ".knnnnnnnnk.", "knnnnnnnnnnk", "kkkkkyykkkkk", "knnnnyynnnnk", "knnnnkknnnnk", "knnnnnnnnnnk", "knnnnnnnnnnk", "kkkkkkkkkkkk", "............", "............"],
  bintang: [".....kk.....", "....kyyk....", "....kyyk....", "kkkkkyykkkkk", "kyyyyyyyyyyk", ".kyyyyyyyyk.", "..kyyyyyyk..", "..kyyyyyyk..", ".kyyykkyyyk.", "kyyyk..kyyyk", "kkkk....kkkk", "............"],
  balon: ["...kkkkkk...", "..krrrrrrk..", ".krrwrrrrrk.", ".krwrrrrrrk.", ".krrrrrrrrk.", ".krrrrrrrrk.", "..krrrrrrk..", "...krrrrk...", "....kkkk....", ".....kk.....", ".....k......", ".....k......"],
};

export type OpeningKind = SceneKind | "petualangan";

const CFG: Record<OpeningKind, Cfg> = {
  petualangan: { g: "slide", fx: "slide", prompt: "Geser untuk berlari menuju petualangan", sky: ["#4aa8e8", "#8fd0f4", "#d8f2ff"], floor: "#2f8f4e", icon: ICONS.petualangan! },
  kunci: { g: "slide", fx: "slide", prompt: "Geser gagang untuk membuka brankas", sky: ["#1b2a4a", "#2c3f6e", "#3d5590"], floor: "#141c33", icon: ICONS.kunci! },
  pinata: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk mengayun tongkat", sky: ["#3a1650", "#7A2E5A", "#c85a8a"], floor: "#2a1038", icon: ICONS.pinata! },
  kelereng: { g: "slide", fx: "slide", prompt: "Geser untuk menarik kelereng", sky: ["#0e2a44", "#1b5a78", "#3f9ab8"], floor: "#0b1c2e", icon: ICONS.kelereng! },
  siram: { g: "hold", fx: "grow", prompt: "Tahan layar untuk menyiram bunga", sky: ["#0d3b4f", "#1e6b7a", "#5cc8d4"], floor: "#0a2a38", icon: ICONS.siram! },
  toga: { g: "hold", fx: "lift", prompt: "Tahan layar, lemparkan topi ke udara", sky: ["#3b1a52", "#8a3a78", "#e87aa6"], floor: "#2a1038", icon: ICONS.toga! },
  labirin: { g: "slide", fx: "slide", prompt: "Geser untuk membuka surat", sky: ["#2a1a4a", "#4a2e7a", "#7a58b8"], floor: "#1d1236", icon: ICONS.labirin! },
  tangkap: { g: "tap", fx: "grow", prompt: "Ketuk 3 kali untuk memanggil hati", sky: ["#3a0f2e", "#7a2a58", "#d45a8a"], floor: "#2a0a22", icon: ICONS.tangkap! },
  kembar: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk membalik kartu", sky: ["#1f1a4a", "#3a2e82", "#6b58c8"], floor: "#150f33", icon: ICONS.kembar! },
  harta: { g: "lever", fx: "lift", prompt: "Dorong tuas ke atas untuk membuka peti", sky: ["#3a2410", "#7a4a1e", "#c88a3a"], floor: "#24140a", icon: ICONS.harta! },
  bintang: { g: "hold", fx: "grow", prompt: "Tahan layar untuk mengumpulkan cahaya", sky: ["#070a24", "#101444", "#2a2f8a"], floor: "#060820", icon: ICONS.bintang! },
  kado: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk mengguncang kado", sky: ["#7a3a50", "#c8705a", "#ffb08a"], floor: "#5a2a2a", icon: ICONS.pinata! },
  halte: { g: "slide", fx: "slide", prompt: "Geser untuk menunggu bus senja", sky: ["#5a4a9a", "#f08a7a", "#ffd9a0"], floor: "#3b3358", icon: ICONS.balon! },
  lentera: { g: "hold", fx: "grow", prompt: "Tahan layar untuk menyalakan lentera", sky: ["#06141a", "#0e3a3a", "#1f6a5a"], floor: "#0a2a2e", icon: ICONS.bintang! },
  loteng: { g: "slide", fx: "slide", prompt: "Geser untuk membuka kardus tua di loteng", sky: ["#3a2418", "#5a3a26", "#7a5236"], floor: "#8a5a3a", icon: ICONS.harta! },
  salju: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk mengocok bola salju", sky: ["#0e1a3a", "#1a2a5a", "#3a4a7a"], floor: "#4a3020", icon: ICONS.bintang! },
  taman: { g: "hold", fx: "grow", prompt: "Tahan layar untuk menyiram taman", sky: ["#9ad4ff", "#bfe6ff", "#e6f4ff"], floor: "#6a4a2e", icon: ICONS.siram! },
  kapur: { g: "slide", fx: "slide", prompt: "Geser untuk menggambar di papan tulis", sky: ["#e8d8b0", "#d8c498", "#c8a878"], floor: "#a8783a", icon: ICONS.kunci! },
  surat: { g: "slide", fx: "slide", prompt: "Geser untuk menarik surat ke belakang", sky: ["#ffd0e0", "#ffb0cc", "#ff8aaf"], floor: "#a0486a", icon: ICONS.labirin! },
  loker: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk mengetuk loker", sky: ["#f7a58b", "#e98a9e", "#6b4a8a"], floor: "#5b4378", icon: ICONS.kunci! },
  lorongbuku: { g: "slide", fx: "slide", prompt: "Geser untuk berlari di lorong buku", sky: ["#3a2a1a", "#5a3b26", "#6a4a2e"], floor: "#c99a64", icon: ICONS.petualangan! },
  teleskop: { g: "hold", fx: "grow", prompt: "Tahan layar untuk mengintip lewat teleskop", sky: ["#0a0a22", "#22164f", "#6a3a7a"], floor: "#1c1536", icon: ICONS.bintang! },
  lampion: { g: "slide", fx: "slide", prompt: "Geser untuk menarik kelereng", sky: ["#150a2a", "#3a1450", "#7a2a58"], floor: "#2a1038", icon: ICONS.kelereng! },
  cincin: { g: "slide", fx: "slide", prompt: "Geser memutar pita kotak cincin", sky: ["#2a0f2a", "#5a1a48", "#a83a68"], floor: "#3a1030", icon: ICONS.kunci! },
  bendera: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk bersiap lari", sky: ["#bfe6ff", "#fff4f0", "#ffe8e8"], floor: "#c8b8a0", icon: ICONS.petualangan! },
  kotakpos: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk menyalakan lampu jalan", sky: ["#0d1230", "#1c2a5c", "#3b4a8a"], floor: "#1a1f3f", icon: ICONS.kembar! },
  awan: { g: "hold", fx: "grow", prompt: "Tahan layar untuk meredakan hujan", sky: ["#4a5878", "#7a8aa8", "#a8b8d0"], floor: "#5a6078", icon: ICONS.siram! },
  jembatan: { g: "hold", fx: "grow", prompt: "Tahan layar untuk melangkah ke jembatan", sky: ["#ffb3a0", "#ffd9b0", "#bfe0f0"], floor: "#a8784a", icon: ICONS.petualangan! },
  jendela: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk menyalakan lampu", sky: ["#120f2e", "#2a2060", "#5a3a78"], floor: "#2a1b3d", icon: ICONS.kembar! },
  mercusuar: { g: "slide", fx: "slide", prompt: "Geser untuk menyalakan mercusuar", sky: ["#3a2a7a", "#ff8a7a", "#ffd9a0"], floor: "#e8c88a", icon: ICONS.bintang! },
  pesta: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk tos sahabat", sky: ["#7a5cff", "#c58aff", "#ffb8e0"], floor: "#6a3a8a", icon: ICONS.kembar! },
  mangkuk: { g: "slide", fx: "slide", prompt: "Geser untuk mengumpulkan kepingan", sky: ["#3a2418", "#5a3a26", "#7a5236"], floor: "#8a5a3a", icon: ICONS.harta! },
  beruang: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk menjahit", sky: ["#ffe9f2", "#ffd0e4", "#ffb8d4"], floor: "#c27a8a", icon: ICONS.kelereng! },
  perahu: { g: "slide", fx: "slide", prompt: "Geser untuk melepas perahu ke sungai", sky: ["#3a8ad8", "#5cb0e8", "#8ad0f0"], floor: "#4a9a50", icon: ICONS.petualangan! },
  payung: { g: "hold", fx: "grow", prompt: "Tahan layar untuk membuka payung", sky: ["#5a6a8a", "#7a8aaa", "#a8b4cc"], floor: "#3a4a62", icon: ICONS.siram! },
  rumah: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk menggerakkan derek", sky: ["#7ab8f0", "#bfe0ff", "#f0f6ff"], floor: "#58b86a", icon: ICONS.harta! },
  bianglala: { g: "hold", fx: "grow", prompt: "Tahan layar untuk menyalakan lampu bianglala", sky: ["#1a1050", "#6a2a8a", "#ff8aa8"], floor: "#2a1038", icon: ICONS.balon! },
  piknik: { g: "slide", fx: "slide", prompt: "Geser untuk menggelar tikar piknik", sky: ["#ff9a7a", "#ffc08a", "#ffe9b0"], floor: "#58a85a", icon: ICONS.balon! },
  sorot: { g: "hold", fx: "grow", prompt: "Tahan layar untuk menyalakan lampu sorot", sky: ["#1a0f3a", "#2e1a5c", "#4a2a7a"], floor: "#150c26", icon: ICONS.bintang! },
  poles: { g: "hold", fx: "grow", prompt: "Tahan layar untuk mulai menggosok piala", sky: ["#3a1a6a", "#7a3a9a", "#b05a9a"], floor: "#4a2060", icon: ICONS.toga! },
  toples: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali untuk membuka tutup toples", sky: ["#ffe9f2", "#ffd0e4", "#ffb8d4"], floor: "#c27a8a", icon: ICONS.kelereng! },
  kereta: { g: "hold", fx: "lift", prompt: "Tahan layar untuk menyalakan mesin kereta", sky: ["#4aa8e8", "#8fd0f4", "#d8f2ff"], floor: "#2f8f4e", icon: ICONS.petualangan! },
  lemari: { g: "tap", fx: "shake", prompt: "Ketuk 3 kali, buka lemari pelan-pelan", sky: ["#1b1a44", "#2e2a62", "#4a3e7a"], floor: "#1a1030", icon: ICONS.pinata! },
  ijazah: { g: "slide", fx: "slide", prompt: "Geser untuk membuka peti", sky: ["#1a2a5a", "#2a3a8a", "#5a6ac0"], floor: "#1a2040", icon: ICONS.harta! },
  gerbang: { g: "hold", fx: "lift", prompt: "Tahan layar untuk berjalan", sky: ["#4aa8e8", "#8fd0f4", "#d8f2ff"], floor: "#2f8f4e", icon: ICONS.petualangan! },
  buku: { g: "lever", fx: "lift", prompt: "Dorong tuas ke atas", sky: ["#3a2410", "#7a4a1e", "#c88a3a"], floor: "#24140a", icon: ICONS.harta! },
  balon: { g: "hold", fx: "grow", prompt: "Tahan layar untuk meniup balon", sky: ["#0e2a5a", "#2a58a8", "#7ab8e8"], floor: "#0a1c3c", icon: ICONS.balon! },
  roket: { g: "lever", fx: "lift", prompt: "Dorong tuas ke atas", sky: ["#070a24", "#101444", "#2a2f8a"], floor: "#060820", icon: ICONS.bintang! },
};

const TRACK_L = 34;
const TRACK_R = 126;
const TRACK_Y = 150;
const LEV_X = 138;
const LEV_TOP = 70;
const LEV_BOT = 136;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Prompt bawaan (Indonesia) tiap game; teks diterjemahkan oleh pemanggil. */
export function openingPrompt(kind: OpeningKind): string {
  return CFG[kind].prompt;
}

export function makeOpening(kind: OpeningKind, title: readonly [string, string], prompt: string): SceneSetup {
  const cfg = CFG[kind];
  return (c, canvas, to, opts) => {
    const sparks: Spark[] = [];
    let p = 0;
    let taps = 0;
    let shake = 0;
    let down = false;
    let done = false;
    let fin = 0;
    let knob = cfg.g === "lever" ? LEV_BOT : TRACK_L;
    let grab = 0;
    let notch = 0;
    let timer = 0;

    const finish = () => {
      if (done) return;
      done = true;
      p = 1;
      sfx("ting");
      burst(sparks, 80, 92, ["#FFD84D", "#FF8FB8", "#5CC8FF", "#FFFFFF"], 34, 80, 140);
      timer = window.setTimeout(() => opts.current.onWin(), 650);
    };

    const onDown = (e: PointerEvent) => {
      if (done) return;
      const pt = to(e);
      if (cfg.g === "tap") {
        taps += 1;
        shake = 0.25;
        p = taps / 3;
        sfx("tick", taps * 3);
        if (taps >= 3) finish();
      } else if (cfg.g === "hold") {
        down = true;
        sfx("whoosh");
      } else if (cfg.g === "slide") {
        if (pt.y > TRACK_Y - 16) {
          down = true;
          grab = clamp(knob - pt.x, -14, 14);
          knob = clamp(pt.x + grab, TRACK_L, TRACK_R);
        }
      } else if (pt.x > LEV_X - 20 && pt.y > LEV_TOP - 12) {
        down = true;
        grab = clamp(knob - pt.y, -14, 14);
        knob = clamp(pt.y + grab, LEV_TOP, LEV_BOT);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!down || done) return;
      const pt = to(e);
      if (cfg.g === "slide") knob = clamp(pt.x + grab, TRACK_L, TRACK_R);
      else if (cfg.g === "lever") knob = clamp(pt.y + grab, LEV_TOP, LEV_BOT);
    };
    const onUp = () => {
      down = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onUp);

    const stop = loop((dt, t) => {
      stepSparks(sparks, dt);
      shake = Math.max(0, shake - dt);
      if (!done) {
        if (cfg.g === "hold") {
          p = clamp(p + (down ? dt / 1.5 : -dt * 1.4), 0, 1);
          const n = Math.floor(p * 6);
          if (down && n > notch) sfx("tick", n);
          notch = n;
          if (p >= 1) finish();
        } else if (cfg.g === "slide") {
          if (!down) knob += (TRACK_L - knob) * Math.min(1, dt * 7);
          p = (knob - TRACK_L) / (TRACK_R - TRACK_L);
          const n = Math.floor(p * 6);
          if (n > notch) sfx("tick", n);
          notch = n;
          if (p > 0.97) finish();
        } else if (cfg.g === "lever") {
          if (!down) knob += (LEV_BOT - knob) * Math.min(1, dt * 7);
          p = (LEV_BOT - knob) / (LEV_BOT - LEV_TOP);
          const n = Math.floor(p * 6);
          if (n > notch) sfx("tick", n);
          notch = n;
          if (p > 0.97) finish();
        }
      }
      if (done) fin = Math.min(1, fin + dt * 3);

      // latar: langit berpita ber-dither, lantai, bintang berkedip
      bands(c, cfg.sky, 0, 156);
      rect(c, cfg.floor, 0, 156, W, H - 156);
      rect(c, "#FFFFFF", 0, 156, W, 1);
      for (let i = 0; i < 10; i += 1) {
        if (Math.sin(t * 2 + i * 2.1) > 0.1) {
          const x = (i * 53 + 17) % W;
          const y = (i * 31 + 11) % 110;
          rect(c, "#FFFFFF", x, y, 1, 1);
        }
      }
      label(c, title[0], 80, 28, "#FFF4E0", 12);
      label(c, title[1], 80, 48, "#FFC857", 12);

      // benda khas game
      const grow = cfg.fx === "grow" ? 1 + p * 0.6 : 1;
      const s = Math.max(4, Math.round(5 * grow));
      const sz = 12 * s;
      let ox = 0;
      let oy = 0;
      if (cfg.fx === "shake" && shake > 0) ox = Math.round(Math.sin(t * 90) * 3);
      if (cfg.fx === "slide") ox = Math.round((p - 0.5) * 22);
      if (cfg.fx === "lift") oy = -Math.round(p * 22);
      if (cfg.fx === "grow") oy = Math.round(Math.sin(t * 3) * 1.5);
      const cx = 80 + ox - sz / 2;
      const cy = 100 + oy - sz / 2 + Math.round(Math.sin(t * 2.4) * 1.5);
      glow(c, "#FFD84D", 80, 100, 26 + p * 22, 0.18 + p * 0.3);
      sprite(c, cfg.icon, cx, cy, s, PAL);

      if (cfg.g === "tap") {
        for (let i = 0; i < 3; i += 1) rect(c, i < taps ? "#FFD84D" : "#3B3050", 64 + i * 14, 140, 10, 6);
      } else if (cfg.g === "hold") {
        rect(c, "#1b1226", 44, 142, 72, 10);
        rect(c, "#3B3050", 46, 144, 68, 6);
        rect(c, "#7CFFB2", 46, 144, Math.round(68 * p), 6);
      } else if (cfg.g === "slide") {
        rect(c, "#1b1226", TRACK_L - 6, TRACK_Y - 6, TRACK_R - TRACK_L + 12, 12);
        rect(c, "#3B3050", TRACK_L - 4, TRACK_Y - 4, TRACK_R - TRACK_L + 8, 8);
        rect(c, "#7CFFB2", TRACK_L - 4, TRACK_Y - 4, knob - TRACK_L + 4, 8);
        rect(c, "#1b1226", knob - 8, TRACK_Y - 9, 16, 18);
        rect(c, "#FF5C7A", knob - 6, TRACK_Y - 7, 12, 14);
        rect(c, "#FFFFFF", knob - 4, TRACK_Y - 5, 3, 3);
        if (!down && !done && Math.floor(t * 3) % 2 === 0) label(c, ">>", TRACK_R + 18, TRACK_Y + 3, "#FFD84D", 7);
      } else {
        rect(c, "#1b1226", LEV_X - 6, LEV_TOP - 8, 12, LEV_BOT - LEV_TOP + 16);
        rect(c, "#3B3050", LEV_X - 4, LEV_TOP - 6, 8, LEV_BOT - LEV_TOP + 12);
        rect(c, "#7CFFB2", LEV_X - 4, knob, 8, LEV_BOT - knob + 6);
        rect(c, "#1b1226", LEV_X - 9, knob - 9, 18, 18);
        rect(c, "#FF5C7A", LEV_X - 7, knob - 7, 14, 14);
        rect(c, "#FFFFFF", LEV_X - 5, knob - 5, 3, 3);
        if (!down && !done && Math.floor(t * 3) % 2 === 0) label(c, "^", LEV_X, LEV_TOP - 12, "#FFD84D", 8);
      }
      label(c, prompt, 80, 178, "#FFD84D", 7);
      drawSparks(c, sparks);
      if (fin > 0) {
        c.globalAlpha = fin * 0.9;
        rect(c, "#1B1226", 0, 0, W, H);
        c.globalAlpha = 1;
      }
    });

    return () => {
      stop();
      window.clearTimeout(timer);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onUp);
    };
  };
}
