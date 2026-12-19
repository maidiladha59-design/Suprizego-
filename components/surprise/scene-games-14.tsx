"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, W, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { board, CELLC } from "@/components/surprise/scene-games-13";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ------------------------------------------------------------------ */
/* Mesin seret-pasang: tiap keping diseret ke tempatnya (Mangkuk, Beruang) */
/* ------------------------------------------------------------------ */
type Pt = { x: number; y: number };
export type Pasang = {
  words: readonly string[];
  slots: readonly Pt[];
  starts: readonly Pt[];
  cen: (i: number) => Pt;
  tol: number;
  hint: string;
  back: (c: Ctx, t: number, placed: readonly boolean[]) => void;
  slot: (c: Ctx, i: number, t: number) => void;
  piece: (c: Ctx, i: number, x: number, y: number, placed: boolean, t: number) => void;
};

export function setupPasang(cfg: Pasang): SceneSetup {
  return (c, canvas, to, opts) => {
    const sparks: Spark[] = [];
    const pos = cfg.starts.map((s) => ({ ...s }));
    const placed = cfg.words.map(() => false);
    let drag = -1;
    let grab: Pt = { x: 0, y: 0 };
    let count = 0;
    let flash = 0;
    let touched = false;
    let timer = 0;

    const down = (e: PointerEvent) => {
      const p = to(e);
      touched = true;
      let best = -1;
      let bd = 20;
      pos.forEach((q, i) => {
        if (placed[i]) return;
        const cn = cfg.cen(i);
        const d = Math.hypot(q.x + cn.x - p.x, q.y + cn.y - p.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best >= 0) {
        drag = best;
        grab = { x: pos[best]!.x - p.x, y: pos[best]!.y - p.y };
        sfx("page");
      }
    };
    const move = (e: PointerEvent) => {
      if (drag < 0) return;
      const p = to(e);
      pos[drag] = { x: clamp(p.x + grab.x, -10, W + 10), y: clamp(p.y + grab.y, -10, 168) };
    };
    const up = () => {
      if (drag < 0) return;
      const i = drag;
      drag = -1;
      const s = cfg.slots[i]!;
      if (Math.hypot(pos[i]!.x - s.x, pos[i]!.y - s.y) <= cfg.tol) {
        placed[i] = true;
        pos[i] = { ...s };
        count += 1;
        sfx("plink", count);
        burst(sparks, s.x, s.y, [SUN, "#FFFFFF", CELLC[i % 4] ?? SUN], 14, 50, 80);
        if (count >= cfg.words.length) {
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 70, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
          }, 700);
          timer = window.setTimeout(() => opts.current.onWin(), 2400);
        } else reportStep(count, cfg.words.length);
      } else sfx("clink");
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const stop = loop((dt, t) => {
      stepSparks(sparks, dt);
      flash = Math.max(0, flash - dt * 0.8);
      // keping yang dilepas meleset kembali ke tempat awal
      pos.forEach((q, i) => {
        if (placed[i] || drag === i) return;
        const st = cfg.starts[i]!;
        q.x += (st.x - q.x) * Math.min(1, dt * 8);
        q.y += (st.y - q.y) * Math.min(1, dt * 8);
      });
      cfg.back(c, t, placed);
      cfg.slots.forEach((_, i) => {
        if (!placed[i]) cfg.slot(c, i, t);
      });
      pos.forEach((q, i) => {
        if (placed[i] || drag === i) return;
        cfg.piece(c, i, q.x, q.y, false, t);
      });
      pos.forEach((q, i) => {
        if (placed[i]) cfg.piece(c, i, q.x, q.y, true, t);
      });
      if (drag >= 0) cfg.piece(c, drag, pos[drag]!.x, pos[drag]!.y - 2, false, t);
      drawSparks(c, sparks);
      if (!touched && t < 14) label(c, cfg.hint, 80, 12, "#FFE08A", 5.6, 150);
      board(c, cfg.words, (i) => !!placed[i]);
      if (flash > 0) glow(c, "#FFFFFF", 80, 80, 90, flash * 0.5);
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
}

/* Mangkuk Emas: mangkuk pecah jadi 4 keping, seret dan sambung dengan garis emas */
const BR = 36;
const BP = { x: 80, y: 62 };
const bowlSector = (c: Ctx, x: number, y: number, i: number, fill: string, stroke?: string) => {
  const a0 = (i * Math.PI) / 4;
  const a1 = ((i + 1) * Math.PI) / 4;
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, BR, a0, a1);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = stroke ? 1.6 : 1;
  c.strokeStyle = stroke ?? INK;
  c.stroke();
};
const mangkuk = setupPasang({
  words: ["MAAF", "TULUS", "UTUH", "KEMBALI"],
  slots: [0, 1, 2, 3].map(() => BP),
  starts: [{ x: 126, y: 112 }, { x: 34, y: 120 }, { x: 98, y: 142 }, { x: 50, y: 146 }],
  cen: (i) => ({ x: Math.cos(((i + 0.5) * Math.PI) / 4) * BR * 0.6, y: Math.sin(((i + 0.5) * Math.PI) / 4) * BR * 0.6 }),
  tol: 13,
  hint: "Seret kepingan ke mangkuk yang pecah",
  back: (c, t) => {
    bands(c, ["#3A2418", "#5A3A26", "#7A5236"], 0, 150);
    for (let i = 0; i < 10; i += 1) rrect(c, "rgba(0,0,0,0.12)", i * 17, 0, 2, 150, 0);
    glow(c, "#FFD98A", 80, 70, 70, 0.25 + 0.05 * Math.sin(t * 2));
    rrect(c, "#8A5A3A", 0, 100, W, 60, 0);
    rrect(c, "#A8784A", 0, 100, W, 3, 0);
    for (let i = 0; i < 4; i += 1) bowlSector(c, BP.x, BP.y, i, "rgba(0,0,0,0.28)");
    rrect(c, "rgba(0,0,0,0.3)", 70, 98, 20, 5, 2);
  },
  slot: () => undefined,
  piece: (c, i, x, y, placed, t) => {
    bowlSector(c, x, y, i, i % 2 ? "#E8F0FF" : "#F6F1FF", placed ? "#E8A020" : undefined);
    const a0 = (i * Math.PI) / 4;
    const a1 = ((i + 1) * Math.PI) / 4;
    c.beginPath();
    c.arc(x, y, BR - 3.5, a0 + 0.05, a1 - 0.05);
    c.lineWidth = 2;
    c.strokeStyle = "#5A7AD8";
    c.stroke();
    if (placed) {
      const m = (a0 + a1) / 2;
      glow(c, "#FFD24A", x + Math.cos(m) * BR * 0.6, y + Math.sin(m) * BR * 0.6, 12, 0.25 + 0.15 * Math.sin(t * 4 + i));
    }
  },
});

/* Beruang Bertambal: tiap tambalan berbentuk cocok dengan lubang di badan beruang */
const HOLES: readonly Pt[] = [{ x: 80, y: 70 }, { x: 90, y: 38 }, { x: 70, y: 92 }, { x: 64, y: 26 }];
const patchShape = (c: Ctx, i: number, x: number, y: number, r: number) => {
  c.beginPath();
  if (i === 0) {
    c.moveTo(x, y + r);
    c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.2, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.6, y - r * 0.2, x, y + r);
  } else if (i === 1) {
    for (let k = 0; k < 10; k += 1) {
      const rr = k % 2 ? r * 0.45 : r * 1.1;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  } else if (i === 2) {
    c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  } else c.arc(x, y, r * 0.9, 0, Math.PI * 2);
};
const beruang = setupPasang({
  words: ["MAAF", "SAYANG", "SEMBUH", "KEMBALI"],
  slots: HOLES,
  starts: [{ x: 28, y: 140 }, { x: 62, y: 152 }, { x: 100, y: 146 }, { x: 134, y: 138 }],
  cen: () => ({ x: 0, y: 0 }),
  tol: 11,
  hint: "Seret tambalan ke lubang yang bentuknya sama",
  back: (c, t) => {
    bands(c, ["#FFE9F2", "#FFD0E4", "#FFB8D4"], 0, 125);
    for (let i = 0; i < 9; i += 1) disc(c, "rgba(255,255,255,0.5)", (i * 41 + 12) % W, 8 + ((i * 23) % 100), 2 + (i % 3));
    rrect(c, "#C27A8A", 0, 118, W, 50, 0);
    rrect(c, "#E098A8", 0, 118, W, 3, 0);
    const bob = Math.sin(t * 1.5) * 0.8;
    // telinga, kepala, badan, lengan, kaki beruang
    for (const [x, y, r] of [[64, 26, 7], [96, 26, 7], [80, 38, 17], [80, 78, 21], [56, 74, 7], [104, 74, 7], [66, 108, 9], [94, 108, 9]] as const) {
      disc(c, INK, x, y + bob, r + 1.2);
      disc(c, "#C8884A", x, y + bob, r);
    }
    disc(c, "#E8B880", 80, 86 + bob, 12);
    disc(c, "#E8B880", 80, 44 + bob, 6);
    disc(c, INK, 75, 36 + bob, 1.6);
    disc(c, INK, 85, 36 + bob, 1.6);
    disc(c, INK, 80, 42 + bob, 2);
    rrect(c, "#FF8FB8", 77, 50 + bob, 6, 2, 1);
  },
  slot: (c, i, t) => {
    const h = HOLES[i]!;
    c.save();
    patchShape(c, i, h.x, h.y, 7.5);
    c.fillStyle = "#5A3A2A";
    c.fill();
    c.setLineDash([2, 2]);
    c.lineWidth = 1.2;
    c.strokeStyle = "#FFFFFF";
    c.stroke();
    c.restore();
    disc(c, "#FFFFFF", h.x + 3 + Math.sin(t * 2 + i), h.y - 6, 1.6);
  },
  piece: (c, i, x, y, placed) => {
    c.save();
    patchShape(c, i, x, y, placed ? 8 : 9);
    c.fillStyle = CELLC[i] ?? "#FF8FB8";
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = INK;
    c.stroke();
    c.setLineDash([1.6, 1.6]);
    c.lineWidth = 0.8;
    c.strokeStyle = "#FFFFFF";
    patchShape(c, i, x, y, placed ? 6.2 : 7);
    c.stroke();
    c.restore();
  },
});

export function Mangkuk({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game mangkuk emas" caption={t("Seret tiap kepingan mangkuk ke tempatnya, sambung dengan garis emas. Tiap keping membuka satu kata.")} setup={mangkuk} onWin={onWin} theme={theme} />;
}
export function Beruang({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game beruang bertambal" caption={t("Seret tiap tambalan ke lubang yang bentuknya sama. Tiap tambalan membuka satu kata.")} setup={beruang} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Mesin bertahan: jalankan waktu sampai selesai, kata muncul tiap sepertiga */
/* ------------------------------------------------------------------ */
export type Survive = {
  words: readonly string[];
  total: number;
  hint: string;
  /** Mengembalikan kerusakan (0..1) yang dikurangkan dari kemajuan pada langkah ini. */
  step: (dt: number, t: number, prog: number, hit: (n: number, x: number, y: number) => void) => void | boolean;
  input: (p: Pt | null, t: number) => void;
  draw: (c: Ctx, t: number, prog: number, sparks: Spark[]) => void;
};

export function setupBertahan(cfg: Survive): SceneSetup {
  return (c, canvas, to, opts) => {
    const sparks: Spark[] = [];
    let prog = 0;
    let stage = 0;
    let paused = false;
    let finished = false;
    let flash = 0;
    let note = 0;
    let touched = false;
    let timer = 0;
    const n = cfg.words.length;

    const hit = (amount: number, x: number, y: number) => {
      const floor = stage / n;
      prog = Math.max(floor, prog - amount);
      note = 1;
      sfx("oops");
      burst(sparks, x, y, ["#FFFFFF", "#8AC8FF"], 6, 40, 60);
    };
    const down = (e: PointerEvent) => {
      touched = true;
      cfg.input(to(e), 0);
    };
    const move = (e: PointerEvent) => {
      if (e.buttons || e.pointerType === "touch") cfg.input(to(e), 0);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);

    const stop = loop((dt, t) => {
      stepSparks(sparks, dt);
      flash = Math.max(0, flash - dt * 0.8);
      note = Math.max(0, note - dt);
      if (!paused && !finished) {
        const stall = cfg.step(dt, t, prog, hit);
        if (!stall) prog = Math.min(1, prog + dt / cfg.total);
        if (stage < n - 1 && prog >= (stage + 1) / n) {
          stage += 1;
          sfx("ting");
          burst(sparks, 80, 60, [SUN, "#FF8FB8", "#FFFFFF"], 20, 60, 100);
          paused = true;
          if (!reportStep(stage, n, () => (paused = false))) paused = false;
        }
        if (prog >= 1) {
          finished = true;
          stage = n;
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 90, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
          }, 600);
          timer = window.setTimeout(() => opts.current.onWin(), 2400);
        }
      }
      cfg.draw(c, t, prog, sparks);
      drawSparks(c, sparks);
      if (!touched && prog < 0.15) label(c, cfg.hint, 80, 12, "#FFFFFF", 5.6, 150);
      if (note > 0) label(c, "Aduh! Coba lagi", 80, 22, "#FFB8B8", 6.5);
      rrect(c, "rgba(0,0,0,0.3)", 4, 164, W - 8, 4, 2);
      rrect(c, SUN, 4, 164, (W - 8) * prog, 4, 2);
      board(c, cfg.words, (i) => i < stage);
      if (flash > 0) glow(c, "#FFFFFF", 80, 90, 90, flash * 0.5);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
    };
  };
}

/* Perahu Kertas: geser jari untuk mengarahkan perahu, hindari batu sampai seberang */
const perahuState = { tx: 80, x: 80, slow: 0, rocks: [] as { x: number; y: number; r: number }[], spawn: 0.6 };
const perahu = setupBertahan({
  words: ["MAAF", "TULUS", "SEBERANG"],
  total: 26,
  hint: "Geser jari untuk mengarahkan perahu",
  input: (p) => {
    if (p) perahuState.tx = clamp(p.x, 26, W - 26);
  },
  step: (dt, t, prog, hit) => {
    const s = perahuState;
    if (prog === 0) {
      s.x = 80;
      s.tx = 80;
      s.slow = 0;
      s.rocks = [];
    }
    s.x += (s.tx - s.x) * Math.min(1, dt * 5);
    s.slow = Math.max(0, s.slow - dt);
    s.spawn -= dt;
    if (s.spawn <= 0 && prog < 0.92) {
      s.spawn = 0.85 - prog * 0.3;
      s.rocks.push({ x: 24 + Math.random() * 112, y: -8, r: 5 + Math.random() * 3 });
    }
    const v = 52 + prog * 24;
    for (const r of s.rocks) r.y += v * dt;
    s.rocks = s.rocks.filter((r) => r.y < 170);
    for (const r of s.rocks) {
      if (Math.abs(r.x - s.x) < r.r + 5 && Math.abs(r.y - 120) < r.r + 6 && s.slow <= 0) {
        s.slow = 1;
        s.tx = clamp(s.x + (r.x < s.x ? 24 : -24), 26, W - 26);
        hit(0.04, s.x, 118);
        r.y = 400;
      }
    }
    void t;
  },
  draw: (c, t, prog) => {
    const s = perahuState;
    bands(c, ["#3A8AD8", "#5CB0E8", "#8AD0F0"], 0, 164);
    for (let i = 0; i < 14; i += 1) {
      const y = ((i * 29 + t * 40) % 170) - 4;
      rrect(c, "rgba(255,255,255,0.35)", 24 + ((i * 53) % 110), y, 10, 1.2, 0);
    }
    rrect(c, "#4A9A50", 0, 0, 20, 164, 0);
    rrect(c, "#4A9A50", W - 20, 0, 20, 164, 0);
    for (let i = 0; i < 6; i += 1) {
      const y = ((i * 41 + t * 52) % 180) - 10;
      disc(c, "#2F7A3A", 8, y, 7);
      disc(c, "#2F7A3A", W - 8, (y + 50) % 170, 7);
    }
    for (const r of s.rocks) {
      disc(c, INK, r.x, r.y, r.r + 1);
      disc(c, "#8A8AA0", r.x, r.y, r.r);
      disc(c, "#B8B8D0", r.x - 1.6, r.y - 1.6, r.r * 0.4);
    }
    if (prog > 0.9) {
      const k = (prog - 0.9) / 0.1;
      rrect(c, "#8A5A3A", 20, -20 + k * 40, W - 40, 8, 0);
      rrect(c, "#C89A6A", 20, -20 + k * 40, W - 40, 3, 0);
      disc(c, "#F2C8A0", 80, -26 + k * 40, 4);
      rrect(c, "#FF7AA8", 76, -22 + k * 40, 8, 8, 2);
    }
    // perahu kertas bersurat
    const bx = s.x;
    const by = 120 + Math.sin(t * 3) * 1;
    c.beginPath();
    c.moveTo(bx - 11, by);
    c.lineTo(bx + 11, by);
    c.lineTo(bx + 6, by + 7);
    c.lineTo(bx - 6, by + 7);
    c.closePath();
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.lineWidth = 1.2;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.moveTo(bx, by - 13);
    c.lineTo(bx + 8, by - 1);
    c.lineTo(bx, by - 1);
    c.closePath();
    c.fillStyle = "#FFB8D4";
    c.fill();
    c.stroke();
    rrect(c, INK, bx - 0.5, by - 14, 1, 14, 0);
    rrect(c, "rgba(255,255,255,0.6)", bx - 14, by + 8, 28, 1.4, 1);
  },
});

/* Payung Bersama: geser payung melindungi dua orang yang berjalan dari hujan berangin */
const payungState = { ux: 80, tx: 80, drops: [] as { x: number; y: number; vx: number }[], spawn: 0 };
const coupleX = (t: number) => 80 + 38 * Math.sin(t * 0.55);
const wind = (t: number) => 30 * Math.sin(t * 0.4 + 1);
const payung = setupBertahan({
  words: ["MAAF", "TULUS", "BERTEDUH"],
  total: 26,
  hint: "Geser jari agar payung melindungi mereka",
  input: (p) => {
    if (p) payungState.tx = clamp(p.x, 18, W - 18);
  },
  step: (dt, t, prog, hit) => {
    const s = payungState;
    if (prog === 0) {
      s.ux = 80;
      s.tx = 80;
      s.drops = [];
    }
    s.ux += (s.tx - s.ux) * Math.min(1, dt * 7);
    s.spawn -= dt;
    if (s.spawn <= 0) {
      s.spawn = 0.16;
      const x = coupleX(t) - wind(t) * 0.9 + (Math.random() - 0.5) * 44;
      s.drops.push({ x, y: -4, vx: wind(t) });
    }
    const cx = coupleX(t);
    for (const d of s.drops) {
      const was = d.y;
      d.y += 96 * dt;
      d.x += d.vx * dt;
      if (was < 112 && d.y >= 112 && Math.abs(d.x - s.ux) < 21) d.y = 400; // tertahan payung
      else if (was < 140 && d.y >= 140 && Math.abs(d.x - cx) < 9) {
        hit(0.035, cx, 140);
        d.y = 400;
      }
    }
    s.drops = s.drops.filter((d) => d.y < 160);
  },
  draw: (c, t, prog) => {
    const s = payungState;
    bands(c, ["#5A6A8A", "#7A8AAA", "#A8B4CC"], 0, 150);
    for (let i = 0; i < 4; i += 1) disc(c, "#6A7894", 20 + i * 44, 14 + (i % 2) * 8, 16);
    for (let i = 0; i < 10; i += 1) rrect(c, "#4A5A78", i * 17 + 4, 100 + ((i * 7) % 18), 10, 50, 0);
    rrect(c, "#3A4A62", 0, 148, W, 16, 0);
    rrect(c, "#5A6A88", 0, 148, W, 2.6, 0);
    for (const d of s.drops) {
      rrect(c, "rgba(190,225,255,0.85)", d.x, d.y, 1, 5, 0);
    }
    // pasangan berjalan
    const cx = coupleX(t);
    const step = Math.sin(t * 8) * 1.2;
    for (const [dx, col, hair] of [[-6, "#7AB2FF", "#3A2A1A"], [6, "#FF7AA8", "#5A2A1A"]] as const) {
      rrect(c, INK, cx + dx - 3.4, 132, 6.8, 13, 2);
      rrect(c, col, cx + dx - 2.6, 133, 5.2, 11, 2);
      rrect(c, INK, cx + dx - 2, 145, 1.8, 3 + step, 0);
      rrect(c, INK, cx + dx + 0.4, 145, 1.8, 3 - step, 0);
      disc(c, "#F2C8A0", cx + dx, 128, 3.4);
      rrect(c, hair, cx + dx - 3.4, 124.6, 6.8, 2.6, 1);
    }
    // payung besar
    c.beginPath();
    c.arc(s.ux, 114, 22, Math.PI, 0);
    c.closePath();
    c.fillStyle = "#E5487D";
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = INK;
    c.stroke();
    for (const k of [-11, 0, 11]) rrect(c, "#FFF4E0", s.ux + k - 2, 99 + Math.abs(k) * 0.13, 4, 14 - Math.abs(k) * 0.2, 0);
    rrect(c, INK, s.ux - 0.7, 114, 1.4, 10, 0);
    void prog;
  },
});

export function Perahu({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game perahu kertas" caption={t("Geser jari untuk mengarahkan perahu kertas, hindari batu sampai ke seberang. Tiap sepertiga sungai membuka satu kata.")} setup={perahu} onWin={onWin} theme={theme} />;
}
export function Payung({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game payung bersama" caption={t("Geser payung agar mereka tidak kehujanan di tengah angin. Tiap sepertiga hujan membuka satu kata.")} setup={payung} onWin={onWin} theme={theme} />;
}

void hash;
