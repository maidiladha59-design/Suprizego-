import { sfx } from "@/lib/scene-sound";
import { photoArt } from "@/components/surprise/scene-toga";
import { chibi } from "@/components/surprise/scene-chibi";
import { INK, H, bands, burst, disc, drawSparks, label, loop, rect, setCaption, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/** Penutup Brankas Surat: putar gagang brankas, pintu terbuka, kamera mundur ke ruangan, lalu tembakkan konfeti. */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const COLORS = ["#FFD24A", "#FFFFFF", "#FF8FB8", "#5CC8FF", "#7CFFB2"];

export const makeFinaleKunci = (t: (text: string) => string): SceneSetup => (c, canvas, to, opts) => {
  const tr = t;
  const sparks: Spark[] = [];
  let phase: "turn" | "open" | "zoom" | "pop" | "fly" = "turn";
  let prog = 0;
  let x0: number | null = null;
  let y0: number | null = null;
  let t0 = 0;
  let phaseAt = 0;
  let timer = 0;

  setCaption(`${t("Putar gagang brankas ke kanan →")}\n${t("Isinya sudah menunggu")}`);

  const down = (e: PointerEvent) => {
    const p = to(e);
    if (phase === "turn") x0 = p.x - prog * 70;
    else if (phase === "pop") y0 = p.y;
  };
  const move = (e: PointerEvent) => {
    const p = to(e);
    if (phase === "turn" && x0 !== null) {
      const np = clamp((p.x - x0) / 70, 0, 1);
      if (np > prog) {
        if (Math.floor(np * 8) > Math.floor(prog * 8)) sfx("tick", Math.floor(np * 8));
        prog = np;
      }
      if (prog >= 1) {
        phase = "open";
        phaseAt = t0;
        x0 = null;
        sfx("ting");
        burst(sparks, 80, 92, COLORS, 24, 70, 110);
      }
    } else if (phase === "pop" && y0 !== null && y0 - p.y > 36) {
      phase = "fly";
      burst(sparks, 100, 112, COLORS, 70, 120, 200);
      sfx("whoosh");
      sfx("cheer");
      timer = window.setTimeout(() => opts.current.onWin(), 2100);
    }
  };
  const up = () => {
    x0 = null;
    y0 = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(ev, up);

  /** Potret dekat: pintu brankas besar dengan gagang berputar. open = 0..1 (pintu mengayun). */
  const drawClose = (t: number, open: number) => {
    bands(c, ["#142536", "#1B3248"], 0, H);
    rect(c, INK, 18, 30, 124, 124);
    rect(c, "#4A5B6E", 20, 32, 120, 120);
    // isi brankas (bersinar) terlihat saat pintu membuka
    rect(c, "#FFE08A", 28, 40, 104, 104);
    if (open > 0) {
      // foto kenangan dalam bingkai terlihat di dalam brankas
      const fy = 60 + Math.round((1 - open) * 20);
      rect(c, INK, 38, fy - 2, 84, 62);
      rect(c, "#FFF4E0", 40, fy, 80, 58);
      photoArt(c, 44, fy + 4, 72, 50);
    }
    const dw = Math.max(6, Math.round(104 * (1 - open * 0.88)));
    rect(c, INK, 26, 38, dw + 4, 108);
    rect(c, "#9FB0C4", 28, 40, dw, 104);
    rect(c, "#C9D6E4", 28, 40, dw, 4);
    if (dw > 40) {
      for (const [rx, ry] of [[34, 46], [34, 132], [28 + dw - 8, 46], [28 + dw - 8, 132]] as const) rect(c, INK, rx, ry, 4, 4);
      const cx = 28 + Math.round(dw / 2);
      disc(c, INK, cx, 92, 28);
      disc(c, "#E8C14A", cx, 92, 25);
      disc(c, "#7A6A2A", cx, 92, 8);
      const a = prog * Math.PI + Math.sin(t * 2) * 0.03;
      for (let k = 0; k < 4; k += 1) {
        const ang = a + (k * Math.PI) / 2;
        for (let r = 6; r <= 24; r += 1) rect(c, INK, cx + Math.round(Math.cos(ang) * r) - 1, 92 + Math.round(Math.sin(ang) * r) - 1, 3, 3);
        disc(c, "#FF5C8A", cx + Math.round(Math.cos(ang) * 24), 92 + Math.round(Math.sin(ang) * 24), 4);
      }
      if (phase === "turn" && prog < 0.05) {
        const ay = Math.round(Math.sin(t * 5) * 3);
        rect(c, "#FFFFFF", cx + 34 + ay, 90, 8, 3);
        rect(c, "#FFFFFF", cx + 40 + ay, 88, 2, 7);
      }
    }
  };

  const drawRoom = (t: number, popped: boolean) => {
    bands(c, ["#2B1A3F", "#3B2A55", "#4A3568"], 0, 138);
    rect(c, INK, 0, 138, 160, 54);
    rect(c, "#7A4A32", 0, 140, 160, 52);
    for (let y = 146; y < 192; y += 8) rect(c, "#5E3826", 0, y, 160, 1);
    // jendela malam
    rect(c, INK, 104, 22, 44, 40);
    rect(c, "#14214A", 106, 24, 40, 36);
    for (let k = 0; k < 6; k += 1) rect(c, "#FFF4C8", 110 + ((k * 13) % 32), 28 + ((k * 7) % 26), 1, 1);
    // brankas kecil (terbuka, bersinar)
    rect(c, INK, 14, 96, 38, 44);
    rect(c, "#9FB0C4", 16, 98, 34, 40);
    rect(c, "#FFE08A", 20, 102, 26, 32);
    rect(c, "rgba(255,226,138,0.18)", 8, 90, 50, 50);
    chibi(c, 82, 168, 2, { shirt: "#E5487D", pants: "#2B2B55", hair: "#3B2314", pose: popped ? "cheer" : "stand", step: 0, mouth: popped ? "open" : "smile" });
    if (!popped) {
      // terompet konfeti di tangan
      for (let i = 0; i < 8; i += 1) rect(c, i % 2 ? "#FFD24A" : "#FF5C8A", 98 + i, 128 - i, 6 - Math.floor(i / 2), 1);
    }
  };

  const stop = loop((dt, t) => {
    t0 = t;
    stepSparks(sparks, dt);
    if (phase === "turn" || phase === "open") {
      const o = phase === "open" ? clamp((t - phaseAt) / 1.0, 0, 1) : 0;
      drawClose(t, o);
      drawSparks(c, sparks);
      if (phase === "open" && o >= 1 && t - phaseAt > 1.2) {
        phase = "zoom";
        phaseAt = t;
        setCaption(`${tr("Isinya sudah menunggu")}\n${tr("Kita kembali ke ruangan…")}`);
      }
      return;
    }
    drawRoom(t, phase === "fly");
    if (phase === "zoom") {
      const p = clamp((t - phaseAt) / 1.3, 0, 1);
      c.save();
      c.globalAlpha = 1 - p;
      c.translate(80, 92);
      const k = 1 - 0.8 * p;
      c.scale(k, k);
      c.translate(-80, -92);
      drawClose(t, 1);
      c.restore();
      if (p >= 1) {
        phase = "pop";
        setCaption(`${tr("Siap rayakan bareng aku?")}\n${tr("Geser terompet cepat ke atas ↑")}`);
      }
    } else if (phase === "pop") {
      const ay = 100 - Math.round((t * 8) % 8);
      [7, 5, 3, 1].forEach((w, i) => rect(c, "#FFFFFF", 100 - Math.floor(w / 2), ay + i, w, 1));
    } else if (phase === "fly") {
      if (Math.floor(t * 20) % 4 === 0) burst(sparks, 40 + ((t * 53) % 80), 20, COLORS, 4, 40, 70);
      label(c, tr("SELAMAT!"), 80, 40, "#FFF4E0", 9);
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
