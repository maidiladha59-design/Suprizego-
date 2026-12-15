"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

type Phase = "idle" | "cracking" | "opening";

/** Satu keluarga warna: badan, tutup krem, segel. Semua selalu berkontur hitam. */
export const ENVELOPE_PALETTES = {
  jeruk: { body: "#FF6A3D", flap: "#FFF4E0", seal: "#B6F22E", band: "#FFC93C" },
  permen: { body: "#FF8FB8", flap: "#FFF4E0", seal: "#FF6A3D", band: "#B6F22E" },
  lime: { body: "#B6F22E", flap: "#FFF4E0", seal: "#FF8FB8", band: "#FF6A3D" },
  langit: { body: "#5ECBFF", flap: "#FFF4E0", seal: "#FFC93C", band: "#FF8FB8" },
  mentega: { body: "#FFC93C", flap: "#FFF4E0", seal: "#FF6A3D", band: "#5ECBFF" },
} as const;

export type EnvelopePaletteId = keyof typeof ENVELOPE_PALETTES;
/** "tema" memakai warna Hari Spesial lewat variabel CSS. */
export type EnvelopePalette = EnvelopePaletteId | "tema";
export type EnvelopeVariant = "klasik" | "pita" | "surat" | "polkadot";

const PALETTE_IDS = Object.keys(ENVELOPE_PALETTES) as EnvelopePaletteId[];
const VARIANTS: EnvelopeVariant[] = ["klasik", "pita", "surat", "polkadot"];

const THEME_COLORS = {
  body: "var(--special-accent, #FF6A3D)",
  flap: "var(--special-accent-soft, #FFF4E0)",
  seal: "var(--special-surface, #FFF4E0)",
  band: "var(--special-accent-soft, #B6F22E)",
};

/** Memilih desain dan warna amplop secara tetap dari satu kata kunci (tanpa acak, aman untuk SSR). */
export function pickEnvelope(
  seed: string,
  avoidBody?: string,
): { palette: EnvelopePaletteId; variant: EnvelopeVariant } {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const avoid = avoidBody?.toLowerCase();
  const usable = PALETTE_IDS.filter((id) => ENVELOPE_PALETTES[id].body.toLowerCase() !== avoid);
  const list = usable.length ? usable : PALETTE_IDS;
  return {
    palette: list[hash % list.length] ?? "jeruk",
    variant: VARIANTS[Math.floor(hash / 7) % VARIANTS.length] ?? "klasik",
  };
}

const SPARKS = [
  { dx: -70, dy: -60 },
  { dx: -40, dy: -92 },
  { dx: 0, dy: -104 },
  { dx: 40, dy: -92 },
  { dx: 70, dy: -60 },
  { dx: -92, dy: -22 },
  { dx: 92, dy: -22 },
  { dx: -52, dy: -34 },
  { dx: 52, dy: -34 },
  { dx: 0, dy: -58 },
];

const SPARK_COLORS = ["bg-lime", "bg-pink", "bg-sun", "bg-paper"];

const CRACK_MS = 260;
const OPEN_MS = 520;
const REDUCED_MS = 380;

