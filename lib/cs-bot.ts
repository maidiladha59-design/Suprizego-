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
const SLANG_BASE: Record<string, string> = {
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

const SLANG_MORE: Record<string, string> = {
  dmn: "dimana", dimn: "dimana", kpn: "kapan", kpan: "kapan", knp: "kenapa", knapa: "kenapa", kenapa: "kenapa",
  sdh: "sudah", udh: "sudah", udah: "sudah", sudh: "sudah", blm: "belum", blom: "belum", belom: "belum",
  utk: "untuk", buat: "buat", dgn: "dengan", jg: "juga", bgt: "banget", bngt: "banget", tp: "tapi", tpi: "tapi",
  lg: "lagi", lgi: "lagi", emg: "memang", sm: "sama", yg: "yang", dr: "dari", krn: "karena", kl: "kalau", klo: "kalau", kalo: "kalau",
  bsa: "bisa", bisaa: "bisa", bs: "bisa", boleh: "bisa", bole: "bisa", dpt: "dapat", dapet: "dapat",
  gratis: "gratis", free: "gratis", gretong: "gratis", cumacoba: "gratis",
  promo: "promo", diskon: "promo", voucher: "promo", kode: "promo", potongan: "promo", murmer: "murah", murahh: "murah",
  wa: "whatsapp", whatsap: "whatsapp", watsap: "whatsapp", wasap: "whatsapp", ig: "instagram", insta: "instagram",
  
  pacar: "pasangan", gebetan: "pasangan", doi: "pasangan", crush: "pasangan", cewek: "pasangan", cowok: "pasangan",
  istri: "pasangan", suami: "pasangan", bojo: "pasangan", ayang: "pasangan", sayang: "pasangan",
  bapak: "ayah", papa: "ayah", papah: "ayah", abah: "ayah", bokap: "ayah", nyokap: "ibu", ibu: "ibu", mamah: "ibu", mami: "ibu", umi: "ibu",
  sahabat: "teman", bestie: "teman", temen: "teman", sobat: "teman", kawan: "teman", bff: "teman",
  struk: "bukti", invoice: "bukti", resi: "bukti", nota: "bukti", tagihan: "bukti", receipt: "bukti",
  va: "bank", virtualaccount: "bank", mandiri: "bank", bca: "bank", bni: "bank", bri: "bank", permata: "bank",
  shopee: "shopeepay", linkaja: "dana", indomaret: "minimarket", alfamart: "minimarket", alfa: "minimarket", indomart: "minimarket",
  kartu: "kartu", cc: "kartu", kredit: "kartu", debit: "kartu",
  nyoba: "gratis", preview: "pratinjau", previu: "pratinjau", prev: "pratinjau", demo: "pratinjau", contoh: "pratinjau", sample: "pratinjau",
  hapus: "hapus", delete: "hapus", dihapus: "hapus", apus: "hapus", musnahin: "hapus",
  kapsulwaktu: "kapsul", timecapsule: "kapsul", terjadwal: "kapsul", jadwal: "kapsul", jadwalin: "kapsul",
  upgrade: "naik", naikin: "naik", ganti: "ubah", pindah: "naik",
  hilang: "hilang", ilang: "hilang", lupa: "hilang", kelupaan: "hilang", ketinggalan: "hilang", kehapus: "hilang",
  buka: "buka", dibuka: "buka", kebuka: "buka", loading: "buka", lemot: "buka", blank: "buka", putih: "buka", gabisa: "tidakbisa",
  vnote: "voice", rekam: "voice", rekaman: "voice", suaraku: "voice",
  qrcode: "qr", barcode: "qr", scan: "qr", kartuqr: "qr",
  tts: "tandatangan", ttd: "tandatangan", paraf: "tandatangan", signature: "tandatangan",
  bot: "robot", robot: "robot", otomatis: "robot", manusia: "manusia", orang: "orang", asli: "manusia",
  trims: "terimakasih", terimakasi: "terimakasih", tengkyu: "terimakasih", tq: "terimakasih", tks: "terimakasih",
  mkasih: "terimakasih", makasi: "terimakasih", mksih: "terimakasih", thankyou: "terimakasih",
  yoi: "oke", oke: "oke", okee: "oke", okey: "oke", sipp: "sip", siap: "siap", ok: "ok", okay: "oke", gas: "oke", sippp: "sip",
  pagi: "pagi", siang: "siang", sore: "sore", malem: "malam", selamat: "halo", p: "halo", ping: "halo", woi: "halo", oy: "halo", punten: "halo",
  kak: "kak", ka: "kak", kakak: "kak", mimin: "min", gan: "kak", bang: "kak", sis: "kak", mba: "kak", mbak: "kak", mas: "kak",
  syarat: "syarat", aturan: "syarat", larangan: "syarat", dilarang: "syarat", konten: "syarat", sara: "syarat",
  ulangtahun: "ulangtahun", bday: "ulangtahun", birthday: "ulangtahun", hbd: "ulangtahun", lahir: "ulangtahun",
  anniv: "anniversary", anniversary: "anniversary", jadian: "anniversary", jadiannya: "anniversary", tahunan: "anniversary", bulanan: "anniversary",
  sorry: "maaf", sori: "maaf", mf: "maaf", maafin: "maaf", maafkan: "maaf", ngambek: "maaf", berantem: "maaf", marah: "maaf",
  graduation: "wisuda", lulus: "wisuda", sidang: "wisuda", skripsi: "wisuda", toga: "wisuda",
  nembak: "tembak", nyatain: "tembak", ungkapin: "tembak", confess: "tembak", pdkt: "tembak", nyatakan: "tembak",
  christmas: "natal", xmas: "natal", newyear: "tahunbaru", imlek: "imlek", valentine: "valentine", valen: "valentine", lebaran: "lebaran", idulfitri: "lebaran",
  rekomendasi: "saran", rekomen: "saran", saranin: "saran", sarannya: "saran", enaknya: "saran", bagusnya: "saran",
};

const SLANG: Record<string, string> = { ...SLANG_BASE, ...SLANG_MORE };

const INTENTS: Intent[] = [
  {
    id: "harga",
    title: "Harga paketnya berapa?",
    words: { harga: 3, paket: 2, berapa: 1, murah: 3, mahal: 3, beda: 2, bedanya: 2, dasar: 2, plus: 2, spesial: 2, tambahan: 3, langganan: 3, tersembunyi: 3 },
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
    words: { bayar: 4, transfer: 3, qris: 3, dana: 3, gopay: 3, ovo: 3, shopeepay: 3, midtrans: 3, bank: 2, metode: 2, minimarket: 3, kartu: 3 },
    reply: () => ({
      text: "Buat dulu halamanmu, pilih paket, lalu bayar lewat Midtrans. Biasanya ada QRIS, e-wallet, dan transfer bank (virtual account); metode yang benar-benar tersedia tampil di layar pembayaran. Halaman aktif setelah pembayaran terkonfirmasi.",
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
    words: { kirim: 4, tautan: 3, penerima: 2, whatsapp: 3, wa: 2, qr: 3, instagram: 3, bagikan: 3 },
    reply: () => ({ text: "Setelah aktif, salin tautannya lalu kirim lewat WhatsApp, DM, atau pesan apa pun. Ada juga kartu QR untuk ditempel di hadiah." }),
  },
  {
    id: "ubah",
    title: "Bisa diedit setelah bayar?",
    words: { ubah: 5, salah: 2, typo: 3, perbaiki: 3 },
    reply: () => ({ text: "Untuk saat ini halaman yang sudah dibayar belum bisa diedit. Fitur edit ulang segera hadir untuk paket Plus dan Spesial. Sementara itu, cek pratinjau dengan teliti sebelum membayar. Kalau ada salah fatal, hubungi kami.", contact: true }),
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
    words: { momen: 4, ulangtahun: 3, ulang: 2, tahun: 1, anniversary: 3, maaf: 3, wisuda: 3, pengakuan: 3, tembak: 3, nembak: 3, tema: 1, desain: 2 },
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

  {
    id: "gratis",
    title: "Ada yang gratis atau promo?",
    words: { gratis: 4, promo: 4, murah: 1, diskon: 4 },
    reply: () => ({
      text: "Mengisi dan melihat pratinjau halaman tidak dipungut biaya. Bayar baru diminta saat kamu mengaktifkan halaman. Soal promo, harga yang tampil di tabel paket adalah harga yang berlaku.",
      link: { href: "/buat", label: "Coba bikin dulu" },
    }),
  },
  {
    id: "pratinjau",
    title: "Bisa lihat pratinjau dulu sebelum bayar?",
    words: { pratinjau: 3, lihat: 2, tampilan: 3, hasil: 2, dulu: 1, sebelum: 1 },
    reply: () => ({
      text: "Bisa. Sambil mengisi, kamu bisa melihat hasilnya langsung. Bayar baru diperlukan saat halamannya mau diaktifkan dan dikirim.",
      link: { href: "/buat", label: "Mulai dan lihat pratinjau" },
      suggestions: ["Harga paketnya berapa?", "Cara bayarnya gimana?"],
    }),
  },
  {
    id: "lupatautan",
    title: "Tautannya hilang, gimana?",
    words: { hilang: 4, tautan: 2, bukti: 2, dapat: 1 },
    reply: () => ({
      text: "Cek halaman konfirmasi setelah bayar atau riwayat chat tempat kamu pernah menyimpan tautannya. Kalau tetap tidak ketemu, kirim bukti bayar ke kami supaya dicek.",
      contact: true,
    }),
  },
  {
    id: "tidakterbuka",
    title: "Tautannya tidak bisa dibuka",
    words: { buka: 4, tidakbisa: 2, kosong: 3, loading: 3, lemot: 3 },
    reply: () => ({
      text: "Coba muat ulang dan pastikan sinyal stabil. Kalau tampil halaman tidak tersedia, bisa jadi masa aktifnya habis atau tautannya kurang satu huruf: salin ulang tautannya utuh. Masih gagal? Kirim tautannya ke kami.",
      contact: true,
    }),
  },
  {
    id: "habis",
    title: "Kalau masa aktifnya habis?",
    words: { habis: 4, berakhir: 4, lewat: 3, perpanjang: 4, tamat: 3, mati: 2 },
    reply: () => ({
      text: "Setelah masa aktif habis, halaman tidak bisa dibuka lagi. Simpan dulu sebagai gambar kartu kenangan kalau mau mengabadikannya. Perpanjangan belum tersedia, tapi kamu bisa membuat halaman baru kapan saja.",
      suggestions: ["Halamannya aktif berapa lama?", "Bisa disimpan jadi gambar?"],
    }),
  },
  {
    id: "hapus",
    title: "Bisa dihapus?",
    words: { hapus: 5, batalkan: 3, musnah: 3 },
    reply: () => ({
      text: "Halaman otomatis tidak bisa dibuka setelah masa aktifnya habis. Mau dihapus lebih cepat? Hubungi kami dengan menyertakan tautan halamannya.",
      contact: true,
    }),
  },
  {
    id: "foto",
    title: "Berapa banyak foto yang bisa dipasang?",
    words: { foto: 3, banyak: 2, jumlah: 2, lembar: 3, ukuran: 3, besar: 2, kompres: 3, format: 2 },
    reply: () => ({
      text: `Sampai ${Math.max(...PLANS.map((p) => p.photoLimit))} foto per halaman di semua paket. Foto dari ponselmu diperkecil otomatis supaya halamannya ringan dibuka.`,
    }),
  },
  {
    id: "voice",
    title: "Cara pasang voice note?",
    words: { voice: 4, menit: 2, durasi: 3, rekam: 3 },
    reply: () => ({
      text: `Voice note tersedia di paket ${PLANS.filter((p) => p.voiceNote).map((p) => p.name).join(" dan ")}, durasi maksimal 1 menit. Penerima memutarnya langsung di halaman.`,
      link: { href: "/#harga", label: "Lihat paketnya" },
    }),
  },
  {
    id: "tandatangan",
    title: "Bisa pakai tanda tangan sendiri?",
    words: { tandatangan: 5, surat: 1 },
    reply: () => ({
      text: "Bisa. Di bagian surat kamu menggambar tanda tangan langsung di layar dengan jari, lalu tampil di akhir surat untuk penerima.",
    }),
  },
  {
    id: "qr",
    title: "Apa itu kartu QR?",
    words: { qr: 5, tempel: 3, hadiah: 3, kado: 3, scan: 3 },
    reply: () => ({
      text: "Kartu QR berisi tautan halamanmu. Simpan atau cetak, lalu tempel di kado. Penerima tinggal scan pakai kamera ponsel.",
    }),
  },
  {
    id: "kustom",
    title: "Bisa bikin link sendiri?",
    words: { custom: 5, singkat: 3, domain: 3, sendiri: 2, nama: 1 },
    reply: () => ({
      text: "Link custom (nama tautan pilihanmu sendiri) segera hadir, rencananya untuk paket Plus dan Spesial. Sekarang tautan dibuat acak otomatis, dan itu justru menjaga halamanmu tidak mudah ditebak.",
    }),
  },
  {
    id: "kapsul",
    title: "Apa itu kapsul waktu?",
    words: { kapsul: 5, waktu: 1, buka: 1 },
    reply: () => ({
      text: "Kapsul waktu: halaman baru bisa dibuka pada tanggal yang kamu tentukan. Fitur ini segera hadir. Batas jadwalnya mengikuti paket (Dasar sampai 30 hari, Plus dan Spesial sampai 90 hari).",
    }),
  },
  {
    id: "bareng",
    title: "Apa itu ucapan bareng?",
    words: { bareng: 4, ucapan: 3, teman: 3, kolaborasi: 4, patungan: 3, grup: 3, undang: 3 },
    reply: () => ({
      text: "Ucapan bareng: teman-teman ikut menulis ucapan di satu halaman kejutan. Fitur ini segera hadir. Jumlah temannya mengikuti paket: " + PLANS.map((p) => p.name).join(", ") + " masing-masing 10, 50, dan 100 teman.",
    }),
  },
  {
    id: "eksklusif",
    title: "Apa itu desain eksklusif?",
    words: { eksklusif: 5, khusus: 3, desain: 1 },
    reply: () => ({
      text: "Desain eksklusif bertanda khusus akan jadi bagian paket Spesial dan segera hadir. Semua desain biasa sudah bisa dipakai di semua paket.",
    }),
  },
  {
    id: "segera",
    title: "Fitur apa yang segera hadir?",
    words: { segera: 4, hadir: 3, fitur: 2, rencana: 3, update: 3, baru: 1 },
    reply: () => {
      const soon = [...new Set(PLANS.flatMap((p) => p.features.filter((f) => f.availability === "soon").map((f) => f.label.replace(/\s*\(.*\)/, ""))))];
      return {
        text: `Yang sedang disiapkan: ${soon.join(", ")}. Belum ada tanggal pasti, dan labelnya di tabel paket ditandai "Segera hadir".`,
        link: { href: "/#harga", label: "Lihat tabel paket" },
      };
    },
  },
  {
    id: "pengakuan",
    title: "Cara nembak lewat SuprizeGo?",
    words: { tembak: 5, pasangan: 3, pengakuan: 3, suka: 3, perasaan: 3 },
    reply: () => ({
      text: "Pilih momen Pengakuan. Penerima melihat pertanyaanmu lalu bisa menjawab Ya atau Nggak, dan keduanya disambut dengan sopan.",
      link: { href: "/buat/pengakuan", label: "Bikin Pengakuan" },
    }),
  },
  {
    id: "ulangtahun",
    title: "Cara bikin kejutan ulang tahun?",
    words: { ulangtahun: 5, kado: 1 },
    reply: () => ({
      text: "Pilih momen Ulang Tahun, isi nama, cerita, foto, musik, dan surat, lalu kirim tautannya tepat di hari-H.",
      link: { href: "/buat/ulang-tahun", label: "Bikin Ulang Tahun" },
    }),
  },
  {
    id: "anniversary",
    title: "Ada momen Anniversary?",
    words: { anniversary: 5, jadian: 3, pasangan: 1 },
    reply: () => ({
      text: "Ada. Momen Anniversary cocok untuk merayakan perjalanan kalian dengan foto, cerita, dan surat.",
      link: { href: "/buat/anniversary", label: "Bikin Anniversary" },
    }),
  },
  {
    id: "mintamaaf",
    title: "Cara minta maaf lewat SuprizeGo?",
    words: { maaf: 5, damai: 3, salah: 1 },
    reply: () => ({
      text: "Pilih momen Minta Maaf. Tulis suratmu dengan tulus; penerima bebas membalas kapan pun dia siap.",
      link: { href: "/buat/minta-maaf", label: "Bikin Minta Maaf" },
    }),
  },
  {
    id: "wisuda",
    title: "Ada momen Wisuda?",
    words: { wisuda: 5, selamat: 1 },
    reply: () => ({
      text: "Ada. Momen Wisuda untuk mengucapkan selamat atas kelulusan, lengkap dengan foto dan surat.",
      link: { href: "/buat/wisuda", label: "Bikin Wisuda" },
    }),
  },
  {
    id: "harispesial",
    title: "Ada tema Natal atau hari spesial lain?",
    words: { natal: 4, valentine: 4, lebaran: 4, imlek: 4, kartini: 4, halloween: 4, tahunbaru: 4, guru: 4, ayah: 4, anak: 2, hari: 1 },
    reply: () => ({
      text: "Ada tema Hari Guru, Valentine, Imlek, Lebaran, Halloween, Natal, Tahun Baru, Hari Ayah, Hari Ibu, Hari Anak, dan Kartini. Temanya mengikuti kalender; lihat banner di bagian atas halaman utama.",
      link: { href: "/buat", label: "Pilih momen" },
    }),
  },
  {
    id: "syarat",
    title: "Isi apa yang dilarang?",
    words: { syarat: 5 },
    reply: () => ({
      text: "Jangan isi konten kasar, melecehkan, SARA, atau yang melanggar hukum. Rinciannya ada di halaman Syarat.",
      link: { href: "/syarat", label: "Baca syarat" },
    }),
  },
  {
    id: "perangkat",
    title: "Bisa dibuka di HP dan laptop?",
    words: { ponsel: 3, laptop: 3, komputer: 3, browser: 3, chrome: 3, safari: 3, iphone: 3, android: 3, ios: 3 },
    reply: () => ({ text: "Bisa. Cukup pakai browser seperti Chrome atau Safari, di ponsel maupun laptop. Tampilannya paling nyaman di ponsel." }),
  },
  {
    id: "robot",
    title: "Kamu manusia atau robot?",
    words: { robot: 5, siapa: 3, manusia: 2, otomatis: 1 },
    reply: () => ({
      text: "Aku Si Amplop, penjawab otomatis tanpa AI: jawabanku diambil dari daftar yang sudah disiapkan. Kalau butuh dibantu manusia, hubungi kami lewat email.",
      contact: true,
    }),
  },
  {
    id: "naikpaket",
    title: "Bisa ganti atau naik paket?",
    words: { naik: 4, paket: 1 },
    reply: () => ({
      text: "Sebelum bayar kamu bebas mengganti paket di langkah terakhir. Setelah bayar, perubahan paket belum tersedia di sistem; hubungi kami kalau memang perlu.",
      contact: true,
    }),
  },
  {
    id: "bukti",
    title: "Dapat bukti pembayaran?",
    words: { bukti: 4, konfirmasi: 3, email: 2 },
    reply: () => ({
      text: "Setelah pembayaran berhasil, kamu melihat halaman konfirmasi berisi tautan kejutanmu. Bukti dari metode bayarmu (bank atau e-wallet) juga tersimpan di aplikasinya. Simpan keduanya.",
    }),
  },
  {
    id: "berkali",
    title: "Bisa dibuka berkali-kali?",
    words: { berkali: 4, kali: 3, sekali: 2 },
    reply: () => ({ text: "Bisa. Selama masih aktif, tautannya bisa dibuka berkali-kali oleh siapa pun yang memegangnya." }),
  },
  {
    id: "saran",
    title: "Bingung pilih momen, ada saran?",
    words: { saran: 4, bingung: 3, cocok: 3, pilih: 1 },
    reply: () => ({
      text: "Ulang Tahun dan Anniversary untuk merayakan, Pengakuan untuk mengungkapkan perasaan, Minta Maaf untuk berdamai, Wisuda untuk selamat lulus. Pilih sesuai suasananya, lalu lihat pratinjau sebelum bayar.",
      link: { href: "/buat", label: "Pilih momen" },
    }),
  },
  {
    id: "bantuan",
    title: "CS bisa bantu apa saja?",
    words: { bantu: 3, bantuan: 3, menu: 3, tanya: 2, layanan: 3 },
    reply: () => ({
      text: "Aku bisa jawab soal harga, cara bayar, cara bikin, masa aktif, foto, musik, voice note, permainan, momen, dan keamanan. Pilih salah satu di bawah atau tulis pertanyaanmu.",
      suggestions: QUICK_QUESTIONS.slice(0, 4),
    }),
  },
];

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
