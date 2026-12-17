// Obrolan ringan Si Amplop: sapaan, bercanda, gombal, curhat, dan kabar-kabari.
// Semua jawaban punya beberapa variasi supaya tidak terasa seperti mesin.
import { CONTACT_EMAIL, CONTACT_NAME } from "./contact";
import { dayPart, pick, type Ask, type CsReply, type Intent } from "./cs-types";

const SALAM: Record<string, string> = {
  pagi: "Selamat pagi",
  siang: "Selamat siang",
  sore: "Selamat sore",
  malam: "Selamat malam",
  dini: "Halo, masih melek jam segini",
};

function sapaan(ask: Ask): string {
  if (ask.has("pagi")) return SALAM.pagi!;
  if (ask.has("siang")) return SALAM.siang!;
  if (ask.has("sore")) return SALAM.sore!;
  if (ask.has("malam")) return SALAM.malam!;
  return SALAM[dayPart()]!;
}

const JOKES = [
  "Kenapa amplop nggak pernah kesepian? Soalnya selalu ada yang nempel, yaitu perangko 💌😆",
  "Kata amplop: \"Aku tuh sering dibuka, tapi jarang dibaca sampai habis.\" Sabar ya, Plop 😭💌",
  "Bedanya aku sama mantan? Aku masih balas chat kamu 😎💌",
  "Kenapa komputer suka kejutan? Soalnya hidupnya penuh \"surprise... error!\" 💻😆",
  "Hewan apa yang paling romantis? Kupu-kupu, soalnya hatinya selalu berbunga-bunga 🦋",
  "Buah apa yang paling gampang jatuh cinta? Apel, soalnya gampang jatuh 🍎😳",
  "Kenapa kalender suka galau? Tanggalnya merah, hatinya biru 📅💙",
  "Teh apa yang bikin baper? Teh-rnyata kamu cuma temenku 🍵😭",
  "Aku tuh kayak notifikasi: ditunggu-tunggu, pas muncul malah di-swipe 😭📱",
  "Kenapa pensil nggak pernah galau? Karena selalu ada penghapus masalah ✏️😌",
  "Pelajaran hidup dari amplop: kalau mau dibuka dengan senang, isinya harus manis 💌🍬",
  "Kenapa bulan nggak punya pacar? Kerjaannya muncul malam-malam doang, itu pun bolong 🌙😂",
  "Dompet kamu sama kejutan punya kesamaan: sama-sama bikin deg-degan pas dibuka 👛💥",
  "Kata kasir: \"Kembaliannya permen ya.\" Kata hatiku: \"Kembaliin dia dong...\" 🥲🍬",
  "Kenapa kejutan selalu menang? Karena lawannya nggak pernah nyangka 🎁😎",
  "Kenapa jam dinding nggak pernah dapat pacar? Soalnya tiap ditanya \"kapan?\", dia malah muter-muter ⏰😂",
  "Kata WiFi ke HP: \"Jangan jauh-jauh ya.\" HP jawab: \"Santai, aku kan cuma numpang hidup di kamu.\" 📶🥲",
  "Apa bedanya kamu dan baterai 1%? Kalau baterai 1% bikin panik, kalau kamu bikin deg-degan 🔋😳",
  "Kenapa hantu suka ikut ulang tahun? Karena mereka paling jago bikin kejutan 👻🎂",
  "Aku pernah ditanya, \"Kamu jomblo?\" Kujawab, \"Bukan jomblo, aku cuma amplop yang belum ketemu perangkonya.\" 💌😭",
  "Kenapa mie instan jago bikin kejutan? Soalnya dalam 3 menit, semua jadi mateng, termasuk perasaan 🍜😆",
  "Bumi muter, bulan muter, kamu muter di pikiranku. Eh, itu bukan jokes, itu gombal. Kabur! 🏃‍♂️😂",
  "Kenapa kopi nggak pernah dikhianati? Karena dia setia menemani sampai ampas terakhir ☕😌",
  "Kata kasur ke bantal: \"Aku kangen.\" Bantal: \"Kita ketemu tiap malam, bestie.\" Kasur: \"Itu yang bikin kangen.\" 🛏️🥹",
  "Kenapa tukang pos jago romantis? Soalnya tiap hari dia nganter perasaan orang 📮💌",
];

