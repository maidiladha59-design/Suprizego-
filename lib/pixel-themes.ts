/** Tema game 8-bit mengikuti momen atau hari penting. */
export const SPRITES = {
  hati: ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  surat: ["1111111", "1100011", "1010101", "1001001", "1000001", "1111111"],
  orang: ["0011100", "0011100", "0001000", "0111110", "0001000", "0010100", "0110110"],
  bunga: ["0010100", "0111110", "0011100", "0111110", "0010100", "0001000", "0001000"],
  bintang: ["0001000", "0001000", "1111111", "0111110", "0011100", "0110110", "0100010"],
  kunci: ["0111000", "0101000", "0111111", "0000101", "0000101"],
  keranjang: ["1000001", "1111111", "0101010", "0111110"],
  toga: ["0001000", "0111110", "1111111", "0111111", "0111101", "0000001", "0000011"],
  kue: ["0010100", "0010100", "0111110", "1111111", "1010101", "1111111", "1111111"],
  cincin: ["0011100", "0001000", "0011100", "0100010", "0100010", "0100010", "0011100"],
  bulan: ["0011100", "0111000", "1110000", "1110000", "1110000", "0111000", "0011100"],
  bendera: ["1111111", "1111111", "1111111", "1000001", "1000001", "1111111", "1000000"],
  pohon: ["0001000", "0011100", "0111110", "0011100", "0111110", "1111111", "0001000"],
  buku: ["0000000", "1110111", "1001001", "1001001", "1001001", "1111111", "0001000"],
  gulungan: ["0000000", "0111111", "1000001", "1010101", "1000001", "0111111", "0000000"],
  kado: ["0101010", "0010100", "1111111", "1110111", "1110111", "1110111", "1111111"],
  balon: ["0111110", "1111111", "1111111", "1111111", "0111110", "0001000", "0001000"],
  lampion: ["0001000", "0111110", "1111111", "1111111", "1111111", "0111110", "0010100"],
  ketupat: ["0001000", "0011100", "0111110", "1111111", "0111110", "0011100", "0001000"],
  batu: ["0000000", "0000000", "0011100", "0111110", "1111111", "1111111", "1111111"],
  labu: ["0001000", "0011100", "1111111", "1111111", "1111111", "1111111", "0111110"],
};
export type Sprite = keyof typeof SPRITES;

/** Latar petualangan: tiap tema punya pemandangannya sendiri. */
export type Scene = "kampus" | "pesta" | "bukit" | "taman" | "kota" | "masjid" | "salju" | "merdeka";
export type Hat = "none" | "toga" | "pesta" | "santa" | "peci" | "bunga" | "ikat";
export type Mood = "ceria" | "pesta" | "syahdu" | "romantis" | "natal" | "megah";

export type PixelTheme = {
  label: string;
  item: Sprite;
  goal: Sprite;
  color: string;
  bg: string;
  scene: Scene;
  hat: Hat;
  mood: Mood;
  obstacle: Sprite;
  night: boolean;
  /** Kalimat pembuka di layar judul dan di atas permainan. */
  intro: string;
};

type Extra = Partial<Pick<PixelTheme, "scene" | "hat" | "mood" | "obstacle" | "night" | "intro">>;

const make = (label: string, item: Sprite, goal: Sprite, color: string, bg: string, extra: Extra = {}): PixelTheme => ({
  label,
  item,
  goal,
  color,
  bg,
  scene: "bukit",
  hat: "none",
  mood: "ceria",
  obstacle: "batu",
  night: false,
  intro: "Lari, lompati rintangan, kumpulkan 6 benda, lalu capai hadiahnya!",
  ...extra,
});

const MOMENTS: Record<string, PixelTheme> = {
  pengakuan: make("Edisi Pengakuan", "hati", "surat", "#E5487D", "#FFE3EE", { scene: "bukit", hat: "bunga", mood: "romantis", intro: "Kumpulkan 6 hati di jalan menuju surat rahasia." }),
  "ulang-tahun": make("Edisi Ulang Tahun", "balon", "kue", "#7C5CFF", "#FFF1B8", { scene: "pesta", hat: "pesta", mood: "pesta", intro: "Tangkap 6 balon pesta, lalu tiup lilin kuenya!" }),
  anniversary: make("Edisi Anniversary", "hati", "cincin", "#C9356E", "#F3E3FF", { scene: "bukit", hat: "bunga", mood: "romantis", intro: "Kumpulkan 6 hati kenangan sampai ketemu cincinnya." }),
  "minta-maaf": make("Edisi Minta Maaf", "bunga", "surat", "#2B7BB3", "#DFF1FF", { scene: "taman", mood: "syahdu", intro: "Petik 6 bunga, bawa maafnya ke surat di ujung jalan." }),
  wisuda: make("Edisi Wisuda", "buku", "toga", "#1F3A93", "#E4F7C5", { scene: "kampus", hat: "toga", mood: "megah", obstacle: "batu", intro: "Kumpulkan 6 buku, lompati rintangan, lalu raih toga wisudamu!" }),
};

