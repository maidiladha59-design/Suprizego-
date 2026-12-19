import { INK, type Ctx } from "@/components/surprise/scene-kit";
import type { Hat } from "@/lib/pixel-themes";

/**
 * Tokoh kecil bergaya piksel: kepala, rambut, mata, pipi, badan, tangan, kaki, dan topi tema, semuanya
 * disusun dari kotak-kotak. Titik (x, y) = tengah telapak kaki. Satu sel = 1 piksel (skala dibulatkan),
 * tinggi tokoh sekitar 21 sel.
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

type G = { c: Ctx; x: number; y: number; u: number; flip: boolean };

/** Kotak pada kisi tokoh (satuan sel), ikut dicerminkan bila menghadap kiri. */
function R(g: G, ux: number, uy: number, w: number, h: number, color: string) {
  const a = g.flip ? -(ux + w) : ux;
  const x0 = Math.round(g.x + a * g.u);
  const x1 = Math.round(g.x + (a + w) * g.u);
  const y0 = Math.round(g.y + uy * g.u);
  const y1 = Math.round(g.y + (uy + h) * g.u);
  g.c.fillStyle = color;
  g.c.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
}

/** Bentuk dari baris huruf (titik = kosong), dengan garis tepi tinta satu sel. */
function S(g: G, rows: readonly string[], ax: number, ay: number, colors: Record<string, string>, outline = true) {
  const runs = (fn: (i: number, j: number, len: number, ch: string) => void) => {
    rows.forEach((row, j) => {
      let i = 0;
      while (i < row.length) {
        const ch = row[i] as string;
        if (ch === ".") {
          i += 1;
          continue;
        }
        let end = i + 1;
        while (end < row.length && row[end] === ch) end += 1;
        fn(i, j, end - i, ch);
        i = end;
      }
    });
  };
  if (outline) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) runs((i, j, len) => R(g, ax + i + dx, ay + j + dy, len, 1, INK));
  }
  runs((i, j, len, ch) => R(g, ax + i, ay + j, len, 1, colors[ch] ?? INK));
}

/** Anggota badan: garis kotak-kotak selebar w sel, berpinggir tinta. */
function limb(g: G, color: string, w: number, x0: number, y0: number, x1: number, y1: number) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  const half = Math.floor(w / 2);
  const pass = (pad: number, fill: string) => {
    for (let i = 0; i <= n; i += 1) {
      const ux = Math.round(x0 + ((x1 - x0) * i) / n) - half - pad;
      const uy = Math.round(y0 + ((y1 - y0) * i) / n) - half - pad;
      R(g, ux, uy, w + pad * 2, w + pad * 2, fill);
    }
  };
  pass(1, INK);
  pass(0, color);
}

