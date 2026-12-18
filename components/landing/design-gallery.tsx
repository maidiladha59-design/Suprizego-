"use client";

import Link from "next/link";
import { useState } from "react";
import { Pixel } from "@/components/surprise/pixel-game";
import { DesignDemoModal, buildHref } from "@/components/landing/design-demo-modal";
import { DAY_EMOJI, GALLERY_CATEGORIES, galleryOf, type GalleryCategoryId, type GalleryItem } from "@/lib/gallery";
import { getSpecialDay } from "@/lib/special-days";
import { pixelTheme, type Sprite } from "@/lib/pixel-themes";

const FLOATERS: Sprite[] = ["bintang", "hati", "bintang", "hati"];
const KIND_LABEL: Record<string, string> = {
  amplop: "Klasik", bintang: "Mini game", balon: "Mini game", petualangan: "Game 8-bit", labirin: "Game 8-bit", tangkap: "Game 8-bit", kembar: "Game 8-bit", harta: "Game 8-bit",
};

function CardArt({ item }: { item: GalleryItem }) {
  const theme = pixelTheme(item.moment, item.themeDay ?? null);
  const goal: Sprite = item.opener === "tangkap" || item.opener === "kembar" ? theme.item : theme.goal;
  return (
    <div style={{ backgroundColor: theme.bg }} className="relative flex h-44 items-center justify-center overflow-hidden border-b-4 border-ink bg-dots-ink sm:h-52">
      {FLOATERS.map((sprite, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="absolute size-5 animate-float-soft opacity-80"
          style={{ left: `${12 + index * 24}%`, top: index % 2 ? "62%" : "14%", animationDelay: `${index * -0.7}s`, color: theme.color }}
        >
          <Pixel name={sprite} color={theme.color} />
        </span>
      ))}
      <div className="size-24 animate-float-soft sm:size-28" style={{ filter: "drop-shadow(5px 5px 0 #111)" }}>
        <Pixel name={goal} color={theme.color} />
      </div>
      <span className="absolute right-3 top-3 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-[10px] font-bold uppercase text-ink">
        {KIND_LABEL[item.opener]}
      </span>
    </div>
  );
}

function DesignCard({ item, onDemo }: { item: GalleryItem; onDemo: () => void }) {
  const days = (item.fitDays ?? []).map((id) => `${DAY_EMOJI[id]} ${getSpecialDay(id).nama}`);
  return (
    <article className="flex flex-col overflow-hidden rounded-[1.5rem] border-4 border-ink bg-[#2a1d33] shadow-[6px_6px_0_#111]">
      <div className="relative">
        <CardArt item={item} />
        <button
          type="button"
          onClick={onDemo}
          className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border-[3px] border-ink bg-paper px-3.5 py-1.5 text-sm font-bold text-ink shadow-[2px_2px_0_#111]"
        >
          <span aria-hidden="true">▶</span> Demo
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4 text-paper">
        <h3 className="font-display text-xl uppercase leading-tight">{item.name}</h3>
        <p className="mt-2 text-sm font-bold leading-5 text-paper/80">{item.blurb}</p>
        {days.length ? (
          <p className="mt-2 text-xs font-bold leading-5">
            <span className="text-sun">Cocok untuk: </span>
            {days.slice(0, 4).join(" · ")}
            {days.length > 4 ? ` · +${days.length - 4}` : ""}
          </p>
        ) : null}
        <Link
          href={buildHref(item)}
          className="mt-auto flex items-center justify-center rounded-2xl border-4 border-ink bg-lime px-4 py-3 font-display text-base uppercase text-ink shadow-[3px_3px_0_#111] [margin-top:1rem]"
        >
          Bikin
        </Link>
      </div>
    </article>
  );
}

export function DesignGallery() {
  const [category, setCategory] = useState<GalleryCategoryId>("pengakuan");
  const [demoId, setDemoId] = useState<string | null>(null);
  const active = GALLERY_CATEGORIES.find((entry) => entry.id === category) ?? GALLERY_CATEGORIES[0]!;
  const items = galleryOf(category);

  return (
    <section id="momen" aria-labelledby="momen-title" className="scroll-mt-24 bg-paper">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
        <h2 id="momen-title" className="font-display text-4xl uppercase leading-10 text-ink sm:text-5xl sm:leading-none">
          Momen apa?
        </h2>
        <p className="mt-3 max-w-xl text-base font-bold leading-6 text-ink">Pilih momen, lalu coba desainnya sebelum bikin.</p>

        <div role="tablist" aria-label="Momen" className="mt-6 grid grid-cols-3 gap-3 p-1 sm:grid-cols-6">
          {GALLERY_CATEGORIES.map((entry) => {
            const selected = entry.id === category;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(entry.id)}
                className={`flex flex-col items-center gap-2 rounded-2xl border-4 border-ink px-2 py-4 text-sm font-bold text-ink shadow-[4px_4px_0_#111] transition-transform active:translate-y-0.5 ${selected ? "bg-lime" : "bg-white"}`}
              >
                <span aria-hidden="true" className="text-3xl leading-none">{entry.icon}</span>
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center gap-4">
          <h3 className="font-display text-3xl uppercase text-ink sm:text-4xl">{active.label}</h3>
          <span aria-hidden="true" className="h-1 flex-1 bg-ink" />
          <span className="text-sm font-bold text-ink">{category === "kenangan" ? `${items.length} game hari spesial` : `${items.length} desain`}</span>
        </div>
        {active.intro ? <p className="mt-3 max-w-xl text-sm font-bold leading-6 text-ink">{active.intro}</p> : null}

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <DesignCard key={item.id} item={item} onDemo={() => setDemoId(item.id)} />
          ))}
        </div>
      </div>

      {demoId ? (
        <DesignDemoModal items={items} startId={demoId} categoryLabel={active.label} onClose={() => setDemoId(null)} />
      ) : null}
    </section>
  );
}
