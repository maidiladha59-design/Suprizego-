"use client";

import type { ReactNode } from "react";
import {
  OpeningEnvelope,
  pickEnvelope,
  type EnvelopePalette,
  type EnvelopeVariant,
} from "@/components/ui/opening-envelope";

type EnvelopePageProps = {
  kicker: string;
  recipient: string;
  /** Ikon dan teks pembuka Hari Spesial (opsional). */
  extra?: ReactNode;
  idleCaption: string;
  onTap?: () => void;
  onOpened: () => void;
  /** Kata kunci untuk memilih desain amplop yang tetap. */
  seed?: string;
  /** Warna latar layar, supaya amplop tidak sewarna dengan latarnya. */
  screenColor?: string;
  /** Hari Spesial: pakai warna tema. */
  themed?: boolean;
  palette?: EnvelopePalette;
  variant?: EnvelopeVariant;
  floatClassName?: string;
  compact?: boolean;
};

/**
 * Halaman amplop utama. Dipakai oleh pembaca, pratinjau, dan demo supaya
 * tampilan, warna, dan efek buka amplop selalu sama dan terawat di satu tempat.
 * Selalu tampil dalam warna siang, terpisah dari Chat Malam.
 */
export function EnvelopePage({
  kicker,
  recipient,
  extra,
  idleCaption,
  onTap,
  onOpened,
  seed = recipient,
  screenColor,
  themed = false,
  palette,
  variant,
  floatClassName,
  compact = false,
}: EnvelopePageProps) {
  const picked = pickEnvelope(seed, screenColor);
  return (
    <div
      data-envelope-page
      className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-1 pb-2 text-center [justify-content:safe_center]"
    >
      <span className="sticker -rotate-2 bg-lime px-3 py-1.5 text-[11px] text-ink">{kicker}</span>
      <h1 className="mt-5 max-w-full break-words font-display text-5xl uppercase leading-[0.95] tracking-[-0.03em]">
        {recipient}
      </h1>
      {extra}
      <OpeningEnvelope
        className={themed || compact ? "mt-5" : "mt-7"}
        captionClassName={`${themed ? "mt-4" : "mt-6"} inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em]`}
        idleCaption={idleCaption}
        floatClassName={floatClassName}
        palette={palette ?? (themed ? "tema" : picked.palette)}
        variant={variant ?? picked.variant}
        onTap={onTap}
        onOpened={onOpened}
      />
    </div>
  );
}
