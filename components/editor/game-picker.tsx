"use client";

import { DesignArt } from "@/components/landing/design-art";
import { MomentArt } from "@/components/landing/moment-art";
import { GALLERY } from "@/lib/gallery";
import type { MomentId } from "@/lib/moments";
import type { OpenerId } from "@/lib/openers";

/** Pilihan desain pembuka bergaya kartu bergambar: tiap tema punya game sendiri, bisa digeser ke samping. */
export function GamePicker({ moment, value, onChange }: { moment: MomentId; value: OpenerId; onChange: (id: OpenerId) => void }) {
  const items = GALLERY.filter((item) => item.category === moment);
  const active = items.find((item) => item.opener === value) ?? null;
  return (
    <div>
      <div role="group" aria-label="Desain pembuka" className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3 pt-1">
        <button
          type="button"
          aria-pressed={value === "amplop"}
          onClick={() => onChange("amplop")}
          className={`relative w-[104px] shrink-0 snap-start overflow-hidden rounded-2xl border-4 border-ink bg-candy text-left transition ${value === "amplop" ? "-translate-y-1 shadow-[5px_5px_0_#111] outline outline-4 outline-offset-2 outline-sun" : ""}`}
        >
          <span className="grid h-[104px] w-full place-items-center overflow-hidden border-b-4 border-ink bg-paper p-2">
            <MomentArt moment={moment} className="h-full w-auto max-w-full" />
          </span>
          <span className="block px-1.5 py-1.5 font-display text-[11px] uppercase leading-3 text-ink">Amplop</span>
          {value === "amplop" ? <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[11px] font-bold text-ink">✓</span> : null}
        </button>
        {items.map((item) => {
          const selected = item.opener === value;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(item.opener)}
              className={`relative w-[104px] shrink-0 snap-start overflow-hidden rounded-2xl border-4 border-ink text-left transition ${selected ? "-translate-y-1 shadow-[5px_5px_0_#111] outline outline-4 outline-offset-2 outline-sun" : ""}`}
            >
              <span className="block aspect-[2/3] w-full overflow-hidden">
                <DesignArt id={item.id} />
              </span>
              <span className="block bg-paper px-1.5 py-1.5 font-display text-[11px] uppercase leading-3 text-ink">{item.name}</span>
              {selected ? <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[11px] font-bold text-ink">✓</span> : null}
            </button>
          );
        })}
      </div>
      {value === "amplop" ? (
        <p className="text-xs font-bold leading-5">
          <span className="font-display uppercase">Amplop</span> · Ketuk amplop, surat terbuka. Satu halaman isian, alurnya terpisah dari game.
        </p>
      ) : active ? (
        <p className="text-xs font-bold leading-5">
          <span className="font-display uppercase">{active.name}</span> · {active.blurb}
        </p>
      ) : null}
    </div>
  );
}
