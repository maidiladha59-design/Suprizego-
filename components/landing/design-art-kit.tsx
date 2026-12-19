import type { ReactNode } from "react";

/** Perkakas gambar vektor untuk thumbnail desain (kanvas 300 x 360, halus, bukan kotak piksel). */
export const W = 300;
export const H = 360;
/** Revision 151: thumbnail 2:3 (300 x 450). Adegan 300 x 360 digeser turun 90; langit diperpanjang ke atas. */
const DY = 90;
const TH = H + DY;
const INK = "#1b1226";

export function rnd(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function Sparkle({ x, y, s = 6, c = "#fff", o = 1 }: { x: number; y: number; s?: number; c?: string; o?: number }) {
  return <path d={`M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z`} fill={c} opacity={o} />;
}

export function Stars({ n = 40, seed = 3, maxY = 200, c = "#fff" }: { n?: number; seed?: number; maxY?: number; c?: string }) {
  const r = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = r() * W, y = r() * maxY, big = r() > 0.82;
        return big ? <Sparkle key={i} x={x} y={y} s={3 + r() * 3} c={c} o={0.9} /> : <circle key={i} cx={x} cy={y} r={0.6 + r() * 1.1} fill={c} opacity={0.4 + r() * 0.6} />;
      })}
    </g>
  );
}

export function Cloud({ x, y, s = 1, c = "#fff", o = 0.9 }: { x: number; y: number; s?: number; c?: string; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity={o}>
      <ellipse cx="0" cy="0" rx="26" ry="9" />
      <ellipse cx="-10" cy="-8" rx="13" ry="10" />
      <ellipse cx="9" cy="-10" rx="15" ry="12" />
    </g>
  );
}

export function Moon({ x, y, r = 16, c = "#fff6c9" }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2} fill={c} opacity="0.12" />
      <circle cx={x} cy={y} r={r * 1.45} fill={c} opacity="0.18" />
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#000" opacity="0.07" />
      <circle cx={x + r * 0.25} cy={y + r * 0.35} r={r * 0.15} fill="#000" opacity="0.07" />
    </g>
  );
}

export function Sun({ x, y, r = 22, c = "#ffd24a" }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.2} fill={c} opacity="0.14" />
      <circle cx={x} cy={y} r={r * 1.5} fill={c} opacity="0.22" />
      <circle cx={x} cy={y} r={r} fill={c} />
    </g>
  );
}

export function Skyline({ y = 230, c = "#1d1a3b", win = "#ffd98a", seed = 5, density = 0.45 }: { y?: number; c?: string; win?: string; seed?: number; density?: number }) {
  const r = rnd(seed);
  const items: ReactNode[] = [];
  let x = -6;
  let i = 0;
  while (x < W) {
    const w = 24 + r() * 26, h = 40 + r() * 90;
    items.push(<rect key={`b${i}`} x={x} y={y - h} width={w} height={h + (H - y)} fill={c} />);
    for (let wy = y - h + 8; wy < y - 6; wy += 11)
      for (let wx = x + 5; wx < x + w - 6; wx += 9) if (r() < density) items.push(<rect key={`w${i}-${wx}-${wy}`} x={wx} y={wy} width="4" height="5" rx="0.6" fill={win} opacity={0.5 + r() * 0.5} />);
    x += w + 2;
    i++;
  }
  return <g>{items}</g>;
}

export function Hills({ y = 250, a = "#2c5a3a", b = "#3c7a4a" }: { y?: number; a?: string; b?: string }) {
  return (
    <g>
      <path d={`M0 ${y} Q60 ${y - 40} 130 ${y - 8} T300 ${y - 22} V${H} H0Z`} fill={a} />
      <path d={`M0 ${y + 24} Q90 ${y - 14} 180 ${y + 14} T300 ${y + 6} V${H} H0Z`} fill={b} />
    </g>
  );
}

export function Ground({ y = 290, a = "#3a2a4a", b = "#4b3860" }: { y?: number; a?: string; b?: string }) {
  return (
    <g>
      <rect x="0" y={y} width={W} height={H - y} fill={a} />
      <rect x="0" y={y} width={W} height="5" fill={b} />
    </g>
  );
}

export function Heart({ x, y, s = 1, c = "#ff4d7d", o = 1, r = 0 }: { x: number; y: number; s?: number; c?: string; o?: number; r?: number }) {
  return <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M0 -5C-3 -13 -17 -11 -15 0C-14 7 -6 12 0 17C6 12 14 7 15 0C17 -11 3 -13 0 -5Z" fill={c} opacity={o} />;
}

export function Glow({ x, y, r, c, o = 0.5 }: { x: number; y: number; r: number; c: string; o?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={c} opacity={o * 0.35} />
      <circle cx={x} cy={y} r={r * 0.6} fill={c} opacity={o * 0.5} />
    </>
  );
}

export function Title({ lines, y = 70, c = "#fff", size = 30, stroke = INK }: { lines: string[]; y?: number; c?: string; size?: number; stroke?: string }) {
  return (
    <g data-art-title="1" fontFamily="var(--font-display), 'Archivo Black', Impact, sans-serif" fontSize={size} textAnchor="middle" letterSpacing="1">
      {lines.map((line, i) => (
        <text key={line} x={W / 2} y={y + i * (size + 2)} fill={c} stroke={stroke} strokeWidth="5" strokeLinejoin="round" paintOrder="stroke">
          {line}
        </text>
      ))}
    </g>
  );
}

const lumOf = (hex: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 128;
  const n = parseInt(m[1] as string, 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};

/** Revision 164: isi 90 px atas thumbnail (di atas adegan). Langit gelap: bintang berkedip; langit terang: awan. Warna dasar tetap gradasi Frame, jadi tanpa sambungan. */
function TopDeco({ top, id }: { top: string; id: string }) {
  const dark = lumOf(top) < 120;
  const r = rnd(id.length * 131 + id.charCodeAt(0) * 7);
  if (!dark) {
    return (
      <g>
        {Array.from({ length: 3 }, (_, i) => (
          <Cloud key={i} x={30 + i * 100 + r() * 50} y={22 + r() * 36} s={0.7 + r() * 0.5} o={0.55} />
        ))}
      </g>
    );
  }
  return (
    <g>
      {Array.from({ length: 30 }, (_, i) => {
        const x = r() * W;
        const y = r() * (DY - 6);
        const big = r() > 0.85;
        const o = 0.4 + r() * 0.6;
        const dur = `${2 + r() * 3}s`;
        const begin = `${r() * 3}s`;
        return big ? (
          <g key={i}>
            <Sparkle x={x} y={y} s={3 + r() * 3} o={o} />
          </g>
        ) : (
          <circle key={i} cx={x} cy={y} r={0.6 + r() * 1.1} fill="#fff" opacity={o}>
            <animate attributeName="opacity" values={`${o};${o * 0.3};${o}`} dur={dur} begin={begin} repeatCount="indefinite" />
          </circle>
        );
      })}
    </g>
  );
}

export function Frame({ id, top, bottom, mid, children }: { id: string; top: string; bottom: string; mid?: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${TH}`} preserveAspectRatio="xMidYMid slice" className="block size-full" role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          {mid ? <stop offset="0.55" stopColor={mid} /> : null}
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`vig-${id}`} cx="0.5" cy="0.45" r="0.8">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </radialGradient>
      </defs>
      <rect width={W} height={TH} fill={`url(#sky-${id})`} />
      <TopDeco top={top} id={id} />
      <g transform={`translate(0 ${DY})`}>{children}</g>
      <rect width={W} height={TH} fill={`url(#vig-${id})`} />
    </svg>
  );
}
