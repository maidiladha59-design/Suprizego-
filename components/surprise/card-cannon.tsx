"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Side = "left" | "right";
type Piece = {
  id: number;
  dx: number;
  dy: number;
  fall: number;
  rot: number;
  color: string;
  w: number;
  h: number;
  round: boolean;
  delay: number;
};
type Shot = { id: number; side: Side; pieces: Piece[] };

const COLORS = ["#ff8fb8", "#ffca3a", "#b6f22e", "#5ecbff", "#ff6a3d", "#ffffff"];

/** Menyimpan tembakan konfeti yang sedang terbang. Panggil fire() dari event klik. */
export function useCannons() {
  const [shots, setShots] = useState<Shot[]>([]);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  function fire(side: Side, count = 22) {
    const id = nextId.current++;
    const lean = side === "left" ? 0.38 : -0.38;
    const pieces: Piece[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.random() - 0.5) * 1.1 + lean;
      const power = 120 + Math.random() * 170;
      return {
        id: i,
        dx: Math.sin(angle) * power,
        dy: -Math.cos(angle) * power,
        fall: 70 + Math.random() * 90,
        rot: (Math.random() - 0.5) * 720,
        color: COLORS[i % COLORS.length]!,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        round: i % 4 === 0,
        delay: Math.random() * 0.08,
      };
    });
    setShots((list) => [...list.slice(-5), { id, side, pieces }]);
    timers.current.push(
      window.setTimeout(() => setShots((list) => list.filter((s) => s.id !== id)), 1600),
    );
  }

  return { shots, fire };
}

function CannonArt({ flip }: { flip: boolean }) {
  return (
    <svg viewBox="0 0 56 56" className="size-full" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <g transform="rotate(18 28 50)">
        <path d="M22 50 16 16h24l-6 34Z" fill="#ff6a3d" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
        <path d="m20.6 38 .9 5h13l.9-5ZM18.6 25l.8 5h17.2l.8-5Z" fill="#ffca3a" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="28" cy="16" rx="12" ry="4" fill="#fff4e0" stroke="#111" strokeWidth="3" />
      </g>
      <circle cx="26" cy="51" r="4.5" fill="#b6f22e" stroke="#111" strokeWidth="3" />
    </svg>
  );
}

/** Dua meriam konfeti di kiri dan kanan. Pembuat tembakan: useCannons().fire. */
export function CardCannons({ shots }: { shots: Shot[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-10 flex h-14 shrink-0 justify-between px-2">
      {(["left", "right"] as const).map((side) => {
        const mine = shots.filter((s) => s.side === side);
        const last = mine[mine.length - 1]?.id ?? 0;
        return (
          <div key={side} className="relative size-14">
            <div key={last} className={`size-full ${last ? "sg-cannon-recoil" : ""}`}>
              <CannonArt flip={side === "right"} />
            </div>
            {mine.map((shot) =>
              shot.pieces.map((p) => (
                <span
                  key={`${shot.id}-${p.id}`}
                  className="sg-shot absolute"
                  style={
                    {
                      left: side === "left" ? "68%" : "32%",
                      top: "32%",
                      width: p.w,
                      height: p.h,
                      background: p.color,
                      borderRadius: p.round ? "9999px" : "2px",
                      border: "1.5px solid #111",
                      animationDelay: `${p.delay}s`,
                      "--dx": `${p.dx}px`,
                      "--dy": `${p.dy}px`,
                      "--fall": `${p.fall}px`,
                      "--rot": `${p.rot}deg`,
                    } as CSSProperties
                  }
                />
              )),
            )}
          </div>
        );
      })}
    </div>
  );
}
