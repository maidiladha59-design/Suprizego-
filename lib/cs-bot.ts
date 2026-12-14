// Penjawab CS tanpa AI: teks dinormalkan, lalu dicocokkan dengan daftar topik.
// Semua berjalan di browser; pertanyaan pengunjung tidak dikirim ke mana pun.
import { PLANS, formatRupiah } from "./plans";

export type CsReply = {
  text: string;
  suggestions?: string[];
  link?: { href: string; label: string };
  contact?: boolean;
};

type Intent = {
  id: string;
  /** Pertanyaan contoh, dipakai untuk tombol cepat dan "maksud kamu...?" */
  title: string;
  /** Kata kunci (sudah baku) dan bobotnya. Bobot 3 = sangat khas untuk topik ini. */
  words: Record<string, number>;
  reply: () => CsReply;
};

// Singkatan dan bahasa gaul -> kata baku
const SLANG: Record<string, string> = {
  brp: "berapa", brapa: "berapa", hrg: "harga", hrga: "harga", price: "harga", biaya: "harga",
  tarif: "harga", ongkos: "harga", gmn: "cara", gmna: "cara", gimana: "cara", gimna: "cara",
  bagaimana: "cara", caranya: "cara", byr: "bayar", pembayaran: "bayar", dibayar: "bayar",
  bayarnya: "bayar", pay: "bayar", tf: "transfer", bikin: "buat", bikinnya: "buat", bkin: "buat",
  buatnya: "buat", membuat: "buat", create: "buat", ga: "tidak", gak: "tidak", gk: "tidak",
  nggak: "tidak", ngga: "tidak", enggak: "tidak", engga: "tidak", tdk: "tidak", bs: "bisa",
  bsa: "bisa", pake: "pakai", make: "pakai", pakek: "pakai", hp: "ponsel", handphone: "ponsel",
  pic: "foto", photo: "foto", gambar: "foto", lagu: "musik", music: "musik", suara: "voice",
  vn: "voice", game: "permainan", games: "permainan", gim: "permainan", mama: "ibu",
  bunda: "ibu", emak: "ibu", ultah: "ulangtahun", paketnya: "paket", edit: "ubah",
  diedit: "ubah", ngedit: "ubah", diubah: "ubah", ganti: "ubah", revisi: "ubah",
  link: "tautan", linknya: "tautan", url: "tautan", kirimnya: "kirim", dikirim: "kirim",
  share: "kirim", bagikan: "kirim", expired: "aktif", kadaluarsa: "aktif", kedaluwarsa: "aktif",
  refund: "kembali", balikin: "kembali", dikembalikan: "kembali", error: "gagal",
  eror: "gagal", macet: "gagal", download: "unduh", simpan: "unduh", admin: "cs",
  hai: "halo", hi: "halo", hello: "halo", helo: "halo", hallo: "halo", assalamualaikum: "halo",
  makasih: "terimakasih", mksh: "terimakasih", thanks: "terimakasih", thx: "terimakasih",
  apk: "aplikasi", register: "daftar", login: "daftar", signup: "daftar",
};