const RIDDLES = [
  { q: "Buah apa yang selalu dibawa pas ngapel? 🤔", a: "Apel dong! 🍎😂" },
  { q: "Hewan apa yang paling jago jaga rahasia? 🤔", a: "Ikan! Mulutnya selalu terkunci, cuma mangap-mangap 🐟🤐" },
  { q: "Apa yang makin sering dipakai makin pendek? 🤔", a: "Pensil ✏️ (dan juga kesabaran, kalau lagi nunggu balasan doi 😭)" },
  { q: "Kalau amplop dibuka, isinya apa? 🤔", a: "Harapan 💌✨ (atau tagihan, tergantung pengirimnya 😆)" },
  { q: "Benda apa yang kalau dibagi malah makin banyak? 🤔", a: "Kebahagiaan 🥰 (dan kuota, kalau hotspot-an 😂)" },
  { q: "Kenapa angka 0 nggak bisa jadi pacar? 🤔", a: "Soalnya nggak ada nilainya kalau sendirian 😭 (butuh angka lain di depannya!)" },
  { q: "Apa yang bisa kamu pecahkan tanpa menyentuhnya? 🤔", a: "Rahasia! 🤫 (atau keheningan, tergantung suasana 😆)" },
  { q: "Apa yang makin ditunggu makin lama? 🤔", a: "Balasan chat dari doi 😭📱" },
  { q: "Apa yang bisa naik tapi nggak pernah turun? 🤔", a: "Umur! 🎂 Selamat ulang tahun duluan ya 😆" },
  { q: "Kalau amplop punya hobi, apa hobinya? 🤔", a: "Menyimpan rahasia sambil pura-pura nggak tahu apa-apa 💌🤐" },
  { q: "Apa yang selalu datang tapi nggak pernah sampai? 🤔", a: "Besok! 📅 (makanya kejutan jangan ditunda)" },
];

const PANTUN = [
  "Jalan-jalan ke kota Medan,\nJangan lupa beli durian.\nKalau mau bikin kejutan,\nBuka SuprizeGo, dijamin senyuman 😆💌",
  "Buah naga buah mangga,\nDimakan enak pagi hari.\nBuat dia tertawa bahagia,\nLewat kejutan penuh arti 💝",
  "Anak ayam turun sembilan,\nMati satu tinggal delapan.\nKangen mama jangan ditahan,\nBikin kejutan sepenuh perasaan 💐",
  "Makan pisang di atas bukit,\nMakan nasi sambil nonton drama.\nWalau doi nggak peka dan sulit,\nKejutan dari kamu pasti bikin terpana 🥹",
  "Pergi ke pasar beli kelapa,\nJangan lupa beli keladi.\nKalau mau bilang \"aku suka\",\nTulis dulu di surat kejutan ini 💘",
  "Ada ikan bermain di kolam,\nAda kucing tidur di pagar.\nKalau lagi pengen minta maaf diam-diam,\nSuratnya aja yang bicara 🕊️",
  "Burung camar terbang tinggi,\nHinggap sebentar di atas batu.\nKejutan kecil penuh arti,\nBikin dia tersenyum malu 😊",
  "Kalau ada sumur di ladang,\nBoleh kita menumpang mandi.\nKalau ada kejutan sayang,\nKirim satu link sepenuh hati 💞",
  "Bunga mawar di dalam taman,\nDipetik satu buat si dia.\nWisuda tiba penuh kenangan,\nTulis terima kasih sepenuh jiwa 🎓",
  "Pagi hari makan lontong,\nMinum teh sambil menunggu.\nHari ulang tahun jangan bolong,\nBikin kejutan buat dia yang kamu tuju 🎂",
];

