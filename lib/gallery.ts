import type { MomentId } from "@/lib/moments";
import type { OpenerId } from "@/lib/openers";
import type { SpecialDayId } from "@/lib/special-days";

/** Galeri desain di beranda: tiap kartu = satu game dengan thumbnail sendiri. */
export type GalleryCategoryId = MomentId | "kenangan";

export type GalleryItem = {
  id: string;
  category: GalleryCategoryId;
  name: string;
  blurb: string;
  /** Mesin game yang dipakai. Satu kategori tidak memakai mesin yang sama dua kali. */
  opener: OpenerId;
  /** Momen yang dipakai tema game dan tujuan tombol Bikin. */
  moment: MomentId;
  /** Hari spesial untuk tema game (kategori Kenangan). */
  themeDay?: SpecialDayId;
  /** Hari spesial yang cocok (kategori Kenangan). */
  fitDays?: readonly SpecialDayId[];
};

export const GALLERY_CATEGORIES: readonly { id: GalleryCategoryId; label: string; intro?: string }[] = [
  { id: "pengakuan", label: "Confess" },
  { id: "ulang-tahun", label: "Ulang Tahun" },
  { id: "anniversary", label: "Anniversary" },
  { id: "minta-maaf", label: "Minta Maaf" },
  { id: "wisuda", label: "Wisuda" },
  {
    id: "kenangan",
    label: "Kenangan",
    intro: "Tiap game dibuat untuk beberapa hari spesial sekaligus, dan tetap bisa dipakai kapan saja.",
  },
];

type Row = [string, string, OpenerId, string];

function build(moment: MomentId, rows: Row[]): GalleryItem[] {
  return rows.map(([id, name, opener, blurb]) => ({ id: `${moment}-${id}`, category: moment, name, blurb, opener, moment }));
}

/**
 * Game polos (tangkap hujan, kartu kembar, amplop biasa) tidak lagi ada di galeri utama.
 * Amplop klasik hanya ada di bagian "Desain klasik (lama)".
 */
