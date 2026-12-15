"use client";

import { useState } from "react";

export type WallEntry = { quote: string; moment: string; label: string; date: string };

const COLORS = ["bg-paper", "bg-sun", "bg-candy", "bg-lime"];

export function BoardWall({ entries, filters }: { entries: WallEntry[]; filters: { id: string; label: string }[] }) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? entries : entries.filter((entry) => entry.moment === active);
  const count = (id: string) => (id === "all" ? entries.length : entries.filter((entry) => entry.moment === id).length);

  return (
    <>
      <div role="group" aria-label="Filter momen" className="mt-6 flex flex-wrap gap-2">
        {[{ id: "all", label: "Semua" }, ...filters].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={active === item.id}
            onClick={() => setActive(item.id)}
            className={`rounded-full border-[3px] border-ink px-3.5 py-1.5 text-xs font-bold text-ink ${
              active === item.id ? "bg-ink !text-paper" : "bg-paper hover:bg-lime"
            }`}
          >
            {item.label} · {count(item.id)}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-2xl border-4 border-dashed border-ink p-8 text-center">
          <h2 className="font-display text-xl uppercase">Belum ada yang dipajang</h2>
          <p className="mt-2 font-bold">Jadilah yang pertama mengabadikan momenmu di sini.</p>
        </div>
      ) : (
        <div className="mt-8 gap-4 sm:columns-2">
          {shown.map((entry, i) => (
            <figure
              key={`${entry.date}-${i}`}
              className={`mb-4 break-inside-avoid rounded-2xl border-4 border-ink p-5 text-ink shadow-[5px_5px_0_0_#111] ${COLORS[i % COLORS.length]}`}
            >
              <blockquote data-no-translate className="break-words text-lg font-bold leading-7">
                “{entry.quote}”
              </blockquote>
              <figcaption className="mt-3 text-xs font-bold">
                {entry.label} · {entry.date}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
