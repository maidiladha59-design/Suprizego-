export const PLAN_IDS = ["coba", "dasar", "plus", "abadi", "hemat"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type PlanPricing = {
  name: string;
  price: number;
  priceBefore?: number;
  activeDays: number | null;
  activeLabel: string;
};

export const PRICING: Record<PlanId, PlanPricing> = {
  coba: {
    name: "Coba Gratis",
    price: 0,
    activeDays: 1,
    activeLabel: "aktif 24 jam",
  },
  dasar: {
    name: "Dasar",
    price: 5000,
    activeDays: 3,
    activeLabel: "aktif 3 hari",
  },
  plus: {
    name: "Plus",
    price: 10000,
    activeDays: 14,
    activeLabel: "aktif 14 hari",
  },
  abadi: {
    name: "Spesial",
    price: 15000,
    activeDays: 30,
    activeLabel: "aktif 30 hari",
  },
  hemat: {
    name: "Hemat",
    price: 30000,
    priceBefore: 45000,
    activeDays: 90,
    activeLabel: "aktif 90 hari",
  },
};

export function getPricing(id: PlanId): PlanPricing {
  return PRICING[id];
}

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && PLAN_IDS.includes(value as PlanId);
}

/** Paket gratis: tidak lewat pembayaran, jatahnya dibatasi per email dan perangkat. */
export function isFreePlan(id: PlanId): boolean {
  return PRICING[id].price === 0;
}

/** Potongan harga dari kode teman (Rp) untuk paket berbayar. */
export const REFERRAL_DISCOUNT = 2000;

export function formatRupiah(value: number): string {
  return `Rp${value.toLocaleString("id-ID")}`;
}