export const GALLERY: readonly GalleryItem[] = [
  ...build("pengakuan", [
    ["loker", "Loker Rahasia", "kunci", "Sore jadi malam di lorong kampus: putar kode, buka loker, ambil suratnya."],
    ["jendela", "Jendela Seberang", "labirin", "Dua jendela berhadapan di malam hari. Susuri lorongnya sampai ke kamu."],
    ["kotak-pos", "Kotak Pos Tengah Malam", "harta", "Gali di bawah lampu jalan, temukan tiga amplop yang tertinggal."],
    ["atap", "Atap Bintang", "bintang", "Dari atap gedung, sambungkan bintang sampai jadi namamu."],
    ["lorong", "Lari di Lorong Buku", "petualangan", "Lompati tumpukan buku, kumpulkan catatan kecil sampai ke ujung rak."],
    ["halte", "Halte Senja", "balon", "Menunggu bus di halte, balon-balon membawa pesan yang belum terucap."],
    ["lampion", "Lampion Malam", "kelereng", "Jentik kelereng menyalakan lampion satu per satu."],
  ]),
  ...build("ulang-tahun", [
    ["kue", "Kue Tengah Malam", "lemari", "Dapur jam 23.40: buka lemari, keluarkan kue sebelum dia bangun."],
    ["balon", "Balon Kejutan", "balon", "Pesta di ruang tamu: pompa dan pecahkan balon sampai doanya muncul."],
    ["pinata", "Pukul Piñata", "pinata", "Ayun tongkat, permen berhamburan, kartu doa jatuh satu per satu."],
    ["kado", "Kado Bertumpuk", "kado", "Ketuk tumpukan kado, cari tiga yang berpita emas, tiap kado menyimpan satu doa."],
    ["toples", "Toples Permen", "toples", "Ketuk saat permen tepat di atas toples kaca, tiap tiga permen masuk membuka satu doa."],
    ["kereta", "Kereta Pesta", "kereta", "Jalankan kereta pesta di atas rel, hentikan tepat di tiga peron stasiun, tiap stasiun membawa satu doa."],
    ["taman", "Taman Lampu", "labirin", "Cari jalan di taman lampu hias sampai ke meja kue."],
  ]),
  ...build("anniversary", [
    ["rasi", "Rasi Kita", "bintang", "Lewat lensa teleskop di atap: sambung bintang jadi hati kalian."],
    ["rumah", "Rumah Kita", "labirin", "Bangun rumah kalian lantai demi lantai, lewati lorongnya."],
    ["cincin", "Kotak Cincin", "kunci", "Putar kode tanggal jadian, buka kotak kecil di dalamnya."],
    ["bianglala", "Bianglala Berdua", "petualangan", "Naik bianglala, kumpulkan hati sampai puncak malam."],
    ["toples", "Toples Kenangan", "kelereng", "Satu kelereng, satu kenangan. Isi toplesnya sampai penuh."],
    ["mercusuar", "Mercusuar Senja", "harta", "Gali pasir pantai, cari tiga kunci menuju lampu mercusuar."],
    ["piknik", "Piknik Senja", "balon", "Balon-balon di taman: pecahkan, susun ucapan untuk kalian."],
  ]),
  ...build("minta-maaf", [
    ["hujan", "Hujan Reda", "labirin", "Dari balik jendela kafe: usap embun, cari jalan pulang."],
    ["mangkuk", "Mangkuk Emas", "harta", "Mangkuk yang pecah: putar dan pasang kepingannya dengan emas."],
    ["bunga", "Bunga Layu", "siram", "Siram pelan-pelan sampai bunga mekar lagi."],
    ["perahu", "Perahu Kertas", "petualangan", "Dayung perahu kertas di sungai, bawa surat maaf ke seberang."],
    ["payung", "Payung Bersama", "balon", "Berteduh berdua, pecahkan balon janji satu per satu."],
    ["jembatan", "Jembatan Damai", "kunci", "Putar kode di gembok jembatan, seberangi untuk berdamai."],
    ["beruang", "Beruang Bertambal", "bintang", "Tambal boneka beruang dengan bintang-bintang kecil."],
  ]),
  ...build("wisuda", [
    ["toga", "Hari Toga", "toga", "Tarik tirai, jalan ke tiap sorotan sampai meja hakim, foto kenangan di layar, pindahkan tali toga, lalu lempar topi."],
    ["roket", "Roket Cita-Cita", "roket", "Daratkan roket di tiap planet sampai ke bintang tujuan."],
    ["panggung", "Panggung Selamat", "balon", "Pecahkan balon di panggung, susun ucapan selamatnya."],
    ["gerbang", "Gerbang Kampus", "gerbang", "Tahan layar, susuri taman kampus melewati bangku dan air mancur sampai gerbang terakhir."],
    ["perpus", "Perpustakaan Terakhir", "buku", "Cari tiga buku berpita hati di rak, tiap buku menyimpan satu kenangan kuliah."],
    ["ijazah", "Gulungan Ijazah", "ijazah", "Putar kode angkatan, buka peti gembok emas, ambil gulungan ijazah, topi, dan medali."],
    ["piala", "Piala Juara", "bintang", "Sambung bintang jadi piala untuk si wisudawan."],
  ]),
  {
    id: "kenangan-loteng", category: "kenangan", name: "Kotak di Loteng", blurb: "Kardus tua di loteng: kelupas pita, gali isinya satu per satu.",
    opener: "harta", moment: "pengakuan", themeDay: "hari-ayah", fitDays: ["hari-ayah", "hari-ibu", "hari-guru"],
  },
  {
    id: "kenangan-salju", category: "kenangan", name: "Bola Salju", blurb: "Kotak musik bola salju: putar kelereng sampai lagunya utuh.",
    opener: "kelereng", moment: "pengakuan", themeDay: "natal", fitDays: ["natal", "tahun-baru"],
  },
  {
    id: "kenangan-lentera", category: "kenangan", name: "Lentera Rindu", blurb: "Sambung bintang dan hilal untuk hari raya.",
    opener: "bintang", moment: "pengakuan", themeDay: "lebaran",
    fitDays: ["lebaran", "ramadan", "idul-adha", "tahun-baru-islam", "maulid-nabi", "hari-santri"],
  },
  {
    id: "kenangan-merah-putih", category: "kenangan", name: "Lari Merah Putih", blurb: "Lari membawa bendera, kumpulkan bintang sampai tiang terakhir.",
    opener: "petualangan", moment: "pengakuan", themeDay: "kemerdekaan",
    fitDays: ["kemerdekaan", "sumpah-pemuda", "pahlawan", "pancasila", "kebangkitan-nasional", "batik"],
  },
  {
    id: "kenangan-taman-ibu", category: "kenangan", name: "Taman Ibu", blurb: "Siram bunga di taman kecil untuk orang tersayang.",
    opener: "siram", moment: "pengakuan", themeDay: "hari-ibu", fitDays: ["hari-ibu", "kartini", "hari-anak"],
  },
  {
    id: "kenangan-papan-tulis", category: "kenangan", name: "Papan Tulis Guru", blurb: "Putar kode di lemari guru, buka surat terima kasih.",
    opener: "kunci", moment: "pengakuan", themeDay: "hari-guru", fitDays: ["hari-guru", "hardiknas"],
  },
  {
    id: "kenangan-kotak-surat", category: "kenangan", name: "Kotak Surat Merah Muda", blurb: "Susuri lorong kota sampai kotak surat merah muda.",
    opener: "labirin", moment: "pengakuan", themeDay: "valentine", fitDays: ["valentine"],
  },
  {
    id: "kenangan-pesta-sahabat", category: "kenangan", name: "Pesta Sahabat", blurb: "Pecahkan balon, susun ucapan untuk sahabat.",
    opener: "balon", moment: "pengakuan", themeDay: "persahabatan", fitDays: ["persahabatan", "imlek", "halloween"],
  },
];

/** Desain klasik (lama): hanya amplop, tidak disarankan, ditaruh di bagian lipat. */
export const CLASSIC_OPENER: OpenerId = "amplop";

export function galleryOf(category: GalleryCategoryId): GalleryItem[] {
  return GALLERY.filter((item) => item.category === category);
}
