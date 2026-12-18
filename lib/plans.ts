import { PRICING, type PlanId } from "./pricing";

export type { PlanId } from "./pricing";
export { PLAN_IDS, REFERRAL_DISCOUNT, formatRupiah, isFreePlan, isPlanId } from "./pricing";

export type PlanFeature = {
  label: string;
  availability: "ready" | "soon";
};

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  priceBefore?: number;
  activeDays: number | null;
  activeLabel: string;
  photoLimit: number;
  capsuleDays: number;
  wishLimit: number;
  /** Bisa diedit lewat tautan edit, selama penerima belum membuka halaman. */
  editable: boolean;
  gameLimit: number;
  voiceNote: boolean;
  spotify: boolean;
  tagline: string;
  features: readonly PlanFeature[];
  highlight: boolean;
  badge?: string;
  discount?: string;
  /** Paket gratis: halaman penerima diberi tanda "Dibuat dengan SuprizeGo". */
  free?: boolean;
};

/** Link custom hanya untuk paket berbayar di atas Dasar. */
export function planAllowsCustomSlug(id: PlanId): boolean {
  return id !== "dasar" && id !== "coba";
}

/** Paket gratis. Sengaja terpisah dari PLANS (paket berbayar) supaya daftar harga dan bot CS tidak salah hitung. */
export const FREE_PLAN: Plan = {
    id: "coba",
    ...PRICING.coba,
    photoLimit: 3,
    capsuleDays: 0,
    wishLimit: 5,
    editable: false,
    gameLimit: 1,
    voiceNote: false,
    spotify: false,
    free: true,
    tagline: "Coba dulu, gratis",
    features: [
      { label: "Kejutan pertama gratis (1 per email)", availability: "ready" },
      { label: "Aktif 24 jam", availability: "ready" },
      { label: "Semua desain, musik bawaan", availability: "ready" },
      { label: "Hingga 3 foto", availability: "ready" },
      { label: "Main Berdua (1 permainan)", availability: "ready" },
      { label: "Ucapan bareng (5 teman)", availability: "ready" },
      { label: "Ada tanda \"Dibuat dengan SuprizeGo\"", availability: "ready" },
    ],
    highlight: false,
    badge: "Gratis",
};

export const PLANS: readonly Plan[] = [
  {
    id: "dasar",
    ...PRICING.dasar,
    photoLimit: 8,
    capsuleDays: 30,
    wishLimit: 10,
    editable: false,
    gameLimit: 2,
    voiceNote: false,
    spotify: false,
    tagline: "Buat kejutan cepat",
    features: [
      { label: "Semua desain", availability: "ready" },
      { label: "Musik bawaan", availability: "ready" },
      { label: "Hingga 8 foto", availability: "ready" },
      { label: "Main Berdua (2 permainan)", availability: "ready" },
      { label: "Simpan jadi gambar", availability: "ready" },
      { label: "Kartu QR", availability: "ready" },
      { label: "Ucapan bareng (10 teman)", availability: "ready" },
      { label: "Kapsul waktu (≤ 30 hari)", availability: "ready" },
      { label: "Aktif 3 hari", availability: "ready" },
    ],
    highlight: false,
  },
  {
    id: "plus",
    ...PRICING.plus,
    photoLimit: 10,
    capsuleDays: 90,
    wishLimit: 50,
    editable: true,
    gameLimit: 4,
    voiceNote: true,
    spotify: true,
    tagline: "Pilihan fleksibel",
    features: [
      { label: "Semua isi Dasar", availability: "ready" },
      { label: "Hingga 10 foto", availability: "ready" },
      { label: "Main Berdua (4 permainan)", availability: "ready" },
      { label: "Voice note ≤ 1 menit", availability: "ready" },
      { label: "Lagu pilihan (Spotify)", availability: "ready" },
      { label: "Bisa diedit sebelum dibuka penerima", availability: "ready" },
      { label: "Link custom", availability: "ready" },
      { label: "Ucapan bareng (50 teman)", availability: "ready" },
      { label: "Kapsul waktu (≤ 90 hari)", availability: "ready" },
      { label: "Aktif 14 hari", availability: "ready" },
    ],
    highlight: true,
    badge: "Paling laris",
  },
  {
    id: "abadi",
    ...PRICING.abadi,
    photoLimit: 12,
    capsuleDays: 90,
    wishLimit: 100,
    editable: true,
    gameLimit: 6,
    voiceNote: true,
    spotify: true,
    tagline: "Kenangan lebih lama",
    features: [
      { label: "Semua isi Plus", availability: "ready" },
      { label: "Aktif 30 hari", availability: "ready" },
      { label: "Hingga 12 foto", availability: "ready" },
      { label: "Main Berdua (6 permainan)", availability: "ready" },
      { label: "Desain eksklusif bertanda khusus", availability: "ready" },
      { label: "Tampil di Papan Abadi (opsional)", availability: "ready" },
      { label: "Ucapan bareng (100 teman)", availability: "ready" },
      { label: "Kapsul waktu (≤ 90 hari)", availability: "ready" },
    ],
    highlight: false,
  },
  {
    id: "hemat",
    ...PRICING.hemat,
    photoLimit: 15,
    capsuleDays: 180,
    wishLimit: 200,
    editable: true,
    gameLimit: 6,
    voiceNote: true,
    spotify: true,
    tagline: "Paling hemat",
    features: [
      { label: "Semua isi Spesial", availability: "ready" },
      { label: "Aktif 90 hari (3× lebih lama)", availability: "ready" },
      { label: "Hingga 15 foto", availability: "ready" },
      { label: "Ucapan bareng (200 teman)", availability: "ready" },
      { label: "Kapsul waktu (≤ 180 hari)", availability: "ready" },
      { label: "Hemat Rp15.000 dibanding 3× Spesial", availability: "ready" },
      { label: "Cuma sekitar Rp333 per hari", availability: "ready" },
    ],
    highlight: false,
    badge: "Paket hemat",
    discount: "Hemat 33%",
  },
];

export const PLAN_BY_ID: Record<PlanId, Plan> = {
  coba: FREE_PLAN,
  dasar: PLANS[0]!,
  plus: PLANS[1]!,
  abadi: PLANS[2]!,
  hemat: PLANS[3]!,
};

/** Semua paket yang bisa dipilih di editor dan daftar harga: gratis dulu, lalu berbayar. */
export const ALL_PLANS: readonly Plan[] = [FREE_PLAN, ...PLANS];

export function getPlan(id: PlanId): Plan {
  return PLAN_BY_ID[id];
}
