import { sfx } from "@/lib/scene-sound";
import { chibi } from "@/components/surprise/scene-chibi";
import { INK, H, bands, burst, disc, drawSparks, label, loop, rect, setCaption, stepSparks, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/** Penutup Piñata: tiup lilin kue (tahan layar), kamera mundur ke halaman pesta, ketuk meriam konfeti, "SELAMAT ULANG TAHUN!". */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const COLORS = ["#FFD24A", "#FFFFFF", "#FF8FB8", "#5CC8FF", "#7CFFB2"];
const CANDLES = [56, 80, 104] as const;

export const makeFinalePinata = (t: (text: string) => string): SceneSetup => (c, canvas, to, opts) => {
  const tr = t;
  const sparks: Spark[] = [];
  let phase: "blow" | "zoom" | "fire" | "fly" = "blow";
  let holding = false;
  let held = 0;
  let out = 0;
  let phaseAt = 0;
  let timer = 0;

  setCaption(`${t("Tiup lilinnya, sebut satu harapan")}\n${t("Tahan layar untuk meniup")}`);

  const down = () => {
    if (phase === "blow") holding = true;
    else if (phase === "fire") {
      phase = "fly";
      sfx("pop");
      sfx("cheer");
      burst(sparks, 132, 130, COLORS, 80, 130, 200);
      burst(sparks, 60, 120, COLORS, 50, 110, 200);
      timer = window.setTimeout(() => opts.current.onWin(), 2200);
    }
  };
  const up = () => {
    holding = false;
  };
  canvas.addEventListener("pointerdown", down);
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(ev, up);

  /** Potret dekat: kue besar dengan 3 lilin. */
  const drawClose = (tm: number) => {
    bands(c, ["#2B1A3F", "#3B2A55", "#4A3568"], 0, H);
    rect(c, "#7A4A32", 0, 150, 160, 42);
    rect(c, INK, 0, 149, 160, 2);
    rect(c, INK, 22, 98, 116, 54);
    rect(c, "#C98B5E", 24, 128, 112, 22);
    rect(c, "#FFF4E0", 24, 108, 112, 22);
    rect(c, "#FF8FB8", 24, 108, 112, 5);
    for (let x = 28; x < 134; x += 14) rect(c, "#FF8FB8", x, 113, 6, 5 + (x % 3));
    for (let x = 30; x < 134; x += 22) disc(c, "#FF5C8A", x, 126, 3);
    CANDLES.forEach((cx, i) => {
      rect(c, INK, cx - 3, 70, 6, 30);
      rect(c, ["#5CC8FF", "#FFD24A", "#7CFFB2"][i] ?? "#5CC8FF", cx - 2, 72, 4, 26);
      if (i >= out) {
        const fl = Math.sin(tm * 12 + i) > 0 ? 8 : 6;
        disc(c, "rgba(255,200,80,0.25)", cx, 62, 11);
        rect(c, "#FFB13B", cx - 2, 70 - fl, 4, fl);
        rect(c, "#FFE680", cx - 1, 70 - fl + 2, 2, fl - 2);
      } else {
        for (let k = 0; k < 3; k += 1) rect(c, "rgba(220,220,230,0.6)", cx - 1 + Math.round(Math.sin(tm * 3 + k + i) * 2), 66 - k * 7 - Math.round((tm * 14) % 7), 2, 2);
      }
    });
  };

  const drawYard = (tm: number, fired: boolean) => {
    bands(c, ["#6AD0FF", "#8FDCFF", "#BDEAFF"], 0, 118);
    disc(c, "#FFD84D", 132, 24, 9);
    for (let x = 0; x < 160; x += 1) rect(c, "#58B86A", x, Math.round(112 + Math.sin(x * 0.06) * 5), 1, 30);
    bands(c, ["#7AD07A", "#6BC46C", "#58B86A"], 140, H - 140);
    rect(c, INK, 0, 139, 160, 1);
    rect(c, INK, 6, 8, 148, 7);
    rect(c, "#A9743F", 7, 9, 146, 5);
    // meja berkue kecil
    rect(c, INK, 56, 138, 48, 4);
    rect(c, "#C98B5E", 58, 140, 44, 3);
    rect(c, INK, 62, 120, 36, 20);
    rect(c, "#FFF4E0", 64, 122, 32, 16);
    rect(c, "#FF8FB8", 64, 122, 32, 4);
    for (const cx of [70, 80, 90]) rect(c, "#5CC8FF", cx, 114, 2, 7);
    // balon
    for (const [bx, by, col] of [[16, 60, "#FF8FB8"], [30, 76, "#5CC8FF"], [144, 56, "#FFD24A"], [130, 74, "#7CFFB2"]] as const) {
      const bob = Math.round(Math.sin(tm * 2 + bx) * 2);
      rect(c, "#6B5B4B", bx, by + 8 + bob, 1, 24);
      disc(c, INK, bx, by + bob, 8);
      disc(c, col, bx, by + bob, 7);
    }
    // meriam konfeti
    rect(c, INK, 118, 140, 28, 16);
    rect(c, "#FF5C8A", 120, 142, 24, 12);
    for (let i = 0; i < 4; i += 1) rect(c, i % 2 ? "#FFD24A" : "#FFFFFF", 122 + i * 6, 142, 3, 12);
    rect(c, INK, 124, 128, 14, 14);
    rect(c, "#5CC8FF", 126, 130, 10, 12);
    chibi(c, 38, 168, 2, { shirt: "#E5487D", pants: "#2B2B55", hair: "#3B2314", pose: fired ? "cheer" : "stand", step: 0, mouth: fired ? "open" : "smile" });
  };

  const stop = loop((dt, tm) => {
    stepSparks(sparks, dt);
    if (phase === "blow") {
      if (holding) {
        held += dt;
        if (held >= 0.45 && out < 3) {
          held = 0;
          out += 1;
          sfx("tick", out);
        }
        if (out >= 3) {
          phase = "zoom";
          phaseAt = tm;
          sfx("ting");
          setCaption(`${tr("Semoga harapannya terkabul")}\n${tr("Kita kembali ke halaman pesta…")}`);
        }
      } else held = Math.max(0, held - dt);
      drawClose(tm);
      drawSparks(c, sparks);
      return;
    }
    drawYard(tm, phase === "fly");
    if (phase === "zoom") {
      const p = clamp((tm - phaseAt) / 1.3, 0, 1);
      c.save();
      c.globalAlpha = 1 - p;
      c.translate(80, 100);
      const k = 1 - 0.8 * p;
      c.scale(k, k);
      c.translate(-80, -100);
      drawClose(tm);
      c.restore();
      if (p >= 1) {
        phase = "fire";
        setCaption(`${tr("Siap rayakan bareng aku?")}\n${tr("Ketuk meriam konfeti ↘")}`);
      }
    } else if (phase === "fire") {
      const ay = 112 + Math.round(Math.sin(tm * 6) * 3);
      [7, 5, 3, 1].forEach((w, i) => rect(c, "#FFFFFF", 131 - Math.floor(w / 2), ay + i, w, 1));
    } else if (phase === "fly") {
      if (Math.floor(tm * 20) % 4 === 0) burst(sparks, 20 + ((tm * 47) % 120), 14, COLORS, 4, 40, 70);
      label(c, tr("SELAMAT!"), 80, 34, "#FFF4E0", 9);
      label(c, tr("ULANG TAHUN"), 80, 48, "#FFD24A", 8);
    }
    drawSparks(c, sparks);
  });

  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.removeEventListener(ev, up);
  };
};
