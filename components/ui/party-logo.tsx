import type { CSSProperties, ReactNode } from "react";
import { Logo } from "@/components/Logo";

/**
 * Logo amplop yang hidup: berjoget, berdetak, dan dikelilingi hati, konfeti,
 * kilau, serta not musik. Semua dekorasi hanya hiasan (aria-hidden) dan mati
 * otomatis kalau perangkat meminta gerak dikurangi.
 *
 * - love  : hati naik terus, logo bergoyang + mata hati berdetak
 * - party : joget penuh, cincin disko, ledakan konfeti, kilau, not musik
 * - calm  : melayang pelan, satu-dua hati lembut (untuk jawaban "nggak")
 */
export type PartyMode = "love" | "party" | "calm";

type Decor = Record<string, string | number>;

const HEARTS: Decor[] = [
  { x: 6, dx: -34, delay: 0, dur: 2.6, size: 20, color: "#FF8FB8", rot: -24 },
  { x: 46, dx: 4, delay: 0.45, dur: 2.9, size: 26, color: "#FF4D8D", rot: 12 },
  { x: 88, dx: 36, delay: 0.9, dur: 2.5, size: 18, color: "#FF8FB8", rot: 28 },
  { x: 24, dx: -52, delay: 1.35, dur: 3.1, size: 15, color: "#FF6A3D", rot: -16 },
  { x: 68, dx: 50, delay: 1.8, dur: 2.8, size: 22, color: "#FF4D8D", rot: 20 },
  { x: 36, dx: -14, delay: 2.2, dur: 3.2, size: 14, color: "#FFCA3A", rot: 8 },
  { x: 58, dx: 20, delay: 2.6, dur: 2.7, size: 17, color: "#FF8FB8", rot: -10 },
];

const CALM_HEARTS: Decor[] = [
  { x: 28, dx: -18, delay: 0.2, dur: 4.2, size: 16, color: "#FF8FB8", rot: -12 },
  { x: 68, dx: 18, delay: 2.2, dur: 4.6, size: 14, color: "#FF8FB8", rot: 12 },
];

const CONFETTI_COLORS = ["#B6F22E", "#FF8FB8", "#FFCA3A", "#5ECBFF", "#FF6A3D"];
const PIECES: Decor[] = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
  const reach = 74 + (i % 3) * 22;
  return {
    dx: Math.round(Math.cos(angle) * reach),
    dy: Math.round(Math.sin(angle) * reach * 0.85),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? "#B6F22E",
    rot: (i % 2 ? 1 : -1) * (180 + i * 40),
    delay: (i % 4) * 0.04,
    round: i % 3 === 0 ? 1 : 0,
  };
});

const SPARKLES: Decor[] = [
  { x: -14, y: 6, size: 22, delay: 0 },
  { x: 100, y: 0, size: 26, delay: 0.5 },
  { x: -6, y: 78, size: 16, delay: 1.0 },
  { x: 104, y: 72, size: 18, delay: 0.25 },
];

const NOTES: Decor[] = [
  { x: -22, delay: 0, dur: 2.8, color: "#FF8FB8", dx: -26 },
  { x: 100, delay: 0.9, dur: 3.1, color: "#B6F22E", dx: 30 },
  { x: 48, delay: 1.7, dur: 3.4, color: "#FFCA3A", dx: -8 },
];

const UNITS: Record<string, string> = { x: "%", y: "%", dx: "px", dy: "px", size: "px", rot: "deg", delay: "s", dur: "s" };

function vars(values: Decor): CSSProperties {
  const style: Record<string, string | number> = {};
  for (const key of Object.keys(values)) {
    const value = values[key];
    if (value === undefined) continue;
    style[`--${key}`] = typeof value === "number" ? `${value}${UNITS[key] ?? ""}` : value;
  }
  return style as CSSProperties;
}

function HeartShape() {
  return (
    <svg viewBox="0 0 24 24" className="block size-full" focusable="false">
      <path
        d="M12 21s-7.4-4.6-9.5-9.2C1 8.4 3 5 6.4 5c2.1 0 3.5 1.1 5.6 3.3C14.1 6.1 15.5 5 17.6 5 21 5 23 8.4 21.5 11.8 19.4 16.4 12 21 12 21Z"
        fill="currentColor"
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M6.2 9.2c.5-1.2 1.5-1.7 2.5-1.5" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SparkleShape() {
  return (
    <svg viewBox="0 0 24 24" className="block size-full" focusable="false">
      <path
        d="M12 1.5 14.6 9.4 22.5 12 14.6 14.6 12 22.5 9.4 14.6 1.5 12 9.4 9.4Z"
        fill="#FFCA3A"
        stroke="#111"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NoteShape({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="block size-full" focusable="false">
      <path d="M9 17V5l11-2v12" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="17.5" r="3.3" fill={color} stroke="#111" strokeWidth="2" />
      <circle cx="17" cy="15.5" r="3.3" fill={color} stroke="#111" strokeWidth="2" />
    </svg>
  );
}

export function PartyLogo({
  size = 96,
  mode = "love",
  className = "",
  children,
}: {
  size?: number;
  mode?: PartyMode;
  className?: string;
  /** Gambar maskot sendiri. Kosong = logo SuprizeGo bermata hati. */
  children?: ReactNode;
}) {
  const hearts = mode === "calm" ? CALM_HEARTS : HEARTS;

  return (
    <div
      aria-hidden="true"
      className={`sg-pl sg-pl--${mode} relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {mode === "party" ? (
        <>
          <span className="sg-pl__ring" />
          <span className="sg-pl__ring sg-pl__ring--2" />
        </>
      ) : null}

      <span className="sg-pl__decor">
        {hearts.map((heart, i) => (
          <span key={`h${i}`} className="sg-pl__heart" style={{ ...vars(heart), color: String(heart.color) }}>
            <HeartShape />
          </span>
        ))}

        {mode === "party"
          ? PIECES.map((piece, i) => (
              <span
                key={`c${i}`}
                className={`sg-pl__piece ${piece.round ? "rounded-full" : "rounded-[2px]"}`}
                style={{ ...vars(piece), backgroundColor: String(piece.color) }}
              />
            ))
          : null}

        {mode === "party"
          ? SPARKLES.map((sparkle, i) => (
              <span key={`s${i}`} className="sg-pl__sparkle" style={vars(sparkle)}>
                <SparkleShape />
              </span>
            ))
          : null}

        {mode === "party"
          ? NOTES.map((note, i) => (
              <span key={`n${i}`} className="sg-pl__note" style={vars(note)}>
                <NoteShape color={String(note.color)} />
              </span>
            ))
          : null}
      </span>

      <span className="sg-pl__body">
        {children ?? <Logo size={size} animated={mode === "calm"} love={mode !== "calm"} />}
      </span>
    </div>
  );
}
