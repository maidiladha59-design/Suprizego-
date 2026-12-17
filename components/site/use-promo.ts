"use client";

import { useSyncExternalStore } from "react";
import { PROMOS, getActivePromo, type Promo } from "@/lib/promos";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/** Promo musiman yang sedang berlaku; null di server dan saat tidak ada promo (aman untuk hidrasi). */
export function useActivePromo(): Promo | null {
  const id = useSyncExternalStore(
    subscribe,
    () => getActivePromo()?.id ?? "",
    () => "",
  );
  return PROMOS.find((promo) => promo.id === id) ?? null;
}