const HEAD = ["..XXXXXX..", ".XXXXXXXX.", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", ".XXXXXXXX.", "..XXXXXX.."];
const HAIR = ["..HHHHHH..", ".HHHHHHHH.", "HHHHHHHHHH", "HH......HH"];

function hatShape(g: G, hat: Hat) {
  if (hat === "toga") {
    S(g, ["..NNNNNNNNNN..", "NNNNNNNNNNNNNG", "...NNNNNNNN..G", "...NNNNNNNN..G", ".............G", ".............G"], -7, -25, { N: "#22264B", G: "#FFD84D" });
  } else if (hat === "pesta") {
    S(g, ["..GG..", "..GG..", "..PP..", ".PPPP.", ".GGGG.", "PPPPPP", "PPPPPP", "PPPPPP"], -3, -29, { P: "#FF8FB8", G: "#FFD84D" });
  } else if (hat === "santa") {
    S(g, ["....RRRR..WW", "..RRRRRRR.WW", ".RRRRRRRRR..", ".RRRRRRRRR..", "WWWWWWWWWWWW", "WWWWWWWWWWWW"], -6, -27, { R: "#D7263D", W: "#FFFFFF" });
  } else if (hat === "peci") {
    S(g, ["..KKKKKK..", ".KKKKKKKK.", "KKKKKKKKKK", "GGGGGGGGGG"], -5, -25, { K: "#1B1B1B", G: "#FFD84D" });
  } else if (hat === "bunga") {
    S(g, ["..PP.PP.PP..", ".PPPPYYPPPP."], -6, -23, { P: "#FF8FB8", Y: "#FFD84D" });
  } else if (hat === "ikat") {
    S(g, ["RRRRRRRRRR..", "RWRRWRRWRRRR"], -5, -19, { R: "#C8102E", W: "#FFFFFF" }, false);
  }
}

export function chibi(c: Ctx, x: number, y: number, s: number, o: Chibi) {
  const { shirt, pants = "#2B2B55", skin = "#FFC9A0", hair = "#3B2314", hat = "none", pose = "stand", step = 0, handR, flip = false, mouth } = o;
  const u = Math.max(1, Math.round(s));
  const g: G = { c, x: Math.round(x), y: Math.round(y), u, flip };
  const swing = pose === "walk" ? Math.sin(step * Math.PI * 2) : 0;
  const bob = pose === "walk" ? Math.round(Math.abs(Math.sin(step * Math.PI * 2)) * 0.9) : 0;
  R(g, -6, 0, 12, 1, "rgba(27,18,38,0.26)");
  R(g, -4, 1, 8, 1, "rgba(27,18,38,0.16)");
  R(g, -2, -1, 4, 1, "rgba(27,18,38,0.10)");
  g.y -= bob * u;

  // kaki
  if (pose === "jump") {
    limb(g, pants, 2, -2, -5, -3, -2);
    limb(g, pants, 2, 2, -5, 3, -3);
  } else {
    limb(g, pants, 2, -2, -5, -2 + swing * 2.4, -1);
    limb(g, pants, 2, 2, -5, 2 - swing * 2.4, -1);
  }
  // lengan belakang
  const armL = pose === "cheer" ? [-7, -17] : pose === "jump" ? [-6, -14] : pose === "walk" ? [-5 - swing * 1.4, -7] : [-5, -7];
  limb(g, shirt, 2, -4, -11, armL[0] ?? 0, armL[1] ?? 0);
  // badan
  R(g, -5, -13, 10, 9, INK);
  R(g, -4, -12, 8, 7, shirt);
  R(g, -3, -11, 2, 4, "rgba(255,255,255,0.22)");
  // Revision 169: bayangan bawah badan berdither, kerah, dan sisi kanan gelap
  R(g, -4, -6, 8, 1, "rgba(20,8,40,0.24)");
  for (let i = -4; i < 4; i += 2) R(g, i, -7, 1, 1, "rgba(20,8,40,0.16)");
  R(g, 3, -11, 1, 5, "rgba(20,8,40,0.14)");
  R(g, -1, -12, 2, 1, "rgba(255,255,255,0.32)");
  // lengan depan
  let hx = pose === "cheer" ? 7 : pose === "jump" ? 6 : pose === "walk" ? 5 + swing * 1.4 : 5;
  let hy = pose === "cheer" ? -17 : pose === "jump" ? -14 : -7;
  if (handR) {
    hx = ((handR.x - x) / u) * (flip ? -1 : 1);
    hy = (handR.y - y) / u + bob;
  }
  limb(g, shirt, 2, 4, -11, hx, hy);
  const hand = (px: number, py: number) => {
    R(g, Math.round(px) - 2, Math.round(py) - 2, 4, 4, INK);
    R(g, Math.round(px) - 1, Math.round(py) - 1, 2, 2, skin);
  };
  hand(hx, hy);
  if (pose === "cheer") hand(-7, -17);
  else if (pose === "jump") hand(-6, -14);

  // kepala
  S(g, HEAD, -5, -21, { X: skin });
  S(g, HAIR, -5, -21, { H: hair }, false);
  // Revision 169: kulit berbayang (pipi kanan, dagu, leher), rambut berkilau
  R(g, 4, -18, 1, 4, "rgba(150,70,60,0.2)");
  R(g, -3, -14, 6, 1, "rgba(150,70,60,0.16)");
  R(g, -2, -13, 4, 1, "rgba(150,70,60,0.22)");
  R(g, -3, -20, 3, 1, "rgba(255,255,255,0.26)");
  R(g, 1, -19, 1, 1, "rgba(255,255,255,0.18)");
  R(g, -5, -18, 2, 1, "rgba(0,0,0,0.2)");
  R(g, 3, -18, 2, 1, "rgba(0,0,0,0.2)");
  R(g, -3, -17, 1, 2, INK);
  R(g, 2, -17, 1, 2, INK);
  R(g, -4, -15, 2, 1, "rgba(255,110,150,0.55)");
  R(g, 2, -15, 2, 1, "rgba(255,110,150,0.55)");
  R(g, -3, -17, 1, 1, "rgba(255,255,255,0.55)");
  R(g, 2, -17, 1, 1, "rgba(255,255,255,0.55)");
  if (mouth === "open" || pose === "cheer") R(g, -1, -15, 2, 2, "#7A1F3D");
  else R(g, -1, -14, 2, 1, INK);
  hatShape(g, hat);
}

const BUST_HEAD = ["..XXXXX..", ".XXXXXXX.", "XXXXXXXXX", "XXXXXXXXX", "XXXXXXXXX", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX.."];
const BUST_HAIR = ["..HHHHH..", ".HHHHHHH.", "HH.....HH"];

/** Penonton: kepala dan bahu saja (untuk kerumunan). */
export function bust(c: Ctx, x: number, y: number, s: number, o: { shirt: string; skin: string; hair: string; arms?: boolean }) {
  const g: G = { c, x: Math.round(x), y: Math.round(y), u: Math.max(1, Math.round(s)), flip: false };
  if (o.arms) {
    limb(g, o.shirt, 2, -4, -3, -6, -10);
    limb(g, o.shirt, 2, 4, -3, 6, -10);
  }
  R(g, -6, -7, 12, 14, INK);
  R(g, -5, -6, 10, 12, o.shirt);
  S(g, BUST_HEAD, -4, -14, { X: o.skin });
  S(g, BUST_HAIR, -4, -14, { H: o.hair }, false);
  R(g, -2, -10, 1, 1, INK);
  R(g, 2, -10, 1, 1, INK);
  R(g, -3, -13, 3, 1, "rgba(255,255,255,0.24)");
  R(g, 3, -10, 1, 3, "rgba(150,70,60,0.2)");
  R(g, -5, 3, 10, 2, "rgba(20,8,40,0.2)");
}
