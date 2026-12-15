"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRightIcon, SpecialDayIcon } from "@/components/ui/icons";
import { getSpecialDayOccurrences } from "@/lib/special-days";

// Chat dimuat belakangan supaya halaman pertama lebih ringan.
const CsChat = dynamic(() => import("@/components/landing/cs-chat").then((m) => m.CsChat), { ssr: false });

/** Hari spesial terdekat yang sedang musim, sebagai "id|sisaHari". */
function nearest(): string {
  return pick(getSpecialDayOccurrences());
}

function pick(occurrences: ReturnType<typeof getSpecialDayOccurrences>): string {
  const next = [...occurrences]
    .filter((o) => o.status === "musim" && o.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)[0];
  return next ? `${next.day.id}|${next.daysUntil}` : "";
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

export function AnnouncementBar({ occurrences }: { occurrences: ReturnType<typeof getSpecialDayOccurrences> }) {
  // Server memakai data yang sama dengan HTML, jadi teks tidak berganti saat halaman dimuat.
  const snapshot = useSyncExternalStore(subscribe, nearest, () => pick(occurrences));
  const [id, days] = snapshot.split("|");
  const day = getSpecialDayOccurrences().find((o) => o.day.id === id)?.day;

  const title = !day
    ? "Tanggal penting sudah dekat?"
    : days === "0"
      ? `Hari ini ${day.nama}!`
      : `${day.nama} ${days} hari lagi!`;

  return (
    <>
      <div className="border-b-4 border-ink bg-[#ff6a3d]">
        <Link
          href="/buat"
          className="mx-auto grid w-full max-w-md grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 text-left text-ink focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-ink"
        >
          <span className="grid size-10 place-items-center rounded-xl border-[3px] border-ink bg-paper shadow-[3px_3px_0_0_#111]">
            <SpecialDayIcon icon={day?.ikon ?? "bunga"} className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm uppercase leading-5">{title}</span>
            <span className="block text-xs font-bold leading-5">
              {day ? "Bikin halaman kejutannya sekarang" : "Siapkan kejutannya dari sekarang"}
            </span>
          </span>
          <ArrowRightIcon className="size-5" />
        </Link>
      </div>
      <CsChat />
    </>
  );
}
