import type { Game } from "./games";
import type { MusicMood } from "./music";
import type { MomentId } from "./moments";
import type { PlanId } from "./plans";
import type { SpecialDayId } from "./special-days";

export type SurprisePage = {
  slug: string;
  moment: MomentId;
  recipientName: string;
  senderName: string | null;
  story: string | null;
  letter: string | null;
  photoUrls: string[];
  photoCaptions?: string[];
  reasons?: string[];
  games?: Game[];
  musicUrl: string | null;
  musicMood?: MusicMood;
  question?: string | null;
  /** Kata terakhir tulisan pembuat, tampil setelah penerima menjawab. */
  closingNote?: string | null;
  boardQuote?: string | null;
  openAt?: string | null;
  dateLabel?: string | null;
  designId?: string | null;
  motif?: string;
  envelopeColor?: string;
  specialDay?: SpecialDayId | null;
  voiceUrl?: string | null;
  /** Tanda tangan gambar tangan si pembuat (PNG transparan), atau null. */
  signatureUrl?: string | null;
  planId?: PlanId;
  spotifyUrl?: string | null;
  activeUntil: string | null;
  isExample: boolean;
};

export type StoredSurpriseData = {
  moment: MomentId;
  recipientName: string;
  senderName: string;
  story: string | null;
  letter: string | null;
  photoPaths: string[];
  photoCaptions: string[];
  reasons?: string[];
  games: Game[];
  musicUrl: null;
  musicMood: MusicMood;
  spotifyUrl: string | null;
  question: string | null;
  closingNote?: string | null;
  boardQuote?: string | null;
  openAt?: string | null;
  dateLabel: string | null;
  designId: string;
  motif?: string;
  envelopeColor?: string;
  specialDay: SpecialDayId | null;
  voicePath: string | null;
  voiceDuration: number | null;
  signaturePath?: string | null;
  /** Hanya untuk notifikasi email ke pembuat. Tidak pernah dikirim ke halaman publik. */
  senderEmail?: string | null;
  paymentEmailSentAt?: string | null;
};
