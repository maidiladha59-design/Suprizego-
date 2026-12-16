import type { ReactNode } from "react";
import { LogoInteractive } from "@/components/logo-interactive";

type LogoSize = "sm" | "md" | "lg" | number;

type LogoProps = {
  size?: LogoSize;
  animated?: boolean;
  /** Mata berbentuk hati yang berdetak, untuk momen penuh cinta. */
  love?: boolean;
  /** Lambang merek yang bersih (tanpa wajah dan kilau): header, favicon, gambar share. */
  mark?: boolean;
  className?: string;
};

const LOGO_SIZES = {
  sm: 32,
  md: 36,
  lg: 48,
} as const;

const INK = "#111111";
const HEART_D = "M0 3.4C-4.4 .7-3.9-3.3-1.7-3.3-.6-3.3 0-2.6 0-2.2 0-2.6.6-3.3 1.7-3.3 3.9-3.3 4.4 .7 0 3.4Z";
const VIEW_BOX = "-2 -7 72 72";

/**
 * Amplop "Go": hijau, miring melesat dengan garis kecepatan.
 * mark   = lambang merek bersih (segel hati)
 * mascot = tutup amplop dangkal supaya ada ruang untuk wajah (children)
 */
function GoEnvelope({ variant, children }: { variant: "mark" | "mascot"; children?: ReactNode }) {
  return (
    <g className="sg-logo__mascot">
      <path className="sg-logo__speed" d="M1 22h10M-1 30h13M2 38h9" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      <g transform="translate(6 -1) rotate(-9 32 32)">
        <rect className="sg-logo__shadow" x="8" y="16" width="54" height="38" rx="6" fill={INK} />
        <rect x="5" y="13" width="54" height="38" rx="6" fill="#B6F22E" stroke={INK} strokeWidth="3" />
        {variant === "mark" ? (
          <>
            <path d="M7 47 24 31M57 47 40 31" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M5.8 14.6 32 36 58.2 14.6Z" fill="#FF8FB8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="32" cy="36" r="7.5" fill="#FF4D8D" stroke={INK} strokeWidth="2.6" />
            <path transform="translate(32 36.6)" d={HEART_D} fill="#FFF4E0" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path className="sg-logo__flap" d="M5.8 14.6 32 30 58.2 14.6Z" fill="#FF8FB8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path transform="translate(32 21.4) scale(1.1)" d={HEART_D} fill="#FF4D8D" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
            <g transform="translate(2 .75) scale(1.25)">{children}</g>
          </>
        )}
      </g>
      <path
        className="sg-logo__spark"
        transform="translate(61 9)"
        d="M0-5 1.5-1.5 5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5Z"
        fill="#FFCA3A"
        stroke={INK}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function Logo({ size = "md", animated = true, love = false, mark = false, className = "" }: LogoProps) {
  const dimension = typeof size === "number" ? size : LOGO_SIZES[size];

  if (mark) {
    return (
      <span
        aria-hidden="true"
        className={`sg-logo inline-flex shrink-0 ${className}`}
        data-animated="false"
        data-logo="suprizego"
        style={{ width: dimension, height: dimension }}
      >
        <svg focusable="false" height="100%" viewBox={VIEW_BOX} width="100%">
          <GoEnvelope variant="mark" />
        </svg>
      </span>
    );
  }

  const artwork = (
    <svg focusable="false" height="100%" viewBox={VIEW_BOX} width="100%">
      <GoEnvelope variant="mascot">
          {love ? (
            <g className="sg-logo__expression sg-logo__expression--love" opacity="1">
              {[20, 28].map((cx) => (
                <g key={cx} className="sg-heart-eye">
                  <path
                    transform={`translate(${cx} 28.4) scale(0.9)`}
                    d="M0 3.4C-4.4 .7-3.9-3.3-1.7-3.3-.6-3.3 0-2.6 0-2.2 0-2.6.6-3.3 1.7-3.3 3.9-3.3 4.4 .7 0 3.4Z"
                    fill="#FF4D8D"
                    stroke="#111111"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
              <circle cx="16.2" cy="32.4" r="1.7" fill="#FF8FB8" opacity="0.9" />
              <circle cx="31.8" cy="32.4" r="1.7" fill="#FF8FB8" opacity="0.9" />
              <path
                d="M21 32.6c1.6 3 4.4 3 6 0Z"
                fill="#FFF4E0"
                stroke="#111111"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : (
          <g className="sg-logo__expression sg-logo__expression--smile" opacity="1">
            <circle cx="20" cy="29" r="1.8" fill="#111111" />
            <circle cx="28" cy="29" r="1.8" fill="#111111" />
            <path
              d="M21 33.2c1.6 2.1 4.4 2.1 6 0"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          )}
          {animated && (
            <>
          <g className="sg-logo__expression sg-logo__expression--happy" opacity="0">
            <circle cx="17.2" cy="31.5" r="2" fill="#FF8FB8" />
            <circle cx="30.8" cy="31.5" r="2" fill="#FF8FB8" />
            <path
              d="m17.8 29.7 2.2-2.1 2.2 2.1M25.8 29.7l2.2-2.1 2.2 2.1"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M21 32.8c1.6 2.8 4.4 2.8 6 0"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          <g className="sg-logo__expression sg-logo__expression--surprised" opacity="0">
            <circle cx="20" cy="29" r="2.6" fill="#111111" />
            <circle cx="28" cy="29" r="2.6" fill="#111111" />
            <circle
              cx="24"
              cy="34"
              r="2.2"
              fill="#FFF4E0"
              stroke="#111111"
              strokeWidth="1.8"
            />
          </g>
          <g className="sg-logo__expression sg-logo__expression--wink" opacity="0">
            <circle cx="20" cy="29" r="1.8" fill="#111111" />
            <path
              d="M25.8 29.2q2.2 2.1 4.4 0"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M21.3 33.2c1.5 1.8 4.1 1.9 5.6 0"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          <g className="sg-logo__expression sg-logo__expression--mischievous" opacity="0">
            <path
              d="m17.5 26.4 4.6 1.5M25.9 27.9l4.6-1.7"
              fill="none"
              stroke="#111111"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="20" cy="29.7" r="1.6" fill="#111111" />
            <path
              d="M26 29.7h4.1"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M21.5 33.5c1.8 2 4.1 1.6 5.6-0.9"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
            </>
          )}
      </GoEnvelope>
    </svg>
  );

  if (animated) {
    return (
      <LogoInteractive className={className} dimension={dimension}>
        {artwork}
      </LogoInteractive>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`sg-logo inline-flex shrink-0 ${className}`}
      data-animated="false"
      data-logo="suprizego"
      style={{ width: dimension, height: dimension }}
    >
      {artwork}
    </span>
  );
}