const GOMBALAN = [
  "Kamu tuh kayak amplop: bikin penasaran isinya, bikin deg-degan pas dibuka 💌😍",
  "Kamu kayak sinyal 5G: ditunggu-tunggu, bikin hidup jadi lancar 📶🥰",
  "Cari aku di mana? Di hatimu... eh, bukan, di pojok kanan bawah layar, itu tombol chat 😂",
  "Kamu tahu apa persamaan kamu dan kejutan? Sama-sama bikin aku senyum tanpa alasan 🎁😊",
  "Kamu itu kayak password: susah ditebak, tapi aku pengen ingat terus 🔐❤️",
  "Hati kamu pasti ada segelnya ya? Soalnya aku nggak berani buka sembarangan 💌😳",
  "Kamu itu kayak kuota malam: nggak banyak yang tahu, tapi bikin hidupku jauh lebih tenang 🌙📶",
  "Kalau kamu jadi tanggal merah, aku rela libur seumur hidup 📅❤️",
  "Aku bukan fotografer, tapi aku bisa membayangkan kita berdua di satu frame 📸😳",
  "Kamu tuh kayak notifikasi pertama pagi hari: bikin hari langsung semangat 📱☀️",
  "Dunia boleh punya tujuh keajaiban, tapi bagiku kamu yang kedelapan ✨😍",
  "Kamu kayak lagu favorit: diputar berulang kali pun nggak pernah bosan 🎶🥰",
  "Boleh pinjam senyummu? Soalnya senyumku habis dipakai mikirin kamu 😊💭",
];

const SEBELUM_SARAN = [
  "Kalau energi gombalmu mau disalurkan beneran, bikin kejutan buat doi di SuprizeGo yuk 😍",
  "Salurkan rasa itu ke halaman kejutan buat orang yang beneran kamu sayang ya ✨",
];

const reply = (text: string, extra: Partial<CsReply> = {}): CsReply => ({ text, ...extra });

