import type { MomentId } from "./moments";

/** Kata mutiara penutup tiap momen (kalimat asli, singkat). Dipilih tetap dari nama penerima supaya tidak berubah-ubah. */
const PEARLS: Record<MomentId, string[]> = {
  pengakuan: [
    "Keberanian terkecil sering jadi awal cerita terbesar.",
    "Perasaan yang jujur selalu lebih ringan daripada yang disimpan sendiri.",
    "Tak ada kata yang terlambat untuk rasa yang tulus.",
  ],
  "ulang-tahun": [
    "Bertambah usia itu bonus: lebih banyak cerita untuk ditertawakan.",
    "Semoga tahun ini ramah, dan kamu lebih ramah lagi pada dirimu sendiri.",
    "Hari ini milikmu. Rayakan seperti tak ada hari esok yang menunggu.",
  ],
  anniversary: [
    "Cinta bertahan bukan karena tak pernah goyah, tapi karena dua orang mau tinggal.",
    "Hal-hal kecil yang diulang setiap hari adalah bentuk sayang yang paling nyata.",
    "Rumah itu orang, bukan tempat.",
  ],
  "minta-maaf": [
    "Maaf yang tulus tidak mencari pembenaran, hanya jalan pulang.",
    "Mengakui salah adalah cara paling berani untuk menjaga seseorang.",
    "Hubungan yang baik bukan yang tanpa salah, tapi yang mau memperbaiki.",
  ],
  wisuda: [
    "Toga hanya penanda; yang kamu bawa pulang adalah ketekunanmu.",
    "Garis akhir hari ini adalah garis start berikutnya.",
    "Kamu sampai di sini karena tidak berhenti. Terus begitu.",
  ],
};

const FALLBACK = [
  "Kenangan baik tidak pernah usang; ia hanya menunggu diingat.",
  "Hal paling hangat di dunia kadang cuma satu kalimat dari orang yang peduli.",
];

export function pickPearl(moment: string | null | undefined, seed: string): string {
  const list = PEARLS[moment as MomentId] ?? FALLBACK;
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return list[hash % list.length]!;
}
