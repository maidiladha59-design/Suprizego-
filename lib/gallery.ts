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
    ["loker", "Loker Rahasia", "loker", "Lorong kampus di sore hari: ketuk loker mencari tiga angka (awas kucing nyempil), lalu putar kode untuk membuka loker merah muda berisi surat."],
    ["jendela", "Jendela Seberang", "jendela", "Dua belas jendela menyala di seberang: ketuk yang berdenyut hati sebelum redup, tiap sinyal membuka satu kata."],
    ["kotak-pos", "Kotak Pos Tengah Malam", "kotakpos", "Surat melayang di malam gelap: ketuk saat lewat di bawah cahaya lampu jalan yang bergoyang, tiap surat masuk kotak pos membuka satu kata."],
    ["atap", "Atap Bintang", "bintang", "Dari atap gedung, sambungkan bintang sampai jadi namamu."],
    ["lorong", "Lari di Lorong Buku", "lorongbuku", "Lari di lorong perpustakaan, ketuk untuk melompati tumpukan buku, ambil catatan kecil sampai pintu di ujung rak, tiap catatan membuka satu kata."],
    ["halte", "Halte Senja", "halte", "Menunggu bus di halte: seret balon-balon pembawa pesan ke tali di bangku, tiap balon membuka satu kata."],
    ["lampion", "Lampion Malam", "lampion", "Tarik dan jentik kelereng ke atas, kenai lampion yang bergoyang sampai menyala, tiap lampion membuka satu kata."],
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
    ["rasi", "Rasi Kita", "teleskop", "Geser lensa teleskop di atap ke tiap bintang dan tahan sampai terkunci, bintang tersambung jadi hati, tiap dua bintang membuka satu kata."],
    ["rumah", "Rumah Kita", "rumah", "Bangun rumah kalian lantai demi lantai: ketuk saat lantai di derek tepat di atas rumah, tiap lantai membuka satu kata."],
    ["cincin", "Kotak Cincin", "cincin", "Putar jari mengitari kotak untuk melepas pita lapis demi lapis, tiap lapis membuka satu kata, lalu cincin berkilau muncul."],
    ["bianglala", "Bianglala Berdua", "bianglala", "Ketuk saat gondola merah muda tepat di peron, tiap pasangan yang naik membuka satu kata."],
    ["toples", "Toples Kenangan", "kelereng", "Satu kelereng, satu kenangan. Isi toplesnya sampai penuh."],
    ["mercusuar", "Mercusuar Senja", "mercusuar", "Geser jari mengarahkan cahaya mercusuar, tuntun empat kapal ke dermaga, tiap kapal membuka satu kata."],
    ["piknik", "Piknik Senja", "piknik", "Jaga makanan di tikar dari burung nakal sampai matahari terbenam, tiap sepertiga senja membuka satu kata."],
  ]),
  ...build("minta-maaf", [
    ["hujan", "Hujan Reda", "awan", "Tahan awan hujan di atas halte sampai reda, tiap awan yang putih menambah pelangi dan membuka satu kata."],
    ["mangkuk", "Mangkuk Emas", "mangkuk", "Mangkuk yang pecah: seret tiap kepingan ke tempatnya dan sambung dengan emas, tiap keping membuka satu kata."],
    ["bunga", "Bunga Layu", "siram", "Siram pelan-pelan sampai bunga mekar lagi."],
    ["perahu", "Perahu Kertas", "perahu", "Arahkan perahu kertas menghindari batu di sungai, bawa surat maaf ke seberang."],
    ["payung", "Payung Bersama", "payung", "Geser payung melindungi dua orang dari hujan berangin, tiap sepertiga hujan membuka satu kata."],
    ["jembatan", "Jembatan Damai", "jembatan", "Tahan layar kiri dan kanan, dua tokoh berjalan dari dua tepi, nyalakan lampion, bertemu di tengah jembatan."],
    ["beruang", "Beruang Bertambal", "beruang", "Tambal boneka beruang: seret tiap tambalan ke lubang yang bentuknya sama."],
  ]),
  ...build("wisuda", [
    ["toga", "Hari Toga", "toga", "Tarik tirai, jalan ke tiap sorotan sampai meja hakim, foto kenangan di layar, pindahkan tali toga, lalu lempar topi."],
    ["roket", "Roket Cita-Cita", "roket", "Daratkan roket di tiap planet sampai ke bintang tujuan."],
    ["panggung", "Panggung Selamat", "sorot", "Geser jari, sorotkan lampu panggung ke tiap huruf SELAMAT!, tiap dua huruf menyala membuka satu ucapan."],
    ["gerbang", "Gerbang Kampus", "gerbang", "Tahan layar, susuri taman kampus melewati bangku dan air mancur sampai gerbang terakhir."],
    ["perpus", "Perpustakaan Terakhir", "buku", "Cari tiga buku berpita hati di rak, tiap buku menyimpan satu kenangan kuliah."],
    ["ijazah", "Gulungan Ijazah", "ijazah", "Putar kode angkatan, buka peti gembok emas, ambil gulungan ijazah, topi, dan medali."],
    ["piala", "Piala Juara", "poles", "Gosok piala emas berdebu sampai berkilau, tiap bagian yang bersih membuka satu kata."],
  ]),
  {
    id: "kenangan-loteng", category: "kenangan", name: "Kotak di Loteng", blurb: "Kardus tua di loteng: kelupas pita merah muda, buka tutupnya, ketuk tiap kenangan yang melayang keluar.",
    opener: "loteng", moment: "pengakuan", themeDay: "hari-ayah", fitDays: ["hari-ayah", "hari-ibu", "hari-guru"],
  },
  {
    id: "kenangan-salju", category: "kenangan", name: "Bola Salju", blurb: "Kocok bola salju di malam dingin, ketuk bintang emas yang melayang sebelum mengendap.",
    opener: "salju", moment: "pengakuan", themeDay: "natal", fitDays: ["natal", "tahun-baru"],
  },
  {
    id: "kenangan-lentera", category: "kenangan", name: "Lentera Rindu", blurb: "Jaga lentera-lentera tetap menyala di malam hari raya: ketuk yang meredup, tiap sepertiga malam membuka satu kata.",
    opener: "lentera", moment: "pengakuan", themeDay: "lebaran",
    fitDays: ["lebaran", "ramadan", "idul-adha", "tahun-baru-islam", "maulid-nabi", "hari-santri"],
  },
  {
    id: "kenangan-merah-putih", category: "kenangan", name: "Lari Merah Putih", blurb: "Ketuk cepat untuk berlari membawa bendera, serahkan ke teman di tiap gapura, tiap pos membuka satu kata sampai bendera berkibar.",
    opener: "bendera", moment: "pengakuan", themeDay: "kemerdekaan",
    fitDays: ["kemerdekaan", "sumpah-pemuda", "pahlawan", "pancasila", "kebangkitan-nasional", "batik"],
  },
  {
    id: "kenangan-taman-ibu", category: "kenangan", name: "Taman Ibu", blurb: "Geser kaleng penyiram di atas taman, siram lima bunga layu sampai mekar untuk orang tersayang.",
    opener: "taman", moment: "pengakuan", themeDay: "hari-ibu", fitDays: ["hari-ibu", "kartini", "hari-anak"],
  },
  {
    id: "kenangan-papan-tulis", category: "kenangan", name: "Papan Tulis Guru", blurb: "Seret kapur melewati titik-titik di papan tulis: gelombang, hati, lalu bintang untuk guru tersayang.",
    opener: "kapur", moment: "pengakuan", themeDay: "hari-guru", fitDays: ["hari-guru", "hardiknas"],
  },
  {
    id: "kenangan-kotak-surat", category: "kenangan", name: "Kotak Surat Merah Muda", blurb: "Tarik dan lepas untuk melempar surat ke kotak surat merah muda yang berpindah-pindah di atas kota.",
    opener: "surat", moment: "pengakuan", themeDay: "valentine", fitDays: ["valentine"],
  },
  {
    id: "kenangan-pesta-sahabat", category: "kenangan", name: "Pesta Sahabat", blurb: "Tiru urutan tos para sahabat di pesta, tiap putaran membuka satu ucapan.",
    opener: "pesta", moment: "pengakuan", themeDay: "persahabatan", fitDays: ["persahabatan", "imlek", "halloween"],
  },
];

/** Desain klasik (lama): hanya amplop, tidak disarankan, ditaruh di bagian lipat. */
export const CLASSIC_OPENER: OpenerId = "amplop";

export function galleryOf(category: GalleryCategoryId): GalleryItem[] {
  return GALLERY.filter((item) => item.category === category);
}
