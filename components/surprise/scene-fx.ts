import { createContext } from "react";

/** Efek khusus per game (Revision 145): ombak, riak air, kilau matahari. Digambar di kanvas suasana, tanpa menyentuh kode tiap game. */
export type SceneFx = {
  water?: { y0: number; y1: number; x0?: number; x1?: number; waves?: boolean };
  motes?: "confetti" | "droplet" | "sparkle" | "dust";
  sun?: { x: number; y: number; shafts?: boolean; star?: boolean };
};

export const SCENE_FX: Partial<Record<string, SceneFx>> = {
  perahu: { water: { y0: 0, y1: 164, x0: 22, x1: 138 } },
  jembatan: { water: { y0: 136, y1: 170 }, sun: { x: 80, y: 112, shafts: true, star: true } },
  mercusuar: { water: { y0: 92, y1: 146 }, sun: { x: 34, y: 88, shafts: true, star: true } },
  piknik: { sun: { x: 120, y: 78, shafts: true } },
  halte: { sun: { x: 124, y: 120, shafts: true, star: true } },
  payung: { water: { y0: 150, y1: 164, waves: false } },
  awan: { motes: "sparkle" },
  siram: { motes: "droplet" },
  pinata: { motes: "confetti" },
  toga: { motes: "confetti" },
  bendera: { motes: "dust" },
  taman: { sun: { x: 134, y: 24, shafts: true, star: true } },
};

export const SceneFxContext = createContext<SceneFx | null>(null);

function h01(i: number) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

type Ctx = CanvasRenderingContext2D;

