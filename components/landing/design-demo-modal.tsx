"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SpeakerIcon } from "@/components/ui/speaker-icon";
import { EnvelopeArt } from "@/components/ui/envelope-art";
import { OpenerGame } from "@/components/surprise/opener-game";
import { PIXEL_KINDS, PixelGame, type PixelKind } from "@/components/surprise/pixel-game";
import { type GalleryItem } from "@/lib/gallery";
import { pixelTheme } from "@/lib/pixel-themes";
import { isMuted, setMuted } from "@/lib/pixel-sound";
import { playSfx } from "@/lib/sfx";
import { isSceneKind } from "@/lib/scene-story";
import { SceneFinale, hasFinale } from "@/components/surprise/scene-finale";

const identity = (text: string) => text;

function buildHref(item: GalleryItem) {
  const query = new URLSearchParams({ desain: item.opener });
  if (item.themeDay) query.set("hari", item.themeDay);
  return `/buat/${item.moment}?${query.toString()}`;
}

function Stage({ item, onDone }: { item: GalleryItem; onDone: () => void }) {
  const noop = () => {};
  const [played, setPlayed] = useState(false);
  if (PIXEL_KINDS.includes(item.opener) && played && hasFinale(item.opener)) {
    return <SceneFinale kind={item.opener} t={identity} onDone={onDone} />;
  }
  if (PIXEL_KINDS.includes(item.opener)) {
    return (
      <PixelGame
        moment={item.moment}
        specialDay={item.themeDay ?? null}
        kind={item.opener as PixelKind}
        recipient="Dinda"
        t={identity}
        onTap={noop}
        onDone={hasFinale(item.opener) ? () => setPlayed(true) : onDone}
        hideSound
      />
    );
  }
  if (item.opener === "amplop") {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center text-center text-paper">
        <span className="sticker -rotate-2 bg-lime px-3 py-1.5 text-[11px] text-ink">Ada titipan buat…</span>
        <h3 className="mt-4 font-display text-4xl uppercase">Dinda</h3>
        <button
          type="button"
          onClick={() => {
            playSfx("envelope");
            onDone();
          }}
          aria-label="Ketuk amplop"
          className="mt-6 w-56 animate-float-soft"
        >
          <EnvelopeArt />
        </button>
        <p className="mt-6 text-sm font-bold">Ketuk amplopnya ↑</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col text-paper">
      <OpenerGame
        kind={item.opener === "balon" ? "balon" : "bintang"}
        recipient="Dinda"
        t={identity}
        onTap={noop}
        onDone={onDone}
      />
    </div>
  );
}

export function DesignDemoModal({
  items,
  startId,
  categoryLabel,
  onClose,
}: {
  items: GalleryItem[];
  startId: string;
  categoryLabel: string;
  onClose: () => void;
}) {
  const [activeId, setActiveId] = useState(startId);
  const [runKey, setRunKey] = useState(0);
  const [done, setDone] = useState(false);
  const [muted, setMutedState] = useState(false);
  const item = items.find((entry) => entry.id === activeId) ?? items[0];

  useEffect(() => {
    setMutedState(isMuted());
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const restart = useCallback(() => {
    setDone(false);
    setRunKey((key) => key + 1);
  }, []);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/70 md:items-center md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Demo ${categoryLabel}`}
        onClick={(event) => event.stopPropagation()}
        className="flex h-dvh w-full max-w-md flex-col overflow-hidden border-4 border-ink bg-paper md:h-[min(860px,96dvh)] md:rounded-[1.75rem]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-3 py-1.5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">Demo interaktif</p>
            <h2 className="truncate font-display text-xl uppercase leading-none text-ink">{categoryLabel}</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={restart} aria-label="Ulangi demo" className="size-9 rounded-lg border-[3px] border-ink bg-paper text-lg text-ink shadow-[2px_2px_0_#111]">
              ↺
            </button>
            <button type="button" onClick={onClose} aria-label="Tutup demo" className="size-9 rounded-lg border-[3px] border-ink bg-pink text-lg text-ink shadow-[2px_2px_0_#111]">
              ×
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Desain" className="flex shrink-0 gap-2 overflow-x-auto border-y-4 border-ink bg-paper px-3 py-1.5">
          {items.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={entry.id === item.id}
              onClick={() => {
                setActiveId(entry.id);
                restart();
              }}
              className={`shrink-0 whitespace-nowrap rounded-lg border-[3px] border-ink px-2.5 py-1 text-xs font-bold text-ink ${entry.id === item.id ? "bg-lime shadow-[3px_3px_0_#111]" : "bg-white"}`}
            >
              {entry.name}
            </button>
          ))}
        </div>

        <div className={`relative flex min-h-0 flex-1 flex-col ${isSceneKind(item.opener) ? "" : "px-3 py-3"}`}
          style={{ backgroundColor: `color-mix(in srgb, ${pixelTheme(item.moment, item.themeDay ?? null).color} 25%, #140d1c)` }}>
          <button
            type="button"
            aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
            aria-pressed={!muted}
            onClick={() => {
              setMuted(!muted);
              setMutedState(!muted);
            }}
            className="absolute left-2 top-2 z-30 flex size-9 items-center justify-center rounded-full border-[3px] border-sun bg-ink text-lg text-sun"
          >
            <SpeakerIcon muted={muted} className="size-5" />
          </button>
          <div className={`relative flex min-h-0 flex-1 flex-col ${isSceneKind(item.opener) ? "" : "pt-1"}`}>
            <Stage key={`${item.id}-${runKey}`} item={item} onDone={() => setDone(true)} />
            {done ? (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-ink/85 p-6 text-center text-paper">
                <p className="font-display text-2xl uppercase">Itu pembukanya!</p>
                <p className="max-w-[260px] text-sm font-bold">Di halaman asli, setelah ini suratmu terbuka lengkap dengan foto, musik, dan ceritamu.</p>
                <button type="button" onClick={restart} className="rounded-xl border-4 border-ink bg-sun px-5 py-2 font-bold uppercase text-ink shadow-[3px_3px_0_#fff]">
                  Main lagi
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="shrink-0 border-t-4 border-ink bg-paper p-2">
          <Link
            href={buildHref(item)}
            className="flex w-full items-center justify-center rounded-xl border-4 border-ink bg-ink px-4 py-2.5 font-display text-sm uppercase tracking-[0.04em] text-paper shadow-[4px_4px_0_#b6f22e]"
          >
            Bikin pakai ini →
          </Link>
        </div>
      </div>
    </div>
  );
}

export { buildHref };
