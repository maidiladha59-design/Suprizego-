"use client";

import { useRef, useState } from "react";
import { sfx } from "@/lib/scene-sound";

/** Pertanyaan besar bergaya game: geser hati ke jawabanmu. Kiri = belum/tidak, kanan = mau. */
type Props = {
  recipient: string;
  question: string;
  dateLabel: string | null;
  yesLabel: string;
  noLabel: string;
  hint: string;
  onAnswer: (side: "yes" | "no") => void;
};

const PLUM = "#2A1B3D";

export function SceneQuestion({ recipient, question, dateLabel, yesLabel, noLabel, hint, onAnswer }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0.5);
  const drag = useRef(false);
  const done = useRef(false);
  const lastTick = useRef(5);

  function move(clientX: number) {
    const box = track.current?.getBoundingClientRect();
    if (!box || done.current) return;
    const v = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
    setP(v);
    const tick = Math.round(v * 10);
    if (tick !== lastTick.current) {
      lastTick.current = tick;
      sfx("tick", tick);
    }
  }

  function release() {
    drag.current = false;
    if (done.current) return;
    if (p > 0.88 || p < 0.12) {
      done.current = true;
      setP(p > 0.5 ? 1 : 0);
      sfx("snip");
      window.setTimeout(() => onAnswer(p > 0.5 ? "yes" : "no"), 450);
    } else setP(0.5);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-6 font-mono"
      style={{ background: "linear-gradient(#2b1a3f,#170f22)" }}>
      <div className="w-full max-w-[420px] border-4 border-[#FF9DB8] bg-[#FFEFD8] p-1 shadow-[0_0_0_4px_#2A1B3D]">
        <div className="border-4 px-4 py-6 text-center" style={{ borderColor: PLUM }}>
          <svg viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true" className="mx-auto h-10" fill="#EC4D78">
            {["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].flatMap((row, y) =>
              [...row].map((bit, x) => (bit === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
            )}
          </svg>
          <p data-no-translate className="mt-3 text-sm font-bold" style={{ color: "#7a3f5c" }}>{recipient}</p>
          <h2 className="mt-3 break-words font-display text-[1.6rem] uppercase leading-[1.05]" style={{ color: PLUM }}>{question}</h2>
          {dateLabel ? <p className="mt-2 text-[11px] font-bold" style={{ color: PLUM }}>{dateLabel}</p> : null}
          <div
            ref={track}
            onPointerDown={(e) => {
              drag.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // abaikan
              }
              move(e.clientX);
            }}
            onPointerMove={(e) => drag.current && move(e.clientX)}
            onPointerUp={release}
            onPointerCancel={release}
            style={{ touchAction: "none", borderColor: PLUM }}
            className="relative mt-6 flex h-[60px] w-full items-center justify-between overflow-hidden border-4 bg-[#E6D0C6] px-3 text-sm font-bold"
          >
            <span className="absolute inset-y-0 right-0 bg-[#A8E88F]" style={{ left: `${p * 100}%` }} />
            <span className="relative z-10" style={{ color: PLUM }}>{noLabel}</span>
            <span className="relative z-10" style={{ color: PLUM }}>{yesLabel}</span>
            <span
              className="absolute top-1 flex h-[44px] w-[52px] items-center justify-center border-4 bg-[#FF7A93]"
              style={{ left: `calc(${p * 100}% - ${p * 52}px)`, borderColor: PLUM }}
            >
              <svg viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true" className="h-6" fill="#FFF4E0">
                {["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].flatMap((row, y) =>
                  [...row].map((bit, x) => (bit === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
                )}
              </svg>
            </span>
          </div>
          <p className="mt-4 text-xs font-bold" style={{ color: PLUM }}>{hint}</p>
        </div>
      </div>
    </div>
  );
}
