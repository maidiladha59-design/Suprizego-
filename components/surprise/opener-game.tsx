"use client";

import { useState } from "react";
import { playSfx } from "@/lib/sfx";

/** Titik bintang membentuk hati, urut searah jarum jam (viewBox 200 x 190). */
const STARS = [[100, 55], [138, 25], [178, 52], [165, 105], [100, 165], [35, 105], [22, 52], [62, 25]] as const;
const WORD = ["AKU", "PUNYA", "RAHASIA", "BUAT", "KAMU"];
const COLORS = ["bg-pink", "bg-lime", "bg-sun", "bg-paper", "bg-candy"];

type Props = {
  kind: "bintang" | "balon";
  recipient: string;
  t: (text: string) => string;
  onTap: () => void;
  onDone: () => void;
};

export function OpenerGame({ kind, recipient, t, onTap, onDone }: Props) {
  const [count, setCount] = useState(0);
  const total = kind === "bintang" ? STARS.length : WORD.length;
  const done = count === total;

  function hit(index: number) {
    if (index !== count) return;
    if (count === 0) onTap();
    playSfx("tap");
    if ("vibrate" in navigator) navigator.vibrate(30);
    setCount(count + 1);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto text-center">
      <span className="sticker -rotate-2 bg-lime px-3 py-1.5 text-[11px] text-ink">{t("Ada titipan buat…")}</span>
      <h1 data-no-translate className="mt-4 max-w-full break-words font-display text-4xl uppercase">{recipient}</h1>
      <p className="mt-3 text-sm font-bold">
        {kind === "bintang" ? t("Ketuk bintang 1 sampai 8 secara berurutan") : t("Pecahkan balon sesuai nomor")}
      </p>

      {kind === "bintang" ? (
        <div className="relative mt-4 aspect-[200/190] w-full max-w-[280px] shrink-0 rounded-3xl border-4 border-ink bg-ink">
          <svg viewBox="0 0 200 190" aria-hidden="true" className="absolute inset-0 size-full">
            <polyline
              points={[...STARS.slice(0, count), ...(done ? [STARS[0]] : [])].map((p) => p.join(",")).join(" ")}
              fill={done ? "#FF8FB8" : "none"}
              stroke="#FFD84D"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          {STARS.map(([x, y], i) => (
            <button
              key={i}
              type="button"
              onClick={() => hit(i)}
              aria-label={`Bintang ${i + 1}`}
              className={`absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink text-sm font-bold text-ink ${i < count ? "bg-sun" : "bg-paper"} ${i === count ? "animate-pulse" : ""}`}
              style={{ left: `${x / 2}%`, top: `${y / 1.9}%` }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-5 flex max-w-[280px] flex-wrap justify-center gap-3">
          {[2, 0, 4, 1, 3].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => hit(i)}
              className={`flex h-24 w-20 animate-float-soft items-center justify-center rounded-[50%] border-4 border-ink font-display text-ink shadow-[4px_4px_0_#111] ${i < count ? "bg-paper text-xs" : `${COLORS[i]} text-2xl`}`}
              style={{ animationDelay: `${i * -0.5}s` }}
            >
              {i < count ? t(WORD[i] ?? "") : i + 1}
            </button>
          ))}
        </div>
      )}

      {done ? (
        <button type="button" onClick={onDone} className="nb-btn mt-5 bg-lime px-5 py-3 text-ink">
          {t("Buka suratnya")}
        </button>
      ) : (
        <p className="mt-4 text-xs font-bold" role="status">{count}/{total}</p>
      )}
    </div>
  );
}
