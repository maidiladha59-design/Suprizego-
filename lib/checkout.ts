import type { Game } from "./games";
import type { MusicMood } from "./music";
import type { MomentId } from "./moments";
import type { PlanId } from "./pricing";
import type { SpecialDayId } from "./special-days";

export type CheckoutPayload = {
  moment: MomentId;
  recipientName: string;
  senderName: string;
  senderEmail: string | null;
  dateLabel: string | null;
  question: string | null;
  closingNote: string | null;
  boardQuote: string | null;
  openAt: string | null;
  customSlug: string | null;
  story: string[];
  reasons: string[];
  designId: string;
  motif: string;
  envelopeColor: string;
  opener?: string;
  /** Kode brankas 3 angka (game Brankas Surat), atau null untuk kode bawaan. */
  vaultCode: string | null;
  /** Kirim anonim: namamu tersembunyi sampai penerima menebak atau menjawab. */
  anonymous: boolean;
  specialDay: SpecialDayId | null;
  planId: PlanId;
  /** Kode ajakan teman (dari tombol "Bikin juga buat dia"), atau null. */
  refCode: string | null;
  musicMood: MusicMood;
  spotifyUrl: string | null;
  letter: string | null;
  games: Game[];
  photoCaptions: string[];
  voiceDuration: number | null;
};

/** Balasan untuk paket gratis: halaman langsung aktif, tanpa layar pembayaran. */
export type FreeCheckoutResponse = {
  free: true;
  orderId: string;
  slug: string;
  grossAmount: 0;
};

export type CheckoutResponse = {
  clientKey: string;
  snapUrl: string;
  snapToken: string;
  orderId: string;
  slug: string;
  grossAmount: number;
  /** Potongan kode teman (Rp) yang sudah dipotong dari grossAmount. */
  discount?: number;
};
