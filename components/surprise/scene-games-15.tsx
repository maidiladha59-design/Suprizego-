"use client";

import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { reportStep, SceneCanvas, topState, W, INK, bands, burst, disc, drawSparks, glow, label, loop, rrect, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { topPesta, topLentera } from "@/components/surprise/scene-top-c";
import { topHalte } from "@/components/surprise/scene-top-d";
import { board, CELLC } from "@/components/surprise/scene-games-13";
import { setupBertahan, setupPasang } from "@/components/surprise/scene-games-14";

type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const SUN = "#FFD84D";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/* Halte Senja: seret balon berpesan dan tambatkan ke tangan di bangku  */
/* ------------------------------------------------------------------ */
const BALC = ["#FF5C8A", "#FFD24A", "#5CC8FF", "#7CFFB2"] as const;
const HAND = [{ x: 50, y: 112 }, { x: 70, y: 112 }, { x: 90, y: 112 }, { x: 110, y: 112 }] as const;
const halte = setupPasang({
  words: ["AKU", "SUKA", "KAMU", "SELALU"],
  slots: HAND,
  starts: [{ x: 26, y: 78 }, { x: 62, y: 98 }, { x: 100, y: 72 }, { x: 136, y: 92 }],
  cen: () => ({ x: 0, y: -24 }),
  tol: 13,
  hint: "Seret balon ke tali di bangku halte",
  back: (c, t) => {
    topState.own = true;
    topHalte(c, t);
    bands(c, ["#5A4A9A", "#F08A7A", "#FFD9A0"], 0, 150);
    glow(c, "#FFF2B0", 124, 118, 40, 0.5);
    disc(c, "#FFF2B0", 124, 120, 12);
    for (let i = 0; i < 12; i += 1) {
      const h = 14 + ((i * 19) % 28);
      rrect(c, "#4A3A78", i * 14, 138 - h, 13, h + 12, 0);
      if (i % 3 === 0) rrect(c, "#FFE2A8", i * 14 + 4, 138 - h + 5, 3, 3, 0);
    }
    rrect(c, "#3B3358", 0, 146, W, 28, 0);
    rrect(c, "#FFE08A", 0, 156, W, 2, 0);
    // bus lewat di belakang
    const bx = ((t * 18) % 260) - 50;
    rrect(c, INK, bx, 147, 44, 14, 3);
    rrect(c, "#E5487D", bx + 1, 148, 42, 12, 2);
    for (let i = 0; i < 4; i += 1) rrect(c, "#A8D8F0", bx + 4 + i * 10, 150, 7, 5, 1);
    disc(c, INK, bx + 10, 161, 3);
    disc(c, INK, bx + 34, 161, 3);
    // atap dan tiang halte, bangku, pasangan
    rrect(c, "#E5487D", 24, 92, 112, 7, 2);
    label(c, "HALTE", 80, 98, "#FFFFFF", 6);
    rrect(c, "#2A1B3D", 28, 99, 3, 52, 0);
    rrect(c, "#2A1B3D", 129, 99, 3, 52, 0);
    rrect(c, "rgba(168,216,240,0.3)", 31, 99, 98, 30, 0);
    rrect(c, "#8A5A3A", 38, 128, 84, 5, 1);
    for (const [x, col] of [[62, "#7AB2FF"], [96, "#FF7AA8"]] as const) {
      rrect(c, INK, x - 5, 116, 10, 13, 3);
      rrect(c, col, x - 4, 117, 8, 11, 2);
      disc(c, "#F2C8A0", x, 112, 4.2);
    }
  },
  slot: (c, i, t) => {
    const h = HAND[i]!;
    disc(c, "#FFFFFF", h.x, h.y, 2.6 + 0.5 * Math.sin(t * 4 + i));
    disc(c, "rgba(255,255,255,0.35)", h.x, h.y, 5);
  },
  piece: (c, i, x, y, placed, t) => {
    const sway = Math.sin(t * 1.6 + i) * (placed ? 1.4 : 2.4);
    const bx = x + sway;
    const by = y - 24 + (placed ? 0 : Math.sin(t * 2 + i * 1.7) * 2);
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(bx, by + 9);
    c.stroke();
    disc(c, INK, bx, by, 9.4);
    disc(c, BALC[i] ?? "#FF5C8A", bx, by, 8.4);
    rrect(c, "rgba(255,255,255,0.55)", bx - 4, by - 5, 2.4, 3.4, 1);
    if (placed) glow(c, BALC[i] ?? "#FFD24A", bx, by, 14, 0.3);
  },
});
export function Halte({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game halte senja" caption={t("Seret tiap balon berpesan ke tali di bangku halte. Tiap balon yang terikat membuka satu kata.")} setup={halte} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Lentera Rindu: ketuk lentera yang meredup agar apinya tetap menyala  */
/* ------------------------------------------------------------------ */
const LAN = [{ x: 34, y: 80, c: "#FFD24A", r: 0.1 }, { x: 74, y: 52, c: "#FF8A5C", r: 0.13 }, { x: 112, y: 86, c: "#FFB13B", r: 0.09 }, { x: 142, y: 58, c: "#FF7AA8", r: 0.12 }] as const;
const lanState = { f: [1, 1, 1, 1], out: 0 };
const lanPos = (i: number, t: number) => ({ x: LAN[i]!.x + Math.sin(t * 0.8 + i) * 3, y: LAN[i]!.y + Math.sin(t * 1.1 + i * 2) * 4 });
let lanT = 0;
const lentera = setupBertahan({
  words: ["RINDU", "DOA", "PULANG"],
  total: 24,
  hint: "Ketuk lentera yang meredup agar tetap menyala",
  input: (p) => {
    if (!p) return;
    let best = -1;
    let bd = 24;
    for (let i = 0; i < LAN.length; i += 1) {
      const q = lanPos(i, lanT);
      const d = Math.hypot(q.x - p.x, q.y + 6 - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    if (best >= 0 && (lanState.f[best] ?? 1) < 0.95) {
      lanState.f[best] = 1;
      sfx("plink", best + 1);
    }
  },
  step: (dt, t, prog) => {
    lanT = t;
    if (prog === 0) {
      lanState.f = [1, 1, 1, 1];
    }
    lanState.out = 0;
    for (let i = 0; i < LAN.length; i += 1) {
      lanState.f[i] = Math.max(0, (lanState.f[i] ?? 1) - dt * (LAN[i]!.r + prog * 0.05));
      if ((lanState.f[i] ?? 0) <= 0) lanState.out += 1;
    }
    return lanState.out > 0; // ada lentera padam: waktu berhenti dulu
  },
  draw: (c, t, prog) => {
    topState.own = true;
    topLentera(c, t, LAN.map((_, i) => { const q = lanPos(i, t); return [q.x, q.y - 10] as const; }));
    bands(c, ["#06141A", "#0E3A3A", "#1F6A5A"], 0, 164);
    for (let i = 0; i < 30; i += 1) disc(c, "rgba(255,232,160,0.75)", (i * 47 + 7) % W, 4 + ((i * 29) % 100), 0.8);
    disc(c, "#FFF6C9", 132, 22, 9);
    disc(c, "#0A2A2E", 136, 20, 8);
    // kota dan kubah masjid
    for (let i = 0; i < 11; i += 1) {
      const h = 10 + ((i * 23) % 24);
      rrect(c, "#0A2A2E", i * 15, 150 - h, 14, h + 14, 0);
      if (i % 2 === 0) rrect(c, "#FFD98A", i * 15 + 5, 150 - h + 4, 3, 3, 0);
    }
    disc(c, "#12503A", 36, 146, 14);
    rrect(c, "#12503A", 22, 146, 28, 18, 0);
    rrect(c, "#FFD24A", 35, 126, 2, 6, 0);
    rrect(c, "#0A2A2E", 0, 150, W, 14, 0);
    for (let i = 0; i < LAN.length; i += 1) {
      const q = lanPos(i, t);
      const f = lanState.f[i] ?? 0;
      const col = LAN[i]!.c;
      if (f > 0) glow(c, col, q.x, q.y + 4, 22 + f * 8, 0.15 + f * 0.55);
      rrect(c, "#6A3A1A", q.x - 6, q.y - 10, 12, 3, 1);
      rrect(c, INK, q.x - 8, q.y - 8, 16, 22, 3);
      rrect(c, f > 0 ? col : "#3A3A4A", q.x - 7, q.y - 7, 14, 20, 3);
      if (f > 0) {
        rrect(c, "rgba(255,255,255,0.45)", q.x - 4, q.y - 4, 3, 12, 1);
        disc(c, "#FFF6C9", q.x + Math.sin(t * 9 + i) * 0.6, q.y + 6 - f * 3, 1.6 + f * 1.6);
      }
      rrect(c, "#6A3A1A", q.x - 6, q.y + 13, 12, 3, 1);
      rrect(c, "rgba(255,255,255,0.4)", q.x - 1, q.y + 16, 0.8, 8, 0);
      // batang nyala
      rrect(c, "rgba(0,0,0,0.35)", q.x - 8, q.y + 28, 16, 2.4, 1);
      rrect(c, f > 0.3 ? "#7CFFB2" : "#FF7A7A", q.x - 8, q.y + 28, 16 * f, 2.4, 1);
    }
    if (lanState.out > 0) label(c, "Lentera padam! Ketuk lagi", 80, 22, "#FFB8B8", 6);
    void prog;
  },
});
export function Lentera({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game lentera rindu" caption={t("Ketuk lentera yang meredup agar apinya tetap menyala. Tiap sepertiga malam membuka satu kata.")} setup={lentera} onWin={onWin} theme={theme} />;
}

/* ------------------------------------------------------------------ */
/* Pesta Sahabat: tiru urutan tos para sahabat, makin panjang tiap putaran */
/* ------------------------------------------------------------------ */
const WORDS_S = ["SAHABAT", "SERU", "KOMPAK", "SELALU"] as const;
const FRIEND = [{ x: 28, c: "#FF7AA8" }, { x: 64, c: "#7AB2FF" }, { x: 100, c: "#FFD24A" }, { x: 136, c: "#7CFFB2" }] as const;

const setupPesta: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const sparks: Spark[] = [];
  const seq = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 4));
  for (let i = 1; i < seq.length; i += 1) if (seq[i] === seq[i - 1]) seq[i] = ((seq[i] ?? 0) + 1) % 4;
  const jump = [0, 0, 0, 0];
  let round = 0; // jumlah putaran selesai
  let mode: "show" | "input" = "show";
  let showI = 0;
  let showT = 0.9;
  let pos = 0;
  let msg = "";
  let msgT = 0;
  let flash = 0;
  let finished = false;
  let timer = 0;

  const poke = (i: number, tone: number) => {
    jump[i] = 1;
    sfx("plink", tone);
    burst(sparks, FRIEND[i]!.x, 118, ["#FFFFFF", FRIEND[i]!.c, SUN], 8, 40, 70);
  };
  const down = (e: PointerEvent) => {
    if (mode !== "input" || finished) return;
    const p = to(e);
    let hit = -1;
    FRIEND.forEach((f, i) => {
      if (Math.abs(p.x - f.x) < 17 && p.y > 92 && p.y < 160) hit = i;
    });
    if (hit < 0) return;
    if (hit === seq[pos]) {
      poke(hit, hit + 1);
      pos += 1;
      if (pos >= round + 1) {
        round += 1;
        pos = 0;
        if (round >= WORDS_S.length) {
          finished = true;
          timer = window.setTimeout(() => {
            sfx("cheer");
            flash = 1;
            burst(sparks, 80, 90, [SUN, "#FF8FB8", "#5CC8FF", "#FFFFFF"], 50, 60, 170);
          }, 700);
          timer = window.setTimeout(() => opts.current.onWin(), 2500);
        } else {
          sfx("ting");
          burst(sparks, 80, 60, [SUN, "#FFFFFF"], 18, 60, 100);
          mode = "show";
          showI = 0;
          showT = 1.4;
          reportStep(round, WORDS_S.length);
        }
      }
    } else {
      sfx("oops");
      msg = "Salah, lihat lagi urutannya";
      msgT = 1.4;
      mode = "show";
      showI = 0;
      showT = 1.4;
      pos = 0;
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    stepSparks(sparks, dt);
    flash = Math.max(0, flash - dt * 0.8);
    msgT = Math.max(0, msgT - dt);
    for (let i = 0; i < 4; i += 1) jump[i] = Math.max(0, (jump[i] ?? 0) - dt * 2.4);
    if (mode === "show" && !finished) {
      showT -= dt;
      if (showT <= 0) {
        if (showI < round + 1) {
          poke(seq[showI] ?? 0, (seq[showI] ?? 0) + 1);
          showI += 1;
          showT = 0.75;
        } else {
          mode = "input";
          pos = 0;
        }
      }
    }

    // ruang pesta ungu dengan bendera segitiga
    topPesta(c, t);
    c.fillStyle = "#F4EEFF";
    c.fillRect(0, -2, W, 2);
    bands(c, ["#7A5CFF", "#C58AFF", "#FFB8E0"], 0, 150);
    for (let i = 0; i < 20; i += 1) disc(c, "rgba(255,246,201,0.7)", (i * 47 + 3) % W, 30 + ((i * 29) % 60), 0.8);
    for (let i = 0; i < 6; i += 1) {
      c.beginPath();
      c.moveTo(i * 27, 0);
      c.lineTo(i * 27 + 13.5, 24 + (i % 2) * 4);
      c.lineTo(i * 27 + 27, 0);
      c.closePath();
      c.fillStyle = CELLC[i % 4] ?? "#FF8FB8";
      c.fill();
    }
    for (const [x, y, col] of [[14, 70, "#FF5C8A"], [150, 60, "#5CC8FF"], [80, 52, "#FFFFFF"]] as const) {
      const bob = Math.sin(t * 1.4 + x) * 2;
      c.strokeStyle = "rgba(255,255,255,0.7)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x, y + bob + 9);
      c.lineTo(x + 2, y + bob + 40);
      c.stroke();
      disc(c, INK, x, y + bob, 8.6);
      disc(c, col, x, y + bob, 7.6);
    }
    rrect(c, "#6A3A8A", 0, 132, W, 40, 0);
    rrect(c, "#8A5AAA", 0, 132, W, 3, 0);
    // para sahabat
    FRIEND.forEach((f, i) => {
      const j = Math.sin((jump[i] ?? 0) * Math.PI) * 12;
      const y = 120 - j;
      const lit = (jump[i] ?? 0) > 0.05;
      if (lit) glow(c, f.c, f.x, y + 8, 22, 0.6);
      rrect(c, INK, f.x - 7, y + 2, 14, 18, 5);
      rrect(c, f.c, f.x - 6, y + 3, 12, 16, 4);
      disc(c, INK, f.x, y - 3, 7.2);
      disc(c, "#F2C8A0", f.x, y - 3, 6.2);
      rrect(c, "#3A2A1A", f.x - 6, y - 9, 12, 4, 2);
      disc(c, INK, f.x - 2, y - 3, 0.9);
      disc(c, INK, f.x + 2, y - 3, 0.9);
      if (lit) rrect(c, "#FFFFFF", f.x - 3, y + 2, 6, 1.4, 1);
      rrect(c, INK, f.x - 5, y + 19 + j * 0.2, 3, 4, 0);
      rrect(c, INK, f.x + 2, y + 19 + j * 0.2, 3, 4, 0);
      // lengan tos terangkat
      if (lit) rrect(c, f.c, f.x + 5, y - 6, 3, 9, 1);
    });
    drawSparks(c, sparks);
    label(c, mode === "show" ? "Perhatikan urutan tos" : "Giliranmu, ulangi urutannya", 80, 40, "#FFFFFF", 6.2, 150);
    if (msgT > 0) label(c, msg, 80, 52, "#FFE08A", 6);
    board(c, WORDS_S, (i) => i < round);
    if (flash > 0) glow(c, "#FFFFFF", 80, 90, 90, flash * 0.5);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};
export function Pesta({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game pesta sahabat" caption={t("Perhatikan urutan sahabat yang tos, lalu ketuk mereka dengan urutan yang sama. Tiap putaran membuka satu kata.")} setup={setupPesta} onWin={onWin} theme={theme} />;
}

void clamp;
void (null as unknown as Ctx);
