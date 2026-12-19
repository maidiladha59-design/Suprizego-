"use client";

import { useMemo, useRef } from "react";
import { sfx } from "@/lib/scene-sound";
import type { PixelTheme } from "@/lib/pixel-themes";
import { INK, W, H, bands, burst, disc, drawSparks, label, loop, rect, reportStep, SceneCanvas, setCaption, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";
import { chibi } from "@/components/surprise/scene-chibi";
import { photoArt } from "@/components/surprise/scene-toga";

/**
 * Pukul Piñata (ulang tahun): halaman rumah di siang hari seperti thumbnail. 1) ayunkan tongkat sampai piñata pecah (kata 1),
 * 2) ketuk kado yang jatuh: tutup terbuka, foto naik dan membesar (kata 2), 3) ketuk kartu ulang tahun: kartu terbuka dan
 * membesar (kata 3). Lalu halaman foto dan penutup (scene-finale-pinata: tiup lilin, kamera mundur, meriam konfeti).
 */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

const COLORS = ["#FF5C8A", "#FFD24A", "#5CC8FF", "#7CFFB2"];
const NEED_HITS = 5;
const GROUND = 140;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => 1 - (1 - k) * (1 - k);
type Obj = { kind: "kado" | "kartu"; x: number; y: number; vy: number; rest: number; w: number; h: number; landed: boolean };

const makePinata = (t: (text: string) => string): SceneSetup => (c, canvas, to, opts) => {
  const tr = t;
  const sparks: Spark[] = [];
  let theta = 0.55;
  let omega = 0;
  let hits = 0;
  let swing = -1;
  let hitDone = false;
  let popped = false;
  let shake = 0;
  let timer = 0;
  let opened = 0;
  let viewing: "kado" | "kartu" | null = null;
  let viewT = 0;
  const done = { kado: false, kartu: false };
  const objs: Obj[] = [];
  const anchorX = 80;
  const anchorY = 14;
  const L = 74;
  const hand = { x: 34, y: 130 };
  let px = 80;
  let py = 100;

  setCaption(`${t("Ketuk untuk mengayun tongkat!")}\n${t("Pukulan")} 0/${NEED_HITS}`, true);

  const down = (e: PointerEvent) => {
    const p = to(e);
    if (viewing) {
      if (viewT >= 0.95) {
        done[viewing] = true;
        viewing = null;
        sfx("page");
        if (done.kado && done.kartu) timer = window.setTimeout(() => opts.current.onWin(), 700);
        else setCaption(`${tr("Satu lagi menunggu")}\n${tr("Ketuk benda yang tersisa")}`);
      }
      return;
    }
    if (popped) {
      for (const o of objs) {
        if (!o.landed || done[o.kind] || p.x < o.x - 4 || p.x > o.x + o.w + 4 || p.y < o.y - 6 || p.y > o.y + o.h + 4) continue;
        viewing = o.kind;
        viewT = 0;
        opened += 1;
        sfx(o.kind === "kado" ? "ting" : "note");
        setCaption(o.kind === "kado" ? `${tr("Hadiahnya terbuka!")}\n${tr("Ada foto kenangan di dalamnya")}` : `${tr("Kartu ulang tahun terbuka!")}\n${tr("Ketuk lagi untuk menutup")}`);
        burst(sparks, o.x + o.w / 2, o.y, ["#FFD24A", "#FFFFFF", "#FF8FB8"], 20, 60, 100);
        reportStep(1 + opened, 3);
        return;
      }
      return;
    }
    if (swing < 0) {
      swing = 0;
      hitDone = false;
      sfx("swish");
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, tm) => {
    omega += -14 * Math.sin(theta) * dt;
    omega *= 1 - 0.22 * dt;
    theta += omega * dt;
    px = anchorX + L * Math.sin(theta);
    py = anchorY + L * Math.cos(theta) + 13;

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
          sfx("cheer");
          burst(sparks, px, py, [...COLORS, "#FFFFFF", "#FF8FB8"], 70, 120, 200);
          objs.push({ kind: "kado", x: 104, y: py, vy: 0, rest: GROUND + 6, w: 24, h: 20, landed: false });
          objs.push({ kind: "kartu", x: 134, y: py - 8, vy: -40, rest: GROUND + 14, w: 20, h: 14, landed: false });
          setCaption(`${tr("Piñatanya pecah!")}\n${tr("Ketuk kado yang jatuh ↓")}`);
          reportStep(1, 3);
        } else {
          window.setTimeout(() => sfx("candy"), 90);
          burst(sparks, px, py, COLORS, 12, 55, 260);
          setCaption(`${tr("Ketuk untuk mengayun tongkat!")}\n${tr("Pukulan")} ${hits}/${NEED_HITS}`);
        }
      }
      if (swing >= 1.5) swing = -1;
    }
    shake = Math.max(0, shake - dt);
    for (const o of objs) {
      if (o.landed) continue;
      o.vy += 260 * dt;
      o.y += o.vy * dt;
      if (o.y >= o.rest) {
        o.y = o.rest;
        o.vy = -o.vy * 0.35;
        if (Math.abs(o.vy) < 18) o.landed = true;
        else sfx("tick", 2);
      }
    }
    if (viewing) viewT = Math.min(1, viewT + dt / 0.9);
    stepSparks(sparks, dt);

    // ── langit, matahari, awan, bukit (seperti thumbnail) ──
    bands(c, ["#6AD0FF", "#8FDCFF", "#BDEAFF"], 0, 118);
    disc(c, "#FFE680", 132, 24, 11);
    disc(c, "#FFD84D", 132, 24, 9);
    if (Math.floor(tm * 3) % 2) for (const [dx, dy] of [[-16, 0], [16, 0], [0, -16], [11, -11], [-11, -11]] as const) rect(c, "#FFE680", 132 + dx, 24 + dy, 3, 3);
    for (const [cx0, cy, s] of [[20, 40, 1], [96, 66, 0.8]] as const) {
      const cx = ((cx0 + tm * 4 * s) % (W + 40)) - 20;
      rect(c, "#FFFFFF", cx, cy, 26 * s, 6 * s);
      rect(c, "#FFFFFF", cx + 5 * s, cy - 5 * s, 14 * s, 6 * s);
    }
    for (let x = 0; x < W; x += 1) {
      const top = Math.round(112 + Math.sin(x * 0.06) * 5);
      rect(c, "#58B86A", x, top, 1, GROUND - top);
      const t2 = Math.round(120 + Math.sin(x * 0.09 + 2) * 4);
      rect(c, "#7AD07A", x, t2, 1, GROUND - t2);
    }
    bands(c, ["#7AD07A", "#6BC46C", "#58B86A"], GROUND, H - GROUND);
    rect(c, INK, 0, GROUND - 1, W, 1);
    for (let i = 0; i < 9; i += 1) {
      const fx = 6 + i * 18;
      const fy = 160 + ((i * 7) % 24);
      rect(c, COLORS[i % 4] ?? "#FFD24A", fx, fy, 2, 2);
      rect(c, "#2E8B57", fx, fy + 2, 1, 3);
    }
    // balok kayu dan tali
    rect(c, INK, 6, 8, 148, 7);
    rect(c, "#A9743F", 7, 9, 146, 5);
    rect(c, "#C99560", 7, 9, 146, 1);
    rect(c, INK, 6, 8, 5, GROUND - 8);
    rect(c, "#8A5A3A", 7, 9, 3, GROUND - 10);
    rect(c, INK, 149, 8, 5, GROUND - 8);
    rect(c, "#8A5A3A", 150, 9, 3, GROUND - 10);

    c.save();
    if (shake > 0) c.translate(Math.round((Math.random() - 0.5) * 3), 0);
    if (!popped) {
      c.strokeStyle = "#6B5B4B";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(anchorX, anchorY + 3);
      c.lineTo(px, py - 14);
      c.stroke();
      // piñata bulat: badan bergaris warna, jumbai bawah, telinga
      disc(c, INK, px - 17, py + 2, 5);
      disc(c, "#FFD24A", px - 17, py + 2, 4);
      disc(c, INK, px + 17, py + 2, 5);
      disc(c, "#FFD24A", px + 17, py + 2, 4);
      disc(c, INK, px, py, 16);
      for (let k = -4; k <= 4; k += 1) {
        const yy = py + k * 3.4;
        const w = Math.sqrt(Math.max(0, 15 * 15 - (k * 3.4) ** 2));
        rect(c, COLORS[(k + 4) % 4] ?? "#FF5C8A", px - w, yy - 1, w * 2, 3);
      }
      rect(c, "#FFFFFF", px - 8, py - 9, 4, 2);
      rect(c, INK, px - 6, py - 2, 2, 2);
      rect(c, INK, px + 4, py - 2, 2, 2);
      rect(c, INK, px - 3, py + 4, 6, 1);
      for (let i = -4; i <= 4; i += 1) rect(c, COLORS[(i + 4) % 4] ?? "#FF5C8A", px + i * 3 - 1, py + 15, 2, 5 + (Math.abs(i) % 2) * 2 + Math.round(Math.sin(tm * 4 + i) * 1));
      if (hits >= 2) for (const [dx, dy, h] of [[-5, -10, 5], [3, -11, 4], [7, -4, 4]] as const) rect(c, INK, px + dx, py + dy, 1, h);
      if (hits >= 4) for (const [dx, dy] of [[-9, -2], [-8, 3], [8, 4], [9, -1]] as const) rect(c, INK, px + dx, py + dy, 3, 1);
    }
    c.restore();

    // permen berserakan dan benda yang jatuh
    if (popped) {
      for (let i = 0; i < 14; i += 1) rect(c, COLORS[i % 4] ?? "#FFD24A", 80 + ((i * 23) % 70), GROUND + 20 + ((i * 11) % 28), 3, 2);
      for (const o of objs) {
        if (done[o.kind] && o.landed) continue;
        if (o.kind === "kado") {
          rect(c, INK, o.x, o.y, o.w, o.h);
          rect(c, "#5CC8FF", o.x + 1, o.y + 5, o.w - 2, o.h - 6);
          rect(c, "#3AA8E0", o.x - 1, o.y + 2, o.w + 2, 5);
          rect(c, "#FFD24A", o.x + o.w / 2 - 2, o.y + 2, 4, o.h - 2);
          rect(c, "#FFD24A", o.x + o.w / 2 - 4, o.y - 2, 3, 3);
          rect(c, "#FFD24A", o.x + o.w / 2 + 1, o.y - 2, 3, 3);
        } else {
          rect(c, INK, o.x, o.y, o.w, o.h);
          rect(c, "#FF8FB8", o.x + 1, o.y + 1, o.w - 2, o.h - 2);
          rect(c, "#FFFFFF", o.x + 3, o.y + 3, o.w - 6, 2);
          disc(c, "#FFD24A", o.x + o.w / 2, o.y + o.h - 4, 2);
        }
        if (o.landed && !viewing) {
          const ay = o.y - 10 + Math.round(Math.sin(tm * 6) * 2);
          for (const [i, w] of [7, 5, 3, 1].entries()) rect(c, "#FFFFFF", o.x + o.w / 2 - Math.floor(w / 2), ay + i, w, 1);
        }
      }
    }

    // anak dengan tongkat
    chibi(c, 22, 148, 1.55, { shirt: opts.current.theme.color, pants: "#3A5FA8", hair: "#5A3A22", hat: opts.current.theme.hat, pose: popped ? "cheer" : "stand", handR: { x: hand.x, y: hand.y }, mouth: popped ? "open" : "smile" });
    if (!popped) {
      const tipX = hand.x + 58 * Math.sin(alpha);
      const tipY = hand.y - 58 * Math.cos(alpha);
      c.lineCap = "round";
      c.strokeStyle = INK;
      c.lineWidth = 4.6;
      c.beginPath();
      c.moveTo(hand.x, hand.y);
      c.lineTo(tipX, tipY);
      c.stroke();
      c.strokeStyle = "#C98B5E";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(hand.x, hand.y);
      c.lineTo(tipX, tipY);
      c.stroke();
      c.strokeStyle = "#FF5C8A";
      c.beginPath();
      c.moveTo(hand.x + 48 * Math.sin(alpha), hand.y - 48 * Math.cos(alpha));
      c.lineTo(tipX, tipY);
      c.stroke();
      for (let i = 0; i < NEED_HITS; i += 1) {
        rect(c, INK, 5 + i * 11, 22, 10, 10);
        rect(c, i < hits ? "#FFD84D" : "#FFFFFF", 6 + i * 11, 23, 8, 8);
      }
      if (tm < 4 && hits === 0) label(c, tr("Ketuk untuk memukul!"), 80, 176, "#FFFFFF", 8);
    }
    drawSparks(c, sparks);

    // ── benda diketuk: membesar bertahap ──
    if (viewing) {
      const k = ease(viewT);
      rect(c, "rgba(20,10,30,0.72)", 0, 0, W, H);
      if (viewing === "kado") {
        const lift = Math.min(1, viewT * 2.2);
        rect(c, INK, 54, 150, 52, 34);
        rect(c, "#5CC8FF", 56, 156, 48, 26);
        rect(c, "#FFD24A", 76, 152, 8, 30);
        const pw = lerp(26, 96, k);
        const ph = pw * 0.75;
        const fy = lerp(150, 54, k);
        rect(c, INK, 80 - pw / 2 - 3, fy - 3, pw + 6, ph + 6);
        rect(c, "#FFF4E0", 80 - pw / 2 - 1, fy - 1, pw + 2, ph + 2);
        photoArt(c, 80 - pw / 2 + 2, fy + 2, pw - 4, ph - 4);
        rect(c, INK, 50, 136 - lift * 26, 60, 12);
        rect(c, "#3AA8E0", 52, 138 - lift * 26, 56, 8);
        rect(c, "#FFD24A", 76, 138 - lift * 26, 8, 8);
      } else {
        const cw = lerp(20, 112, k);
        const ch = lerp(14, 98, k);
        const cx = 80 - cw / 2;
        const cy = lerp(146, 40, k);
        rect(c, INK, cx - 2, cy - 2, cw + 4, ch + 4);
        rect(c, viewT < 0.55 ? "#FF8FB8" : "#FFF4E0", cx, cy, cw, ch);
        if (viewT >= 0.55) {
          label(c, tr("SELAMAT"), 80, cy + 10, "#FF5C8A", 9);
          label(c, tr("ULANG TAHUN"), 80, cy + 24, "#FF5C8A", 8);
          const by = cy + ch - 32;
          rect(c, INK, 54, by, 52, 22);
          rect(c, "#C98B5E", 56, by + 12, 48, 8);
          rect(c, "#FFFFFF", 56, by + 4, 48, 8);
          rect(c, "#FF8FB8", 56, by + 4, 48, 2);
          for (let i = 0; i < 3; i += 1) {
            rect(c, "#5CC8FF", 66 + i * 14, by - 8, 3, 8);
            rect(c, Math.floor(tm * 8 + i) % 2 ? "#FFB13B" : "#FFE680", 66 + i * 14, by - 12, 3, 4);
          }
        }
      }
      if (viewT >= 0.95 && Math.floor(tm * 2) % 2) label(c, tr("Ketuk untuk menutup"), 80, 184, "#FFFFFF", 6);
      drawSparks(c, sparks);
    }
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function PinataGame({ onWin, t, theme }: P) {
  const tRef = useRef(t);
  tRef.current = t;
  const setup = useMemo(() => makePinata((s) => tRef.current(s)), []);
  return <SceneCanvas aria="Game pukul piñata, buka kado dan kartu ulang tahun" caption={t("Ketuk untuk memukul piñata sampai pecah, lalu buka kado dan kartu yang jatuh.")} setup={setup} onWin={onWin} theme={theme} />;
}
