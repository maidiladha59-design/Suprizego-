"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { sceneMode } from "@/lib/scene-skins";
import { sceneBack, sceneFront } from "@/components/surprise/scene-scenery";
import { topBalon } from "@/components/surprise/scene-top-b";
import { topAtap } from "@/components/surprise/scene-top-d";
import { reportStep, SceneCanvas, topState, W, H, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, shadow, starPath, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/** Dua game adegan HD: Rasi Bintang (sambung bintang, kata muncul tiap langkah) dan Balon Rahasia (pecahkan balon, kata terkumpul di pita). */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const PAPER = "#FFF4E0";

type Mode = "day" | "dusk" | "night";
const SKY: Record<Mode, string[]> = {
  day: ["#5BB8FF", "#8DD3FF", "#BFE8FF", "#E8F8FF"],
  dusk: ["#2B1B4E", "#6A3380", "#C25B7A", "#F2A06B"],
  night: ["#070A24", "#101444", "#1E2A72", "#3A4A9A"],
};

function sky(c: Ctx, t: number, mode: Mode, horizon: number, stars: boolean) {
  bands(c, SKY[mode], 0, horizon + 20);
  if (stars && mode !== "day") {
    for (let i = 0; i < 40; i += 1) {
      const k = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      glow(c, PAPER, (i * 41) % W, (i * 23) % (horizon - 10), i % 7 === 0 ? 3 : 1.6, 0.3 + k * 0.5);
    }
  }
  if (mode !== "day") {
    glow(c, "#FFF2C9", 130, 26, 26, 0.4);
    disc(c, "#FFF2C9", 130, 26, 9);
    disc(c, "#E8D6A0", 127, 23, 2);
  } else {
    glow(c, "#FFF3A0", 128, 24, 26, 0.5);
    disc(c, SUN, 128, 24, 10);
  }
}

const frc = (c: Ctx, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

/** Revision 176: Bima Sakti tipis dan bintang berwarna di atas langit Atap Bintang. */
function milky(c: Ctx, t: number, mode: Mode) {
  if (mode === "day") return;
  c.save();
  c.translate(80, 60);
  c.rotate(-0.5);
  for (let k = 0; k < 3; k += 1) {
    const g = c.createLinearGradient(0, -22 + k * 3, 0, 22 - k * 3);
    g.addColorStop(0, "rgba(180,160,255,0)");
    g.addColorStop(0.5, `rgba(200,180,255,${0.1 - k * 0.025})`);
    g.addColorStop(1, "rgba(180,160,255,0)");
    c.fillStyle = g;
    c.fillRect(-120, -22 + k * 3, 240, 44 - k * 6);
  }
  c.restore();
  for (let i = 0; i < 26; i += 1) {
    const a = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.5 + i));
    c.fillStyle = `rgba(${i % 2 ? "190,215,255" : "255,225,190"},${a})`;
    c.fillRect(Math.round((i * 37 + 9) % W), Math.round((i * 19 + 5) % 110), 1, 1);
  }
}

/** Revision 176: atap gedung: pagar bata, ubin, tandon air, antena berlampu merah, teleskop bertripod. */
function rooftop(c: Ctx, t: number) {
  bands(c, ["#141233", "#0B0A22"], 150, 42);
  frc(c, "#1E1B4A", 0, 146, W, 6);
  frc(c, "#2E2A66", 0, 146, W, 1);
  for (let k = 0; k < 20; k += 1) frc(c, "rgba(0,0,0,0.3)", k * 8 + (k % 2) * 4, 147, 1, 5);
  frc(c, "rgba(0,0,0,0.35)", 0, 152, W, 1);
  for (let r = 0; r < 4; r += 1) frc(c, "rgba(255,255,255,0.04)", 0, 156 + r * 9, W, 1);
  // tandon air
  frc(c, "#15122E", 140, 138, 2, 8);
  frc(c, "#15122E", 152, 138, 2, 8);
  rrect(c, "#1E1B4A", 138, 124, 18, 14, 3);
  frc(c, "#3A3680", 139, 125, 16, 1);
  frc(c, "#15122E", 138, 130, 18, 1);
  frc(c, "#2E2A66", 142, 121, 10, 3);
  // antena dengan lampu merah berkedip
  frc(c, "#15122E", 8, 108, 1, 38);
  frc(c, "#15122E", 5, 114, 7, 1);
  frc(c, "#15122E", 6, 120, 5, 1);
  const on = Math.sin(t * 3) > 0;
  glow(c, "#FF4A5A", 8.5, 107, 5, on ? 0.8 : 0.1);
  disc(c, on ? "#FF6A7A" : "#7A2A34", 8.5, 107, 1.2);
  // teleskop bertripod
  c.strokeStyle = "#15122E";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(30, 136);
  c.lineTo(24, 150);
  c.moveTo(30, 136);
  c.lineTo(36, 150);
  c.moveTo(30, 136);
  c.lineTo(30, 150);
  c.stroke();
  c.save();
  c.translate(30, 134);
  c.rotate(-0.8);
  frc(c, "#2E2A66", -2, -12, 4, 18);
  frc(c, "#8A86D0", -2, -13, 4, 1);
  frc(c, "#4A4690", -2, -12, 1, 18);
  c.restore();
}

