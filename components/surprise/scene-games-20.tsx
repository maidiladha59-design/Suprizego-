"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, TOPUP, topState, W, INK, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, vgrad, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { topLoker, topLorong } from "@/components/surprise/scene-top-d";
import { board, CELLC } from "@/components/surprise/scene-games-13";
import { chibi } from "@/components/surprise/scene-chibi";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Fx = { flash: number; t1: number; t2: number };
function advance(n: number, total: number, sparks: Spark[], x: number, y: number, fx: Fx, onWin: () => void) {
  sfx("plink", n);
  burst(sparks, x, y, [SUN, "#FFFFFF", CELLC[n % 4] ?? SUN], 14, 50, 80);
  if (n >= total) {
    fx.t1 = window.setTimeout(() => {
      sfx("cheer");
      fx.flash = 1;
      burst(sparks, 80, 70, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
    }, 700);
    fx.t2 = window.setTimeout(onWin, 2400);
  } else reportStep(n, total);
}

/* ------------------------------------------------------------------ */
/* Loker Rahasia: buka loker cari tiga angka, kucing nyempil, kode loker */
/* ------------------------------------------------------------------ */
const LOKER_WORDS = ["SURAT", "DI", "LOKER", "KAMU"] as const;
const LCOL = ["#5EC2B6", "#5EC2B6", "#F26B7C", "#8F6FB0", "#8F6FB0"] as const;
const LX = (i: number) => 15 + i * 28;
const LY = 34;
const LH = 92;
const WHEEL = (i: number) => 38 + i * 29;

const setupLoker: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  const code = (opts.current.code.length >= 3 ? opts.current.code : [1, 4, 3]).slice(0, 3).map((n) => ((n % 10) + 10) % 10);
  const open = [0, 0, 0, 0, 0];
  const isOpen = [false, false, false, false, false];
  const digitAt: Record<number, number> = { 0: 0, 1: 1, 4: 2 };
  const vals = [0, 0, 0];
  let found = 0;
  let count = 0;
  let done = false;
  let cat = 0;
  let touched = false;
  let tip = 0;
  const check = () => {
    if (done || found < 3) return;
    if (vals.every((v, i) => v === code[i])) {
      done = true;
      isOpen[2] = true;
      count = 4;
      sfx("unlock");
      advance(4, 4, sparks, LX(2) + 13, LY + 40, fx, opts.current.onWin);
    }
  };
  const onDown = (e: PointerEvent) => {
    touched = true;
    if (done) return;
    const p = to(e);
    if (p.y >= LY && p.y <= LY + LH) {
      for (let i = 0; i < 5; i += 1) {
        if (i === 2 || p.x < LX(i) || p.x > LX(i) + 26 || isOpen[i]) continue;
        isOpen[i] = true;
        sfx("page");
        if (i === 3) {
          cat = 1;
          sfx("meow");
          burst(sparks, LX(i) + 13, LY + 50, ["#F5A35B", "#FFFFFF"], 8, 40, 60);
        } else {
          found += 1;
          count = found;
          sfx("note");
          advance(found, 4, sparks, LX(i) + 13, LY + 40, fx, opts.current.onWin);
        }
      }
      if (p.x >= LX(2) && p.x <= LX(2) + 26 && found < 3) {
        tip = 1.6;
        sfx("oops");
      }
    } else if (p.y >= 134 && found >= 3) {
      for (let i = 0; i < 3; i += 1) {
        if (p.x >= WHEEL(i) && p.x <= WHEEL(i) + 25) {
          vals[i] = ((vals[i] ?? 0) + 1) % 10;
          sfx("tick");
          check();
        }
      }
    }
  };
  canvas.addEventListener("pointerdown", onDown);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    tip = Math.max(0, tip - dt);
    for (let i = 0; i < 5; i += 1) open[i] = Math.max(0, Math.min(1, (open[i] ?? 0) + (isOpen[i] ? dt * 4 : -dt * 4)));
    if (cat > 0) cat = Math.min(3, cat + dt * 1.4);

    topLoker(c, t);
    vgrad(c, "#F7A58B", "#6B4A8A", 0, 0, W, 150);
    for (let i = 0; i < 3; i += 1) rrect(c, "rgba(255,226,168,0.16)", 10 + i * 56 + Math.sin(t * 0.5 + i) * 4, 0, 22, 150, 0);
    for (let i = 0; i < 8; i += 1) rrect(c, "#7A5A92", i * 20, 80 - hash(i) * 30, 18, 70, 0);
    rrect(c, "#5B4378", 0, 126, W, 46, 0);
    rrect(c, "#7B5C98", 0, 126, W, 2, 0);
    for (let i = 0; i < 6; i += 1) rrect(c, "#4A3566", i * 28 + 4, 160, 18, 2, 0);
    // Revision 169: lantai ubin berpola dan bayangan serta pantulan di dasar loker
    for (let yy = 130; yy < 170; yy += 8) rrect(c, "rgba(20,8,40,0.18)", 0, yy, W, 1, 0);
    for (let r = 0; r < 5; r += 1) for (let xx = (r % 2) * 14; xx < W; xx += 28) rrect(c, "rgba(20,8,40,0.14)", xx, 130 + r * 8, 1, 8, 0);
    for (let i = 0; i < 5; i += 1) {
      c.globalAlpha = 0.16;
      c.fillStyle = LCOL[i]!;
      c.fillRect(LX(i), LY + LH + 3, 26, 8);
      c.globalAlpha = 1;
      rrect(c, "rgba(20,8,40,0.36)", LX(i) - 2, LY + LH, 30, 3, 0);
    }
    // loker
    for (let i = 0; i < 5; i += 1) {
      const x = LX(i);
      const big = i === 2;
      const o = open[i] ?? 0;
      rrect(c, INK, x - 1, LY - 1, 28, LH + 2, 3);
      rrect(c, "#2A1B3D", x, LY, 26, LH, 2);
      if (o > 0.4) {
        const d = digitAt[i];
        if (d !== undefined) {
          rrect(c, "#FFF4E0", x + 4, LY + 34 - Math.sin(Math.min(1, o) * 3) * 4, 18, 22, 2);
          label(c, String(code[d] ?? 0), x + 13, LY + 52, "#E5487D", 12);
        } else if (i === 3) {
          const jy = LY + 58 - Math.sin(Math.min(1, cat / 2) * Math.PI) * 22;
          rrect(c, "#F5A35B", x + 5, jy, 16, 14, 6);
          disc(c, "#F5A35B", x + 13, jy - 3, 7);
          rrect(c, "#F5A35B", x + 6, jy - 11, 3, 5, 1);
          rrect(c, "#F5A35B", x + 17, jy - 11, 3, 5, 1);
          disc(c, INK, x + 10.5, jy - 4, 0.9);
          disc(c, INK, x + 15.5, jy - 4, 0.9);
        } else if (i === 2) {
          rrect(c, "#FFF4E0", x + 4, LY + 44, 18, 12, 1);
          disc(c, "#E5487D", x + 13, LY + 50, 3);
        }
      }
      const dw = 26 * (1 - o * 0.82);
      rrect(c, LCOL[i]!, x, LY, dw, LH, 2);
      if (o < 0.5) {
        for (let k = 0; k < 4; k += 1) rrect(c, "rgba(0,0,0,0.28)", x + 5, LY + 8 + k * 3, 16, 1.4, 0);
        rrect(c, "#D8D3E8", x + 10, LY + 46, 6, 14, 2);
        rrect(c, "#FFFFFF", x + 11, LY + 47, 1, 12, 0);
        rrect(c, "rgba(0,0,0,0.25)", x + 14, LY + 47, 2, 12, 0);
        rrect(c, "#FFF4E0", x + 9, LY + 34, 8, 5, 1);
        rrect(c, "#6B4A8A", x + 10, LY + 36, 6, 1, 0);
        rrect(c, "rgba(255,255,255,0.28)", x, LY, dw, 2, 0);
        rrect(c, "rgba(0,0,0,0.3)", x, LY + LH - 6, dw, 6, 0);
        if (big) {
          rrect(c, "#2A1B3D", x + 4, LY + 66, 18, 14, 2);
          for (let k = 0; k < 3; k += 1) disc(c, found >= 3 ? SUN : "#7C6F95", x + 8 + k * 5, LY + 73, 1.4);
        }
      }
      if (!isOpen[i] && i !== 2 && Math.sin(t * 3 + i * 2) > 0.92) rrect(c, "rgba(255,255,255,0.25)", x + 3, LY + 3, 3, LH - 6, 1);
    }
    // kucing di atas loker
    const sway = Math.sin(t * 2) * 1.2;
    rrect(c, "#F5A35B", 130, LY - 14 + sway, 22, 12, 6);
    disc(c, "#F5A35B", 128, LY - 15 + sway, 6);
    rrect(c, "#F5A35B", 124, LY - 23 + sway, 3, 5, 1);
    rrect(c, "#F5A35B", 130, LY - 23 + sway, 3, 5, 1);
    // panel kode
    rrect(c, INK, 28, 136, 98, 32, 5);
    rrect(c, found >= 3 ? "#3A2B52" : "#2A2040", 29, 137, 96, 30, 4);
    for (let i = 0; i < 3; i += 1) {
      rrect(c, found >= 3 ? "#FFF4E0" : "#6A5C84", WHEEL(i) - 4, 140, 22, 24, 3);
      label(c, found >= 3 ? String(vals[i]) : "?", WHEEL(i) + 7, 158, found >= 3 ? "#E5487D" : "#C9C0DC", 11);
      if (found >= 3 && !done) {
        c.fillStyle = "#FFD84D";
        c.beginPath();
        c.moveTo(WHEEL(i) + 7, 141);
        c.lineTo(WHEEL(i) + 3, 145);
        c.lineTo(WHEEL(i) + 11, 145);
        c.fill();
      }
    }
    const happy = done;
    chibi(c, 12, 170, 1.5, { shirt: "#7AB2FF", pants: "#2B2B55", pose: happy ? "cheer" : "stand", mouth: happy ? "open" : "smile" });
    chibi(c, 146, 170, 1.5, { shirt: "#FF7AA8", pants: "#2B2B55", pose: happy ? "cheer" : "stand", flip: true });
    // kode di kertas: angka yang sudah ditemukan
    rrect(c, "#FFF4E0", 20, 6 - TOPUP, 90, 16, 3);
    label(c, `KODE ${Array.from({ length: 3 }, (_, i) => (i < found ? code[i] : "_")).join(" ")}`, 65, 18, "#6B4A8A", 8, 80);
    drawSparks(c, sparks);
    if (tip > 0) label(c, "Cari angka di loker lain", 80, 130, "#FFFFFF", 5, 120);
    else if (!touched && t < 14) label(c, "Ketuk loker untuk membukanya", 80, 130, "#FFFFFF", 5, 130);
    else if (found >= 3 && !done && t < 400) label(c, "Ketuk angka sampai cocok", 80, 131, "#FFFFFF", 5, 120);
    board(c, LOKER_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
  };
};
export function Loker({ onWin, t, theme, code }: P) {
  return <SceneCanvas aria="Game loker rahasia" caption={t("Ketuk tiga loker untuk menemukan angka kode, awas kucing yang nyempil. Lalu ketuk roda angka sampai cocok untuk membuka loker merah muda. Tiap angka dan loker terakhir membuka satu kata.")} setup={setupLoker} onWin={onWin} theme={theme} code={code} />;
}

