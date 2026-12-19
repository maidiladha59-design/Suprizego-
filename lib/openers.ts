/** Desain pembuka halaman: amplop klasik atau mini game. */
export const OPENERS = [
  { id: "amplop", name: "Amplop", tagline: "Ketuk amplop, surat terbuka." },
  { id: "kunci", name: "Brankas Surat", tagline: "Game HD: putar roda angka, dengar detaknya." },
  { id: "pinata", name: "Pukul Piñata", tagline: "Game HD: ayun tongkat, permen berhamburan." },
  { id: "kelereng", name: "Jentik Kelereng", tagline: "Game HD: kelereng bergelinding ke toples." },
  { id: "siram", name: "Siram Bunga Layu", tagline: "Game HD: tuang air sampai bunga mekar." },
  { id: "toga", name: "Lempar Toga", tagline: "Tarik tirai, jalan ke meja hakim, pindahkan tali toga, lempar topi." },
  { id: "bintang", name: "Rasi Bintang", tagline: "Game HD: sambung bintang, kata muncul tiap langkah." },
  { id: "balon", name: "Balon Rahasia", tagline: "Game HD: pecahkan balon, kata rahasia terkumpul." },
  { id: "roket", name: "Roket Cita-Cita", tagline: "Game HD: daratkan roket tepat di landasan." },
  { id: "buku", name: "Perpustakaan Terakhir", tagline: "Game HD: cari tiga buku berpita hati di rak." },
  { id: "gerbang", name: "Gerbang Kampus", tagline: "Game HD: tahan layar, susuri taman kampus sampai gerbang." },
  { id: "ijazah", name: "Gulungan Ijazah", tagline: "Game HD: putar kode angkatan, buka peti gulungan ijazah." },
  { id: "lemari", name: "Kue Tengah Malam", tagline: "Game HD: buka lemari dapur, temukan lilin, kue, dan doa." },
  { id: "kereta", name: "Kereta Pesta", tagline: "Game HD: tahan layar, hentikan kereta tepat di peron stasiun." },
  { id: "toples", name: "Toples Permen", tagline: "Game HD: jatuhkan permen ke toples kaca sampai penuh." },
  { id: "sorot", name: "Panggung Selamat", tagline: "Game HD: sorotkan lampu ke tiap huruf spanduk SELAMAT!." },
  { id: "poles", name: "Piala Juara", tagline: "Game HD: gosok piala berdebu sampai berkilau." },
  { id: "rumah", name: "Rumah Kita", tagline: "Game HD: susun lantai rumah dari derek sampai beratap hati." },
  { id: "bianglala", name: "Bianglala Berdua", tagline: "Game HD: ketuk saat gondola merah muda tepat di peron." },
  { id: "piknik", name: "Piknik Senja", tagline: "Game HD: jaga makanan di tikar dari burung sampai senja." },
  { id: "mangkuk", name: "Mangkuk Emas", tagline: "Game HD: seret kepingan mangkuk pecah, sambung dengan emas." },
  { id: "beruang", name: "Beruang Bertambal", tagline: "Game HD: seret tambalan ke lubang yang bentuknya sama." },
  { id: "perahu", name: "Perahu Kertas", tagline: "Game HD: arahkan perahu kertas menghindari batu sampai seberang." },
  { id: "payung", name: "Payung Bersama", tagline: "Game HD: geser payung melindungi dua orang dari hujan." },
  { id: "halte", name: "Halte Senja", tagline: "Game HD: seret balon berpesan ke tali di bangku halte." },
  { id: "lentera", name: "Lentera Rindu", tagline: "Game HD: ketuk lentera yang meredup agar tetap menyala." },
  { id: "pesta", name: "Pesta Sahabat", tagline: "Game HD: tiru urutan tos para sahabat." },
  { id: "kado", name: "Kado Bertumpuk", tagline: "Game HD: cari kado berpita emas di tumpukan." },
  { id: "loteng", name: "Kotak di Loteng", tagline: "Game HD: kelupas pita kardus tua, ambil kenangan di dalamnya." },
  { id: "salju", name: "Bola Salju", tagline: "Game HD: kocok bola kaca, ketuk bintang emas yang melayang." },
  { id: "taman", name: "Taman Ibu", tagline: "Game HD: geser kaleng, siram lima bunga layu sampai mekar." },
  { id: "kapur", name: "Papan Tulis Guru", tagline: "Game HD: seret kapur melewati titik, gambar hati di papan tulis." },
  { id: "surat", name: "Kotak Surat Merah Muda", tagline: "Game HD: tarik dan lepas, lempar surat ke kotak surat." },
  { id: "petualangan", name: "Petualangan", tagline: "Game lari: kumpulkan benda tema, capai hadiah." },
  { id: "labirin", name: "Labirin Surat", tagline: "Game HD: cari jalan ke surat." },
  { id: "tangkap", name: "Hujan Hati", tagline: "Game HD: tangkap hati yang jatuh." },
  { id: "kembar", name: "Kartu Kembar", tagline: "Game HD: cocokkan gambar." },
  { id: "harta", name: "Gali Harta", tagline: "Game HD: gali dan cari 3 kunci." },
] as const;

export type OpenerId = (typeof OPENERS)[number]["id"];

export function normalizeOpener(value: unknown): OpenerId {
  return OPENERS.find((item) => item.id === value)?.id ?? "amplop";
}