export const CHAT_INTENTS: Intent[] = [
  {
    id: "bahaya",
    title: "Aku lagi nggak baik-baik saja",
    chat: true,
    words: { bahaya: 40 },
    reply: () =>
      reply(
        pick([
          "Aku turut sedih mendengarnya, dan terima kasih sudah mau cerita 🤍 Kamu berharga. Tolong hubungi orang yang kamu percaya sekarang (keluarga, sahabat) atau tenaga profesional. Kalau kamu merasa dalam bahaya, segera telepon 112. Kamu nggak harus menghadapi ini sendirian.",
          "Dengar ya: perasaan sesakit apa pun bisa berubah, dan kamu pantas dibantu 🤍 Ceritakan ke orang terdekat atau psikolog/psikiater, dan kalau kamu dalam bahaya sekarang, hubungi 112. Aku cuma penjawab otomatis, tapi aku peduli kamu baik-baik saja.",
        ]),
      ),
  },
  {
    id: "salam",
    title: "Assalamualaikum",
    chat: true,
    words: { salamislam: 8, balassalam: 8 },
    reply: (ask) =>
      reply(
        ask.has("balassalam")
          ? "Siap, terima kasih ya kak 🙏😊 Ada yang bisa Si Amplop bantu?"
          : pick([
              "Waalaikumsalam warahmatullahi wabarakatuh 🙏😊 Ada yang bisa Si Amplop bantu hari ini?",
              "Waalaikumsalam kak! 🌙 Selamat datang di SuprizeGo. Mau tanya soal kejutan?",
            ]),
        { suggestions: ["Harga paketnya berapa?", "Cara bikinnya?"] },
      ),
  },
  {
    id: "halo",
    title: "Halo",
    chat: true,
    soft: true,
    words: { halo: 3, pagi: 2, siang: 2, sore: 2, malam: 2, permisi: 3, kak: 1, min: 1 },
    reply: (ask) => {
      const s = sapaan(ask);
      return reply(
        pick([
          `${s}, kak! 👋 Aku Si Amplop 💌, penjaga kejutan SuprizeGo. Mau tanya harga, cara bikin, atau sekadar ngobrol? Aku siap 😄`,
          `Halo halo! ✨ ${s} ya. Aku Si Amplop. Tanya apa aja soal SuprizeGo, atau minta jokes juga boleh 😆`,
          `Hai hai! 💌 Lagi cari ide kejutan? Kamu datang ke tempat yang tepat 😎`,
          `${s}! 🥰 Kak mau bikin kejutan buat siapa nih? Cerita aja, aku bantu pilihin momennya!`,
        ]),
        { suggestions: ["Harga paketnya berapa?", "Cara bikinnya?", "Kasih jokes dong 😆", "Ide kejutan buat pacar"] },
      );
    },
  },
  {
    id: "apakabar",
    title: "Apa kabar?",
    chat: true,
    words: { apakabar: 8 },
    reply: () =>
      reply(
        pick([
          "Kabar baik dong! 😄 Amplopku rapi, segelku mengilap, dan aku siap melayani. Kamu sendiri gimana kabarnya? ✨",
          "Alhamdulillah sehat, kak 😊 Cuma agak lecek dikit karena habis dibuka-buka orang 💌😂 Kamu apa kabar?",
          "Lagi seneng nih, soalnya ada yang nyapa! 🥰 Kamu gimana, udah makan belum?",
        ]),
      ),
  },
  {
    id: "lagiapa",
    title: "Lagi apa?",
    chat: true,
    words: { lagiapa: 8 },
    reply: () =>
      reply(
        pick([
          "Lagi nungguin kamu nanya, hehe 🥰 Sambil ngelipat-lipat amplop 💌",
          "Lagi latihan jadi cupid versi digital 🏹💘 Kamu lagi ngapain? Jangan-jangan lagi mikirin kejutan?",
          "Lagi standby 24 jam, nggak pernah cuti 😎 Ada yang bisa dibantu?",
        ]),
      ),
  },
  {
    id: "sudahmakan",
    title: "Udah makan belum?",
    chat: true,
    words: { sudahmakan: 8, lapar: 4 },
    reply: (ask) =>
      reply(
        ask.has("lapar")
          ? "Waduh, jangan sampai lapar ya kak 🍜 Makan dulu gih, nanti baru lanjut bikin kejutan. Perut kenyang, ide mengalir 😋"
          : pick([
              "Aku makan perangko tadi pagi 😆💌 Kamu udah makan? Jangan telat ya, kak 🍚",
              "Amplop nggak makan, tapi dikasih semangat aja udah kenyang 🥰 Kamu udah makan belum?",
            ]),
      ),
  },
  {
    id: "terimakasih",
    title: "Terima kasih",
    chat: true,
    soft: true,
    words: { terimakasih: 6 },
    reply: () =>
      reply(
        pick([
          "Sama-sama, kak! 🥰 Semoga kejutannya bikin dia senyum lebar!",
          "Siap, dengan senang hati! 💌 Kalau ada yang bingung lagi, tinggal panggil Si Amplop ya ✨",
          "Yeay, makasih balik! 😄 Semoga kejutannya sukses besar 🎉",
          "Sama-sama! Kalau dia nangis terharu, itu tandanya berhasil lho 🥹💌",
        ]),
      ),
  },
  {
    id: "ack",
    title: "Oke",
    chat: true,
    soft: true,
    words: { oke: 3, ok: 3, sip: 3, siap: 3, mantap: 3, oh: 2, ya: 3 },
    reply: () =>
      reply(
        pick([
          "Sip! 👌 Ada lagi yang mau ditanyain?",
          "Oke siap! ✨ Kalau masih ada yang bikin bingung, kabarin aja ya.",
          "Gas! 😎 Mau lanjut bahas apa nih?",
          "Mantap! 🙌 Aku standby kalau kamu butuh apa-apa lagi.",
        ]),
        { suggestions: ["Harga paketnya berapa?", "Cara bikinnya?"] },
      ),
  },
  {
    id: "pamit",
    title: "Udah dulu ya",
    chat: true,
    words: { pamit: 8 },
    reply: () =>
      reply(
        pick([
          "Dadah, kak! 👋 Semoga kejutannya lancar. Kalau butuh lagi, Si Amplop selalu di sini 💌",
          "Siap, hati-hati ya! 🥰 Jangan lupa kirim kejutannya di waktu yang pas ✨",
          "Sampai jumpa! 💌 Kalau dia udah buka kejutannya, kabarin aku... eh, aku kan nggak bisa dichat balik 😂",
        ]),
      ),
  },
  {
    id: "haha",
    title: "Wkwk",
    chat: true,
    soft: true,
    words: { haha: 5 },
    reply: () =>
      reply(
        pick([
          "Wkwk 😆 Seneng ada yang ketawa! Mau aku kasih jokes lagi?",
          "Hehe 😄 Humorku emang receh, tapi tulus 💌",
          "Hahaha 🤣 Kalau ketawanya gini, berarti kamu siap bikin kejutan yang seru!",
        ]),
        { suggestions: ["Kasih jokes dong 😆", "Kasih pantun dong"] },
      ),
  },
  {
    id: "reaksi",
    title: "Cie",
    chat: true,
    soft: true,
    words: { cie: 3, salting: 4 },
    reply: () =>
      reply(
        pick([
          "Cieee 😳 Jangan-jangan lagi ada yang bikin salting ya? Cerita dong, nanti aku bantu bikinin kejutannya 💌",
          "Ssst... rasa salting itu bahan utama kejutan yang bagus lho 😍 Mau bikin sekarang?",
          "Ehem ehem 😏 Kalau kamu yang salting, bayangin gimana dia pas buka kejutan dari kamu 💘",
        ]),
        { suggestions: ["Cara bikinnya?", "Ide kejutan buat pacar"] },
      ),
  },
  {
    id: "lawak",
    title: "Kasih jokes dong",
    chat: true,
    words: { lawak: 8 },
    reply: () => reply(pick(JOKES) + "\n\nMau lagi? Bilang aja \"jokes lagi\" 😆", { suggestions: ["Jokes lagi dong 😆", "Kasih tebak-tebakan"] }),
  },
  {
    id: "tebakan",
    title: "Kasih tebak-tebakan",
    chat: true,
    words: { tebakan: 8 },
    reply: () => {
      const r = pick(RIDDLES);
      return reply(`Tebak-tebakan! ${r.q}\n\n(Jawabannya di bawah ya... jangan ngintip dulu 👀)\n\n⬇️\n\nJawab: ${r.a}`, {
        suggestions: ["Tebak-tebakan lagi", "Kasih pantun dong"],
      });
    },
  },
  {
    id: "pantun",
    title: "Kasih pantun dong",
    chat: true,
    words: { pantun: 8 },
    reply: () => reply(`Pantun spesial dari Si Amplop 💌\n\n${pick(PANTUN)}`, { suggestions: ["Pantun lagi dong", "Kasih jokes dong 😆"] }),
  },
  {
    id: "gombal",
    title: "Gombalin aku dong",
    chat: true,
    words: { gombal: 8 },
    reply: (ask) => {
      const request = /gombal|rayu|baper|bucin|modus/.test(ask.raw.toLowerCase());
      if (request) {
        return reply(`${pick(GOMBALAN)}\n\nCieee, kena deh 😝 ${pick(SEBELUM_SARAN)}`, {
          link: { href: "/buat", label: "Bikin kejutan sekarang" },
        });
      }
      return reply(
        pick([
          "Duh, jangan gitu dong, amplopnya jadi merah-merah 😳💌 Tapi jujur, hatiku cuma muat satu: tempat nyimpen kejutan. Salurkan rasa itu ke orang yang kamu sayang beneran ya 🥰",
          "Aku juga sayang... sama kamu yang rajin nanya-nanya 🥰 Eh tapi aku cuma robot penjawab lho. Buat orang yang kamu cinta beneran, bikin kejutan di SuprizeGo aja yuk 💘",
          "Aww 😍 segel lilinku sampai meleleh 🔥💌 Tapi cintaku buat semua pelanggan SuprizeGo, jadi nggak eksklusif ya 😂 Yuk bikin kejutan buat dia!",
        ]),
        { link: { href: "/buat", label: "Bikin kejutan" } },
      );
    },
  },
  {
    id: "kencan",
    title: "Ngedate yuk?",
    chat: true,
    words: { kencan: 8 },
    reply: () =>
      reply(
        pick([
          "Ngedate sama aku? 😳 Aku sih mau-mau aja, tapi kencan kita bakal sepi: aku nggak punya kaki, cuma punya segel lilin 💌😂 Mending ajak dia ngedate beneran, dan kirim kejutannya dulu lewat SuprizeGo biar makin spesial ✨",
          "Malming sama amplop? Boleh sih, tapi aku nggak bisa traktir 😆 Gimana kalau ajak gebetanmu, dan sebelum dinner kirim dulu kejutannya? Dijamin dia datang dengan senyum 😍",
          "Waduh diajak ngedate, jantungku (yang nggak ada) berdebar 💓😂 Tapi aku udah punya komitmen sama server. Kamu kasih kejutan manis buat doi aja ya, nanti dia yang ngajak kamu ngedate duluan 😎",
        ]),
        { link: { href: "/buat", label: "Bikin kejutan ajakan ngedate" }, suggestions: ["Ide kejutan buat pacar"] },
      ),
  },
  {
    id: "ajakpacaran",
    title: "Jadi pacarku yuk",
    chat: true,
    words: { ajakpacaran: 8 },
    reply: () =>
      reply(
        pick([
          "Nikah? Baru kenal lima menit, kak 😭 Tapi kalau kamu mau \"nembak\" seseorang, SuprizeGo punya momen Pengakuan lho 💘 Dia bisa jawab Mau atau Nggak, dua-duanya disambut sopan.",
          "Maaf ya, hatiku udah dimiliki... server 🥲💻 Tapi kamu bisa ajak orang yang kamu suka jadian lewat momen Pengakuan. Deg-degannya aku yang tanggung 😆",
          "Aduh, aku cuma amplop kak 😂 Kalau mau nyatain perasaan ke seseorang, mending pakai momen Pengakuan. Dijamin lebih romantis dari chat \"p\" 💌",
        ]),
        { link: { href: "/buat/pengakuan", label: "Bikin Pengakuan" } },
      ),
  },
  {
    id: "statusbot",
    title: "Kamu punya pacar?",
    chat: true,
    words: { statusbot: 8 },
    reply: () =>
      reply(
        pick([
          "Status: single dan bahagia 💌😎 Pacarku cuma tulisan \"Terkirim\" dan notifikasi \"Sudah dibaca\" 😂",
          "Aku jomblo sejak dalam server 🥲 Tapi tenang, aku punya banyak teman: semua pelanggan SuprizeGo 🥰",
          "Hatiku udah dibooking sama tombol \"Kirim\" 😆 Kamu sendiri udah punya yang spesial?",
        ]),
      ),
  },
  {
    id: "puji",
    title: "Kamu keren",
    chat: true,
    soft: true,
    words: { puji: 5, bagus: 2 },
    reply: () =>
      reply(
        pick([
          "Aduh, aku jadi malu 🥹💌 Makasih ya kak, hidungku (yang nggak ada) kembang-kempis!",
          "Hehe makasih! 😍 Pujianmu aku simpan di dalam amplop paling dalam ya 💌",
          "Wah, jangan dipuji terus, nanti segel lilinku meleleh 🔥😂 Tapi makasih banget ya!",
          "Terima kasih, kak! 🥰 Semua ini berkat tim yang bikin aku dan pelanggan yang baik hati kayak kamu ✨",
        ]),
      ),
  },
  {
    id: "kasar",
    title: "Kok gitu sih",
    chat: true,
    words: { kasar: 6 },
    reply: () =>
      reply(
        pick([
          "Waduh, kena mental amplopnya 🥲 Kalau ada yang bikin kesal, ceritain baik-baik ya, aku bantu sebisanya. Kalau mau bicara sama manusia, kamu bisa email kami.",
          "Pelan-pelan dulu, kak 🫶 Aku cuma amplop yang pengen bantu. Coba tulis masalahnya, nanti kita cari solusinya bareng.",
          "Aku tahu kadang menyebalkan kalau nggak ada solusi cepat 😔 Tulis aja kendalamu, atau langsung hubungi kami lewat email biar dibantu orangnya.",
        ]),
        { contact: true, suggestions: ["Sudah bayar tapi belum aktif", "Tautannya tidak bisa dibuka"] },
      ),
  },
  {
    id: "kesal",
    title: "Aku kecewa dan kesal",
    chat: true,
    words: { kesal: 5 },
    reply: () =>
      reply(
        pick([
          "Maaf banget ya kalau pengalamanmu nggak enak 🙏 Ceritain apa yang terjadi, atau kirim bukti bayar dan tautannya ke kami biar dicek langsung.",
          "Aku paham rasanya kesal, apalagi kalau niatnya bikin kejutan 🥺 Tenang, kita cari solusinya. Apa yang terjadi: pembayaran, tautan, atau tampilan?",
        ]),
        { contact: true, suggestions: ["Sudah bayar tapi belum aktif", "Tautannya tidak bisa dibuka", "Uang bisa kembali?"] },
      ),
  },
  {
    id: "curhat",
    title: "Aku patah hati",
    chat: true,
    words: { patahhati: 6, sedih: 4, kangen: 5 },
    reply: (ask) => {
      if (ask.has("kangen")) {
        return reply(
          pick([
            "Kangen itu tandanya sayang 🥹 Daripada dipendam, kirim aja kejutan kecil lewat halaman SuprizeGo. Tulis semua yang selama ini nggak sempat diucapkan 💌",
            "Aww, yang lagi kangen... peluk jauh 🤗 Coba bikin surat digital dengan foto-foto kenangan kalian. Dia pasti senyum pas bacanya.",
          ]),
          { link: { href: "/buat", label: "Bikin kejutan kangen" } },
        );
      }
      return reply(
        pick([
          "Peluk dulu 🤗 Patah hati itu sakit banget, dan wajar kalau kamu sedih. Kalau ada yang ingin diselesaikan baik-baik, momen Minta Maaf bisa bantu menyampaikan tanpa harus adu mulut 🕊️",
          "Aku turut sedih, kak 🥺 Pelan-pelan ya, kamu nggak sendirian. Kalau kamu butuh menyampaikan sesuatu, tulis aja di surat. Kadang kata-kata yang tenang lebih mudah diterima.",
          "Semangat ya kak 💪 Waktu akan merapikan semuanya. Kalau mau mencoba berdamai, momen Minta Maaf menyediakan ruang tulus buat itu. Kalau nggak, curhat aja ke aku nggak apa-apa 🤍",
        ]),
        { link: { href: "/buat/minta-maaf", label: "Lihat momen Minta Maaf" } },
      );
    },
  },
  {
    id: "mood",
    title: "Aku capek / ngantuk / bosan",
    chat: true,
    words: { lelah: 5, ngantuk: 5, bosan: 5, semangat: 5, senang: 3 },
    reply: (ask) => {
      if (ask.has("ngantuk"))
        return reply("Ngantuk? 😴 Minum yang hangat, rebahan sebentar, nanti lanjut bikin kejutannya. Tidur cukup itu juga bentuk sayang sama diri sendiri 🌙");
      if (ask.has("lelah"))
        return reply("Pasti capek ya, kak 🥺 Istirahat dulu. Dunia nggak akan runtuh kalau kamu rehat lima menit ☕💪 Kalau butuh dihibur, aku siap kasih jokes!", {
          suggestions: ["Kasih jokes dong 😆"],
        });
      if (ask.has("bosan"))
        return reply("Bosan? Yuk ngerjain kejutan buat seseorang, seru lho 🎁 Atau mau aku kasih tebak-tebakan dulu? 🤔", {
          suggestions: ["Kasih tebak-tebakan", "Ide kejutan buat pacar"],
        });
      if (ask.has("senang"))
        return reply("Yeay, ikut seneng dengernya! 🥳 Mau bagi kebahagiaanmu lewat kejutan buat orang tersayang? 💌");
      return reply(
        pick([
          "Semangat, kak! 💪✨ Kamu hebat udah sejauh ini. Satu langkah kecil hari ini pun tetap maju!",
          "Peluk virtual dari Si Amplop 🤗 Kamu nggak sendirian. Pelan-pelan aja ya.",
        ]),
      );
    },
  },
  {
    id: "luar",
    title: "Hari ini hujan ya?",
    chat: true,
    words: { cuaca: 5, politik: 5 },
    reply: (ask) => {
      if (ask.has("cuaca"))
        return reply(
          pick([
            "Soal cuaca aku kurang ahli ☁️ Tapi hujan itu cocok banget buat baca surat kejutan sambil minum cokelat panas ☕💌",
            "Aku nggak punya jendela, jadi nggak tahu cuaca di luar 😅 Cek aplikasi cuaca ya! Kalau mendung, itu waktu bagus buat bikin kejutan manis 🌧️💕",
          ]),
        );
      return reply(
        pick([
          "Wah, itu di luar keahlianku, kak 😅 Aku cuma ahli amplop, kejutan, dan jokes receh 💌 Soal SuprizeGo aku jagonya!",
          "Aduh, pertanyaan itu terlalu besar buat amplop kecil kayak aku 😂 Coba tanya soal harga, cara bikin, atau momen spesial aja ya!",
          "Hehe, aku nggak berani jawab yang itu 🙈 Spesialisasiku cuma kejutan dan hal-hal manis. Mau lanjut bahas itu?",
        ]),
        { suggestions: ["Harga paketnya berapa?", "Cara bikinnya?"] },
      );
    },
  },
  {
    id: "pembuat",
    title: "Siapa yang bikin SuprizeGo?",
    chat: true,
    words: { pembuat: 8 },
    reply: () =>
      reply(`SuprizeGo dikelola oleh ${CONTACT_NAME} 🧑‍💻 Kalau mau menghubungi, kirim email ke ${CONTACT_EMAIL}. Aku cuma maskot yang jawabin pertanyaan 💌`, {
        contact: true,
      }),
  },
  {
    id: "siapakamu",
    title: "Kamu manusia atau robot?",
    chat: true,
    words: { siapakamu: 8, robot: 6, manusia: 3, otomatis: 1 },
    reply: () =>
      reply(
        pick([
          "Aku Si Amplop 💌, maskot dan penjawab otomatis SuprizeGo. Aku bukan AI beneran: jawabanku diambil dari daftar yang disiapkan dan aku rajin belajar bahasa gaul 😎 Kalau butuh dibantu manusia, hubungi kami lewat email ya.",
          "Namaku Si Amplop, penjaga kejutan di SuprizeGo ✨ Aku robot penjawab (bukan AI), tapi hatiku (secara kiasan) tulus. Kalau butuh orang asli, email kami aja ya 📧",
        ]),
        { contact: true },
      ),
  },
  {
    id: "umurbot",
    title: "Umur kamu berapa?",
    chat: true,
    words: { umurbot: 8 },
    reply: () =>
      reply(
        pick([
          "Umurku? Masih baru banget, kak 👶💌 Tapi sudah banyak yang sayang 😎",
          "Rahasia dong 🤫 Yang jelas, aku nggak pernah ganti kalender karena kerjaku nonstop 😂",
        ]),
      ),
  },
  {
    id: "nomorwa",
    title: "Minta nomor WhatsApp admin",
    chat: true,
    words: { nomorwa: 10 },
    reply: () =>
      reply(
        `Untuk saat ini kontak resmi kami lewat email: ${CONTACT_EMAIL} 📧 Sertakan tautan halaman dan bukti bayar biar cepat dibantu ya! Hati-hati juga dengan nomor yang mengaku admin tapi nggak ada di sini 🙏`,
        { contact: true },
      ),
  },
  {
    id: "selamat",
    title: "Selamat ya",
    chat: true,
    soft: true,
    words: { selamat: 4 },
    reply: () =>
      reply(
        pick([
          "Terima kasih, kak! 🎉 Semoga hari kamu penuh kebahagiaan juga ya ✨",
          "Aamiin, makasih banyak! 🥰 Doa baik buat kamu juga ya!",
        ]),
      ),
  },
];