const DAYS: Record<string, PixelTheme> = {
  "hari-ibu": make("Edisi Hari Ibu", "bunga", "hati", "#C9356E", "#FFE3EE", { scene: "taman", hat: "bunga", mood: "romantis", intro: "Petik 6 bunga untuk Ibu, lalu antar sampai ke hatinya." }),
  "hari-ayah": make("Edisi Hari Ayah", "bintang", "hati", "#1F3A93", "#DFF1FF", { scene: "kota", mood: "megah", intro: "Kumpulkan 6 bintang untuk Ayah, pahlawan di rumah." }),
  "hari-guru": make("Edisi Hari Guru", "buku", "toga", "#1F6F5C", "#FFF1B8", { scene: "kampus", hat: "toga", mood: "ceria", intro: "Kumpulkan 6 buku ilmu dan antar terima kasih ke Bapak/Ibu Guru." }),
  hardiknas: make("Edisi Pendidikan", "buku", "toga", "#1F6F5C", "#FFF1B8", { scene: "kampus", hat: "toga", mood: "ceria", intro: "Kumpulkan 6 buku, raih mimpi di ujung jalan belajar." }),
  valentine: make("Edisi Valentine", "hati", "cincin", "#D7263D", "#FFD9E4", { scene: "bukit", hat: "bunga", mood: "romantis", intro: "Kumpulkan 6 hati cinta sampai ke cincin di ujung jalan." }),
  lebaran: make("Edisi Lebaran", "ketupat", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "ceria", obstacle: "batu", intro: "Kumpulkan 6 ketupat dan sambut hari kemenangan!" }),
  ramadan: make("Edisi Ramadan", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "syahdu", night: true, intro: "Kumpulkan 6 bintang malam sampai bulan sabit menyambutmu." }),
  natal: make("Edisi Natal", "kado", "pohon", "#17603A", "#FFE9E0", { scene: "salju", hat: "santa", mood: "natal", intro: "Kumpulkan 6 kado sampai pohon Natal bersinar!" }),
  "tahun-baru": make("Edisi Tahun Baru", "bintang", "kue", "#7C5CFF", "#E5E0FF", { scene: "kota", hat: "pesta", mood: "pesta", night: true, intro: "Tangkap 6 bintang sebelum hitung mundur selesai!" }),
  kemerdekaan: make("Edisi Kemerdekaan", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah", intro: "Kumpulkan 6 bintang semangat, lalu kibarkan benderanya!" }),
  imlek: make("Edisi Imlek", "lampion", "bintang", "#D7263D", "#FFE9C7", { scene: "kota", mood: "pesta", night: true, intro: "Kumpulkan 6 lampion keberuntungan sampai bintang rezeki muncul." }),
  halloween: make("Edisi Halloween", "labu", "kado", "#E07A1F", "#FFE0B8", { scene: "kota", mood: "pesta", night: true, intro: "Kumpulkan 6 labu sebelum tengah malam, ada kejutan menunggu." }),
  "hari-anak": make("Edisi Hari Anak", "balon", "kue", "#2B7BB3", "#DFF1FF", { scene: "pesta", hat: "pesta", mood: "pesta", intro: "Tangkap 6 balon warna-warni dan menangkan kuenya!" }),
  kartini: make("Edisi Kartini", "bunga", "buku", "#C9356E", "#FFE3EE", { scene: "taman", hat: "bunga", mood: "romantis", intro: "Petik 6 bunga dan lanjutkan semangat Kartini lewat buku." }),
  batik: make("Edisi Batik", "bunga", "hati", "#8A4B1F", "#FFF1B8", { scene: "taman", mood: "ceria", intro: "Kumpulkan 6 bunga batik sampai ke hadiahnya." }),
  "sumpah-pemuda": make("Edisi Sumpah Pemuda", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah", intro: "Kumpulkan 6 bintang pemuda dan kibarkan benderanya." }),
  pahlawan: make("Edisi Pahlawan", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah", intro: "Kumpulkan 6 bintang jasa sampai bendera berkibar." }),
  persahabatan: make("Edisi Persahabatan", "hati", "kado", "#E07A1F", "#FFF1B8", { scene: "bukit", mood: "ceria", intro: "Kumpulkan 6 hati sahabat dan buka hadiahnya bareng." }),
  "idul-adha": make("Edisi Idul Adha", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "syahdu", intro: "Kumpulkan 6 bintang kebaikan sampai bulan sabit bersinar." }),
  "tahun-baru-islam": make("Edisi Tahun Baru Islam", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "syahdu", night: true, intro: "Kumpulkan 6 bintang harapan untuk tahun yang baru." }),
  "maulid-nabi": make("Edisi Maulid Nabi", "bintang", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "syahdu", night: true, intro: "Kumpulkan 6 bintang selawat sampai bulan sabit muncul." }),
  "hari-santri": make("Edisi Hari Santri", "buku", "bulan", "#1F7A4D", "#E9F7D9", { scene: "masjid", hat: "peci", mood: "ceria", intro: "Kumpulkan 6 kitab ilmu dan raih cahaya di ujung jalan." }),
  "kebangkitan-nasional": make("Edisi Kebangkitan Nasional", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah", intro: "Kumpulkan 6 bintang kebangkitan dan kibarkan benderanya." }),
  pancasila: make("Edisi Pancasila", "bintang", "bendera", "#C8102E", "#FFF4E0", { scene: "merdeka", hat: "ikat", mood: "megah", intro: "Kumpulkan 6 bintang dan kibarkan bendera persatuan." }),
};

export function pixelTheme(moment: string, specialDay?: string | null): PixelTheme {
  const day = specialDay ? DAYS[specialDay] : undefined;
  if (day) return day;
  if (specialDay) return make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8", { scene: "pesta", hat: "pesta", mood: "pesta" });
  return MOMENTS[moment] ?? make("Edisi Spesial", "bintang", "surat", "#7C5CFF", "#FFF1B8", { scene: "pesta", hat: "pesta", mood: "pesta" });
}

/** Semua kalimat pembuka (untuk terjemahan). */
export function allPixelIntros(): string[] {
  return [...Object.values(MOMENTS), ...Object.values(DAYS)].map((theme) => theme.intro);
}
