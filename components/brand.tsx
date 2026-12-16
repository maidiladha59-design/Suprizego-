import type { CSSProperties } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

/** Posisi tetesan cat (persen lebar tulisan) pada tengah huruf S, U, I, Z, E, G, O. Panjang dalam em. */
const DRIPS = [
  { left: 5.9, len: 0.46, delay: 0 },
  { left: 17.8, len: 0.7, delay: 1.3 },
  { left: 49.9, len: 0.36, delay: 2.6 },
  { left: 60, len: 0.86, delay: 0.7 },
  { left: 70, len: 0.34, delay: 3.4 },
  { left: 81.1, len: 0.6, delay: 2 },
  { left: 94, len: 0.42, delay: 4.1 },
];

type BrandProps = {
  tone?: "ink" | "cream";
  size?: "md" | "lg";
  className?: string;
};

export function Brand({ tone = "ink", size = "md", className = "" }: BrandProps) {
  const wordColor = tone === "cream" ? "text-cream" : "text-ink";
  const wordSize = size === "lg" ? "text-[1.6rem]" : "text-[1.12rem] sm:text-[1.18rem]";

  return (
    <div className={`brand-lockup inline-flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <Logo mark size={size} />
      <Link
        href="/"
        className={`sg-paint-word font-display ${wordSize} relative inline-block whitespace-nowrap uppercase leading-none tracking-[-0.045em] ${wordColor}`}
        aria-label="SuprizeGo — kembali ke beranda"
      >
        SUPRIZEGO
        {DRIPS.map((drip) => (
          <span
            key={drip.left}
            aria-hidden="true"
            className="sg-paint-drip"
            style={{ left: `${drip.left}%`, "--len": `${drip.len}em`, animationDelay: `${drip.delay}s` } as CSSProperties}
          />
        ))}
      </Link>
      {/* Filter tepi kasar supaya huruf terlihat seperti dicat tangan. */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <filter id="sg-paint" filterUnits="userSpaceOnUse" x="-12" y="-12" width="420" height="120">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
