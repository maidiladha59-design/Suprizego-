import type { ReactNode } from "react";

/**
 * Ikon bawaan SuprizeGo (pengganti emoji sistem).
 * Gaya: garis tebal ink, warna datar dari palet merek, kanvas 32×32.
 */
const INK = "#111111";
const PINK = "#FF8FB8";
const SUN = "#FFCA3A";
const LIME = "#B6F22E";
const ORANGE = "#FF6A3D";
const CREAM = "#FFF4E0";
const SKY = "#7DD3FC";

const HEART =
  "M16 27.5C7 21 3.5 15.5 3.5 11A6.3 6.3 0 0 1 16 8.6 6.3 6.3 0 0 1 28.5 11C28.5 15.5 25 21 16 27.5Z";

const heart = (fill: string, shine = CREAM) => (
  <>
    <path d={HEART} fill={fill} />
    <path d="M8 11.5a3.6 3.6 0 0 1 3.4-2.9" stroke={shine} strokeWidth="1.8" fill="none" />
  </>
);

const ICONS = {
  heart: heart(PINK),
  "heart-dark": heart(INK, "#6b6b6b"),
  "heart-white": heart(CREAM, PINK),
  "heart-orange": heart(ORANGE),
  "heart-broken": (
    <>
      <path d={HEART} fill={PINK} />
      <path d="M17.5 8.8 14 14.5l4 2.6-3.5 4.6 1.6 5.4" fill="none" stroke={INK} strokeWidth="2.2" />
    </>
  ),
  gift: (
    <>
      <rect x="5" y="14" width="22" height="13" rx="1.5" fill={SUN} />
      <rect x="3.5" y="9.5" width="25" height="5.5" rx="1.5" fill={ORANGE} />
      <rect x="14" y="9.5" width="4" height="17.5" fill={PINK} />
      <path d="M16 9.5C12 9.5 9.5 7 11 5.4c1.7-1.8 5 1.4 5 4.1 0-2.7 3.3-5.9 5-4.1 1.5 1.6-1 4.1-5 4.100Z" fill={PINK} />
    </>
  ),
  rose: (
    <>
      <path d="M16 15v14" fill="none" />
      <path d="M16 23c-4-.5-6-2.5-6-5 4 0 6 2 6 5Z" fill={LIME} />
      <circle cx="16" cy="10" r="7" fill={PINK} />
      <path d="M16 10.500c-1.5-1.5-3.8-.2-3 1.6 1 2 5 1.8 5.5-1.3.4-3-3.5-4.2-5.5-2.2" fill="none" strokeWidth="1.6" />
    </>
  ),
  star: (
    <path
      d="M16 3.500l3.7 7.7 8.3 1.1-6.1 5.8 1.6 8.300L16 22.300l-7.5 4.1 1.6-8.300L4 12.300l8.3-1.100Z"
      fill={SUN}
    />
  ),
  balloon: (
    <>
      <path d="M16 25c-.5 2.5 1.5 3 0 4.5" fill="none" />
      <path d="M14.5 24.500h3L16 22.500Z" fill={ORANGE} />
      <ellipse cx="16" cy="12.5" rx="9" ry="10.5" fill={ORANGE} />
      <path d="M10.5 9.500a6 6 0 0 1 3-3.2" fill="none" stroke={CREAM} strokeWidth="1.8" />
    </>
  ),
  chocolate: (
    <>
      <rect x="6" y="5" width="20" height="23" rx="3" fill="#8B5A3C" />
      <path d="M6 11h20M6 17.500h20M12.6 11v17M19.3 11v17" fill="none" stroke={CREAM} strokeWidth="1.4" />
      <path d="M6 8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v3H6Z" fill={SUN} />
    </>
  ),
  clover: (
    <>
      <path d="M16 18c1 4 3 7 6 9" fill="none" />
      <circle cx="11.5" cy="11.5" r="5" fill={LIME} />
      <circle cx="20.5" cy="11.5" r="5" fill={LIME} />
      <circle cx="11.5" cy="19" r="5" fill={LIME} />
      <circle cx="20.5" cy="19" r="5" fill={LIME} />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="7.5" width="26" height="18" rx="3" fill={CREAM} />
      <path d="M3.5 9.5 16 19l12.5-9.5" fill="none" />
      <path
        d="M16 25.200c-3.5-2.6-4.8-4.6-4.8-6.200a2.5 2.5 0 0 1 4.8-.9 2.5 2.5 0 0 1 4.8.9c0 1.6-1.3 3.6-4.8 6.200Z"
        fill={PINK}
        transform="translate(0 -1.5)"
      />
    </>
  ),
  party: (
    <>
      <path d="M4.5 28 10 11l11 11Z" fill={SUN} />
      <path d="M7.5 19.500l5 5" fill="none" />
      <path d="M17 7V4M23 12l3-1.500M21 7.500l2.5-2.5" fill="none" stroke={PINK} />
      <circle cx="26" cy="19" r="1.8" fill={LIME} />
      <circle cx="15" cy="5.5" r="1.5" fill={ORANGE} />
      <circle cx="27" cy="6.5" r="1.5" fill={SKY} />
    </>
  ),
  smile: (
    <>
      <circle cx="16" cy="16" r="12.5" fill={SUN} />
      <path d="M10.5 13.500v1.500M21.5 13.500v1.5" fill="none" strokeWidth="2.6" />
      <path d="M9.5 18.500c1.3 4.5 11.7 4.5 13 0Z" fill={CREAM} />
    </>
  ),
  bolt: <path d="M18.5 2.5 6.5 18H15l-2 11.500L25.5 13H17Z" fill={SUN} />,
  wheel: (
    <>
      <circle cx="16" cy="16" r="13" fill={SUN} />
      <path d="M16 16V3a13 13 0 0 1 13 13Z" fill={PINK} />
      <path d="M16 16h13a13 13 0 0 1-13 13Z" fill={LIME} />
      <path d="M16 16v13A13 13 0 0 1 3 16Z" fill={ORANGE} />
      <circle cx="16" cy="16" r="3.5" fill={CREAM} />
    </>
  ),
  tap: (
    <>
      <path d="M8 6.500a11 11 0 0 1 16 0M5 10.500a15.5 15.5 0 0 1 22 0" fill="none" stroke={PINK} />
      <path d="M12 12.500l1 15 3.5-4 4.5 6.5 3-2-4.5-6.5 5.5-.5Z" fill={CREAM} />
    </>
  ),
  check: (
    <>
      <circle cx="16" cy="16" r="12.5" fill={LIME} />
      <path d="m9.5 16.5 4.5 4.5 8.5-9" fill="none" strokeWidth="3" />
    </>
  ),
  up: (
    <>
      <circle cx="16" cy="16" r="12.5" fill={LIME} />
      <path d="M16 22.500v-13M10 15.500l6-6 6 6" fill="none" strokeWidth="3" />
    </>
  ),
  down: (
    <>
      <circle cx="16" cy="16" r="12.5" fill={ORANGE} />
      <path d="M16 9.500v13M10 16.500l6 6 6-6" fill="none" strokeWidth="3" />
    </>
  ),
  match: (
    <>
      <circle cx="12" cy="16" r="9" fill={PINK} />
      <circle cx="20" cy="16" r="9" fill={SKY} fillOpacity="0.85" />
      <path d="M16 20.500c-2.5-1.8-3.4-3.2-3.4-4.300a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.1-.9 2.5-3.4 4.300Z" fill={CREAM} strokeWidth="1.6" />
    </>
  ),
  bulb: (
    <>
      <path d="M16 3.500a9 9 0 0 0-5 16.500c.8.8 1.2 1.8 1.2 3h7.600c0-1.2.4-2.2 1.2-3A9 9 0 0 0 16 3.500Z" fill={SUN} />
      <rect x="12" y="23" width="8" height="5" rx="2" fill={CREAM} />
    </>
  ),
  search: (
    <>
      <circle cx="13" cy="13" r="9" fill={CREAM} />
      <path d="m19.5 19.5 8.5 8.5" fill="none" strokeWidth="4" />
      <path d="M8.5 11a5 5 0 0 1 4-3.5" fill="none" stroke={SKY} strokeWidth="2" />
    </>
  ),
  frame: (
    <>
      <rect x="3.5" y="5" width="25" height="22" rx="2.5" fill={CREAM} />
      <rect x="7" y="8.5" width="18" height="15" fill={SKY} />
      <circle cx="21" cy="12.5" r="2.2" fill={SUN} />
      <path d="M7 23.5 13 16l4 4.5 3-3 5 6Z" fill={LIME} />
    </>
  ),
  ticket: (
    <>
      <path d="M3 9h26v5a2.5 2.5 0 0 0 0 5v5H3v-5a2.5 2.5 0 0 0 0-5Z" fill={PINK} transform="translate(0 -.5)" />
      <path d="M21 9.500v14" fill="none" strokeDasharray="2 2.6" />
      <path d="M8.5 16 11 13l2.5 3-2.5 3Z" fill={CREAM} strokeWidth="1.5" />
    </>
  ),
  coin: (
    <>
      <circle cx="16" cy="16" r="12.5" fill="#D9D9D9" />
      <circle cx="16" cy="16" r="8" fill="#F5F5F5" strokeWidth="1.5" />
      <path d="M16 11.500v9M11.5 16h9" fill="none" strokeWidth="2.2" />
    </>
  ),
  cards: (
    <>
      <rect x="4" y="6" width="15" height="21" rx="2.5" fill={SKY} transform="rotate(-9 11 16)" />
      <rect x="12" y="5" width="15" height="21" rx="2.5" fill={CREAM} transform="rotate(7 19 15.5)" />
      <path d="M19.5 19.800c-3-2.2-4-3.8-4-5a2 2 0 0 1 4-.5 2 2 0 0 1 4 .5c0 1.2-1 2.8-4 5Z" fill={PINK} strokeWidth="1.5" transform="rotate(7 19 15.5)" />
    </>
  ),
  abc: (
    <>
      <rect x="4" y="4" width="24" height="24" rx="4" fill={LIME} />
      <path d="m10 23 6-14 6 14M12.2 18.500h7.6" fill="none" strokeWidth="2.6" />
    </>
  ),
  hash: (
    <>
      <rect x="4" y="4" width="24" height="24" rx="4" fill={ORANGE} />
      <path d="M13 9 11 23M21 9l-2 14M8.5 13.500h15M8 18.500h15" fill="none" stroke={CREAM} strokeWidth="2.4" />
    </>
  ),
  puzzle: (
    <>
      <rect x="4" y="4" width="11.5" height="11.5" rx="2.5" fill={PINK} />
      <rect x="16.5" y="4" width="11.5" height="11.5" rx="2.5" fill={SUN} />
      <rect x="4" y="16.5" width="11.5" height="11.5" rx="2.5" fill={LIME} />
      <rect x="17.5" y="17.5" width="11" height="11" rx="2.5" fill={SKY} transform="rotate(8 23 23)" />
    </>
  ),
  sun: (
    <>
      <circle cx="16" cy="16" r="6" fill={SUN} />
      <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.800l2.8 2.800M22.4 22.400l2.8 2.800M25.2 6.800l-2.8 2.800M9.6 22.400l-2.8 2.8" fill="none" />
    </>
  ),
  moon: <path d="M24.5 21.500A11 11 0 0 1 11 7.500a11 11 0 1 0 13.5 14Z" fill={SUN} />,
  pen: (
    <>
      <path d="m5 27 1.5-6.500L21 6l5 5L11.5 25.500Z" fill={SUN} />
      <path d="m18 9 5 5M6.5 20.500l5 5" fill="none" />
      <path d="m5 27 1.5-6.5 5 5Z" fill={CREAM} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SgIconName = keyof typeof ICONS;

export function SgIcon({ name, className = "size-6" }: { name: SgIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}
