// Tambahan pemahaman Si Amplop (Revision 76): topik baru, singkatan, keluhan, obrolan, dan ingatan nama.
import { CONTACT_EMAIL, CONTACT_NAME } from "./contact";
import { pick, type CsReply, type Intent } from "./cs-types";
import { PLANS } from "./plans";

const reply = (text: string, extra: Partial<CsReply> = {}): CsReply => ({ text, ...extra });
const planNames = (list: readonly { name: string }[]) => list.map((p) => p.name).join(", ");

/** Frasa -> kata gabungan. Dijalankan lebih dulu daripada PHRASES bawaan. */
export const EXTRA_PHRASES: [RegExp, string][] = [
  [/siapa\s*(itu\s*)?(admin|adminnya|mimin|pengelola|owner|cs)\b|\b(admin|mimin|owner|pengelola)(nya)?\s*(itu\s*)?siapa|nama\s*(admin|mimin|owner|pengelola)|kenalin\s*(admin|owner)|admin(nya)?\s*(manusia|orang)\s*(bukan|kah)?/g, " siapaadmin "],
  [/(jam|kapan)\s*(buka|operasional|online|aktif|balas|dibalas)|(admin|cs|mimin|min)\s*(online|aktif|buka|ada)\s*(jam|kapan|ga|gak|nggak|kah)?|24\s*jam|jam\s*kerja|lama\s*(balas|dibalas|bales)|dibalas\s*(kapan|berapa)/g, " jambalas "],
  [/komplen|komplain|complain|keluhan|protes|kecewa|mengecewakan|(ga|gak|nggak|tidak)\s*puas|pelayanan\s*(buruk|jelek)|parah\s*banget|zonk/g, " komplain "],
  [/cicil(an)?|\bdp\b|down\s*payment|kredit|pay\s*later|paylater|bayar\s*nanti|nyicil|hutang|utang|ngutang|bayar\s*belakangan/g, " cicilan "],
  [/(musik|lagu|suara|audio|backsound)\s*(nya)?\s*(kok\s*)?(ga|gak|nggak|tidak|belum|ngga|gk)\s*(muncul|bunyi|keluar|jalan|main|kedengeran|kedengaran|ada|bisa)|(kok\s*)?(ga|gak|nggak|tidak|belum|ngga|gk)\s*(muncul|bunyi|keluar|ada|kedengeran|kedengaran)\s*(musik|lagu|suara|audio|backsound)|tidak\s*ada\s*(suara|musik)|ga\s*ada\s*(suara|musik)|gak\s*ada\s*(suara|musik)|hening|senyap/g, " musikmasalah "],
  [/(link|tautan|url)\s*(nya)?\s*(terlalu\s*)?(kepanjangan|panjang|pendek|singkat|dipendekin|diperpendek|dipersingkat)|pendekin\s*(link|tautan)|short\s*link/g, " tautanringkas "],
  [/(kamu|km|kau|lu)\s*(cewek|cowok|laki|perempuan|wanita|pria|cewe|cowo)|jenis\s*kelamin|gender\s*(kamu|mu)/g, " gender "],
  [/ceritain|ceritakan|cerita(in)?\s*(dong|aja|sesuatu|apa|lucu|seru|pendek|kisah)|kisah\s*(lucu|seru|dong)|dongeng|story\s*time/g, " ceritaminta "],
  [/fakta\s*(unik|menarik|lucu|seru)?|tahukah\s*kamu|tau\s*(nggak|ga|gak)|tahu\s*(nggak|ga|gak)|trivia|info\s*unik|wawasan/g, " faktaunik "],
  [/(link|tautan|url)\s*(untuk\s*)?(edit|ubah|ngedit|mengedit|rahasia)|edit\s*(link|tautan|url)|(lupa|hilang|ilang)\s*(link|tautan)\s*(edit|ubah)/g, " tautanedit "],
  [/(sudah|udah|sdh|udh|belum|blm|apakah)\s*(dibuka|dibaca|dilihat|diliat)\s*(sama\s*)?(penerima|dia|doi|nya)?|(penerima|dia|doi)\s*(sudah|udah|sdh|udh|belum|blm)\s*(buka|baca|lihat|liat)|cek\s*(dibuka|dibaca)|notif(ikasi)?\s*(dibuka|dibaca)|tau\s*kalau\s*(dibuka|dibaca)/g, " sudahdibuka "],
  [/warna\s*(amplop|surat|halaman)|amplop\s*(warna|berwarna)|ganti\s*warna|pilihan\s*warna|warna\s*apa\s*aja/g, " warnaamplop "],
  [/perpanjang|extend|(nambah|tambah)\s*masa\s*aktif|aktifin\s*lagi|aktifkan\s*lagi|hidupkan\s*lagi|renew/g, " perpanjang "],
  [/\bmin\b|\bmimin\b|\bkak\s*min\b/g, " halo "],
  [/kode\s*(teman|referral|referal|ajakan|undangan)|\breferr?al\b|ajak\s*teman|amplop\s*(pertama|gratis)|coba\s*gratis|gratis\s*(1|satu)\s*amplop|bikin\s*juga\s*buat\s*dia/g, " promo gratis "],
];