/* ------------------------------------------------------------------ */
/* Lari di Lorong Buku: lompati tumpukan buku, ambil catatan, ujung rak  */
/* ------------------------------------------------------------------ */
const LORONG_WORDS = ["CATATAN", "KECIL", "UNTUK", "KAMU"] as const;
const BKC = ["#E5487D", "#FFD24A", "#5CC8FF", "#7CFFB2", "#A58CFF", "#FF9A5C"] as const;
const NOTES = [150, 310, 470, 630] as const;
const STACKS = [225, 390, 550, 700] as const;
const END = 770;
const FLOOR = 158;

const setupLorong: SceneSetup = (c, canvas, _to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const fx: Fx = { flash: 0, t1: 0, t2: 0 };
  let x = 0;
  let y = FLOOR;
  let vy = 0;
  let stumble = 0;
  let count = 0;
  let finished = false;
  let touched = false;
  const taken = [false, false, false, false];
  const onDown = () => {
    touched = true;
    if (y >= FLOOR - 0.5 && stumble <= 0 && !finished) {
      vy = -190;
      sfx("swish");
    }
  };
  canvas.addEventListener("pointerdown", onDown);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    fx.flash = Math.max(0, fx.flash - dt * 0.8);
    stumble = Math.max(0, stumble - dt);
    if (!finished) {
      if (stumble <= 0) x += 62 * dt;
      vy += 520 * dt;
      y = Math.min(FLOOR, y + vy * dt);
      if (y >= FLOOR) vy = 0;
      STACKS.forEach((sx) => {
        if (stumble <= 0 && Math.abs(x - sx) < 9 && y > FLOOR - 13) {
          stumble = 0.7;
          x -= 28;
          sfx("oops");
          burst(sparks, sx - cam0(), FLOOR - 6, ["#FFFFFF", "#FFD24A"], 8, 36, 60);
        }
      });
      NOTES.forEach((nx, i) => {
        if (!taken[i] && Math.abs(x - nx) < 9) {
          taken[i] = true;
          count += 1;
          sfx("note");
          advance(count, 4, sparks, 46, FLOOR - 16, fx, opts.current.onWin);
        }
      });
      if (x >= END - 14 && count >= 4) {
        finished = true;
        x = END - 14;
      }
    }
    function cam0() {
      return x - 46;
    }
    const cam = cam0();

    topLorong(c, t);
    // Revision 177: gambar ulang Lorong Buku (tiang rak kayu, buku bergaris punggung, lampu gantung, karpet beranyam, lantai kayu)
    const fr = (col: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    vgrad(c, "#2E1F12", "#6A4A2E", 0, 0, W, 150);
    // rak buku bergulir (paralaks) dengan tiang kayu
    const px = cam * 0.7;
    for (let row = 0; row < 3; row += 1) {
      const yy = 30 + row * 40;
      fr("rgba(0,0,0,0.28)", 0, yy - 12, W, 40);
      for (let i = -2; i < 12; i += 1) {
        const k = Math.floor(px / 14) + i;
        const h = 14 + hash(k + row * 50) * 12;
        const bw = 6 + hash(k + 9) * 5;
        const bx = k * 14 - px;
        const by = yy + 28 - h;
        rrect(c, BKC[Math.abs(k + row) % 6]!, bx, by, bw, h, 1);
        fr("rgba(255,255,255,0.28)", bx + 1, by + 3, bw - 2, 1);
        fr("rgba(255,255,255,0.18)", bx + 1, by + h - 5, bw - 2, 1);
        fr("rgba(0,0,0,0.28)", bx + bw - 1, by, 1, h);
        if (hash(k + row * 13) > 0.9) {
          fr("#3A6A4A", bx + 8, yy + 22, 5, 6);
          disc(c, "#4AA85A", bx + 10.5, yy + 20, 3.4);
        }
      }
      fr("#2A1A10", 0, yy + 28, W, 4);
      fr("#6A4A2E", 0, yy + 28, W, 1);
      fr("rgba(0,0,0,0.3)", 0, yy + 32, W, 2);
    }
    for (let i = -1; i < 4; i += 1) {
      const sx = (Math.floor(px / 60) + i) * 60 - px;
      fr("#2A1A10", sx, 0, 5, 150);
      fr("#7A5636", sx, 0, 1, 150);
    }
    glow(c, "#FFE08A", 80, 40, 80, 0.28);
    for (const lx of [40, 120]) {
      fr("#2A1A10", lx, 0, 1, 12);
      rrect(c, "#3A6A4A", lx - 6, 12, 13, 5, 2);
      fr("#6AAA7A", lx - 6, 12, 13, 1);
      glow(c, "#FFE08A", lx, 20, 26, 0.35);
    }
    for (let i = 0; i < 12; i += 1) disc(c, "rgba(255,240,200,0.6)", (hash(i) * 200 + t * 6 - cam * 0.2) % W, (hash(i + 3) * 150 + t * 4) % 150, 0.7);
    // lis lantai, lantai kayu, dan karpet panjang beranyam
    fr("#3A2414", 0, 150, W, 8);
    fr("#6A4A2E", 0, 150, W, 1);
    vgrad(c, "#D8AA70", "#A9784A", 0, FLOOR, W, 26);
    fr("#E2B87C", 0, FLOOR, W, 2);
    fr("#8A2A3E", 0, FLOOR + 3, W, 12);
    fr("#E8C068", 0, FLOOR + 3, W, 1);
    fr("#E8C068", 0, FLOOR + 14, W, 1);
    for (let i = -1; i < 9; i += 1) {
      const dx = i * 20 - (cam % 20);
      fr("#C0485E", dx + 4, FLOOR + 7, 4, 2);
      fr("#E8C068", dx + 5, FLOOR + 6, 2, 1);
      fr("#E8C068", dx + 5, FLOOR + 9, 2, 1);
    }
    for (let i = -1; i < 8; i += 1) fr("#A9784A", i * 24 - (cam % 24), FLOOR + 18, 12, 1);
    // tumpukan buku (bertepi halaman dan pembatas) dan catatan berkilau
    STACKS.forEach((sx) => {
      const px2 = sx - cam;
      if (px2 < -20 || px2 > W + 20) return;
      fr("rgba(0,0,0,0.3)", px2 - 9, FLOOR + 1, 19, 2);
      for (let k = 0; k < 3; k += 1) {
        const x0 = px2 - 8 + (k % 2);
        const w0 = 17 - k * 2;
        const y0 = FLOOR - 4 - k * 5 - 1;
        rrect(c, INK, x0, y0, w0, 6, 1);
        rrect(c, BKC[(k + sx) % 6 | 0]!, x0 + 1, y0 + 1, w0 - 2, 4, 1);
        fr("#FFF4E0", x0 + w0 - 4, y0 + 2, 3, 2);
        fr("rgba(255,255,255,0.32)", x0 + 1, y0 + 1, w0 - 3, 1);
      }
      fr("#E5487D", px2 + 3, FLOOR - 19, 1, 4);
    });
    NOTES.forEach((nx, i) => {
      const px2 = nx - cam;
      if (taken[i] || px2 < -10 || px2 > W + 10) return;
      const by = FLOOR - 12 + Math.sin(t * 4 + i) * 2;
      fr("rgba(0,0,0,0.25)", px2 - 4, FLOOR - 1, 8, 1);
      glow(c, SUN, px2, by, 12, 0.5);
      rrect(c, INK, px2 - 5, by - 5, 10, 10, 2);
      rrect(c, "#FFF4E0", px2 - 4, by - 4, 8, 8, 1);
      fr("rgba(0,0,0,0.12)", px2 - 3, by + 2, 6, 1);
      disc(c, "#E5487D", px2, by, 1.8);
      const a = t * 3 + i * 2;
      disc(c, "#FFFFFF", px2 + Math.cos(a) * 8, by + Math.sin(a) * 6, 0.8);
    });
    // pintu ujung rak berpanel dan berjendela
    const ex = END - cam;
    if (ex < W + 40) {
      rrect(c, "#2A1A10", ex - 16, FLOOR - 50, 36, 50, 4);
      rrect(c, "#8A5A32", ex - 13, FLOOR - 47, 30, 47, 3);
      fr("rgba(255,255,255,0.12)", ex - 13, FLOOR - 47, 30, 1);
      fr("rgba(0,0,0,0.25)", ex - 13, FLOOR - 22, 30, 1);
      rrect(c, "rgba(255,224,138,0.55)", ex - 7, FLOOR - 44, 18, 12, 3);
      fr("#2A1A10", ex + 1, FLOOR - 44, 1, 12);
      glow(c, "#FFE08A", ex + 2, FLOOR - 24, 26, 0.4 + Math.sin(t * 3) * 0.1);
      disc(c, "#FF5C8A", ex + 2, FLOOR - 28, 4);
      disc(c, "#FFD24A", ex + 12, FLOOR - 20, 1.4);
      label(c, "UJUNG RAK", ex + 2, FLOOR - 54, "#FFE08A", 5, 40);
    }
    // pelari dan kucing teman
    const run = !finished && stumble <= 0;
    const rx = finished ? 46 + (x - END + 14) : 46;
    chibi(c, rx, y, 1.7, { shirt: "#E5487D", pants: "#2B2B55", pose: finished ? "cheer" : y < FLOOR - 1 ? "jump" : run ? "walk" : "stand", step: x / 18, mouth: finished ? "open" : "smile" });
    const cy = FLOOR - 1 + (y < FLOOR - 1 ? 0 : Math.sin(x / 5) * 1);
    fr("rgba(0,0,0,0.25)", rx - 32, cy - 1, 18, 2);
    c.strokeStyle = "#F5A35B";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(rx - 30, cy - 7);
    c.quadraticCurveTo(rx - 37, cy - 12 + Math.sin(t * 5) * 3, rx - 34, cy - 18);
    c.stroke();
    rrect(c, "#F5A35B", rx - 30, cy - 9, 14, 7, 3);
    for (let k = 0; k < 3; k += 1) fr("rgba(190,100,40,0.6)", rx - 27 + k * 4, cy - 9, 1, 4);
    disc(c, "#F5A35B", rx - 17, cy - 10, 5);
    rrect(c, "#F5A35B", rx - 20, cy - 16, 2.5, 4, 1);
    rrect(c, "#F5A35B", rx - 16, cy - 16, 2.5, 4, 1);
    fr("#FFB0C0", rx - 19.5, cy - 15, 1, 2);
    fr("#FFB0C0", rx - 15.5, cy - 15, 1, 2);
    fr("#1B1226", rx - 19, cy - 11, 1, 1);
    fr("#1B1226", rx - 15, cy - 11, 1, 1);
    if (stumble > 0) for (let i = 0; i < 3; i += 1) disc(c, SUN, rx + Math.cos(t * 8 + i * 2) * 9, y - 36 + Math.sin(t * 8 + i * 2) * 3, 1.2);
    drawSparks(c, sparks);
    if (!touched && t < 14) label(c, "Ketuk untuk melompat", 80, 12, "#FFFFFF", 5, 120);
    board(c, LORONG_WORDS, (i) => i < count);
    if (fx.flash > 0) glow(c, "#FFFFFF", 80, 80, 90, fx.flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(fx.t1);
    window.clearTimeout(fx.t2);
    canvas.removeEventListener("pointerdown", onDown);
  };
};
export function LorongBuku({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game lari di lorong buku" caption={t("Lari di lorong perpustakaan. Ketuk untuk melompati tumpukan buku, ambil catatan kecil di sepanjang jalan sampai pintu di ujung rak. Tiap catatan membuka satu kata.")} setup={setupLorong} onWin={onWin} theme={theme} />;
}