/* ───────────────────────── Rasi Bintang ───────────────────────── */

const STAR_WORDS = ["Setiap", "bintang", "di", "langit", "ini", "menunjuk", "ke", "kamu"];

/** Delapan titik berbentuk hati, searah jarum jam dari lekuk atas. */
const HEART: { x: number; y: number }[] = [
  { x: 80, y: 62 },
  { x: 106, y: 38 },
  { x: 134, y: 54 },
  { x: 126, y: 92 },
  { x: 80, y: 132 },
  { x: 34, y: 92 },
  { x: 26, y: 54 },
  { x: 54, y: 38 },
];

/** Delapan titik berbentuk piala, searah jarum jam dari bibir kiri. */
const CUP: { x: number; y: number }[] = [
  { x: 34, y: 42 },
  { x: 126, y: 42 },
  { x: 116, y: 82 },
  { x: 92, y: 100 },
  { x: 108, y: 132 },
  { x: 52, y: 132 },
  { x: 68, y: 100 },
  { x: 44, y: 82 },
];
const CUP_WORDS = ["Setiap", "begadang", "dan", "revisi", "kini", "jadi", "piala", "untukmu"];

type Float = { text: string; x: number; y: number; life: number };

const setupBintang: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  // Piala Juara (wisuda) menyambung bintang jadi bentuk piala; desain lain tetap berbentuk hati.
  const cup = opts.current.theme.setting === "piala";
  const SHAPE = cup ? CUP : HEART;
  const WORDS_NOW = cup ? CUP_WORDS : STAR_WORDS;
  const sparks: Spark[] = [];
  const floats: Float[] = [];
  const shooting: { x: number; y: number; life: number }[] = [];
  let next = 0;
  let shake = 0;
  let done = false;
  let timer = 0;
  let nextShoot = 2;

  const down = (e: PointerEvent) => {
    if (done) return;
    const p = to(e);
    const hit = SHAPE.findIndex((s) => Math.hypot(s.x - p.x, s.y - p.y) < 13);
    if (hit < 0) return;
    if (hit !== next) {
      shake = 0.35;
      sfx("oops");
      return;
    }
    const star = SHAPE[hit];
    if (!star) return;
    sfx("plink");
    burst(sparks, star.x, star.y, [SUN, "#FFFFFF", opts.current.theme.color], 14, 40, 110);
    floats.push({ text: WORDS_NOW[hit] ?? "", x: star.x, y: star.y - 14, life: 1.6 });
    next += 1;
    if (next >= SHAPE.length) {
      done = true;
      sfx("cheer");
      burst(sparks, 80, 84, [SUN, "#FF8FB8", "#FFFFFF"], 40, 60, 160);
      timer = window.setTimeout(() => opts.current.onWin(), 1600);
    } else {
      sfx("ting");
      reportStep(next, SHAPE.length);
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    const th = opts.current.theme;
    shake = Math.max(0, shake - dt);
    stepSparks(sparks, dt);
    for (const f of floats) f.life -= dt;
    while (floats.length > 0 && (floats[0]?.life ?? 1) <= 0) floats.shift();
    nextShoot -= dt;
    if (nextShoot <= 0) {
      shooting.push({ x: 20 + Math.random() * 120, y: 6 + Math.random() * 40, life: 0.7 });
      nextShoot = 3 + Math.random() * 3;
    }

    const mode = sceneMode(th);
    topAtap(c, t, mode);
    sky(c, t, mode, 130, true);
    milky(c, t, mode);
    sceneBack(c, t, th, 130);
    for (const s of shooting) {
      s.life -= dt;
      s.x += 120 * dt;
      s.y += 50 * dt;
      c.globalAlpha = Math.max(0, s.life);
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(s.x - 24, s.y - 10);
      c.lineTo(s.x, s.y);
      c.stroke();
      c.globalAlpha = 1;
    }
    while (shooting.length > 0 && (shooting[0]?.life ?? 1) <= 0) shooting.shift();

    // Tanah gelap + siluet
    rooftop(c, t);
    shadow(c, 80, 152, 60, 4, 0.3);

    c.save();
    if (shake > 0) c.translate(Math.sin(t * 90) * 1.5, 0);
    // Garis rasi
    c.lineJoin = "round";
    c.lineCap = "round";
    const lit = SHAPE.slice(0, next);
    if (done) {
      c.beginPath();
      SHAPE.forEach((s, i) => (i === 0 ? c.moveTo(s.x, s.y) : c.lineTo(s.x, s.y)));
      c.closePath();
      c.fillStyle = "rgba(255,143,184,0.5)";
      c.fill();
    }
    if (lit.length > 1 || done) {
      const pts = done ? [...lit, SHAPE[0] as { x: number; y: number }] : lit;
      for (const [w, a, col] of [[5, 0.18, SUN], [2.2, 0.95, "#FFF1A8"]] as const) {
        c.globalAlpha = a;
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        pts.forEach((s, i) => (i === 0 ? c.moveTo(s.x, s.y) : c.lineTo(s.x, s.y)));
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    // Bintang
    SHAPE.forEach((s, i) => {
      const on = i < next;
      const isNext = i === next && !done;
      const pulse = isNext ? 1 + Math.sin(t * 6) * 0.12 : 1;
      glow(c, on ? SUN : "#BFD4FF", s.x, s.y, on ? 18 : isNext ? 15 : 9, on ? 0.7 : isNext ? 0.55 : 0.3);
      starPath(c, s.x, s.y, (on ? 8.2 : 6.4) * pulse, (on ? 3.6 : 2.9) * pulse);
      c.fillStyle = on ? SUN : "#EAF2FF";
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 1.2;
      c.stroke();
      if (on) {
        c.strokeStyle = "rgba(255,241,168,0.8)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(s.x - 13, s.y);
        c.lineTo(s.x + 13, s.y);
        c.moveTo(s.x, s.y - 13);
        c.lineTo(s.x, s.y + 13);
        c.stroke();
      }
      if (!on) label(c, String(i + 1), s.x, s.y + 2.4, INK, 5.5);
      if (isNext) {
        c.strokeStyle = "rgba(255,241,168,0.7)";
        c.lineWidth = 1;
        c.beginPath();
        c.arc(s.x, s.y, 11 + Math.sin(t * 6) * 1.5, 0, Math.PI * 2);
        c.stroke();
      }
    });
    c.restore();
    drawSparks(c, sparks);
    sceneFront(c, t, th);

    // Kata yang muncul di tiap langkah
    for (const f of floats) {
      c.globalAlpha = Math.min(1, f.life * 1.4);
      label(c, f.text, f.x, f.y - (1.6 - f.life) * 10, "#FFF1A8", 8);
      c.globalAlpha = 1;
    }
    rrect(c, "rgba(11,10,34,0.72)", 6, 158, W - 12, 28, 6);
    const sentence = STAR_WORDS.slice(0, next).join(" ");
    label(c, sentence || "Ketuk bintang bernomor 1", 80, 176, sentence ? "#FFF1A8" : "#9FB4E8", 8);

    // Penghitung
    rrect(c, "rgba(11,10,34,0.72)", 4, 4, SHAPE.length * 9 + 6, 12, 4);
    for (let i = 0; i < SHAPE.length; i += 1) {
      starPath(c, 10 + i * 9, 10, 3.6, 1.6);
      c.fillStyle = i < next ? SUN : "#4A4A7A";
      c.fill();
    }
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Bintang({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game rasi bintang" caption={t("Ketuk bintang 1 sampai 8 berurutan, tiap bintang memunculkan satu kata.")} setup={setupBintang} onWin={onWin} theme={theme} />;
}

/* ───────────────────────── Balon Rahasia ───────────────────────── */

const BALON_WORDS = ["AKU", "PUNYA", "RAHASIA", "BUAT", "KAMU"];
const BALON_SLOTS = [
  { x: 32, y: 66, n: 2 },
  { x: 80, y: 52, n: 0 },
  { x: 128, y: 68, n: 4 },
  { x: 52, y: 112, n: 1 },
  { x: 110, y: 114, n: 3 },
] as const;
const BALON_COLORS = ["#FF5C8A", "#5CC8FF", "#FFD84D", "#7CFFB2", "#B58CFF"];

type Flyer = { text: string; x: number; y: number; tx: number; ty: number; age: number };

function balloon(c: Ctx, x: number, y: number, color: string, wobble: number, num: number, glowOn: boolean) {
  const r = 17;
  c.save();
  c.translate(x, y);
  c.rotate(wobble);
  // tali
  c.strokeStyle = "rgba(27,18,38,0.7)";
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(0, r * 1.18);
  c.quadraticCurveTo(-4, r * 1.18 + 14, 2, r * 1.18 + 32);
  c.stroke();
  if (glowOn) glow(c, "#FFFFFF", 0, 0, 30, 0.45);
  // badan
  c.beginPath();
  c.moveTo(0, r * 1.18);
  c.bezierCurveTo(-r * 1.1, r * 0.5, -r * 1.05, -r, 0, -r);
  c.bezierCurveTo(r * 1.05, -r, r * 1.1, r * 0.5, 0, r * 1.18);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  // Revision 173: pencahayaan balon (sisi terang kiri atas, sisi gelap kanan bawah, cahaya pantul tepi)
  c.save();
  c.clip();
  const bg = c.createRadialGradient(-6, -8, 2, 3, 3, r * 1.45);
  bg.addColorStop(0, "rgba(255,255,255,0.38)");
  bg.addColorStop(0.45, "rgba(255,255,255,0)");
  bg.addColorStop(1, "rgba(40,0,30,0.4)");
  c.fillStyle = bg;
  c.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 3);
  c.fillStyle = "rgba(255,255,255,0.18)";
  c.beginPath();
  c.ellipse(9, 9, 2, 6, 0.5, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.lineJoin = "round";
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.beginPath();
  c.ellipse(-6, -8, 2.6, 5, -0.5, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(-2.5, -13, 1, 0, Math.PI * 2);
  c.fill();
  // simpul
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, r * 1.16);
  c.lineTo(-3, r * 1.16 + 4.5);
  c.lineTo(3, r * 1.16 + 4.5);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
  label(c, String(num), x, y + 4, "#FFFFFF", 11);
}

const setupBalon: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const flyers: Flyer[] = [];
  const popped = new Set<number>();
  const wob: number[] = BALON_SLOTS.map(() => 0);
  let next = 0;
  let done = false;
  let timer = 0;
  let flash = 0;

  const down = (e: PointerEvent) => {
    if (done) return;
    const p = to(e);
    const hit = BALON_SLOTS.findIndex((s, i) => !popped.has(i) && ((p.x - s.x) / 16) ** 2 + ((p.y - s.y) / 20) ** 2 < 1.2);
    if (hit < 0) return;
    const slot = BALON_SLOTS[hit];
    if (!slot) return;
    if (slot.n !== next) {
      wob[hit] = 0.5;
      sfx("oops");
      return;
    }
    popped.add(hit);
    sfx("pop");
    burst(sparks, slot.x, slot.y, [BALON_COLORS[slot.n] ?? SUN, "#FFFFFF", SUN], 22, 60, 150);
    flyers.push({ text: BALON_WORDS[slot.n] ?? "", x: slot.x, y: slot.y, tx: 16 + slot.n * 32, ty: 176, age: 0 });
    next += 1;
    if (next >= BALON_WORDS.length) {
      done = true;
      timer = window.setTimeout(() => {
        sfx("cheer");
        flash = 1;
        burst(sparks, 80, 120, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
      }, 900);
      timer = window.setTimeout(() => opts.current.onWin(), 2400);
    } else reportStep(next, BALON_WORDS.length);
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    const th = opts.current.theme;
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    for (let i = 0; i < wob.length; i += 1) wob[i] = (wob[i] ?? 0) * Math.max(0, 1 - dt * 5);
    for (const f of flyers) f.age += dt;

    const mode = sceneMode(th) === "night" ? "dusk" : sceneMode(th);
    topBalon(c, t, mode);
    sky(c, t, mode, 140, false);
    sceneBack(c, t, th, 140);
    // lantai pesta
    bands(c, ["#D9A066", "#B9783F"], 146, 46);
    c.fillStyle = "rgba(27,18,38,0.5)";
    c.fillRect(0, 145.5, W, 1.2);
    // papan lantai, kilau, dan confetti di lantai (Revision 173)
    for (let r = 0; r < 5; r += 1) {
      const py = 147 + r * 9;
      c.fillStyle = "rgba(255,240,200,0.08)";
      c.fillRect(0, py, W, 1);
      c.fillStyle = "rgba(60,30,10,0.28)";
      c.fillRect(0, py + 8, W, 1);
      for (let k = 0; k < 7; k += 1) {
        c.fillStyle = "rgba(60,30,10,0.2)";
        c.fillRect((k * 26 + (r % 2) * 13) % W, py, 1, 8);
      }
    }
    for (let i = 0; i < 26; i += 1) {
      c.fillStyle = BALON_COLORS[i % 5] ?? SUN;
      c.fillRect((i * 53 + 11) % W, 148 + ((i * 37) % 40), 2, 1);
    }
    // Balon
    BALON_SLOTS.forEach((s, i) => {
      if (popped.has(i)) return;
      const bob = Math.sin(t * 1.6 + i * 1.3) * 3.5;
      const sway = Math.sin(t * 1.1 + i) * 0.06 + (wob[i] ?? 0) * Math.sin(t * 40);
      balloon(c, s.x, s.y + bob, BALON_COLORS[s.n] ?? SUN, sway, s.n + 1, s.n === next && !done && Math.sin(t * 5) > 0);
    });
    drawSparks(c, sparks);
    sceneFront(c, t, th);

    // Pita kata
    rrect(c, "rgba(27,18,38,0.78)", 4, 160, W - 8, 28, 6);
    BALON_WORDS.forEach((w, i) => {
      const got = i < next && !flyers.some((f) => f.text === w && f.age < 0.7);
      rrect(c, got ? (BALON_COLORS[i] ?? SUN) : "#3B3050", 8 + i * 30.4, 164, 28, 20, 4);
      if (got) label(c, w, 22 + i * 30.4, 177, INK, w.length > 5 ? 5 : 6.5, 26);
      else label(c, "?", 22 + i * 30.4, 178, "#7C6F95", 9);
    });
    for (const f of flyers) {
      const k = Math.min(1, f.age / 0.7);
      const e = 1 - (1 - k) ** 3;
      const x = f.x + (f.tx + 6 - f.x) * e;
      const y = f.y + (f.ty - f.y) * e - Math.sin(k * Math.PI) * 18;
      if (k < 1) label(c, f.text, x, y, "#FFFFFF", 9);
    }
    if (flash > 0) {
      c.globalAlpha = flash * 0.35;
      c.fillStyle = "#FFFFFF";
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    // Penghitung
    rrect(c, "rgba(27,18,38,0.72)", 4, 4, BALON_WORDS.length * 9 + 6, 12, 4);
    for (let i = 0; i < BALON_WORDS.length; i += 1) disc(c, i < next ? (BALON_COLORS[i] ?? SUN) : "#4A4A7A", 10 + i * 9, 10, 2.8);
    if (next === 0 && t < 8) label(c, "Pecahkan balon 1 sampai 5", 80, 36, "#FFFFFF", 7);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Balon({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game balon rahasia" caption={t("Pecahkan balon sesuai nomor, kata rahasia terkumpul di pita.")} setup={setupBalon} onWin={onWin} theme={theme} />;
}
