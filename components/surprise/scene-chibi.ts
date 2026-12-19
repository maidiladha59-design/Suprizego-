import { INK, type Ctx } from "@/components/surprise/scene-kit";
import type { Hat } from "@/lib/pixel-themes";

/**
 * Tokoh kecil vektor (chibi): kepala bulat, rambut, mata, pipi, badan, tangan, kaki, dan topi tema.
 * Titik (x, y) = tengah telapak kaki. Skala 1 = tinggi 20 satuan kanvas.
 */
export type ChibiPose = "stand" | "walk" | "jump" | "cheer";
export type Chibi = {
  shirt: string;
  pants?: string;
  skin?: string;
  hair?: string;
  hat?: Hat;
  pose?: ChibiPose;
  /** Fase langkah (siklus penuh = 1). */
  step?: number;
  /** Tangan kanan menuju titik kanvas ini (mis. memegang tongkat). */
  handR?: { x: number; y: number };
  /** Hadap kiri. */
  flip?: boolean;
  mouth?: "smile" | "open";
};

function limb(c: Ctx, color: string, w: number, x0: number, y0: number, x1: number, y1: number) {
  c.lineCap = "round";
  c.strokeStyle = INK;
  c.lineWidth = w + 1.3;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
}

function hatShape(c: Ctx, hat: Hat) {
  c.lineJoin = "round";
  c.lineWidth = 1.1;
  c.strokeStyle = INK;
  const dot = (x: number, y: number, r: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  };
  if (hat === "toga") {
    c.fillStyle = "#22264B";
    c.beginPath();
    c.roundRect(-3.6, -20.6, 7.2, 2.6, 1);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-7, -21.2);
    c.lineTo(0, -24);
    c.lineTo(7, -21.2);
    c.lineTo(0, -18.9);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = "#FFD84D";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(5.4, -21.3);
    c.lineTo(6.2, -17.4);
    c.stroke();
    dot(6.2, -16.8, 0.9, "#FFD84D");
  } else if (hat === "pesta") {
    c.fillStyle = "#FF8FB8";
    c.beginPath();
    c.moveTo(-3.6, -20.2);
    c.lineTo(0, -28);
    c.lineTo(3.6, -20.2);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#FFD84D";
    c.fillRect(-2.3, -23.2, 4.6, 1.1);
    dot(0, -28.2, 1.4, "#FFD84D");
  } else if (hat === "santa") {
    c.fillStyle = "#D7263D";
    c.beginPath();
    c.moveTo(-5.3, -19.6);
    c.quadraticCurveTo(-4, -26.5, 3.5, -26);
    c.quadraticCurveTo(7.5, -24, 8, -20);
    c.lineTo(5.3, -19.6);
    c.closePath();
    c.fill();
    c.stroke();
    dot(8, -19.4, 1.5, "#FFFFFF");
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.roundRect(-5.9, -20.6, 11.8, 2.6, 1.3);
    c.fill();
    c.stroke();
  } else if (hat === "peci") {
    c.fillStyle = "#1B1B1B";
    c.beginPath();
    c.roundRect(-4.4, -24, 8.8, 4.6, 1.4);
    c.fill();
    c.stroke();
    c.fillStyle = "#FFD84D";
    c.fillRect(-4.2, -21.2, 8.4, 0.7);
  } else if (hat === "bunga") {
    for (const [x, y] of [[-4.4, -19.6], [-1.5, -21.2], [1.5, -21.2], [4.4, -19.6]] as const) dot(x, y, 1.6, "#FF8FB8");
    dot(0, -20.6, 1.1, "#FFD84D");
  } else if (hat === "ikat") {
    c.fillStyle = "#C8102E";
    c.beginPath();
    c.roundRect(-5.4, -19.4, 10.8, 2.2, 1);
    c.fill();
    c.stroke();
    c.fillStyle = "#FFFFFF";
    for (const x of [-3, 0, 3]) c.fillRect(x - 0.4, -18.9, 0.8, 1.1);
    limb(c, "#C8102E", 1.2, 5.2, -18.4, 7.8, -16.6);
  }
}