const INTENTS: Intent[] = [
  {
    id: "harga",
    title: "Harga paketnya berapa?",
    words: { harga: 3, paket: 2, berapa: 1, murah: 3, mahal: 3, beda: 2, bedanya: 2, dasar: 2, plus: 2, spesial: 2 },
    reply: () => ({
      text:
        PLANS.map(
          (p) => `${p.name}: ${formatRupiah(p.price)}, ${p.activeLabel}, ${p.gameLimit} permainan${p.voiceNote ? ", bisa voice note" : ""}.`,
        ).join("\n") + "\nSekali bayar, bukan langganan.",
      link: { href: "/#harga", label: "Lihat tabel paket" },
      suggestions: ["Cara bayarnya gimana?", "Cara bikinnya?"],
    }),
  },
  {
    id: "bayar",
    title: "Cara bayarnya gimana?",
    words: { bayar: 4, transfer: 3, qris: 3, dana: 3, gopay: 3, ovo: 3, shopeepay: 3, midtrans: 3, bank: 2, metode: 2 },
    reply: () => ({
      text: "Buat dulu halamanmu, pilih paket, lalu bayar lewat Midtrans. Metode yang tersedia tampil di layar pembayaran. Halaman aktif setelah pembayaran terkonfirmasi.",
      suggestions: ["Sudah bayar tapi belum aktif", "Uang bisa kembali?"],
    }),
  },
  {
    id: "buat",
    title: "Cara bikinnya?",
    words: { buat: 3, mulai: 2, langkah: 3, tutorial: 3, pakai: 1, pesan: 1, order: 3, cara: 1 },
    reply: () => ({
      text: "1. Pilih momen.\n2. Isi nama, cerita, foto, musik, dan surat.\n3. Cek pratinjaunya (gratis).\n4. Pilih paket, bayar, lalu kirim tautannya.",
      link: { href: "/buat", label: "Mulai bikin" },
      suggestions: ["Perlu daftar akun?", "Harga paketnya berapa?"],
    }),
  },
  {
    id: "akun",
    title: "Perlu daftar akun?",
    words: { akun: 4, daftar: 4, aplikasi: 3, install: 3, instal: 3, unduhaplikasi: 3 },
    reply: () => ({ text: "Tidak perlu akun atau aplikasi. Kamu membuat, dan penerima membuka, langsung dari browser." }),
  },
  {
    id: "aktif",
    title: "Halamannya aktif berapa lama?",
    words: { aktif: 3, lama: 2, masa: 2, hilang: 2, selamanya: 3, spesial: 1, hari: 1, berlaku: 3 },
    reply: () => ({
      text: PLANS.map((p) => `${p.name}: ${p.activeLabel}.`).join("\n") + "\nDihitung sejak pembayaran berhasil.",
    }),
  },
  {
    id: "kirim",
    title: "Cara kirim ke penerima?",
    words: { kirim: 4, tautan: 3, penerima: 2, whatsapp: 3, wa: 2, qr: 3 },
    reply: () => ({ text: "Setelah aktif, salin tautannya lalu kirim lewat WhatsApp, DM, atau pesan apa pun. Ada juga kartu QR untuk ditempel di hadiah." }),
  },
  {
    id: "ubah",
    title: "Bisa diedit setelah bayar?",
    words: { ubah: 4, salah: 2, typo: 3, perbaiki: 3 },
    reply: () => ({ text: "Untuk saat ini halaman yang sudah dibayar belum bisa diedit. Cek pratinjau dengan teliti sebelum membayar. Kalau ada salah fatal, hubungi kami.", contact: true }),
  },
  {
    id: "isi",
    title: "Bisa pasang foto, musik, dan voice note?",
    words: { foto: 3, musik: 3, voice: 3, spotify: 3, video: 3, surat: 2, tandatangan: 3, isi: 1 },
    reply: () => ({
      text: `Bisa: foto sampai ${Math.max(...PLANS.map((p) => p.photoLimit))} lembar, musik bawaan, dan surat. Voice note ada di paket ${PLANS.filter((p) => p.voiceNote).map((p) => p.name).join(" dan ")}. Lagu Spotify dan video belum tersedia.`,
    }),
  },
  {
    id: "permainan",
    title: "Ada permainannya?",
    words: { permainan: 4, main: 3, kuis: 3, berdua: 2 },
    reply: () => ({ text: "Ada, namanya Main Berdua. Jumlahnya: " + PLANS.map((p) => `${p.name} ${p.gameLimit}`).join(", ") + " permainan." }),
  },
  {
    id: "hariibu",
    title: "Ada tema Hari Ibu?",
    words: { ibu: 4, tema: 1 },
    reply: () => ({
      text: "Ada. Hari Ibu jatuh pada 22 Desember. Lihat contohnya dulu, lalu bikin versimu untuk Ibu.",
      link: { href: "/contoh/hari-ibu", label: "Lihat contoh Hari Ibu" },
      suggestions: ["Cara bikinnya?", "Harga paketnya berapa?"],
    }),
  },
  {
    id: "momen",
    title: "Momen apa saja yang ada?",
    words: { momen: 4, ulangtahun: 3, ulang: 2, tahun: 1, anniversary: 3, maaf: 3, wisuda: 3, pengakuan: 3, tembak: 3, nembak: 3, natal: 3, tema: 2, desain: 2 },
    reply: () => ({
      text: "Ada Pengakuan, Ulang Tahun, Anniversary, Minta Maaf, dan Wisuda, plus tema hari spesial sesuai musimnya.",
      link: { href: "/buat", label: "Pilih momen" },
    }),
  },
  {
    id: "privasi",
    title: "Aman tidak? Bisa dilihat orang lain?",
    words: { aman: 4, privasi: 4, rahasia: 3, google: 3, orang: 1, data: 2, penipuan: 4, tipu: 3 },
    reply: () => ({
      text: "Tautan halaman memakai kode acak panjang dan tidak muncul di Google. Siapa pun yang memegang tautannya bisa membuka, jadi kirim hanya ke orang yang dituju.",
      link: { href: "/privasi", label: "Baca kebijakan privasi" },
    }),
  },
  {
    id: "kembali",
    title: "Uang bisa kembali?",
    words: { kembali: 3, uang: 2, batal: 4 },
    reply: () => ({ text: "Pembayaran yang sudah berhasil pada dasarnya tidak bisa dikembalikan. Kalau halaman gagal aktif karena kendala dari kami, hubungi kami untuk dicek.", contact: true }),
  },
  {
    id: "kendala",
    title: "Sudah bayar tapi belum aktif",
    words: { gagal: 4, belum: 2, kendala: 4, masalah: 3, tidakbisa: 3, rusak: 3, komplain: 4, lapor: 3, cs: 3, manusia: 3, hubungi: 3, kontak: 4 },
    reply: () => ({ text: "Tunggu beberapa menit lalu muat ulang halaman. Kalau masih belum beres, kirim bukti bayar dan tautan halamanmu ke kami.", contact: true }),
  },
  {
    id: "unduh",
    title: "Bisa disimpan jadi gambar?",
    words: { unduh: 4, kenangan: 2, cetak: 3 },
    reply: () => ({ text: "Bisa. Halaman bisa disimpan sebagai kartu kenangan berbentuk gambar." }),
  },
  {
    id: "halo",
    title: "Halo",
    words: { halo: 3, pagi: 2, siang: 2, sore: 2, malam: 2, permisi: 3, kak: 1, min: 1 },
    reply: () => ({ text: "Halo! Mau tanya apa soal SuprizeGo?", suggestions: QUICK_QUESTIONS }),
  },
  {
    id: "terimakasih",
    title: "Terima kasih",
    words: { terimakasih: 4, oke: 3, ok: 3, sip: 3, siap: 2, mantap: 3 },
    reply: () => ({ text: "Sama-sama! Semoga kejutannya bikin dia senyum." }),
  },
];

