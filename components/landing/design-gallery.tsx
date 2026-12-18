"use client";

import Link from "next/link";
import { useState } from "react";
import { DesignArt } from "@/components/landing/design-art";
import { DesignDemoModal, buildHref } from "@/components/landing/design-demo-modal";
import { GalleryIcon } from "@/components/landing/gallery-icon";
import { SpecialDayIcon } from "@/components/ui/icons";
import { CLASSIC_OPENER, GALLERY_CATEGORIES, galleryOf, type GalleryCategoryId, type GalleryItem } from "@/lib/gallery";
import { getSpecialDay } from "@/lib/special-days";

/** Warna kaki kartu per kategori: gelap bernuansa tema, seperti kartu galeri contoh. */
const FOOTER: Record<GalleryCategoryId, string> = {
  pengakuan: "#3a2440",
  "ulang-tahun": "#4a2450",
  anniversary: "#1c1a46",
  "minta-maaf": "#1c2a44",
  wisuda: "#3a1a24",
  kenangan: "#3a2418",
};

function DesignCard({ item, onDemo }: { item: GalleryItem; onDemo: () => void }) {
  const days = item.fitDays ?? [];
  return (
    <article
      className="flex w-[calc(50%-0.5rem)] shrink-0 snap-start flex-col overflow-hidden rounded-[1.75rem] border-4 border-ink shadow-[6px_6px_0_#111] sm:w-[calc(33.333%-0.7rem)] lg:w-[calc(25%-0.75rem)]"
      style={{ backgroundColor: FOOTER[item.category] }}
    >
      <div className="relative aspect-[5/6] w-full overflow-hidden border-b-4 border-ink">
        <DesignArt id={item.id} />
        <button
          type="button"
          onClick={onDemo}
          className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border-[3px] border-ink bg-paper px-3.5 py-1.5 text-sm font-bold text-ink shadow-[2px_2px_0_#111]"
        >
          <span aria-hidden="true">▶</span> Demo
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4 text-paper">
        <h3 className="font-display text-lg uppercase leading-tight sm:text-xl">{item.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm font-bold leading-5 text-paper/80">{item.blurb}</p>
        {days.length ? (
          <div className="mt-2 text-xs font-bold leading-5">
            <span style={{ color: "#FFCA3A" }}>Cocok untuk:</span>
            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              {days.slice(0, 2).map((id) => (
                <span key={id} className="inline-flex items-center gap-1">
                  <SpecialDayIcon icon={getSpecialDay(id).ikon} className="size-4" />
                  {getSpecialDay(id).nama}
                </span>
              ))}
              {days.length > 2 ? <span>+{days.length - 2}</span> : null}
            </span>
          </div>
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
  const classicMoment = category === "kenangan" ? "pengakuan" : category;

  return (
    <section id="momen" aria-labelledby="momen-title" className="scroll-mt-24 bg-paper">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
        <h2 id="momen-title" className="font-display text-4xl uppercase leading-10 text-ink sm:text-5xl sm:leading-none">
          Mau bikin untuk momen apa?
        </h2>
        <p className="mt-3 max-w-xl text-base font-bold leading-6 text-ink">Pilih momen, lalu coba desainnya sebelum bikin.</p>

        <div role="tablist" aria-label="Momen" className="mt-6 grid grid-cols-3 gap-x-3 gap-y-4 py-1 pr-3 sm:grid-cols-6">
          {GALLERY_CATEGORIES.map((entry) => {
            const selected = entry.id === category;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(entry.id)}
                className={`flex min-h-[7.5rem] flex-col items-center justify-center gap-2 rounded-2xl border-4 border-ink px-1 py-3 text-center text-[13px] font-bold leading-tight text-ink shadow-[4px_4px_0_#111] transition-transform active:translate-y-0.5 ${selected ? "bg-lime" : "bg-white"}`}
              >
                <GalleryIcon id={entry.id} />
                <span className="break-words">{entry.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center gap-4">
          <h3 className="font-display text-3xl uppercase text-ink sm:text-4xl">{active.label}</h3>
          <span aria-hidden="true" className="h-1 flex-1 bg-ink" />
          <span className="whitespace-nowrap text-sm font-bold text-ink">{category === "kenangan" ? `${items.length} game hari spesial` : `${items.length} desain`}</span>
        </div>
        {active.intro ? <p className="mt-3 max-w-xl text-sm font-bold leading-6 text-ink">{active.intro}</p> : null}

        <div
          key={category}
          aria-label={`Desain ${active.label}`}
          className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 pr-6 [scrollbar-width:thin]"
        >
          {items.map((item) => (
            <DesignCard key={item.id} item={item} onDemo={() => setDemoId(item.id)} />
          ))}
        </div>
        <p className="mt-1 text-sm font-bold text-ink/80">Geser untuk lihat game lain →</p>

        <details className="mt-6 rounded-2xl border-[3px] border-dashed border-ink/40 px-4 py-3">
          <summary className="cursor-pointer text-sm font-bold text-ink/70">▸ Desain klasik (lama) · tidak disarankan</summary>
          <p className="mt-3 text-sm font-bold leading-6 text-ink/80">Amplop biasa tanpa game. Masih bisa dipakai, tetapi game di atas lebih seru untuk penerima.</p>
          <Link
            href={`/buat/${classicMoment}?desain=${CLASSIC_OPENER}`}
            className="mt-3 inline-flex items-center rounded-xl border-4 border-ink bg-white px-4 py-2 font-display text-sm uppercase text-ink shadow-[3px_3px_0_#111]"
          >
            Pakai amplop klasik
          </Link>
        </details>
      </div>

      {demoId ? <DesignDemoModal items={items} startId={demoId} categoryLabel={active.label} onClose={() => setDemoId(null)} /> : null}
    </section>
  );
}
