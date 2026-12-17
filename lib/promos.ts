// Promo musiman: tambahan jatah amplop gratis selama tanggalnya berlaku.
// Murni data dan tanggal (tanpa kode server), jadi aman dipakai di browser maupun server.
// Tambah promo baru cukup dengan menambah satu baris di PROMOS. Tanggal memakai WIB dan berlaku penuh (00.00 sampai 23.59).

export type Promo = {
  id: string;
  name: string;
  /** Tanggal mulai (YYYY-MM-DD, WIB). */
  from: string;
  /** Tanggal terakhir (YYYY-MM-DD, WIB), masih termasuk. */
  to: string;
  /** Lama aktif amplop gratis dari promo ini. */
  hours: number;
  /** Kalimat singkat untuk kartu harga dan bot CS. */
  note: string;
};

export const PROMOS: readonly Promo[] = [
  {
    id: "hari-ibu-2026",
    name: "Promo Hari Ibu",
    from: "2026-12-17",
    to: "2026-12-23",
    hours: 48,
    note: "Gratis 1 amplop tambahan untuk Hari Ibu, aktif 48 jam",
  },
  {
    id: "valentine-2027",
    name: "Promo Valentine",
    from: "2027-02-07",
    to: "2027-02-14",
    hours: 48,
    note: "Gratis 1 amplop tambahan untuk Valentine, aktif 48 jam",
  },
  {
    id: "hari-ibu-2027",
    name: "Promo Hari Ibu",
    from: "2027-12-16",
    to: "2027-12-22",
    hours: 48,
    note: "Gratis 1 amplop tambahan untuk Hari Ibu, aktif 48 jam",
  },
];

export function promoWindow(promo: Promo): { start: number; end: number } {
  return {
    start: Date.parse(`${promo.from}T00:00:00+07:00`),
    end: Date.parse(`${promo.to}T23:59:59.999+07:00`),
  };
}

/** Promo yang sedang berlaku (yang paling awal berakhir bila ada beberapa), atau null. */
export function getActivePromo(now: Date | number = Date.now()): Promo | null {
  const time = typeof now === "number" ? now : now.getTime();
  return (
    [...PROMOS]
      .filter((promo) => {
        const { start, end } = promoWindow(promo);
        return time >= start && time <= end;
      })
      .sort((a, b) => promoWindow(a).end - promoWindow(b).end)[0] ?? null
  );
}

/** Sisa hari promo (0 = hari terakhir). */
export function promoDaysLeft(promo: Promo, now: Date | number = Date.now()): number {
  const time = typeof now === "number" ? now : now.getTime();
  return Math.max(0, Math.floor((promoWindow(promo).end - time) / 86_400_000));
}
