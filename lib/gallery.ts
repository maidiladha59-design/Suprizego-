import type { MomentId } from "@/lib/moments";
import type { OpenerId } from "@/lib/openers";
import type { SpecialDayId } from "@/lib/special-days";

/** Galeri desain di beranda: tiap kartu = satu desain pembuka + tema. */
export type GalleryCategoryId = MomentId | "kenangan";

export type GalleryItem = {
  id: string;
  category: GalleryCategoryId;
  name: string;
  blurb: string;
  opener: OpenerId;
  /** Momen yang dipakai tema game dan tujuan tombol Bikin. */
  moment: MomentId;
  /** Hari spesial untuk tema game (kategori Kenangan). */
  themeDay?: SpecialDayId;
  /** Hari spesial yang cocok (kategori Kenangan). */
  fitDays?: readonly SpecialDayId[];
};

export const GALLERY_CATEGORIES: readonly { id: GalleryCategoryId; label: string; icon: string; intro?: string }[] = [
  { id: "pengakuan", label: "Pengakuan", icon: "💌" },
  { id: "ulang-tahun", label: "Ulang Tahun", icon: "🎂" },
  { id: "anniversary", label: "Anniversary", icon: "💍" },
  { id: "minta-maaf", label: "Minta Maaf", icon: "🩹" },
  { id: "wisuda", label: "Wisuda", icon: "🎓" },
  {
    id: "kenangan",
    label: "Kenangan",
    icon: "🎁",
    intro: "Tiap game dibuat untuk beberapa hari spesial sekaligus, dan tetap bisa dipakai kapan saja.",
  },
];

type Row = [string, string, OpenerId, string];

function build(moment: MomentId, rows: Row[]): GalleryItem[] {
  return rows.map(([id, name, opener, blurb]) => ({ id: `${moment}-${id}`, category: moment, name, blurb, opener, moment }));
}