export function drawFx(a: Ctx, fx: SceneFx, t: number, day: boolean) {
  const w = fx.water;
  const s = fx.sun;
  if (w) {
    const x0 = w.x0 ?? 0;
    const x1 = w.x1 ?? 160;
    const hh = w.y1 - w.y0;
    const rows = Math.max(3, Math.min(7, Math.round(hh / 9)));
    // ombak: puncak buih putih yang bergerak mengikuti gelombang
    for (let r = 0; r < (w.waves === false ? 0 : rows); r += 1) {
      const base = w.y0 + ((r + 0.6) * hh) / rows;
      const dir = r % 2 === 0 ? 1 : -1;
      a.fillStyle = `rgba(255,255,255,${0.16 + 0.22 * (r / rows)})`;
      for (let x = x0; x < x1; x += 2) {
        const ph = x * 0.09 + t * 1.7 * dir + r * 1.9;
        if (Math.sin(ph) > 0.72) a.fillRect(x, Math.round(base + Math.sin(ph * 0.7) * 1.4), 2, 1);
      }
    }
    // riak air: cincin lonjong yang melebar lalu memudar
    a.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      const cyc = t / 2.6 + i * 0.37;
      const k = cyc - Math.floor(cyc);
      const id = Math.floor(cyc) * 7 + i * 13;
      const rx = x0 + 10 + h01(id) * (x1 - x0 - 20);
      const ry = w.y0 + 6 + h01(id + 3) * Math.max(4, hh - 12);
      a.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.55})`;
      a.beginPath();
      a.ellipse(rx, ry, 2 + k * 9, 1 + k * 3, 0, 0, Math.PI * 2);
      a.stroke();
    }
    // kilau matahari di air: titik berkelip dalam lajur di bawah matahari
    if (s && day) {
      for (let i = 0; i < 14; i += 1) {
        const y = w.y0 + 2 + h01(i + 20) * (hh - 4);
        const spread = 6 + ((y - w.y0) / hh) * 14;
        const x = s.x + (h01(i + 40) - 0.5) * 2 * spread;
        if (x < x0 || x > x1) continue;
        if (Math.sin(t * 4.2 + i * 2.7) > 0.35) {
          a.fillStyle = "rgba(255,246,200,0.9)";
          a.fillRect(Math.round(x), Math.round(y), 2, 1);
          a.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
        }
      }
    }
  }
  if (fx.motes) drawMotes(a, fx.motes, t);
  if (s && day) {
    if (s.shafts) {
      // berkas cahaya matahari yang berdenyut pelan
      for (let i = 0; i < 4; i += 1) {
        const ang = Math.PI * (0.18 + i * 0.2) + Math.sin(t * 0.3 + i) * 0.04;
        const len = 150;
        const sp = 0.07;
        a.fillStyle = `rgba(255,244,190,${0.05 + 0.03 * Math.sin(t * 0.9 + i * 1.7)})`;
        a.beginPath();
        a.moveTo(s.x, s.y);
        a.lineTo(s.x + Math.cos(ang - sp) * len, s.y + Math.sin(ang - sp) * len);
        a.lineTo(s.x + Math.cos(ang + sp) * len, s.y + Math.sin(ang + sp) * len);
        a.closePath();
        a.fill();
      }
    }
    if (s.star) {
      // kilau silang di tepi matahari
      const r = 15 + Math.sin(t * 2.4) * 2.5;
      a.strokeStyle = `rgba(255,252,220,${0.55 + 0.25 * Math.sin(t * 3.1)})`;
      a.lineWidth = 1;
      a.beginPath();
      a.moveTo(s.x - r, s.y);
      a.lineTo(s.x + r, s.y);
      a.moveTo(s.x, s.y - r);
      a.lineTo(s.x, s.y + r);
      a.stroke();
    }
    // kilau hangat melayang di sekitar matahari
    for (let i = 0; i < 6; i += 1) {
      const an = h01(i + 60) * 6.28 + t * 0.35 * (i % 2 ? 1 : -1);
      const rr = 14 + h01(i + 70) * 22 + Math.sin(t * 1.3 + i) * 3;
      if (Math.sin(t * 2.6 + i * 2.1) > 0.2) {
        a.fillStyle = "rgba(255,240,170,0.85)";
        a.fillRect(Math.round(s.x + Math.cos(an) * rr), Math.round(s.y + Math.sin(an) * rr), 1, 1);
      }
    }
  }
}

const CONF = ["#FF6FA8", "#FFD84D", "#7CE8FF", "#9CF08A", "#FFFFFF"];

/** Partikel melayang di seluruh adegan: konfeti jatuh, tetes air naik, kilau berkelip, debu hangat. */
function drawMotes(a: Ctx, kind: NonNullable<SceneFx["motes"]>, t: number) {
  for (let i = 0; i < 16; i += 1) {
    const sp = 0.6 + h01(i + 5) * 0.8;
    const bx = h01(i + 11) * 160;
    if (kind === "confetti") {
      const y = (h01(i + 21) * 192 + t * 22 * sp) % 192;
      const x = bx + Math.sin(t * 1.6 * sp + i) * 5;
      a.fillStyle = CONF[i % CONF.length]!;
      a.globalAlpha = 0.85;
      a.fillRect(Math.round(x), Math.round(y), Math.sin(t * 5 + i) > 0 ? 2 : 1, Math.sin(t * 5 + i) > 0 ? 1 : 2);
      a.globalAlpha = 1;
    } else if (kind === "droplet") {
      const k = (t * 0.5 * sp + h01(i + 31)) % 1;
      const y = 150 - k * 110;
      a.fillStyle = `rgba(170,225,255,${(1 - k) * 0.85})`;
      a.fillRect(Math.round(bx + Math.sin(t + i) * 3), Math.round(y), 1, 2);
    } else if (kind === "sparkle") {
      if (Math.sin(t * 2.4 + i * 1.9) > 0.6) {
        const x = Math.round(bx);
        const y = Math.round(20 + h01(i + 41) * 120);
        a.fillStyle = "rgba(255,255,255,0.8)";
        a.fillRect(x, y, 1, 1);
        a.fillRect(x - 1, y, 3, 1);
        a.fillRect(x, y - 1, 1, 3);
      }
    } else {
      const x = (bx + t * 6 * sp) % 160;
      const y = 60 + h01(i + 51) * 100 + Math.sin(t * 0.9 + i) * 4;
      a.fillStyle = `rgba(255,225,160,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`;
      a.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
}
