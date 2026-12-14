"use client";

import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";

export type GameViewProps = {
  gameNumber: number;
  totalGames: number;
  recipientName: string;
  senderName: string | null;
  isLast: boolean;
  onAdvance: () => void;
  onSkip: () => void;
  /** Laporkan hasil singkat permainan untuk dicetak di kartu kenangan. */
  onReport?: (label: string) => void;
  embedded?: boolean;
};

export function senderLabel(senderName: string | null) {
  return senderName?.trim() || "pembuat halaman";
}

export function recipientLabel(recipientName: string) {
  return recipientName.trim() || "Kamu";
}

export function GameShell({
  gameNumber,
  totalGames,
  title,
  subtitle,
  children,
  onSkip,
  showSkip = true,
  embedded = false,
}: {
  gameNumber: number;
  totalGames: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  onSkip: () => void;
  showSkip?: boolean;
  embedded?: boolean;
}) {
  return (
    <div
      className={
        embedded
          ? "text-ink"
          : "rounded-[26px] border-4 border-ink bg-candy p-5 text-ink shadow-hard-lg sm:p-6"
      }
    >
      <div className="text-center">
        <span className="sticker inline-block bg-tangerine px-3 py-1 text-[10px] uppercase leading-4">
          Main Berdua · {gameNumber}/{totalGames}
        </span>
        <h2 className="mt-3 font-display text-2xl uppercase leading-7 sm:text-3xl sm:leading-8">
          {title}
        </h2>
        <p className="mt-1 text-[12px] font-bold leading-4">{subtitle}</p>
      </div>

      <div className="mt-4">{children}</div>

      {showSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="mx-auto mt-4 block border-b border-ink/70 text-[12px] font-bold leading-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          lewati permainan ini
        </button>
      ) : null}
    </div>
  );
}

export function NextButton({
  onClick,
  children,
  dark = false,
}: {
  onClick: () => void;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`sg-shine mt-4 h-14 w-full rounded-2xl border-[3px] border-ink px-4 font-display text-xs uppercase leading-4 tracking-[0.02em] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink active:translate-y-1 active:shadow-none ${
        dark
          ? "bg-ink text-cream shadow-[4px_4px_0_0_#B6F22E]"
          : "bg-lime text-ink shadow-[4px_4px_0_0_#111]"
      }`}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {children}
        <ArrowRightIcon className="size-4" />
      </span>
    </button>
  );
}

export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute left-[12%] top-[18%] size-2 rotate-12 rounded-full bg-tangerine" />
      <span className="absolute right-[14%] top-[12%] size-3 -rotate-12 rounded-sm bg-lime" />
      <span className="absolute bottom-[16%] left-[18%] size-2 -rotate-6 rounded-sm bg-candy" />
      <span className="absolute bottom-[20%] right-[12%] size-2 rotate-45 rounded-full bg-ink" />
      <span className="absolute left-[48%] top-[8%] h-3 w-1 -rotate-12 rounded-full bg-sun" />
    </div>
  );
}