export const QUICK_QUESTIONS = [
  "Harga paketnya berapa?",
  "Cara bayarnya gimana?",
  "Cara bikinnya?",
  "Ada tema Hari Ibu?",
  "Halamannya aktif berapa lama?",
];

export function normalize(input: string): string[] {
  const text = input
    .toLowerCase()
    .replace(/terima\s*kasih/g, "terimakasih")
    .replace(/ulang\s*tahun/g, "ulangtahun")
    .replace(/tanda\s*tangan/g, "tandatangan")
    .replace(/(tidak|gak|ga|nggak|gabisa|gk)\s*bisa/g, "tidakbisa")
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!text) return [];

  return text.split(" ").map((raw) => {
    if (SLANG[raw]) return SLANG[raw];
    // buang akhiran umum: harganya -> harga, bisakah -> bisa
    const stem = raw.length > 5 ? raw.replace(/(nya|kah|lah|dong|sih)$/, "") : raw;
    return SLANG[stem] ?? stem;
  });
}

/** Jarak edit; dua huruf tertukar dihitung satu kesalahan. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
      }
    }
  }
  return d[a.length]![b.length]!;
}

function wordScore(token: string, words: Intent["words"]): number {
  if (Object.hasOwn(words, token)) return words[token]!;
  let best = 0;
  for (const [key, weight] of Object.entries(words)) {
    if (key.length < 5 || token.length < 4) continue;
    const allowed = key.length >= 8 ? 2 : 1;
    if (distance(token, key) <= allowed) best = Math.max(best, weight * 0.8);
  }
  return best;
}

export function answer(input: string): CsReply {
  const tokens = [...new Set(normalize(input))];
  // "sudah bayar tapi gagal / belum aktif" adalah keluhan, bukan tanya cara bayar
  const complaint = tokens.includes("bayar") && ["tidakbisa", "gagal", "belum"].some((t) => tokens.includes(t));
  const ranked = INTENTS.map((intent) => ({
    intent,
    score:
      tokens.reduce((sum, token) => sum + wordScore(token, intent.words), 0) +
      (complaint && intent.id === "kendala" ? 5 : 0),
  }))
    // sapaan dan ucapan terima kasih kalah dari pertanyaan sungguhan
    .map((r) => (r.intent.id === "halo" || r.intent.id === "terimakasih" ? { ...r, score: r.score * 0.6 } : r))
    .sort((a, b) => b.score - a.score);

  const [first, second] = ranked;

  if (!first || first.score < 1.5) {
    return {
      text: "Maaf, aku belum paham maksudnya. Coba pilih salah satu di bawah, tulis dengan kata lain, atau hubungi kami.",
      suggestions: QUICK_QUESTIONS.slice(0, 3),
      contact: true,
    };
  }

  // Dua topik sama kuat: tanyakan balik, jangan menebak.
  if (second && second.score === first.score && first.score < 4) {
    return { text: "Maksud kamu yang mana?", suggestions: [first.intent.title, second.intent.title] };
  }

  return first.intent.reply();
}
