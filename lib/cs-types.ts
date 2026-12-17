// Tipe dan alat kecil bersama untuk penjawab CS (tanpa AI, semua jalan di browser).

export type CsReply = {
  text: string;
  suggestions?: string[];
  link?: { href: string; label: string };
  contact?: boolean;
  /** Dipakai di dalam penjawab saja: jangan tambah kalimat pembuka/penutup. */
  noDecorate?: boolean;
  /** id topik yang dijawab; dipakai chat untuk memahami pertanyaan lanjutan */
  intent?: string;
  /** hal yang perlu diingat obrolan ini */
  remember?: { userName?: string };
};

export type CsContext = {
  lastIntent?: string;
  /** nama yang disebut pengguna ("namaku Budi"), dipakai untuk menyapa */
  userName?: string;
  /** jumlah pertanyaan yang sudah dijawab, dipakai supaya sapaan tidak berulang */
  turns?: number;
};

export type Ask = {
  tokens: string[];
  raw: string;
  ctx: CsContext;
  has: (...words: string[]) => boolean;
};

export type Intent = {
  id: string;
  /** Pertanyaan contoh, dipakai untuk tombol cepat dan "maksud kamu...?" */
  title: string;
  /** Kata kunci (sudah baku) dan bobotnya. Bobot 3+ = sangat khas untuk topik ini. */
  words: Record<string, number>;
  reply: (ask: Ask) => CsReply;
  /** Obrolan ringan: jawaban tidak diberi kalimat pembuka/penutup tambahan. */
  chat?: boolean;
  /** Sapaan/terima kasih: kalah dari pertanyaan sungguhan. */
  soft?: boolean;
};

export const QUICK_QUESTIONS = [
  "Harga paketnya berapa?",
  "Cara bayarnya gimana?",
  "Cara bikinnya?",
  "Ada tema Hari Ibu?",
  "Halamannya aktif berapa lama?",
  "Ada yang gratis atau promo?",
  "Bisa diedit setelah bayar?",
  "Fitur apa yang segera hadir?",
];

/** Tombol tambahan untuk menonjolkan sisi seru si CS. */
export const FUN_QUESTIONS = ["Kasih jokes dong 😆", "Ide kejutan buat pacar", "Contoh ucapan ulang tahun", "Gombalin aku dong"];

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

export type DayPart = "pagi" | "siang" | "sore" | "malam" | "dini";

export function dayPart(now: Date = new Date()): DayPart {
  const h = now.getHours();
  if (h < 4) return "dini";
  if (h < 11) return "pagi";
  if (h < 15) return "siang";
  if (h < 18) return "sore";
  return "malam";
}