export function chibi(c: Ctx, x: number, y: number, s: number, o: Chibi) {
  const { shirt, pants = "#2B2B55", skin = "#FFC9A0", hair = "#3B2314", hat = "none", pose = "stand", step = 0, handR, flip = false, mouth } = o;
  c.save();
  c.translate(x, y);
  c.scale(flip ? -s : s, s);
  c.lineJoin = "round";
  const swing = pose === "walk" ? Math.sin(step * Math.PI * 2) : 0;
  const bob = pose === "walk" ? Math.abs(Math.sin(step * Math.PI * 2)) * 0.9 : 0;
  c.fillStyle = "rgba(27,18,38,0.22)";
  c.beginPath();
  c.ellipse(0, 0.6, 6.2, 1.7, 0, 0, Math.PI * 2);
  c.fill();
  c.translate(0, -bob);

  // kaki
  if (pose === "jump") {
    limb(c, pants, 2.2, -1.9, -5.2, -3.1, -2.2);
    limb(c, pants, 2.2, 1.9, -5.2, 3.1, -2.6);
  } else {
    limb(c, pants, 2.2, -1.9, -5.2, -1.9 + swing * 2.4, -0.6);
    limb(c, pants, 2.2, 1.9, -5.2, 1.9 - swing * 2.4, -0.6);
  }
  // lengan belakang
  const armL = pose === "cheer" ? [-6.8, -17] : pose === "jump" ? [-6.4, -13.6] : pose === "walk" ? [-4.6 - swing * 1.4, -6.6] : [-5.4, -6.4];
  limb(c, shirt, 1.9, -3.7, -11, armL[0] ?? 0, armL[1] ?? 0);
  // badan
  const g = c.createLinearGradient(0, -12.4, 0, -4.6);
  g.addColorStop(0, shirt);
  g.addColorStop(1, shirt);
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(-4, -12.4, 8, 7.8, 2.6);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 1.1;
  c.stroke();
  c.fillStyle = "rgba(255,255,255,0.22)";
  c.beginPath();
  c.roundRect(-3, -11.6, 2.4, 5.2, 1.2);
  c.fill();
  // lengan depan
  let hx = pose === "cheer" ? 6.8 : pose === "jump" ? 6.4 : pose === "walk" ? 4.6 + swing * 1.4 : 5.4;
  let hy = pose === "cheer" ? -17 : pose === "jump" ? -13.6 : -6.4;
  if (handR) {
    hx = ((handR.x - x) / s) * (flip ? -1 : 1);
    hy = (handR.y - y) / s + bob;
  }
  limb(c, shirt, 1.9, 3.7, -11, hx, hy);
  c.fillStyle = skin;
  c.strokeStyle = INK;
  c.lineWidth = 0.9;
  c.beginPath();
  c.arc(hx, hy, 1.35, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  const hl = pose === "cheer" ? [-6.8, -17] : pose === "jump" ? [-6.4, -13.6] : null;
  if (hl) {
    c.beginPath();
    c.arc(hl[0] ?? 0, hl[1] ?? 0, 1.35, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // kepala
  c.fillStyle = skin;
  c.beginPath();
  c.arc(0, -15.8, 5, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 1.2;
  c.stroke();
  // rambut
  c.fillStyle = hair;
  c.beginPath();
  c.moveTo(-5.2, -15.4);
  c.bezierCurveTo(-5.8, -21.8, 5.8, -21.8, 5.2, -15.4);
  c.bezierCurveTo(3.6, -18.4, -0.6, -18.6, -2.4, -17.2);
  c.bezierCurveTo(-3.6, -16.6, -4.6, -16.2, -5.2, -15.4);
  c.closePath();
  c.fill();
  c.lineWidth = 1;
  c.stroke();
  // wajah
  c.fillStyle = INK;
  for (const ex of [-1.9, 1.9]) {
    c.beginPath();
    c.arc(ex, -15, 0.75, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(255,120,150,0.5)";
  for (const ex of [-3.2, 3.2]) {
    c.beginPath();
    c.arc(ex, -13.6, 1.05, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = INK;
  c.lineWidth = 0.7;
  c.beginPath();
  if (mouth === "open" || pose === "cheer") {
    c.fillStyle = "#7A1F3D";
    c.ellipse(0, -13.2, 1.1, 1.3, 0, 0, Math.PI * 2);
    c.fill();
  } else {
    c.arc(0, -13.9, 1.2, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
  }
  hatShape(c, hat);
  c.restore();
}

/** Penonton: kepala dan bahu saja (untuk kerumunan). */
export function bust(c: Ctx, x: number, y: number, s: number, o: { shirt: string; skin: string; hair: string; arms?: boolean }) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = "round";
  if (o.arms) {
    limb(c, o.shirt, 2, -4.2, -3, -6.2, -10);
    limb(c, o.shirt, 2, 4.2, -3, 6.2, -10);
  }
  c.fillStyle = o.shirt;
  c.strokeStyle = INK;
  c.lineWidth = 1.1;
  c.beginPath();
  c.roundRect(-5.2, -6, 10.4, 12, 3.4);
  c.fill();
  c.stroke();
  c.fillStyle = o.skin;
  c.beginPath();
  c.arc(0, -9.4, 4.4, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = o.hair;
  c.beginPath();
  c.moveTo(-4.6, -9.6);
  c.bezierCurveTo(-5, -15, 5, -15, 4.6, -9.6);
  c.bezierCurveTo(3, -12.2, -2, -12.6, -4.6, -9.6);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  for (const ex of [-1.6, 1.6]) {
    c.beginPath();
    c.arc(ex, -8.8, 0.65, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