const POCKET = "M16 108 140 190 264 108V216Q264 228 252 228H28Q16 228 16 216Z";
const HEART = "m140 136-10-10a6 6 0 0 1 8-9l2 2 2-2a6 6 0 0 1 8 9Z";
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 === 0 ? 13 : 5.5;
  const a = (Math.PI / 5) * i - Math.PI / 2;
  return `${(140 + r * Math.cos(a)).toFixed(1)},${(186 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");
const DOTS = [
  [48, 205],
  [86, 216],
  [200, 216],
  [232, 205],
  [64, 150],
  [216, 150],
  [98, 192],
  [182, 192],
];

type OpeningEnvelopeProps = {
  onTap?: () => void;
  onOpened: () => void;
  idleCaption?: string;
  captionClassName?: string;
  floatClassName?: string;
  className?: string;
  palette?: EnvelopePalette;
  variant?: EnvelopeVariant;
};

export function OpeningEnvelope({
  onTap,
  onOpened,
  idleCaption = "(ketuk amplopnya)",
  captionClassName = "mt-6 text-base font-bold",
  floatClassName = "animate-float-soft",
  className = "",
  palette = "jeruk",
  variant = "klasik",
}: OpeningEnvelopeProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  const clipId = useId().replace(/:/g, "");
  const colors = palette === "tema" ? THEME_COLORS : ENVELOPE_PALETTES[palette];

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id: number) => window.clearTimeout(id));
  }, []);

  function open() {
    if (phase !== "idle") return;
    onTap?.();

    if ("vibrate" in navigator) navigator.vibrate(30);

    // Gerak dikurangi: tetap tampilkan amplop terbuka sebentar, tanpa goyang.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("opening");
      timers.current.push(window.setTimeout(onOpened, REDUCED_MS));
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
          className={`block transition-transform duration-200 ${
            phase === "idle"
              ? `${floatClassName} group-hover:scale-[1.03] group-active:scale-[0.98]`
              : ""
          }`}
        >
          <svg
            viewBox="0 0 280 240"
            aria-hidden="true"
            data-phase={phase}
            data-variant={variant}
            className="sg-env h-auto w-full overflow-visible drop-shadow-[6px_6px_0_#111]"
          >
            <defs>
              <clipPath id={`${clipId}-pocket`}>
                <path d={POCKET} />
              </clipPath>
              <pattern
                id={`${clipId}-stripe`}
                width="22"
                height="22"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="11" height="22" fill={colors.flap} />
                <rect x="11" width="11" height="22" fill={colors.band} />
              </pattern>
            </defs>
            <path
              className="sg-env__flap-open"
              d="M20 106 140 30 260 106"
              fill={colors.flap}
              stroke="#111"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <rect x="16" y="96" width="248" height="132" rx="12" fill={colors.body} stroke="#111" strokeWidth="5" />
            <g className="sg-env__card">
              <rect x="44" y="112" width="192" height="112" rx="8" fill="var(--special-surface, #FFF4E0)" stroke="#111" strokeWidth="4" />
              <path
                transform="translate(0 22)"
                d={HEART}
                fill="var(--special-accent, #FF8FB8)"
                stroke="#111"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M70 176h140M90 190h100" stroke="#111" strokeWidth="4" strokeLinecap="round" />
            </g>
            <path d={POCKET} fill={colors.body} stroke="#111" strokeWidth="5" strokeLinejoin="round" />
            <g clipPath={`url(#${clipId}-pocket)`}>
              {variant === "pita" ? (
                <rect x="124" y="100" width="32" height="132" fill={colors.band} stroke="#111" strokeWidth="4" />
              ) : null}
              {variant === "surat" ? (
                <>
                  <rect x="12" y="210" width="256" height="22" fill={`url(#${clipId}-stripe)`} />
                  <path d="M12 210H268" stroke="#111" strokeWidth="4" />
                </>
              ) : null}
              {variant === "polkadot"
                ? DOTS.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5.5" fill={colors.flap} stroke="#111" strokeWidth="2" />)
                : null}
            </g>
            <path d="M20 221 105 163M260 221 175 163" stroke="#111" strokeWidth="4" strokeLinecap="round" />
            <path d={POCKET} fill="none" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
            <g className="sg-env__flap">
              <path d="M20 106 140 186 260 106" fill={colors.flap} stroke="#111" strokeWidth="5" strokeLinejoin="round" />
              <g className="sg-env__seal">
                <circle cx="140" cy="186" r="24" fill={colors.seal} stroke="#111" strokeWidth="4" />
                {variant === "surat" ? (
                  <polygon points={STAR} fill="var(--special-surface, #FFF4E0)" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
                ) : (
                  <path
                    transform="translate(0 60)"
                    d={HEART}
                    fill="var(--special-surface, #FFF4E0)"
                    stroke="#111"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            </g>
          </svg>
        </span>

        {phase !== "idle" ? (
          <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[79%] block size-0">
            {SPARKS.map((spark, index) => (
              <span
                key={index}
                className={`sg-env__spark absolute -left-1.5 -top-1.5 size-3 rounded-full border-2 border-ink ${
                  SPARK_COLORS[index % SPARK_COLORS.length]
                }`}
                style={
                  {
                    "--dx": `${spark.dx}px`,
                    "--dy": `${spark.dy}px`,
                    animationDelay: `${(index % 3) * 30}ms`,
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
