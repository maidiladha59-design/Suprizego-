"use client";

import { useId, useState } from "react";
import { Confetti, GameShell, NextButton } from "./game-ui";

const N = 3;

const shuffled = () => {
  const list = Array.from({ length: N * N }, (_, i) => i);
  // geser memutar acak (algoritma Sattolo): tidak ada keping yang mulai di tempatnya
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * i);
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
};

/** Bentuk keping 100x100. Sisi bertetangga saling mengunci: satu menonjol, satu cekung. */
function piecePath(piece: number) {
  const r = Math.floor(piece / N);
  const c = piece % N;
  const sign = (a: number, b: number) => ((a + b) % 2 ? 1 : -1);
  const top = r === 0 ? 0 : -sign(r - 1, c);
  const right = c === N - 1 ? 0 : sign(r, c + 1);
  const bottom = r === N - 1 ? 0 : sign(r, c);
  const left = c === 0 ? 0 : -sign(r, c);

  const edge = (x: number, y: number, dx: number, dy: number, s: number) => {
    // arah keluar = tegak lurus arah jalan (searah jarum jam)
    const at = (t: number, k: number) => `${x + dx * t + dy * k * s} ${y + dy * t - dx * k * s}`;
    if (!s) return `L ${at(100, 0)}`;
    return `L ${at(36, 0)} C ${at(46, 0)} ${at(28, 22)} ${at(50, 22)} C ${at(72, 22)} ${at(54, 0)} ${at(64, 0)} L ${at(100, 0)}`;
  };

  return `M 0 0 ${edge(0, 0, 1, 0, top)} ${edge(100, 0, 0, 1, right)} ${edge(100, 100, -1, 0, bottom)} ${edge(0, 100, 0, -1, left)} Z`;
}

export function JigsawGame({
  urls,
  gameNumber,
  totalGames,
  isLast,
  onAdvance,
  onSkip,
}: {
  urls: string[];
  gameNumber: number;
  totalGames: number;
  isLast: boolean;
  onAdvance: () => void;
  onSkip: () => void;
}) {
  const id = useId().replace(/:/g, "");
  const [photo, setPhoto] = useState(0);
  const [order, setOrder] = useState(shuffled);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const right = order.filter((piece, slot) => piece === slot).length;
  const done = right === N * N;
  const url = urls[photo] ?? "";

  function choose(slot: number) {
    if (done || order[slot] === slot) return;
    if (selected === null || selected === slot) {
      setSelected(selected === slot ? null : slot);
      return;
    }
    const next = [...order];
    [next[selected], next[slot]] = [next[slot]!, next[selected]!];
    setOrder(next);
    setSelected(null);
    setMoves(moves + 1);
  }

  return (
    <GameShell
      gameNumber={gameNumber}
      totalGames={totalGames}
      title="Puzzle Kenangan"
      subtitle={`Ketuk dua keping untuk tukar · ${right}/9 pas · ${moves} langkah`}
      onSkip={onSkip}
      showSkip={!done}
    >
      <div className="relative rounded-2xl border-[3px] border-ink bg-paper p-3 shadow-[4px_4px_0_0_#111]">
        {done ? <Confetti /> : null}
        <div className="grid aspect-square grid-cols-3">
          {order.map((piece, slot) => (
            <button
              key={piece}
              type="button"
              onClick={() => choose(slot)}
              aria-label={`Keping di posisi ${slot + 1}`}
              aria-pressed={selected === slot}
              className={`relative transition-transform duration-200 focus-visible:outline-3 focus-visible:outline-ink ${selected === slot ? "z-10 scale-110" : ""}`}
            >
              <svg viewBox="-24 -24 148 148" className="pointer-events-none absolute -left-[24%] -top-[24%] h-[148%] w-[148%] overflow-visible">
                <clipPath id={`${id}-${piece}`}>
                  <path d={piecePath(piece)} />
                </clipPath>
                <image
                  href={url}
                  x={-(piece % N) * 100}
                  y={-Math.floor(piece / N) * 100}
                  width={N * 100}
                  height={N * 100}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${id}-${piece})`}
                />
                <path
                  d={piecePath(piece)}
                  fill="none"
                  stroke={selected === slot ? "#b6f22e" : done ? "transparent" : piece === slot ? "#fff4e0" : "#111"}
                  strokeWidth={selected === slot ? 7 : 3}
                />
              </svg>
            </button>
          ))}
        </div>
        {done ? (
          <>
            <p className="mt-3 text-center font-display text-xl uppercase">Kenangannya utuh lagi!</p>
            <NextButton onClick={onAdvance} dark>
              {isLast ? "Lanjut" : "Game berikutnya"}
            </NextButton>
          </>
        ) : (
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="text-[11px] font-bold">Contoh:</span>
            {urls.map((u, i) => (
              <button
                key={u}
                type="button"
                aria-label={`Pakai foto ${i + 1}`}
                aria-pressed={i === photo}
                onClick={() => {
                  setPhoto(i);
                  setOrder(shuffled());
                  setSelected(null);
                  setMoves(0);
                }}
                className={`size-11 overflow-hidden rounded-lg border-[3px] border-ink ${i === photo ? "shadow-[0_0_0_3px_#b6f22e]" : "opacity-60"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- URL bertanda tangan */}
                <img src={u} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </GameShell>
  );
}
