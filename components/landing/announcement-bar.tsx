"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CsChat } from "@/components/landing/cs-chat";
import { ArrowRightIcon, SpecialDayIcon } from "@/components/ui/icons";
import { getSpecialDayOccurrences } from "@/lib/special-days";

/** Hari spesial terdekat yang sedang musim, sebagai "id|sisaHari". */
function nearest(): string {
  const next = getSpecialDayOccurrences()
    .filter((o) => o.status === "musim" && o.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)[0];
  return next ? `${next.day.id}|${next.daysUntil}` : "";
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

export function AnnouncementBar() {
  const snapshot = useSyncExternalStore(subscribe, nearest, () => "");
  const [id, days] = snapshot.split("|");
  const day = getSpecialDayOccurrences().find((o) => o.day.id === id)?.day;

  const message = !day
    ? "Tanggal penting sudah dekat? Siapkan kejutannya dari sekarang."
    : days === "0"
      ? `Hari ini ${day.nama}! Bikin halaman bertema ${day.nama} sekarang`
      : `${day.nama} sebentar lagi (${days} hari)! Bikin halaman bertema ${day.nama} sekarang`;

  return (
    <>
      <div className="border-b-4 border-ink bg-[#ff9e7a]">
        <Link
          href="/buat"
          className="mx-auto flex min-h-14 w-full max-w-6xl items-center justify-center gap-2 px-4 py-2.5 text-center text-sm font-bold leading-6 text-ink focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-ink"
        >
          <SpecialDayIcon icon={day?.ikon ?? "bunga"} className="size-5 shrink-0" />
          <span>{message}</span>
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
      </div>
      <CsChat />
    </>
  );
}
