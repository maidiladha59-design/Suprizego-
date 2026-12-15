"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { playSfx } from "@/lib/sfx";

type Phase = "idle" | "cracking" | "opening";

/* ---- Kompatibilitas dengan envelope-page.tsx di repo ----
   envelope-page.tsx meng-import pickEnvelope, EnvelopePalette, dan EnvelopeVariant
   dari berkas ini. Ketiganya tetap diekspor supaya build tidak pecah. */
export type EnvelopePalette = {
  accent: string;
  soft: string;
  surface: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type EnvelopeVariant = any;

const FALLBACK_PALETTE: EnvelopePalette = { accent: "#FF6A3D", soft: "#B6F22E", surface: "#FFF4E0" };

const PALETTES: EnvelopePalette[] = [
  FALLBACK_PALETTE,
  { accent: "#FF8FB8", soft: "#FFD84D", surface: "#FFF4E0" },
  { accent: "#7C5CFF", soft: "#FFD84D", surface: "#FFF4E0" },
  { accent: "#2BB3A3", soft: "#FFB4D2", surface: "#FFF4E0" },
];

/** Memilih palet amplop dari sebuah benih (teks/angka) secara stabil. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function pickEnvelope(...seeds: unknown[]): any {
  const text = seeds.map((seed) => String(seed ?? "")).join("|");
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  const index = hash % PALETTES.length;
  const palette: EnvelopePalette = PALETTES[index] ?? FALLBACK_PALETTE;
  return {
    variant: index,
    index,
    id: index,
    key: String(index),
    name: `amplop-${index + 1}`,
    palette,
    colors: palette,
    accent: palette.accent,
    soft: palette.soft,
    surface: palette.surface,
  };
}

const SPARKS = [
  { dx: -78, dy: -66 },
  { dx: -44, dy: -100 },
  { dx: 0, dy: -114 },
  { dx: 44, dy: -100 },
  { dx: 78, dy: -66 },
  { dx: -104, dy: -26 },
  { dx: 104, dy: -26 },
  { dx: -58, dy: -38 },
  { dx: 58, dy: -38 },
  { dx: 0, dy: -64 },
  { dx: -120, dy: -70 },
  { dx: 120, dy: -70 },
];

const SPARK_COLORS = ["bg-lime", "bg-pink", "bg-sun", "bg-paper"];

const CRACK_MS = 300;
const OPEN_MS = 720;

type OpeningEnvelopeProps = {
  onTap?: () => void;
  onOpened: () => void;
  idleCaption?: string;
  captionClassName?: string;
  floatClassName?: string;
  className?: string;
  variant?: EnvelopeVariant;
  palette?: EnvelopePalette;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [extra: string]: any;
};

export function OpeningEnvelope({
  onTap,
  onOpened,
  idleCaption = "(ketuk amplopnya)",
  captionClassName = "mt-6 text-base font-bold",
  floatClassName = "animate-float-soft",
  className = "",
  palette,
}: OpeningEnvelopeProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id: number) => window.clearTimeout(id));
  }, []);

  function open() {
    if (phase !== "idle") return;
    onTap?.();
    playSfx("envelope");

    if ("vibrate" in navigator) navigator.vibrate([30, 40, 50]);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpened();
      return;
    }

    setPhase("cracking");
    timers.current.push(window.setTimeout(() => setPhase("opening"), CRACK_MS));
    timers.current.push(window.setTimeout(onOpened, CRACK_MS + OPEN_MS));
  }

  const caption =
    phase === "idle"
      ? idleCaption
      : phase === "cracking"
        ? "Eh, segelnya retak…"
        : "Ada surat di dalamnya!";

  const paletteStyle: Record<string, string> = {};
  if (palette && typeof palette.accent === "string") paletteStyle["--special-accent"] = palette.accent;
  if (palette && typeof palette.soft === "string") paletteStyle["--special-accent-soft"] = palette.soft;
  if (palette && typeof palette.surface === "string") paletteStyle["--special-surface"] = palette.surface;

  const clipId = `${uid}-clip`;
  const shadeId = `${uid}-shade`;
  const lightId = `${uid}-light`;
  const glintId = `${uid}-glint`;

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={phase !== "idle"}
        aria-label="Ketuk amplop untuk membuka"
        className={`sg-env-btn group relative mx-auto block w-full max-w-[288px] rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${className}`}
      >
        <span
          data-phase={phase}
          style={paletteStyle as CSSProperties}
          className={`sg-env-stage relative block transition-transform duration-200 ${
            phase === "idle"
              ? `${floatClassName} group-hover:scale-[1.03] group-active:scale-[0.98]`
              : ""
          }`}
        >
          {/* Cahaya berwarna di belakang amplop (bayangan tetap hitam) */}
          <span aria-hidden="true" className="sg-env-rays" />
          <span aria-hidden="true" className="sg-env-glow" />

          <svg
            viewBox="0 0 280 240"
            aria-hidden="true"
            data-phase={phase}
            className="sg-env relative h-auto w-full overflow-visible"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="16" y="96" width="248" height="132" rx="14" />
              </clipPath>
              <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id={lightId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={glintId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* 1. Bagian dalam amplop (lebih gelap, tanpa garis di dalamnya) */}
            <rect
              x="16"
              y="96"
              width="248"
              height="132"
              rx="14"
              fill="var(--special-accent, #FF6A3D)"
              stroke="#111"
              strokeWidth="5"
            />
            <rect x="16" y="96" width="248" height="132" rx="14" fill="#000" opacity="0.2" />

            {/* 2. Tutup terbuka (muncul saat amplop dibuka) */}
            <g className="sg-env__flap-open">
              <path
                d="M16 96 140 26 264 96Z"
                fill="var(--special-accent-soft, #B6F22E)"
                stroke="#111"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <path d="M44 92 140 40 236 92Z" fill="#000" opacity="0.14" />
            </g>

            {/* 3. Surat */}
            <g className="sg-env__card">
              <rect
                x="44"
                y="112"
                width="192"
                height="112"
                rx="8"
                fill="var(--special-surface, #FFF4E0)"
                stroke="#111"
                strokeWidth="4"
              />
              <path
                transform="translate(0 22)"
                d="m140 136-10-10a6 6 0 0 1 8-9l2 2 2-2a6 6 0 0 1 8 9Z"
                fill="var(--special-accent, #FF8FB8)"
                stroke="#111"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M70 176h140M90 190h100"
                stroke="#111"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>

            {/* 4. Kantong depan: satu bentuk utuh, tanpa garis hitam di dalam */}
            <g clipPath={`url(#${clipId})`}>
              <path
                d="M16 92 140 186 264 92V232H16Z"
                fill="var(--special-accent, #FF6A3D)"
              />
              <path d="M16 92 140 186 264 92V232H16Z" fill={`url(#${shadeId})`} />
            </g>
            {/* Garis tepi luar saja (kiri, bawah, kanan) */}
            <path
              d="M16 100V214Q16 228 30 228H250Q264 228 264 214V100"
              fill="none"
              stroke="#111"
              strokeWidth="5"
              strokeLinejoin="round"
            />

            {/* 5. Tutup tertutup: warna terang, tepi luarnya saja yang berbingkai */}
            <g className="sg-env__flap">
              <g clipPath={`url(#${clipId})`}>
                {/* bayangan lembut di bawah tutup, bukan garis */}
                <path d="M16 104 140 198 264 104Z" fill="#000" opacity="0.2" />
                <path
                  d="M16 96H264L140 190Z"
                  fill="var(--special-accent-soft, #B6F22E)"
                />
                <path d="M16 96H264L140 190Z" fill={`url(#${lightId})`} />
              </g>
              <path
                d="M16 112V110Q16 96 30 96H250Q264 96 264 110V112"
                fill="none"
                stroke="#111"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <g className="sg-env__seal">
                <circle
                  cx="140"
                  cy="186"
                  r="24"
                  fill="var(--special-surface, #FFF4E0)"
                  stroke="#111"
                  strokeWidth="4"
                />
                <path
                  transform="translate(0 60)"
                  d="m140 136-10-10a6 6 0 0 1 8-9l2 2 2-2a6 6 0 0 1 8 9Z"
                  fill="var(--special-accent, #FF8FB8)"
                  stroke="#111"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </g>
            </g>

            {/* 6. Kilau cahaya yang menyapu amplop */}
            <g clipPath={`url(#${clipId})`}>
              <g transform="rotate(18 140 160)">
                <rect
                  className="sg-env__glint"
                  x="-30"
                  y="60"
                  width="48"
                  height="220"
                  fill={`url(#${glintId})`}
                />
              </g>
            </g>
          </svg>
        </span>

        {phase !== "idle" ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[79%] block size-0"
          >
            {SPARKS.map((spark, index) => (
              <span
                key={index}
                className={`sg-env__spark absolute -left-2 -top-2 size-4 rounded-full border-2 border-ink ${
                  SPARK_COLORS[index % SPARK_COLORS.length]
                }`}
                style={
                  {
                    "--dx": `${spark.dx}px`,
                    "--dy": `${spark.dy}px`,
                    animationDelay: `${(index % 3) * 40}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        ) : null}
      </button>

      <p className={captionClassName} role="status" aria-live="polite">
        {caption}
      </p>
    </>
  );
}
