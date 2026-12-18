"use client";

import { Pixel } from "@/components/surprise/pixel-game";
import { GALLERY } from "@/lib/gallery";
import type { MomentId } from "@/lib/moments";
import type { OpenerId } from "@/lib/openers";
import { pixelTheme } from "@/lib/pixel-themes";
import { sceneMode } from "@/lib/scene-skins";

const SKY: Record<string, [string, string]> = {
  day: ["#6EC3FF", "#CFEFFF"],
  dusk: ["#2B1B4E", "#F6A66A"],
  night: ["#0E0B2A", "#4A3C8C"],
};

/** Pilihan desain pembuka bergaya kartu bergambar: tiap tema punya game sendiri, bisa digeser ke samping. */
export function GamePicker({ moment, value, onChange }: { moment: MomentId; value: OpenerId; onChange: (id: OpenerId) => void }) {
  const items = GALLERY.filter((item) => item.category === moment);
  const active = items.find((item) => item.opener === value) ?? null;
  return (
    <div>
      <div role="group" aria-label="Desain pembuka" className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3 pt-1">
        {items.map((item) => {
          const theme = pixelTheme(item.moment, item.themeDay ?? null);
          const selected = item.opener === value;
          const [top, bottom] = item.opener === "amplop" ? ["#FFF4E0", "#FFB3D0"] : SKY[sceneMode(theme)] ?? SKY.day!;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(item.opener)}
              className={`relative w-[104px] shrink-0 snap-start overflow-hidden rounded-2xl border-4 border-ink text-left transition ${selected ? "-translate-y-1 shadow-[5px_5px_0_#111] outline outline-4 outline-offset-2 outline-sun" : ""}`}
            >
              <span className="grid h-[84px] place-items-center" style={{ background: `linear-gradient(${top}, ${bottom})` }}>
                <span className="size-11">
                  <Pixel name={item.opener === "amplop" ? "surat" : theme.goal} color={theme.color} />
                </span>
              </span>
              <span className="block bg-paper px-1.5 py-1.5 font-display text-[11px] uppercase leading-3 text-ink">{item.name}</span>
              {selected ? <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[11px] font-bold text-ink">✓</span> : null}
            </button>
          );
        })}
      </div>
      {active ? (
        <p className="text-xs font-bold leading-5">
          <span className="font-display uppercase">{active.name}</span> · {active.blurb}
        </p>
      ) : null}
    </div>
  );
}
