import { SPRITES, type Sprite } from "@/lib/pixel-themes";

/**
 * Ikon vektor halus untuk benda tema (kotak 7 x 7). Menggantikan sprite kotak-kotak:
 * dipakai ikon SVG (hud, kartu) dan game kanvas lewat Path2D.
 */
export type VectorIcon = { d: string; rule?: "evenodd" | "nonzero" };

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const f = (n: number) => n.toFixed(2);

function star(cx: number, cy: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outer : inner;
    pts.push(`${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`);
  }
  return `M${pts.join("L")}Z`;
}

function bars(cx: number, cy: number, len: number, w: number, angles: number[]) {
  return angles
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const nx = -uy * (w / 2), ny = ux * (w / 2);
      const hx = ux * (len / 2), hy = uy * (len / 2);
      const p = [[cx - hx + nx, cy - hy + ny], [cx + hx + nx, cy + hy + ny], [cx + hx - nx, cy + hy - ny], [cx - hx - nx, cy - hy - ny]];
      return `M${p.map((q) => `${f(q[0] ?? 0)} ${f(q[1] ?? 0)}`).join("L")}Z`;
    })
    .join("");
}

export const VECTOR_ICONS: Partial<Record<Sprite, VectorIcon>> = {
  hati: { d: "M3.5 6.2C1.1 4.4 0 3.3 0 1.9C0 0.8 0.8 0 1.9 0C2.6 0 3.2 0.4 3.5 1C3.8 0.4 4.4 0 5.1 0C6.2 0 7 0.8 7 1.9C7 3.3 5.9 4.4 3.5 6.2Z" },
  surat: { d: "M0.4 0.4H6.6V5.6H0.4ZM1.1 1.2L3.5 3.4L5.9 1.2L5.9 1.9L3.5 4.1L1.1 1.9Z", rule: "evenodd" },
  bintang: { d: star(3.5, 3.7, 3.5, 1.5) },
  kunci: { d: `${circ(1.7, 1.9, 1.6)}${circ(1.7, 1.9, 0.6)}M3 1.4H7V2.5H6.3V3.7H5.5V2.5H4.9V3.4H4.1V2.5H3Z`, rule: "evenodd" },
  keranjang: { d: "M0.2 1.2H6.8L6 5.8C5.9 6.3 5.6 6.5 5.1 6.5H1.9C1.4 6.5 1.1 6.3 1 5.8ZM1.2 0.2C1.2 -0.1 1.9 -0.1 1.9 0.2L2.4 1.2H1.7Z" },
  toga: { d: "M3.5 0.5L7 2.3L3.5 4.1L0 2.3ZM1.3 3.4L3.5 4.6L5.7 3.4V5.3C5.7 6.2 1.3 6.2 1.3 5.3ZM6.1 2.8H6.5V5.6H6.1ZM6.3 5.4a0.5 0.5 0 1 0 0.01 0Z" },
  kue: { d: "M3.5 0C4 0.6 4.1 1 3.5 1.3C2.9 1 3 0.6 3.5 0ZM3.3 1.4H3.7V2.6H3.3ZM1.2 2.6H5.8V4H1.2ZM0.3 4.1H6.7V6.6C6.7 6.9 6.5 7 6.2 7H0.8C0.5 7 0.3 6.9 0.3 6.6Z", rule: "evenodd" },
  cincin: { d: `${circ(3.5, 4.5, 2.5)}${circ(3.5, 4.5, 1.7)}M3.5 0.1L4.9 1.1L3.5 2.2L2.1 1.1Z`, rule: "evenodd" },
  bulan: { d: "M4.9 0.3A3.3 3.3 0 1 0 6.7 5.3A2.7 2.7 0 0 1 4.9 0.3Z" },
  bendera: { d: "M0.6 0H1.2V7H0.6ZM1.2 0.4C2.5 -0.2 3.6 1 6.9 0.4V3.6C3.6 4.2 2.5 3 1.2 3.6Z" },
  pohon: { d: "M3.5 0L6.1 3.1H4.9L6.7 5.3H0.3L2.1 3.1H0.9ZM3 5.3H4V7H3Z" },
  kado: { d: "M0.4 2.7H6.6V3.9H0.4ZM0.7 4H6.3V6.9H0.7ZM3.1 2.7H3.9V6.9H3.1ZM3.5 2.5C2.4 0.2 0.8 0.7 1.6 1.7ZM3.5 2.5C4.6 0.2 6.2 0.7 5.4 1.7Z", rule: "evenodd" },
  batu: { d: "M0.5 6.2C0.1 4.2 1.4 2.2 3.4 1.8C5.4 1.4 6.9 3.2 6.5 6.2Z" },
  buku: { d: "M3.3 1C2.3 0.4 1 0.4 0.2 0.8V5.6C1 5.2 2.3 5.2 3.3 5.9ZM3.7 1C4.7 0.4 6 0.4 6.8 0.8V5.6C6 5.2 4.7 5.2 3.7 5.9Z" },
  balon: { d: "M3.5 0.1C5.8 0.1 6.4 2.2 5.9 3.6C5.5 4.8 4.4 5.4 3.5 5.5C2.6 5.4 1.5 4.8 1.1 3.6C0.6 2.2 1.2 0.1 3.5 0.1ZM3.5 5.4L3 6.1H4ZM3.4 6H3.6V7H3.4Z" },
  pensil: { d: "M5.7 0.3L6.7 1.3L2.7 5.3L0.4 6.6L1.7 4.3Z" },
  lilin: { d: "M3.5 0C4.3 0.9 4.3 1.5 3.5 1.9C2.7 1.5 2.7 0.9 3.5 0ZM2.7 2.2H4.3V6.2H2.7ZM1.3 6.2H5.7V7H1.3Z" },
  lentera: { d: "M2.6 0.2H4.4V1H2.6ZM1.3 1.2H5.7C6.5 2.4 6.5 4.4 5.7 5.6H1.3C0.5 4.4 0.5 2.4 1.3 1.2ZM2 5.8H5V6.7H2Z" },
  salju: { d: bars(3.5, 3.5, 6.8, 0.8, [0, 60, 120]) },
  payung: { d: "M0.2 3.4C0.4 1.2 2.2 0.2 3.5 0.2C4.8 0.2 6.6 1.2 6.8 3.4C6.2 2.7 5.6 2.7 5.2 3.4C4.8 2.7 4.2 2.7 3.5 3.4C2.8 2.7 2.2 2.7 1.8 3.4C1.4 2.7 0.8 2.7 0.2 3.4ZM3.3 3.4H3.7V5.6C3.7 6.7 2 6.8 2 5.6H2.4C2.4 6.1 3.3 6.1 3.3 5.6Z" },
  bunga: { d: `${[0, 1, 2, 3, 4].map((i) => circ(3.5 + Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5) * 1.6, 2.4 + Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5) * 1.6, 1.15)).join("")}M3.3 4.2H3.7V7H3.3ZM3.7 5.6C5 4.8 5.9 5.2 6 6C5 6.5 4.1 6.4 3.7 5.6Z` },
  orang: { d: `${circ(3.5, 1.3, 1.2)}M1.9 7V3.7C1.9 3 2.6 2.7 3.5 2.7C4.4 2.7 5.1 3 5.1 3.7V7Z` },
};

const BY_ROWS = new Map<readonly string[], Sprite>(
  (Object.keys(SPRITES) as Sprite[]).map((name) => [SPRITES[name], name] as const),
);

/** Ikon vektor untuk sprite bawaan (dikenali dari barisnya), atau tidak ada. */
export function vectorOfRows(rows: readonly string[]): VectorIcon | undefined {
  const name = BY_ROWS.get(rows);
  return name ? VECTOR_ICONS[name] : undefined;
}