export const GALLERY: readonly GalleryItem[] = [
  ...build("pengakuan", [
    ["lari", "Lari Menuju Surat", "petualangan", "Lompati rintangan, kumpulkan hati, sampai ke surat."],
    ["amplop", "Amplop Rahasia", "amplop", "Ketuk amplopnya, lalu surat perasaanmu terbuka."],
    ["lorong", "Lorong Surat", "labirin", "Antar tokoh kecil lewat lorong sampai ke surat."],
    ["hujan", "Hujan Hati", "tangkap", "Tangkap hati yang jatuh sebelum surat muncul."],
    ["kartu", "Kartu Jodoh", "kembar", "Cocokkan pasangan gambar, temukan pesannya."],
    ["harta", "Harta Perasaan", "harta", "Gali tanah, cari tiga kunci menuju isi hati."],
    ["rasi", "Rasi Hati", "bintang", "Sambung bintang sampai membentuk hati."],
  ]),
  ...build("ulang-tahun", [
    ["lari", "Lari Menuju Kue", "petualangan", "Lompati rintangan, kumpulkan bintang, sampai ke kue."],
    ["kado", "Kotak Kado", "amplop", "Buka kado dan baca doa yang disiapkan."],
    ["labirin", "Labirin Pesta", "labirin", "Cari jalan menuju kue ulang tahun."],
    ["bintang", "Tangkap Bintang", "tangkap", "Tangkap bintang harapan yang berjatuhan."],
    ["kue", "Kartu Kue", "kembar", "Temukan pasangan gambar pesta."],
    ["gali", "Gali Kado", "harta", "Gali tiga kado yang tersembunyi."],
    ["balon", "Balon Doa", "balon", "Pecahkan balon, susun kata rahasianya."],
  ]),
  ...build("anniversary", [
    ["lari", "Lari Menuju Cincin", "petualangan", "Lompati rintangan, kumpulkan hati, sampai ke cincin."],
    ["surat", "Surat Kita", "amplop", "Surat perjalanan kalian, dibuka dengan satu ketukan."],
    ["jalan", "Jalan Berdua", "labirin", "Temani tokoh kecil menempuh jalan sampai cincin."],
    ["hujan", "Hujan Kenangan", "tangkap", "Tangkap kenangan yang jatuh satu per satu."],
    ["serasi", "Pasangan Serasi", "kembar", "Cocokkan gambar, seperti kalian berdua."],
    ["peti", "Peti Kenangan", "harta", "Gali peti berisi tiga kunci kenangan."],
    ["rasi", "Rasi Kita", "bintang", "Sambung bintang jadi hati untuk kalian."],
  ]),
  ...build("minta-maaf", [
    ["lari", "Lari Membawa Bunga", "petualangan", "Lompati rintangan, kumpulkan bunga, sampai ke surat maaf."],
    ["surat", "Surat Maaf", "amplop", "Surat yang jujur, dibuka dengan pelan."],
    ["pulang", "Jalan Pulang", "labirin", "Cari jalan pulang menuju surat maaf."],
    ["bunga", "Tangkap Bunga", "tangkap", "Tangkap bunga yang jatuh sebagai tanda damai."],
    ["damai", "Kartu Damai", "kembar", "Cocokkan gambar sampai semua berdamai."],
    ["gali", "Gali Maaf", "harta", "Gali tiga petak untuk menemukan maafnya."],
    ["janji", "Balon Janji", "balon", "Pecahkan balon, susun janji untuk berubah."],
  ]),
  ...build("wisuda", [
    ["lari", "Lari Menuju Toga", "petualangan", "Lompati rintangan, kumpulkan buku, raih toga."],
    ["toga", "Surat Toga", "amplop", "Ketuk amplop, ucapan selamat terbuka."],
    ["jalan", "Jalan Menuju Toga", "labirin", "Antar wisudawan kecil ke ujung perjalanan."],
    ["buku", "Hujan Buku", "tangkap", "Tangkap buku-buku yang berjatuhan."],
    ["studi", "Kartu Studi", "kembar", "Cocokkan gambar kampus dan perjuangan."],
    ["ijazah", "Gali Ijazah", "harta", "Gali tiga kunci menuju kejutan kelulusan."],
    ["balon", "Balon Selamat", "balon", "Pecahkan balon, susun ucapan selamat."],
  ]),
  {
    id: "kenangan-lari", category: "kenangan", name: "Lari Merah Putih", blurb: "Game lari bertema hari spesial yang sedang musim.",
    opener: "petualangan", moment: "pengakuan", themeDay: "kemerdekaan", fitDays: ["kemerdekaan", "natal", "lebaran", "hari-guru"],
  },
  {
    id: "kenangan-pohon", category: "kenangan", name: "Kado di Pohon", blurb: "Gali kado yang terkubur di bawah pohon terang.",
    opener: "harta", moment: "pengakuan", themeDay: "natal", fitDays: ["natal", "tahun-baru"],
  },
  {
    id: "kenangan-bunga", category: "kenangan", name: "Hujan Bunga", blurb: "Tangkap bunga yang jatuh untuk orang tersayang.",
    opener: "tangkap", moment: "pengakuan", themeDay: "hari-ibu", fitDays: ["hari-ibu", "kartini", "hari-anak"],
  },
  {
    id: "kenangan-rapor", category: "kenangan", name: "Rapor Kenangan", blurb: "Cocokkan kartu buku dan toga untuk para guru.",
    opener: "kembar", moment: "pengakuan", themeDay: "hari-guru", fitDays: ["hari-guru", "hardiknas"],
  },
  {
    id: "kenangan-lentera", category: "kenangan", name: "Lentera Rindu", blurb: "Sambung bintang dan hilal untuk hari raya.",
    opener: "bintang", moment: "pengakuan", themeDay: "lebaran",
    fitDays: ["lebaran", "ramadan", "idul-adha", "tahun-baru-islam", "maulid-nabi", "hari-santri"],
  },
  {
    id: "kenangan-ayah", category: "kenangan", name: "Jalan Pulang Ayah", blurb: "Antar tokoh kecil lewat labirin menuju surat untuk ayah.",
    opener: "labirin", moment: "pengakuan", themeDay: "hari-ayah", fitDays: ["hari-ayah"],
  },
  {
    id: "kenangan-merah-putih", category: "kenangan", name: "Merah Putih Kita", blurb: "Tangkap bintang dan kibarkan bendera.",
    opener: "tangkap", moment: "pengakuan", themeDay: "kemerdekaan",
    fitDays: ["kemerdekaan", "sumpah-pemuda", "pahlawan", "pancasila", "kebangkitan-nasional", "batik"],
  },
  {
    id: "kenangan-kotak-surat", category: "kenangan", name: "Cinta di Kotak Surat", blurb: "Ketuk amplop merah muda dari kotak surat.",
    opener: "amplop", moment: "pengakuan", themeDay: "valentine", fitDays: ["valentine"],
  },
  {
    id: "kenangan-balon", category: "kenangan", name: "Balon Perayaan", blurb: "Pecahkan balon, susun ucapan untuk sahabat.",
    opener: "balon", moment: "pengakuan", themeDay: "persahabatan", fitDays: ["persahabatan", "imlek", "halloween"],
  },
];

export const DAY_EMOJI: Record<SpecialDayId, string> = {
  "hari-guru": "🎓", valentine: "💘", imlek: "🏮", lebaran: "🌙", halloween: "🎃", natal: "🎄",
  "tahun-baru": "🎆", "hari-ayah": "👔", "hari-ibu": "🌷", "hari-anak": "🎈", kartini: "👘",
  hardiknas: "📚", kemerdekaan: "🇮🇩", batik: "🧵", "sumpah-pemuda": "✊", pahlawan: "⭐",
  persahabatan: "🤝", ramadan: "🌙", "idul-adha": "🐐", "tahun-baru-islam": "🕌",
  "maulid-nabi": "🕌", "kebangkitan-nasional": "🔔", pancasila: "🦅", "hari-santri": "📿",
};

export function galleryOf(category: GalleryCategoryId): GalleryItem[] {
  return GALLERY.filter((item) => item.category === category);
}