const NAME_STOP = new Set([
  "ini", "itu", "kamu", "aku", "saya", "gue", "gw", "admin", "bot", "apa", "siapa", "dong", "ya", "yah", "nih", "kok", "sih", "mau", "ingin", "pengen",
  "bukan", "nggak", "tidak", "baru", "lagi", "sendiri", "dia", "doi", "mu", "ku", "kak", "bro", "sis", "min",
]);

/** Menangkap "namaku Budi", "panggil aku Sari", "my name is Rina". */
export function detectName(raw: string): string | null {
  const match = raw.match(
    /(?:nama\s*(?:aku|ku|saya|gue|gw|akunya)\s*(?:adalah|itu|ya)?|namaku|namaqu|panggil\s*(?:aku|saya|gue|gw|ku)|aku\s*(?:biasa\s*)?dipanggil|saya\s*(?:biasa\s*)?dipanggil|call\s*me|my\s*name\s*is|i\s*am|i['’]m)\s*[:,-]?\s+([A-Za-z][A-Za-z'’-]{1,19})\b/i,
  );
  const word = match?.[1];
  if (!word || NAME_STOP.has(word.toLowerCase())) return null;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

const MINI_STORIES = [
  "Alkisah ada amplop kecil yang takut dibuka 💌 Katanya, \"Kalau dibuka, isiku terlihat semua dong.\" Si surat menjawab, \"Justru itu gunanya kita, Plop: biar yang dibuka tahu dia disayang.\" Sejak itu si amplop berani keluar rumah dan jadi kurir kejutan paling terkenal sekampung 😆",
  "Ada seorang anak yang menulis surat \"Maaf ya\" untuk sahabatnya, lalu menyimpannya tiga minggu karena gengsi 😭 Pas akhirnya dikirim, balasannya cuma: \"Aku nunggu itu dari kemarin.\" Moral: kata maaf yang tertunda tetap lebih baik daripada yang nggak pernah sampai 🕊️",
  "Di sebuah kantor, ada kue ulang tahun yang dikirim diam-diam tanpa nama pengirim 🎂 Semua orang menebak-nebak, ujungnya yang paling heboh malah si pengirim sendiri, yang pura-pura nggak tahu sambil makan potongan terbesar 😂",
  "Konon, ada halaman kejutan yang dibuka tengah malam tepat jam 00.00 ⏰ Si penerima bangun cuma karena kebelet pipis, tapi pulang-pulang malah senyum-senyum sendiri sampai subuh 🥹 Kejutan memang nggak pernah tahu waktu.",
  "Seorang wisudawan bilang ke ibunya, \"Bu, aku nggak jago bikin pidato terima kasih.\" Si ibu cuma jawab, \"Ya sudah, tulis aja, Nak. Ibu bakal baca pelan-pelan, berkali-kali.\" Besoknya ibunya membuka satu link, dan dompetnya... eh, tisunya yang habis dulu 🎓😭",
];

const FACTS = [
  "Tahukah kamu? 📮 Perangko pertama di dunia, Penny Black, terbit di Inggris pada tahun 1840. Sejak itu mengirim surat jadi jauh lebih gampang (dan lebih romantis) ✨",
  "Fakta unik: kata \"surprise\" berasal dari bahasa Prancis kuno \"surprendre\" yang artinya \"menangkap secara tiba-tiba\" 🎁 Jadi kejutan itu memang sengaja menangkap hati orang, hehe.",
  "Di Indonesia kita kenal \"angpao\", amplop merah berisi hadiah yang dibagikan saat Imlek 🧧 Di Jepang ada juga \"shugi-bukuro\", amplop khusus untuk hadiah uang di pesta pernikahan. Ternyata amplop itu bahasa sayang lintas budaya 💌",
  "Banyak orang menyimpan surat tulisan tangan bertahun-tahun, sementara chat sering tenggelam dalam hitungan hari 📜 Makanya halaman kejutan terasa spesial: bisa dibuka lagi kapan pun selama masih aktif 🥹",
  "Tahu nggak? Senyum yang tulus melibatkan otot di sekitar mata, bukan cuma mulut 😊 Jadi kalau penerima kejutanmu matanya ikut menyipit, itu tanda kejutanmu berhasil 🎉",
];

export const EXTRA_INTENTS: Intent[] = [
  {
    id: "siapaadmin",
    title: "Siapa admin SuprizeGo?",
    words: { siapaadmin: 14 },
    reply: () =>
      reply(
        `Admin SuprizeGo adalah ${CONTACT_NAME} 🧑‍💻 yang mengelola layanan ini langsung. Kalau aku, Si Amplop 💌, maskot sekaligus penjawab otomatis (bukan AI beneran) yang siaga 24 jam. Mau bicara dengan admin? Kirim email ke ${CONTACT_EMAIL} 📧 dan sertakan tautan halaman serta bukti bayar biar cepat dibantu ya!`,
        { contact: true, suggestions: ["Admin online jam berapa?"] },
      ),
  },
  {
    id: "jambalas",
    title: "Admin online jam berapa?",
    words: { jambalas: 14 },
    reply: () =>
      reply(
        `Aku, Si Amplop, siaga 24 jam untuk pertanyaan umum 😎 Kalau butuh admin (manusia), kirim email ke ${CONTACT_EMAIL} dan akan dibalas secepatnya. Biar lebih cepat, tulis tautan halaman, nomor pesanan, dan masalahnya dengan singkat ya 🙏`,
        { contact: true },
      ),
  },
  {
    id: "komplain",
    title: "Aku mau komplain",
    words: { komplain: 14 },
    reply: () =>
      reply(
        pick([
          `Maaf banget kalau pengalamanmu kurang menyenangkan 🙏 Ceritakan kendalanya lewat email ke ${CONTACT_EMAIL} ya. Sertakan tautan halaman, nomor pesanan, dan screenshot kalau ada, biar admin bisa cek satu per satu.`,
          `Terima kasih sudah mau bilang, kak 🙏 Keluhan itu penting buat kami. Kirim detailnya ke ${CONTACT_EMAIL} (tautan halaman, nomor pesanan, dan apa yang terjadi), nanti dicek dan dibantu semampu kami.`,
        ]),
        { contact: true },
      ),
  },
  {
    id: "cicilan",
    title: "Bisa dicicil atau DP?",
    words: { cicilan: 14 },
    reply: () => {
      const cheapest = Math.min(...PLANS.map((p) => p.price));
      return reply(
        `Saat ini belum ada cicilan, DP, atau bayar belakangan ya 🙏 Pembayarannya sekali bayar penuh (bukan langganan), mulai dari Rp${cheapest.toLocaleString("id-ID")}. Kabar baiknya: mengisi halaman dan melihat pratinjau gratis, jadi kamu bisa puas-puasin dulu sebelum bayar 😉`,
        { suggestions: ["Harga paketnya berapa?", "Cara bayarnya gimana?"] },
      );
    },
  },
  {
    id: "musikmasalah",
    title: "Musiknya nggak bunyi",
    words: { musikmasalah: 14 },
    reply: () =>
      reply(
        "Coba cek ini ya 🎧\n1. Ketuk tombol musik di pojok atas halaman (tulisannya \"Nyala\") supaya musiknya dimulai, karena browser biasanya menunggu ketukan dulu.\n2. Pastikan HP tidak dalam mode senyap dan volume media dinaikkan.\n3. Kalau memakai lagu Spotify, pemutarnya ada di layar paling akhir.\n4. Coba Chrome atau Safari terbaru.\nKalau masih nggak bunyi, kabari kami lewat email ya.",
        { contact: true },
      ),
  },
  {
    id: "linkpendek",
    title: "Link-nya bisa dipendekin?",
    words: { tautanringkas: 14 },
    reply: () =>
      reply(
        `Link biasa memang panjang karena dibuat acak supaya sulit ditebak orang lain 🔐 Kalau mau yang pendek dan gampang diingat, pakai link custom, misalnya suprizego.us.ci/p/untuk-dia, tersedia untuk paket ${planNames(PLANS.filter((p) => p.id !== "dasar"))} ✨ Alternatif lain: bagikan lewat kartu QR supaya penerima nggak perlu mengetik apa pun 📲`,
        { suggestions: ["Bisa bikin link sendiri?", "Bisa dibagikan lewat QR?"] },
      ),
  },
  {
    id: "gender",
    title: "Kamu cewek atau cowok?",
    chat: true,
    words: { gender: 14 },
    reply: () =>
      reply(
        pick([
          "Aku amplop 💌 jadi nggak punya gender, kak. Yang jelas aku ramah ke semua orang 😄",
          "Hmm, amplop itu cewek atau cowok ya? 🤔 Aku sendiri nggak tahu, yang penting isiku manis 🍬💌",
        ]),
      ),
  },
  {
    id: "cerita",
    title: "Ceritain sesuatu dong",
    chat: true,
    words: { ceritaminta: 14 },
    reply: () => reply(`${pick(MINI_STORIES)}\n\nMau cerita lagi? Bilang aja \"ceritain lagi\" 😄`, { suggestions: ["Ceritain sesuatu dong", "Kasih fakta unik"] }),
  },
  {
    id: "fakta",
    title: "Kasih fakta unik",
    chat: true,
    words: { faktaunik: 14 },
    reply: () => reply(`${pick(FACTS)}\n\nMau fakta lainnya? Bilang aja \"fakta lagi\" ✨`, { suggestions: ["Kasih fakta unik", "Kasih jokes dong 😆"] }),
  },
  {
    id: "tautanedit",
    title: "Di mana tautan edit saya?",
    words: { tautanedit: 14 },
    reply: () =>
      reply(
        `Tautan edit (rahasia) muncul di halaman \"Kejutanmu siap\" tepat setelah pembayaran berhasil, di bawah kartu QR 🔑 Simpan tautannya dan jangan dikirim ke penerima. Kalau halaman itu sudah tertutup, buka lagi dari riwayat browser atau tautan pembayaranmu, tautan editnya ada di sana juga. Masih nggak ketemu? Kirim nomor pesanan ke ${CONTACT_EMAIL} ya 🙏`,
        { contact: true },
      ),
  },
  {
    id: "sudahdibuka",
    title: "Apakah sudah dibuka penerima?",
    words: { sudahdibuka: 14 },
    reply: () =>
      reply(
        "Bisa tahu 📬 Kalau kamu mengisi email saat membuat halaman, kami kirim kabar begitu penerima pertama kali mengetuk amplopnya. Selain itu, untuk paket Plus ke atas, halaman dikunci dari edit begitu penerima mengetuk amplopnya. Jadi kalau tautan editmu bilang \"sudah dibuka penerima\", artinya mereka sudah membukanya 💌 Kalau tautan edit masih bisa dipakai, berarti belum ada yang membuka.",
        { suggestions: ["Bisa diedit setelah bayar?"] },
      ),
  },
  {
    id: "warnaamplop",
    title: "Bisa ganti warna amplop?",
    words: { warnaamplop: 14 },
    reply: () =>
      reply(
        "Bisa banget 🎨 Di editor, bagian desain, ada pilihan \"Warna amplop\" dengan 30 pilihan: Otomatis plus 29 warna seperti Jeruk, Lime, Permen, Ungu, Tosca, Merah, Biru, Emas, sampai Hitam dan Pelangi. Warnanya dipakai pada amplop yang diketuk penerima. Kalau kamu memilih tema Hari Spesial, amplopnya mengikuti warna tema hari itu.",
        { link: { href: "/buat", label: "Mulai bikin" } },
      ),
  },
  {
    id: "perpanjang",
    title: "Bisa diperpanjang masa aktifnya?",
    words: { perpanjang: 14 },
    reply: () => {
      const longest = Math.max(...PLANS.map((p) => p.activeDays ?? 0));
      return reply(
        `Saat ini belum ada tombol perpanjang masa aktif ⏳ Masa aktif dihitung sejak pembayaran berhasil, dan yang terlama ${longest} hari (paket Hemat). Kalau halamannya sudah habis masanya, kamu bisa membuat halaman baru. Kalau kamu ingin lebih lama sejak awal, pilih paket Hemat yang paling hemat per harinya 💰`,
        { suggestions: ["Halamannya aktif berapa lama?"] },
      );
    },
  },
];
