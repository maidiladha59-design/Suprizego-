"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { playSfx } from "@/lib/sfx";

type Phase = "idle" | "cracking" | "opening";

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

const CRACK_MS = 450;
const OPEN_MS = 1050;

type OpeningEnvelopeProps = {
  onTap?: () => void;
  onOpened: () => void;
  idleCaption?: string;
  captionClassName?: string;
  floatClassName?: string;
  className?: string;
};

export function OpeningEnvelope({
  onTap,
  onOpened,
  idleCaption = "Ketuk amplopnya",
  captionClassName = "mt-6 text-base font-bold",
  floatClassName = "animate-float-soft",
  className = "",
}: OpeningEnvelopeProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id: number) => window.clearTimeout(id));
  }, []);

  function open() {
    if (phase !== "idle") return;
    onTap?.();
    playSfx("envelope");

    if ("vibrate" in navigator) navigator.vibrate(30);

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

  return (
    <>
      <button
        type="button"
        onClick={open}
        data-sfx="own"
        disabled={phase !== "idle"}
        aria-label="Ketuk amplop untuk membuka"
        className={`group relative mx-auto block w-full max-w-[288px] rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${className}`}
      >
        <span
          className={`block transition-transform duration-200 ${
            phase === "idle"
              ? `${floatClassName} group-hover:scale-[1.03] group-active:scale-[0.98]`
              : ""
          }`}
        >
          <svg viewBox="0 0 280 252" aria-hidden="true" data-phase={phase} className="sg-env h-auto w-full overflow-visible">
            <ellipse cx="140" cy="242" rx="104" ry="7" fill="#111" opacity="0.16" />
            <path className="sg-env__flap-open" d="M18 102 129 33Q140 26 151 33L262 102Z" fill="var(--special-accent-soft, #B6F22E)" stroke="#111" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="18" y="96" width="244" height="132" rx="14" fill="var(--special-accent, #FF6A3D)" stroke="#111" strokeWidth="3.5" />
            <g className="sg-env__card">
              <rect x="40" y="108" width="200" height="114" rx="10" fill="var(--special-surface, #FFF4E0)" stroke="#111" strokeWidth="3" />
              <rect x="49" y="117" width="182" height="96" rx="5" fill="none" stroke="#111" strokeOpacity="0.2" strokeWidth="1.5" />
              <path d="M140 148C128 140 126 134 130 130C134 126 139 128 140 132C141 128 146 126 150 130C154 134 152 140 140 148Z" fill="var(--special-accent, #FF8FB8)" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
              <path d="M82 166h116M100 180h80" stroke="#111" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
            </g>
            <path d="M18 106 140 184 262 106V214Q262 228 248 228H32Q18 228 18 214Z" fill="var(--special-accent, #FF6A3D)" stroke="#111" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M23 223 112 166M257 223 168 166" stroke="#111" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
            <g className="sg-env__flap">
              <path d="M19 101Q18 97 30 97H250Q262 97 261 101L151 179Q140 187 129 179Z" fill="var(--special-accent-soft, #B6F22E)" stroke="#111" strokeWidth="3.5" strokeLinejoin="round" />
              <g className="sg-env__seal">
                <circle cx="140" cy="180" r="25" fill="#E5484D" stroke="#111" strokeWidth="3.5" />
                <circle cx="140" cy="180" r="18" fill="none" stroke="#FFF4E0" strokeOpacity="0.55" strokeWidth="1.5" />
                <path d="M140 190C128 182 126 176 130 172C134 168 139 170 140 174C141 170 146 168 150 172C154 176 152 182 140 190Z" fill="#FFF4E0" />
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
                className={`sg-env__spark absolute -left-1.5 -top-1.5 size-3 rounded-full border-2 border-ink ${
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