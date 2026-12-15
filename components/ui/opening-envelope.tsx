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
  idleCaption = "(ketuk amplopnya)",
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
          <svg
            viewBox="0 0 280 240"
            aria-hidden="true"
            data-phase={phase}
            className="sg-env h-auto w-full overflow-visible drop-shadow-[6px_6px_0_#111]"
          >
            <path
              className="sg-env__flap-open"
              d="M20 106 140 30 260 106"
              fill="var(--special-accent-soft, #B6F22E)"
              stroke="#111"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <rect
              x="16"
              y="96"
              width="248"
              height="132"
              rx="12"
              fill="var(--special-accent, #FF6A3D)"
              stroke="#111"
              strokeWidth="5"
            />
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
            <path
              d="M16 108 140 190 264 108V216Q264 228 252 228H28Q16 228 16 216Z"
              fill="var(--special-accent, #FF6A3D)"
              stroke="#111"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M20 221 105 163M260 221 175 163"
              stroke="#111"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <g className="sg-env__flap">
              <path
                d="M20 106 140 186 260 106"
                fill="var(--special-accent-soft, #B6F22E)"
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