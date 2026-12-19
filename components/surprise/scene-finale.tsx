"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { sfx } from "@/lib/scene-sound";
import { pixelTheme } from "@/lib/pixel-themes";
import { chibi } from "@/components/surprise/scene-chibi";
import { ceremonyStage } from "@/components/surprise/scene-toga";
import { drawCap } from "@/components/surprise/scene-toga-art";
import { makeFinaleKunci } from "@/components/surprise/scene-finale-kunci";
import { makeFinalePinata } from "@/components/surprise/scene-finale-pinata";
import { FinalLanding } from "@/components/surprise/scene-final-landing";
import { INK, W, H, bands, burst, disc, drawSparks, label, loop, rect, SceneCanvas, captionBus, setCaption, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/**
 * Penutup tiap game, tampil setelah foto kenangan dan sebelum surat. Roket: mendarat terakhir kali.
 * Hari Toga: pindahkan tali toga dari kanan ke kiri, lalu lempar topinya ke udara.
 */
const FINALES: readonly string[] = ["roket", "toga", "kunci", "pinata"];
export function hasFinale(kind: string) {
  return FINALES.includes(kind);
}

const ROOM_FEET = 160;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Topi toga besar, titik (0,0) = tengah papan; digambar dengan transform supaya bisa berputar. */
function bigCap(c: Ctx, tassel: number) {
  c.fillStyle = INK;
  c.beginPath();
  c.moveTo(0, -17);
  c.lineTo(50, -2);
  c.lineTo(0, 14);
  c.lineTo(-50, -2);
  c.closePath();
  c.fill();
  c.fillStyle = "#2D2C66";
  c.beginPath();
  c.moveTo(0, -14);
  c.lineTo(44, -2);
  c.lineTo(0, 11);
  c.lineTo(-44, -2);
  c.closePath();
  c.fill();
  c.fillStyle = "#1B1A3A";
  c.fillRect(-24, 4, 48, 14);
  c.fillStyle = INK;
  c.fillRect(-25, 17, 50, 2);
  // kancing + tali
  c.fillStyle = "#FFD24A";
  c.fillRect(-3, -4, 6, 6);
  const ex = tassel * 38;
  c.fillRect(Math.min(0, ex), -2, Math.abs(ex), 2);
  c.fillRect(ex - 2, -2, 4, 14);
  c.fillStyle = "#FFF2B0";
  c.fillRect(ex - 3, 11, 6, 7);
  c.fillStyle = "#C9A24A";
  for (let i = -2; i <= 2; i += 2) c.fillRect(ex + i, 18, 1, 6);
}

const makeFinaleToga = (t: (text: string) => string): SceneSetup => (c, canvas, to, opts) => {
  const tr = t;
  const sparks: Spark[] = [];
  let tassel = 1;
  let phase: "tassel" | "zoom" | "throw" | "fly" = "tassel";
  let zoomAt = 0;
  let dragging = false;
  let y0: number | null = null;
  let capY = 0;
  let capVy = 0;
  let spin = 0;
  let t0 = 0;
  let timer = 0;
  let flipped = 0;

  setCaption(`${t("Pindahkan tali toga dari kanan ke kiri ←")}\n${t("Tanda resmi sudah lulus")}`);
  const down = (e: PointerEvent) => {
    const p = to(e);
    if (phase === "tassel") dragging = true;
    else if (phase === "throw") y0 = p.y;
  };
  const move = (e: PointerEvent) => {
    const p = to(e);
    if (phase === "tassel" && dragging) {
      const nt = clamp((p.x - 80) / 38, -1, 1);
      if (nt < tassel) tassel = nt;
      if (tassel <= -0.95) {
        tassel = -1;
        dragging = false;
        phase = "zoom";
        zoomAt = t0;
        flipped = t0;
        setCaption(`${t("Tanda resmi sudah lulus")}\n${t("Kita kembali ke ruang wisuda…")}`);
        sfx("ting");
        burst(sparks, 80, 100, ["#FFD24A", "#FFFFFF", "#FF8FB8"], 30, 80, 130);
      }
    } else if (phase === "throw" && y0 !== null && y0 - p.y > 36) {
      phase = "fly";
      capY = 0;
      capVy = -240;
      sfx("whoosh");
      sfx("cheer");
      timer = window.setTimeout(() => opts.current.onWin(), 2100);
    }
  };
  const up = () => {
    dragging = false;
    y0 = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(ev, up);

  const drawClose = (t: number) => {
    bands(c, ["#1B1030", "#241540"], 0, H);
    for (let r = 120; r > 20; r -= 24) disc(c, r > 90 ? "#2D1B4E" : r > 66 ? "#3A2560" : r > 42 ? "#4A2F72" : "#5A3A82", 80, 118, r);
    // badan: jubah dengan selempang emas
    for (let y = 140; y < H; y += 1) {
      const w = 26 + (y - 140) * 0.9;
      rect(c, INK, Math.round(80 - w - 1), y, Math.round(w * 2 + 2), 1);
      rect(c, "#1F1D4A", Math.round(80 - w), y, Math.round(w * 2), 1);
    }
    rect(c, "#FFC857", 58, 140, 8, H - 140);
    rect(c, "#FFC857", 94, 140, 8, H - 140);
    rect(c, INK, 70, 126, 20, 20);
    rect(c, "#E0B58E", 71, 126, 18, 19);
    // kepala
    disc(c, INK, 80, 98, 36);
    disc(c, "#2A1B3D", 80, 94, 33);
    disc(c, "#F0C8A0", 80, 106, 29);
    rect(c, "#2A1B3D", 52, 80, 56, 8);
    for (const ex of [66, 90]) {
      rect(c, INK, ex, 106, 8, 2);
      rect(c, INK, ex - 1, 105, 1, 1);
      rect(c, INK, ex + 8, 105, 1, 1);
      rect(c, "#F5A0A0", ex - 2, 116, 8, 3);
    }
    rect(c, INK, 72, 120, 16, 2);
    rect(c, INK, 74, 122, 12, 2);
    // topi
    const bob = Math.sin(t * 2) * 0.6;
    c.save();
    c.translate(80, 66 + bob);
    bigCap(c, tassel);
    c.restore();
    if (phase === "tassel") {
      const hx = Math.round(80 + tassel * 38 + Math.sin(t * 4) * 3);
      rect(c, "#FFFFFF", hx - 1, 98, 3, 8);
      // Revision 154: tangan dosen (jubah marun) dari kanan yang memindahkan tali toga
      const hy = 104 + Math.sin(t * 6) * 1.5;
      c.lineCap = "round";
      c.strokeStyle = INK;
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(W + 6, 84);
      c.lineTo(hx + 6, hy);
      c.stroke();
      c.strokeStyle = "#7A1230";
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(W + 6, 84);
      c.lineTo(hx + 6, hy);
      c.stroke();
      c.lineCap = "butt";
      disc(c, INK, hx + 3, hy, 6);
      disc(c, "#F0C8A0", hx + 3, hy, 5);
    }
  };

  const stop = loop((dt, t) => {
    t0 = t;
    stepSparks(sparks, dt);
    if (phase === "tassel") {
      drawClose(t);
      drawSparks(c, sparks);
      return;
    }
    // ruang wisuda (kamera sudah mundur)
    c.drawImage(ceremonyStage(), 0, 0);
    const hat = phase === "fly" ? "none" : "toga";
    // dosen penguji berdiri sejajar di sebelah wisudawan (garis lantai sama)
    chibi(c, 116, ROOM_FEET, 2, { shirt: "#7A1230", pants: "#3A1020", hair: "#8A8A9A", hat: "toga", pose: phase === "fly" ? "cheer" : "stand", flip: true, mouth: phase === "fly" ? "open" : "smile" });
    chibi(c, 80, ROOM_FEET, 2, { shirt: "#1B1A3A", pants: "#1B1A3A", hair: "#2A1B3D", hat, pose: phase === "fly" ? "cheer" : "stand", step: 0, mouth: phase === "fly" ? "open" : "smile" });
    if (phase === "fly") {
      capVy += 260 * dt;
      capY += capVy * dt;
      spin += dt * 9;
      drawCap(c, 80 + Math.sin(spin * 0.5) * 6, ROOM_FEET - 46 + capY, spin);
      if (Math.floor(t * 20) % 3 === 0 && capY > -300) burst(sparks, 80, ROOM_FEET - 46 + capY, ["#FFD24A", "#FFFFFF", "#FF8FB8", "#5CC8FF"], 3, 50, 80);
      label(c, tr("SELAMAT WISUDA!"), 80, 20, "#FFF4E0", 9);
    }
    if (phase === "zoom") {
      const p = clamp((t - zoomAt) / 1.3, 0, 1);
      c.save();
      c.globalAlpha = 1 - p;
      c.translate(80, 118);
      const k = 1 - 0.8 * p;
      c.scale(k, k);
      c.translate(-80, -118);
      drawClose(t);
      c.restore();
      if (p >= 1) {
        phase = "throw";
        setCaption(`${tr("Siap lempar toga bareng aku?")}\n${tr("Geser topi toga cepat ke atas ↑")}`);
      }
    } else if (phase === "throw") {
      const ay = 90 - Math.round((t * 8) % 8);
      [7, 5, 3, 1].forEach((w, i) => rect(c, "#FFFFFF", 80 - Math.floor(w / 2), ay + i, w, 1));
    }
    drawSparks(c, sparks);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.removeEventListener(ev, up);
  };
};

function Fit({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden text-center font-mono" style={{ background: "linear-gradient(#2b1a3f, #170f22)" }}>
      <div className="sg-fit-box relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="sg-fit relative shrink-0">{children}</div>
        </div>
      </div>
      {caption ? <p className="mx-auto min-h-[3.25rem] w-full max-w-[420px] shrink-0 whitespace-pre-line px-4 py-2 text-xs font-bold leading-snug text-[#FFD36B]">{caption}</p> : null}
    </div>
  );
}

export function SceneFinale({ kind, onDone, t }: { kind: string; onDone: () => void; t: (text: string) => string }) {
  const theme = pixelTheme("wisuda", null, "toga");
  const tRef = useRef(t);
  tRef.current = t;
  const setup = useMemo(() => (kind === "kunci" ? makeFinaleKunci : kind === "pinata" ? makeFinalePinata : makeFinaleToga)((s) => tRef.current(s)), [kind]);
  const [caption, setCap] = useState("");
  // dipasang saat render supaya sudah siap ketika kanvas anak memulai game
  captionBus.handler = (text) => setCap(text);
  useEffect(
    () => () => {
      captionBus.handler = null;
    },
    [],
  );
  if (kind === "roket") {
    return (
      <Fit>
        <FinalLanding text={t("MENDARAT!")} onDone={onDone} />
      </Fit>
    );
  }
  return (
    <Fit caption={caption}>
      <SceneCanvas aria={kind === "kunci" ? "Putar gagang brankas lalu tembakkan konfeti" : kind === "pinata" ? "Tiup lilin lalu tembakkan meriam konfeti" : "Pindahkan tali toga lalu lempar topi"} caption="" setup={setup} onWin={onDone} theme={theme} />
    </Fit>
  );
}


