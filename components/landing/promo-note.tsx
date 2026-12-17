"use client";

import Link from "next/link";
import { useActivePromo } from "@/components/site/use-promo";
import { promoDaysLeft } from "@/lib/promos";

/** Kalimat promo musiman di daftar harga; kosong bila tidak ada promo. */
export function PromoNote() {
  const promo = useActivePromo();
  if (!promo) return null;
  const left = promoDaysLeft(promo);
  return (
    <p className="sticker mt-4 inline-block -rotate-1 bg-sun px-4 py-2 text-sm normal-case leading-5 text-ink">
      <Link href="/buat?paket=coba" className="focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink">
        {promo.name}: {promo.note}. {left === 0 ? "Hari terakhir!" : `Sisa ${left + 1} hari.`}
      </Link>
    </p>
  );
}
