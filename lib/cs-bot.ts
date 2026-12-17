// Penjawab CS tanpa AI: teks dinormalkan (gaul, singkatan, typo), dicocokkan dengan daftar topik,
// lalu dijawab dengan variasi kalimat. Semua berjalan di browser; pertanyaan tidak dikirim ke mana pun.
import { CHAT_INTENTS } from "./cs-chat-intents";
import { EXTRA_INTENTS, EXTRA_PHRASES, detectName } from "./cs-extra";
import { PHRASES, SLANG } from "./cs-slang";
import {
  FUN_QUESTIONS,
  QUICK_QUESTIONS,
  pick,
  type Ask,
  type CsContext,
  type CsReply,
  type Intent,
} from "./cs-types";
import { CONTACT_EMAIL } from "./contact";
import { getActivePromo } from "./promos";
import { FREE_PLAN, PLANS, REFERRAL_DISCOUNT, formatRupiah, type Plan } from "./plans";
import {
  HARI_BUKA_SEBELUM,
  HARI_BUKA_SESUDAH,
  formatSpecialDayDate,
  getSpecialDayOccurrences,
  getSpecialDayStatus,
  type SpecialDayId,
} from "./special-days";

export type { CsContext, CsReply } from "./cs-types";
export { FUN_QUESTIONS, QUICK_QUESTIONS };

const rp = formatRupiah;
const reply = (text: string, extra: Partial<CsReply> = {}): CsReply => ({ text, ...extra });
const names = (list: readonly Plan[]) => list.map((p) => p.name).join(", ");

const PLAN_EMOJI: Record<string, string> = { dasar: "🌱", plus: "⭐", abadi: "👑", hemat: "💰" };
const PLAN_TOKEN: Record<string, string> = { dasar: "dasar", plus: "plus", spesial: "abadi", abadi: "abadi", hemat: "hemat" };

function planCard(p: Plan): string {
  const head = `${PLAN_EMOJI[p.id] ?? "✨"} ${p.name} — ${rp(p.price)}${p.priceBefore ? ` (coret ${rp(p.priceBefore)})` : ""}`;
  const items = p.features.filter((f) => f.availability === "ready").map((f) => `• ${f.label}`);
  return [head, ...items].join("\n");
}

function planBrief(p: Plan): string {
  const extras = [p.voiceNote ? "voice note" : "", p.spotify ? "Spotify" : ""].filter(Boolean).join(" + ");
  return `${PLAN_EMOJI[p.id] ?? "✨"} ${p.name}: ${rp(p.price)}, ${p.activeLabel}, ${p.gameLimit} permainan${extras ? `, ${extras}` : ""}`;
}

// Topik hari spesial: kata -> id
const DAY_TOKEN: Record<string, SpecialDayId> = {
  hariibu: "hari-ibu", ibu: "hari-ibu", hariayah: "hari-ayah", ayah: "hari-ayah", hariguru: "hari-guru", guru: "hari-guru",
  harianak: "hari-anak", kartini: "kartini", pahlawan: "pahlawan", batik: "batik", sumpahpemuda: "sumpah-pemuda",
  kemerdekaan: "kemerdekaan", hardiknas: "hardiknas", persahabatan: "persahabatan", natal: "natal", valentine: "valentine",
  lebaran: "lebaran", imlek: "imlek", halloween: "halloween", tahunbaru: "tahun-baru",
};

function specialDayReply(ask: Ask): CsReply {
  const token = ask.tokens.find((t) => DAY_TOKEN[t] !== undefined);
  const id = token ? DAY_TOKEN[token] : undefined;
  const greet = ask.has("selamat") ? "Terima kasih ucapannya, selamat juga ya! 🎉 " : "";
  if (id) {
    const occ = getSpecialDayStatus(id);
    const hari = formatSpecialDayDate(occ.tanggalHariH);
    if (occ.status === "musim") {
      const when = occ.daysUntil > 0 ? `tinggal ${occ.daysUntil} hari lagi` : occ.daysUntil === 0 ? "hari ini!" : "baru lewat sebentar, temanya masih dibuka";
      return reply(
        `${greet}Tema ${occ.day.nama} lagi dibuka sekarang! 🎉 Harinya ${hari} (${when}). Di editor ada bagian "Hari spesial" untuk memilih tema ini, dan warnanya ikut ke seluruh halaman. Lihat panduan ucapannya dulu yuk 💌`,
        { link: { href: `/ucapan/${id}`, label: `Panduan ${occ.day.nama}` }, suggestions: ["Cara bikinnya?", "Harga paketnya berapa?"], noDecorate: Boolean(greet) },
      );
    }
    return reply(
      `${greet}Tema ${occ.day.nama} belum dibuka ⏳ Harinya ${hari}; temanya dibuka ${HARI_BUKA_SEBELUM} hari sebelumnya (mulai ${formatSpecialDayDate(occ.tanggalBuka)}, sekitar ${occ.daysUntilOpen} hari lagi). Sementara itu, kamu bisa intip panduan ucapannya dan siapkan fotonya dulu 😉`,
      { link: { href: `/ucapan/${id}`, label: `Panduan ${occ.day.nama}` }, noDecorate: Boolean(greet) },
    );
  }
  const all = getSpecialDayOccurrences();
  const open = all.filter((o) => o.status === "musim");
  const soon = all.filter((o) => o.status !== "musim").sort((a, b) => a.daysUntilOpen - b.daysUntilOpen).slice(0, 2);
  const openText = open.length
    ? `Yang lagi dibuka sekarang: ${open.map((o) => `${o.day.nama} (${formatSpecialDayDate(o.tanggalHariH)})`).join(", ")} 🎉`
    : "Belum ada tema yang lagi dibuka hari ini.";
  const soonText = soon.length ? ` Berikutnya: ${soon.map((o) => `${o.day.nama} (buka ${formatSpecialDayDate(o.tanggalBuka)})`).join(", ")}.` : "";
  return reply(
    `${greet}Ada ${all.length} tema hari spesial: Hari Guru, Valentine, Imlek, Lebaran, Halloween, Natal, Tahun Baru, Hari Ayah, Hari Ibu, Hari Anak, Kartini, Hardiknas, Kemerdekaan, Batik, Sumpah Pemuda, Pahlawan, dan Persahabatan 🎊 Tiap tema dibuka ${HARI_BUKA_SEBELUM} hari sebelum harinya dan ditutup ${HARI_BUKA_SESUDAH} hari sesudahnya. ${openText}${soonText}`,
    { link: { href: "/buat", label: "Pilih momen" }, noDecorate: Boolean(greet) },
  );
}

const SAMPLE: Record<string, string[]> = {
  ulangtahun: [
    "Selamat ulang tahun! 🎂 Terima kasih sudah jadi orang yang bikin hari-hariku lebih berwarna. Semoga tahun ini penuh tawa, sehat, dan semua doamu dijawab satu per satu ✨",
    "Hari ini kamu tambah umur, aku tambah alasan buat bersyukur kenal kamu 🥳💌 Panjang umur dan bahagia selalu!",
  ],
  anniversary: [
    "Dari \"halo\" pertama sampai hari ini, makasih sudah bertahan dan tumbuh bareng aku 💞 Selamat anniversary. Aku sayang kamu hari ini lebih dari kemarin.",
  ],
  maaf: [
    "Aku tahu kata maaf nggak bisa mengulang waktu, tapi izinkan aku memperbaikinya pelan-pelan 🕊️ Aku salah dan aku menyesal. Terima kasih sudah mau membaca ini.",
  ],
  wisuda: [
    "Selamat wisuda! 🎓 Semua begadang, revisi, dan air mata akhirnya terbayar lunas. Bangga banget sama kamu!",
  ],
  ibu: [
    "Bu, terima kasih sudah jadi rumah paling hangat buat aku 💐 Maaf kalau sering bikin repot. Sehat selalu ya Bu, aku sayang Ibu.",
  ],
  ayah: [
    "Yah, terima kasih untuk semua kerja keras yang jarang diceritakan 🙏 Aku bangga jadi anak Ayah. Sehat dan bahagia selalu.",
  ],
  pengakuan: [
    "Ada hal yang selama ini aku simpan sendiri: kamu bikin hari-hariku lebih ringan. Aku suka kamu 💌 Apa pun jawabanmu, aku tetap berterima kasih sudah membaca ini.",
  ],
  teman: ["Makasih sudah jadi tempat cerita paling aman. Semoga persahabatan kita awet sampai tua 🤝✨"],
  guru: ["Terima kasih, Bapak/Ibu, atas ilmu dan kesabarannya 📚 Jasa Anda tidak akan pernah kami lupakan 🙏"],
};

function sampleKey(ask: Ask): string {
  if (ask.has("ulangtahun")) return "ulangtahun";
  if (ask.has("anniversary")) return "anniversary";
  if (ask.has("maaf")) return "maaf";
  if (ask.has("wisuda")) return "wisuda";
  if (ask.has("ibu", "hariibu")) return "ibu";
  if (ask.has("ayah", "hariayah")) return "ayah";
  if (ask.has("tembak", "pengakuan", "suka", "perasaan", "pasangan")) return "pengakuan";
  if (ask.has("guru", "hariguru")) return "guru";
  if (ask.has("teman", "persahabatan")) return "teman";
  return pick(Object.keys(SAMPLE));
}

const SAMPLE_LINK: Record<string, string> = {
  ulangtahun: "/contoh/ulang-tahun",
  anniversary: "/contoh/anniversary",
  maaf: "/contoh/minta-maaf",
  wisuda: "/contoh/wisuda",
  pengakuan: "/contoh/pengakuan",
  ibu: "/contoh/hari-ibu",
  ayah: "/contoh/hari-ayah",
  guru: "/contoh/hari-guru",
};

const PRODUCT_INTENTS: Intent[] = [
  {
    id: "apaitu",
    title: "SuprizeGo itu apa?",
    words: { suprizego: 4, kejutan: 2, apa: 0.6, fitur: 1 },
    reply: () =>
      reply(
        "SuprizeGo itu tempat bikin halaman kejutan interaktif 💌 Kamu tulis cerita, pasang foto, musik, surat, dan permainan, lalu kirim sebagai satu tautan ke orang tersayang. Penerima membuka amplopnya, membaca ceritamu, dan bisa menjawab pertanyaan yang kamu siapkan 🥹 Cocok buat ulang tahun, anniversary, minta maaf, nembak, atau wisuda.",
        { link: { href: "/buat", label: "Coba bikin sekarang" }, suggestions: ["Harga paketnya berapa?", "Momen apa saja yang ada?"] },
      ),
  },
  {
    id: "harga",
    title: "Harga paketnya berapa?",
    words: { harga: 4, paket: 2, berapa: 2, murah: 3, mahal: 3, tambahan: 3, langganan: 3, tersembunyi: 3, uang: 1 },
    reply: (ask) => {
      const first = PLANS[0]!;
      const lead = ask.has("mahal")
        ? `Tenang, mulai dari ${rp(first.price)} aja kok, harga yang lumayan ramah di kantong 😉\n\n`
        : ask.has("murah")
          ? "Murah dong, apalagi buat bikin orang tersayang senyum 😍\n\n"
          : "";
      return reply(
        `${lead}${PLANS.map(planBrief).join("\n")}\n\nSekali bayar, bukan langganan, dan nggak ada biaya tersembunyi 😉 Mengisi dan melihat pratinjau tetap gratis.`,
        { link: { href: "/#harga", label: "Lihat tabel paket" }, suggestions: ["Paket mana yang cocok?", "Cara bayarnya gimana?"] },
      );
    },
  },
  {
    id: "paketdetail",
    title: "Isi paket Plus apa saja?",
    words: { dasar: 5, plus: 5, spesial: 5, abadi: 5, hemat: 5 },
    reply: (ask) => {
      const picked = [...new Set(ask.tokens.filter((t) => PLAN_TOKEN[t]).map((t) => PLAN_TOKEN[t]!))];
      const plans = PLANS.filter((p) => picked.includes(p.id));
      if (plans.length === 0) return reply(PLANS.map(planBrief).join("\n"), { link: { href: "/#harga", label: "Lihat tabel paket" } });
      if (plans.length === 1) {
        const p = plans[0]!;
        return reply(`${planCard(p)}\n\n${p.tagline} ✨`, { link: { href: "/#harga", label: "Bandingkan semua paket" }, suggestions: ["Paket mana yang cocok?"] });
      }
      return reply(plans.map(planCard).join("\n\n"), { link: { href: "/#harga", label: "Lihat tabel paket" }, suggestions: ["Paket mana yang cocok?"] });
    },
  },
  {
    id: "carikpaket",
    title: "Paket mana yang cocok?",
    words: { carikpaket: 8, saran: 1, pilih: 1 },
    reply: () => {
      const [dasar, plus, spesial, hemat] = PLANS;
      return reply(
        `Gini kak, tergantung kebutuhan 😄\n\n${PLAN_EMOJI.dasar} ${dasar!.name} (${rp(dasar!.price)}): kejutan cepat, cocok buat dikirim di hari-H.\n${PLAN_EMOJI.plus} ${plus!.name} (${rp(plus!.price)}): paling laris, ada voice note, lagu Spotify, dan link custom.\n${PLAN_EMOJI.abadi} ${spesial!.name} (${rp(spesial!.price)}): 6 permainan, desain eksklusif, dan bisa tampil di Papan Abadi.\n${PLAN_EMOJI.hemat} ${hemat!.name} (${rp(hemat!.price)}): isi Spesial plus aktif 90 hari, hingga 15 foto, ucapan bareng 200 teman, dan kapsul waktu sampai 180 hari. Paling hemat buat yang mau lama.\n\nBingung? Mulai dari Plus aja, itu yang paling banyak dipilih 😉`,
        { link: { href: "/#harga", label: "Lihat tabel paket" } },
      );
    },
  },
  {
    id: "kenapabayar",
    title: "Kenapa harus bayar?",
    words: { kenapabayar: 8 },
    reply: () =>
      reply(
        `Biayanya buat menjaga halamanmu tetap hidup: server, penyimpanan foto dan voice note, serta biaya pembayaran 🧾 Makanya harganya dibuat kecil, mulai ${rp(PLANS[0]!.price)}. Dan tenang, mengisi serta pratinjau tetap gratis, bayar baru pas mau diaktifkan 💌`,
        { link: { href: "/buat", label: "Coba isi dulu, gratis" } },
      ),
  },
  {
    id: "bayar",
    title: "Cara bayarnya gimana?",
    words: { bayar: 4, transfer: 3, qris: 4, dana: 3, gopay: 3, ovo: 3, shopeepay: 3, midtrans: 4, bank: 2, metode: 2, minimarket: 3, kartu: 3 },
    reply: (ask) => {
      const lead = ask.has("minimarket")
        ? "Metode yang tersedia tampil di layar pembayaran. Kalau minimarket muncul di sana, bisa dipakai. "
        : ask.has("qris", "dana", "gopay", "ovo", "shopeepay")
          ? "Biasanya QRIS dan e-wallet tersedia, tapi yang pasti tampil di layar pembayaran ya. "
          : "";
      return reply(
        `${lead}Alurnya: buat halamanmu, pilih paket, tekan Bayar, lalu selesaikan di layar pembayaran yang aman 💳 Biasanya ada QRIS, e-wallet, dan transfer bank (virtual account); metode yang benar-benar tersedia tampil di layar pembayaran. Halaman aktif setelah pembayaran terkonfirmasi, jadi jangan tutup halaman sebelum selesai ya.`,
        { suggestions: ["Sudah bayar tapi belum aktif", "Uang bisa kembali?"] },
      );
    },
  },
  {
    id: "pending",
    title: "Pembayaran masih pending",
    words: { pending: 5, bayar: 1 },
    reply: () =>
      reply(
        "Status pending artinya pembayaranmu belum kami terima ⏳ Selesaikan dulu sesuai instruksi di layar (bayar ke virtual account/QRIS sebelum batas waktu). Halaman konfirmasi memeriksa status otomatis, jadi biasanya beberapa menit setelah bayar langsung aktif. Kalau sudah bayar tapi tetap pending, kirim bukti bayar ke kami.",
        { contact: true, suggestions: ["Sudah bayar tapi belum aktif"] },
      ),
  },
  {
    id: "buat",
    title: "Cara bikinnya?",
    words: { buat: 3, mulai: 2, langkah: 3, tutorial: 4, pakai: 1, pesan: 1, order: 3, cara: 1, mau: 1 },
    reply: () =>
      reply(
        "Gampang banget, 5 langkah aja 💌\n1. Pilih momen.\n2. Isi nama, cerita, foto, musik, dan surat (tanda tangan dan kata terakhir opsional).\n3. Cek pratinjaunya, gratis.\n4. Pilih paket, lalu bayar lewat layar pembayaran yang aman.\n5. Kirim tautan atau kartu QR-nya ke penerima.",
        { link: { href: "/buat", label: "Mulai bikin" }, suggestions: ["Perlu daftar akun?", "Harga paketnya berapa?"] },
      ),
  },
  {
    id: "akun",
    title: "Perlu daftar akun?",
    words: { akun: 4, daftar: 4, aplikasi: 3, install: 3 },
    reply: () =>
      reply(
        pick([
          "Nggak perlu akun, nggak perlu aplikasi, nggak ada password 🙌 Kamu membuat, dan penerima membuka, langsung dari browser.",
          "Santai, tanpa daftar-daftaran 😄 Buka browser, bikin halaman, bayar, kirim. Penerima juga cukup klik tautannya.",
        ]),
      ),
  },
  {
    id: "aktif",
    title: "Halamannya aktif berapa lama?",
    words: { aktif: 3, lama: 2, masa: 2, selamanya: 3, hari: 1, berlaku: 3, durasi: 3 },
    reply: (ask) => {
      const last = PLANS.map((p) => p.activeDays ?? 0);
      const longest = Math.max(...last);
      const note = ask.has("selamanya") ? `\n\nBelum ada paket selamanya ya; yang paling lama ${longest} hari.` : "";
      return reply(
        `${PLANS.map((p) => `${PLAN_EMOJI[p.id] ?? "✨"} ${p.name}: ${p.activeLabel}`).join("\n")}\n\nDihitung sejak pembayaran berhasil. Kalau kamu pakai Kapsul waktu, hitungannya mulai saat halaman bisa dibuka, jadi masa aktifnya nggak terbuang selama menunggu ⏳${note}`,
        { suggestions: ["Kalau masa aktifnya habis?", "Apa itu kapsul waktu?"] },
      );
    },
  },
  {
    id: "kirim",
    title: "Cara kirim ke penerima?",
    words: { kirim: 4, tautan: 2, penerima: 2, whatsapp: 3, qr: 2, instagram: 3, kasih: 1, halaman: 1 },
    reply: () =>
      reply(
        "Setelah aktif, salin tautannya lalu kirim lewat WhatsApp, DM, atau pesan apa pun 📲 Ada juga kartu QR yang bisa kamu simpan atau cetak, lalu tempel di kado 🎁 Kirim di waktu yang pas, misalnya tepat di hari-H, biar efek kejutannya maksimal!",
        { suggestions: ["Apa itu kartu QR?", "Bisa bikin link sendiri?"] },
      ),
  },
  {
    id: "ubah",
    title: "Bisa diedit setelah bayar?",
    words: { ubah: 6, salah: 3, tambah: 2 },
    reply: () =>
      reply(
        `Bisa ✏️ Paket ${names(PLANS.filter((p) => p.editable))} bisa diedit lewat tautan edit rahasia yang muncul di halaman "Kejutanmu siap" setelah bayar. Syaratnya: penerima belum membuka halaman. Begitu amplopnya diketuk penerima, halaman terkunci (isinya sudah dibaca, jadi edit tak berguna lagi). Yang bisa diubah: nama, cerita, kartu kejutan, surat, keterangan foto, desain, pola, warna amplop, musik atau Spotify, tanggal kapsul, foto, dan voice note. Belum bisa: ganti tanda tangan, link custom, atau paket. Paket ${names(PLANS.filter((p) => !p.editable))} tidak mendukung edit, jadi cek pratinjau dengan teliti sebelum bayar ya 🙏`,
        { contact: true, suggestions: ["Di mana tautan edit saya?", "Apakah sudah dibuka penerima?"] },
      ),
  },
  {
    id: "isi",
    title: "Bisa pasang foto, musik, dan voice note?",
    words: { isi: 2, fitur: 2, video: 4, pasang: 3, foto: 1, musik: 1, voice: 1, kataterakhir: 2 },
    reply: () =>
      reply(
        `Bisa banyak hal 🎨\n• Foto sampai ${Math.max(...PLANS.map((p) => p.photoLimit))} lembar\n• Musik bawaan (Manis Manja, Kotak Musik, atau tanpa musik)\n• Lagu Spotify dan voice note ≤ 1 menit di paket ${names(PLANS.filter((p) => p.voiceNote))}\n• Surat, tanda tangan gambar, dan kata terakhir\n• Main Berdua: 14 jenis permainan\n\nVideo belum tersedia ya.`,
        { suggestions: ["Ada permainannya?", "Cara pasang voice note?"] },
      ),
  },
  {
    id: "foto",
    title: "Berapa banyak foto yang bisa dipasang?",
    words: { foto: 5, lembar: 3, ukuran: 3, kompres: 3, format: 2, banyak: 1, besar: 2 },
    reply: () =>
      reply(
        `Jumlah foto per halaman tergantung paket 📸 ${PLANS.map((p) => `${p.name} ${p.photoLimit}`).join(", ")}. Maksimal 10 MB per foto, dan foto dari ponselmu diperkecil otomatis supaya halaman ringan dibuka.`,
      ),
  },
  {
    id: "voice",
    title: "Cara pasang voice note?",
    words: { voice: 5, menit: 2, durasi: 2 },
    reply: () =>
      reply(
        `Voice note tersedia di paket ${names(PLANS.filter((p) => p.voiceNote))} 🎙️ Durasi maksimal 1 menit, direkam langsung dari editor, dan penerima memutarnya di halaman. Cocok buat ucapan yang butuh suara hangatmu 🥹`,
        { link: { href: "/#harga", label: "Lihat paketnya" } },
      ),
  },
  {
    id: "spotify",
    title: "Bisa pasang lagu Spotify?",
    words: { spotify: 8, musik: 3 },
    reply: (ask) =>
      reply(
        ask.has("spotify")
          ? `Bisa 🎧 Tempel tautan lagu Spotify di editor, nanti pemutarnya tampil di layar akhir. Fitur ini ada di paket ${names(PLANS.filter((p) => p.spotify))}. Paket Dasar memakai musik bawaan.`
          : "Musik bawaan tersedia di semua paket: Manis Manja (lembut), Kotak Musik (lucu), atau Tanpa Musik 🎶 Kalau mau lagu pilihanmu sendiri, tempel tautan Spotify di paket Plus ke atas.",
      ),
  },
  {
    id: "permainan",
    title: "Ada permainannya?",
    words: { permainan: 5, main: 3, kuis: 4, mainberdua: 8, berdua: 2 },
    reply: () =>
      reply(
        `Ada, namanya Main Berdua 🎮 Ada 14 jenis, misalnya kuis, kartu rahasia, gosok, roda keberuntungan, tebak kata, tebak angka, dan puzzle foto. Jumlah yang bisa dipasang: ${PLANS.map((p) => `${p.name} ${p.gameLimit}`).join(", ")} permainan.`,
        { suggestions: ["Harga paketnya berapa?"] },
      ),
  },
  {
    id: "harispesial",
    title: "Ada tema Natal atau hari spesial lain?",
    words: { hariibu: 7, hariayah: 7, hariguru: 7, harianak: 7, kartini: 7, pahlawan: 6, batik: 6, sumpahpemuda: 7, kemerdekaan: 7, hardiknas: 7, persahabatan: 7, natal: 6, valentine: 6, lebaran: 6, imlek: 6, halloween: 6, tahunbaru: 6, ibu: 3, ayah: 3, guru: 4, tema: 2, hari: 1 },
    reply: specialDayReply,
  },
  {
    id: "momen",
    title: "Momen apa saja yang ada?",
    words: { momen: 4, jenis: 2, tema: 1, desain: 2 },
    reply: () =>
      reply(
        "Ada 5 momen utama 💌\n🎂 Ulang Tahun\n💞 Anniversary\n🕊️ Minta Maaf\n🎓 Wisuda\n💘 Pengakuan (buat nembak)\n\nPlus tema hari spesial sesuai kalender, seperti Hari Ibu, Natal, dan Lebaran.",
        { link: { href: "/buat", label: "Pilih momen" }, suggestions: ["Bingung pilih momen, ada saran?"] },
      ),
  },
  {
    id: "pengakuan",
    title: "Cara nembak lewat SuprizeGo?",
    words: { tembak: 5, pengakuan: 5, perasaan: 3, suka: 2 },
    reply: () =>
      reply(
        pick([
          "Pilih momen Pengakuan 💘 Penerima akan melihat pertanyaanmu lalu bisa menjawab Mau atau Nggak, dan dua-duanya disambut dengan sopan. Jadi kamu nggak perlu takut kena mental 😆 Kalau kamu isi email, kamu dikabari saat amplopnya dibuka. Jawabannya belum dikirim otomatis, jadi siapkan hatimu dan tanya langsung ya 🙈",
          "Deg-degan mau nyatain perasaan? 🥹 Momen Pengakuan bantu kamu menyiapkan cerita, foto, dan surat sebelum pertanyaan besarnya muncul. Dia bisa jawab Mau atau Nggak, dan keduanya disambut sopan.",
        ]),
        { link: { href: "/buat/pengakuan", label: "Bikin Pengakuan" } },
      ),
  },
  {
    id: "ulangtahun",
    title: "Cara bikin kejutan ulang tahun?",
    words: { ulangtahun: 5, kado: 1 },
    reply: (ask) =>
      reply(
        `${ask.has("selamat") ? "Terima kasih, selamat ulang tahun juga ya kalau kamu yang berulang tahun! 🎂🎉 " : ""}Pilih momen Ulang Tahun 🎂 Isi nama, cerita, foto, musik, dan surat, lalu kirim tautannya tepat di hari-H. Mau lebih seru? Tambah permainan dan kapsul waktu supaya halamannya baru terbuka tepat di hari ulang tahunnya!`,
        { link: { href: "/buat/ulang-tahun", label: "Bikin Ulang Tahun" }, suggestions: ["Apa itu kapsul waktu?", "Contoh ucapan ulang tahun"], noDecorate: ask.has("selamat") },
      ),
  },
  {
    id: "anniversary",
    title: "Ada momen Anniversary?",
    words: { anniversary: 5, kenangan: 1 },
    reply: () =>
      reply(
        "Ada 💞 Momen Anniversary cocok buat merayakan perjalanan kalian: tempel foto-foto kenangan, tulis cerita, dan selipkan surat. Berani coba tambah permainan Main Berdua biar makin seru!",
        { link: { href: "/buat/anniversary", label: "Bikin Anniversary" } },
      ),
  },
  {
    id: "mintamaaf",
    title: "Cara minta maaf lewat SuprizeGo?",
    words: { maaf: 5, marah: 2 },
    reply: () =>
      reply(
        "Pilih momen Minta Maaf 🕊️ Tulis suratmu dengan tulus, tambahkan foto atau voice note (paket Plus ke atas) biar terasa personal. Penerima bebas membalas kapan pun dia siap. Semoga lekas baikan ya 🤍",
        { link: { href: "/buat/minta-maaf", label: "Bikin Minta Maaf" } },
      ),
  },
  {
    id: "wisuda",
    title: "Ada momen Wisuda?",
    words: { wisuda: 5 },
    reply: () =>
      reply(
        "Ada 🎓 Momen Wisuda buat mengucapkan selamat atas kelulusan, lengkap dengan foto, cerita, dan surat. Bangga rasanya ikut merayakan!",
        { link: { href: "/buat/wisuda", label: "Bikin Wisuda" } },
      ),
  },
  {
    id: "saran",
    title: "Bingung pilih momen, ada saran?",
    words: { saran: 4, bingung: 4, cocok: 2, pilih: 1 },
    reply: () =>
      reply(
        "Gampang nih 😄\n🎂 Ulang Tahun dan 💞 Anniversary buat merayakan\n💘 Pengakuan buat mengungkapkan perasaan\n🕊️ Minta Maaf buat berdamai\n🎓 Wisuda buat ucapan selamat lulus\n\nPilih sesuai suasananya, lalu lihat pratinjau sebelum bayar.",
        { link: { href: "/buat", label: "Pilih momen" }, suggestions: ["Ide kejutan buat pacar"] },
      ),
  },
  {
    id: "ide",
    title: "Ide kejutan buat pacar",
    words: { ide: 9, kado: 2, kejutan: 1 },
    reply: (ask) => {
      if (ask.has("ibu", "hariibu"))
        return reply("Buat Ibu: kumpulkan 5 foto masa kecil, tulis surat \"terima kasih\", dan tambah voice note suaramu 🥹💐 Dijamin Ibu terharu. Pakai tema Hari Ibu kalau lagi musimnya!", { link: { href: "/ucapan/hari-ibu", label: "Panduan Hari Ibu" } });
      if (ask.has("ayah", "hariayah"))
        return reply("Buat Ayah: foto bareng, ucapan singkat yang tulus, plus musik santai 🎧 Ayah jarang bilang sayang, jadi kejutan manis darimu bakal kena banget 🥲", { link: { href: "/ucapan/hari-ayah", label: "Panduan Hari Ayah" } });
      if (ask.has("teman", "persahabatan"))
        return reply("Buat sahabat: pasang foto-foto lucu kalian, tambah permainan tebak kata atau kuis tentang kalian berdua 🤝😆 Terus ajak teman lain nulis ucapan lewat fitur Ucapan bareng!", { link: { href: "/buat/ulang-tahun", label: "Bikin kejutan ulang tahun" } });
      if (ask.has("guru", "hariguru"))
        return reply("Buat guru: surat terima kasih sederhana dari seluruh kelas, ditambah ucapan dari teman-teman lewat Ucapan bareng 📚🙏", { link: { href: "/ucapan/hari-guru", label: "Panduan Hari Guru" } });
      return reply(
        pick([
          "Ide buat pasangan 💘\n1. Anniversary: susun foto kenangan jadi cerita + kuis \"seberapa kenal aku?\".\n2. Pengakuan: surat jujur + pertanyaan \"Mau?\" di akhir.\n3. Kapsul waktu: kirim sekarang, halaman baru terbuka tepat di hari spesial kalian ⏳\n\nTinggal pilih, nanti aku bantu jelasin 😉",
          "Bingung ngasih kejutan? Coba ini 🎁\n• Kumpulkan 5 foto favorit, tulis alasan kamu sayang dia ('Yang aku suka dari kamu')\n• Pasang lagu Spotify yang jadi lagu kalian\n• Tutup dengan pertanyaan manis di layar terakhir\n\nSimpel tapi nancep di hati 🥹",
        ]),
        { link: { href: "/buat", label: "Mulai bikin" }, suggestions: ["Contoh ucapan ulang tahun", "Apa itu kapsul waktu?"] },
      );
    },
  },
  {
    id: "contohucapan",
    title: "Contoh ucapan ulang tahun",
    words: { contohucapan: 10 },
    reply: (ask) => {
      const key = sampleKey(ask);
      const text = pick(SAMPLE[key] ?? SAMPLE.ulangtahun!);
      const href = SAMPLE_LINK[key] ?? "/buat";
      return reply(`Boleh, ini contoh yang bisa kamu pakai (tinggal ganti namanya) ✍️\n\n"${text}"\n\nMau lihat contoh halaman lengkapnya?`, {
        link: { href, label: "Lihat contoh" },
        suggestions: ["Cara bikinnya?"],
      });
    },
  },
  {
    id: "kapsul",
    title: "Apa itu kapsul waktu?",
    words: { kapsul: 8, waktu: 1 },
    reply: () =>
      reply(
        `Kapsul waktu ⏳ Halamanmu dikunci dan baru bisa dibuka pada tanggal yang kamu pilih (mulai pukul 00.00 WIB). Cocok buat kejutan tengah malam ulang tahun! Tanggal buka mulai besok, paling lama ${PLANS.map((p) => `${p.capsuleDays} hari untuk ${p.name}`).join(", ")}. Masa aktif baru dihitung saat halaman bisa dibuka, jadi nggak terbuang 😉`,
        { suggestions: ["Halamannya aktif berapa lama?"] },
      ),
  },
  {
    id: "linkcustom",
    title: "Bisa bikin link sendiri?",
    words: { linkcustom: 8, singkat: 2, domain: 2 },
    reply: () =>
      reply(
        `Bisa ✨ Link custom artinya kamu memilih nama tautan sendiri, misalnya suprizego.us.ci/p/untuk-dia. Syaratnya 4–30 karakter: huruf kecil, angka, atau tanda hubung (tidak boleh di awal atau akhir). Tersedia untuk paket ${names(PLANS.filter((p) => p.id !== "dasar"))}. Kalau namanya sudah dipakai orang lain, kamu diminta cari nama lain.`,
      ),
  },
  {
    id: "bareng",
    title: "Apa itu ucapan bareng?",
    words: { bareng: 6, ucapan: 3, teman: 2, kolaborasi: 4, patungan: 3, grup: 3, undang: 3 },
    reply: () =>
      reply(
        "Ucapan bareng 💬 Teman-teman bisa ikut menulis ucapan lewat tautan khusus, lalu ucapannya muncul di halaman kejutan. Jumlah penulisnya: Dasar 10, Plus 50, Spesial 100, Hemat 200 orang. Belum ada moderasi otomatis, jadi bagikan tautannya ke teman yang kamu percaya ya 🤝",
      ),
  },
  {
    id: "eksklusif",
    title: "Apa itu desain eksklusif?",
    words: { eksklusif: 6, khusus: 3 },
    reply: () =>
      reply(
        `Desain eksklusif bertanda khusus (Edisi Spesial) ada di paket ${names(PLANS.filter((p) => p.id === "abadi" || p.id === "hemat"))} 👑 Semua desain biasa bisa dipakai di semua paket.`,
      ),
  },
  {
    id: "papan",
    title: "Apa itu Papan Abadi?",
    words: { papan: 8 },
    reply: () =>
      reply(
        "Papan Abadi 🏛️ Papan kutipan dari halaman kejutan. Untuk pengguna Spesial dan Hemat, kamu bisa mengisi satu kutipan (maks 160 karakter) di editor. Kutipan baru tampil kalau penerima menyetujui di bawah halaman kejutan. Tanpa nama dan tanpa foto, jadi privasi tetap aman.",
        { link: { href: "/papan", label: "Lihat Papan Abadi" } },
      ),
  },
  {
    id: "kataterakhir",
    title: "Apa itu kata terakhir?",
    words: { kataterakhir: 8 },
    reply: () =>
      reply(
        "Kata terakhir ✍️ Pesan penutup dari kamu yang muncul di kartu terakhir setelah penerima menjawab, tertulis \"Untuk (nama)\" dan ditutup namamu. Maksimal 500 karakter, opsional. Kalau dikosongkan, dipakai teks bawaan yang manis.",
      ),
  },
  {
    id: "tandatangan",
    title: "Bisa pakai tanda tangan sendiri?",
    words: { tandatangan: 6 },
    reply: () =>
      reply("Bisa ✍️ Di bagian surat kamu menggambar tanda tangan langsung di layar dengan jari, lalu tampil di akhir surat untuk penerima."),
  },
  {
    id: "unduh",
    title: "Bisa disimpan jadi gambar?",
    words: { unduh: 5, cetak: 3, kenangan: 1 },
    reply: () =>
      reply(
        "Bisa 🖼️ Di layar penutup ada tombol Simpan jadi gambar, hasilnya kartu kenangan berukuran 1080×1350 yang bisa kamu pasang di story atau dicetak. Berguna juga buat mengabadikan kejutan sebelum masa aktifnya habis!",
      ),
  },
  {
    id: "qr",
    title: "Apa itu kartu QR?",
    words: { qr: 5, tempel: 3, hadiah: 2, kado: 3, scan: 3 },
    reply: () =>
      reply("Kartu QR berisi tautan halamanmu 📱 Simpan atau cetak, lalu tempel di kado. Penerima tinggal scan pakai kamera ponsel dan langsung masuk ke kejutannya!"),
  },
  {
    id: "inggris",
    title: "Bisa bahasa Inggris?",
    words: { inggris: 8 },
    reply: () =>
      reply(
        "Bisa 🌍 Ganti bahasa lewat tombol English di footer, dan teks tetap di situs akan berubah. Tulisan yang kamu isi sendiri (cerita, surat) tidak diterjemahkan otomatis, jadi tulis dalam bahasa yang kamu mau.",
      ),
  },
  {
    id: "modemalam",
    title: "Ada mode malam?",
    words: { modemalam: 8 },
    reply: () =>
      reply("Ada 🌙 Tampilan bisa diganti antara mode siang dan malam lewat tombolnya di halaman. Nyaman buat dibaca di malam hari!"),
  },
  {
    id: "segera",
    title: "Fitur apa yang segera hadir?",
    words: { segera: 5, rencana: 3, update: 3, baru: 1 },
    reply: () => {
      const soon = [...new Set(PLANS.flatMap((p) => p.features.filter((f) => f.availability === "soon").map((f) => f.label.replace(/\s*\(.*\)/, ""))))];
      return reply(
        soon.length
          ? `Yang sedang disiapkan: ${soon.join(", ")} 🛠️ Belum ada tanggal pasti, dan labelnya ditandai "Segera hadir" di tabel paket.`
          : "Semua fitur di tabel paket sudah siap dipakai 🎉 Kalau ada ide fitur, kirim aja lewat email ya!",
        { link: { href: "/#harga", label: "Lihat tabel paket" } },
      );
    },
  },
  {
    id: "privasi",
    title: "Aman tidak? Bisa dilihat orang lain?",
    words: { aman: 4, privasi: 5, rahasia: 3, google: 3, data: 2, amankah: 6, tipu: 3 },
    reply: (ask) =>
      reply(
        ask.has("amankah", "tipu")
          ? "Wajar banget kalau kamu hati-hati 🙏 Pembayaran lewat penyedia pembayaran resmi (kamu nggak memasukkan data kartu di SuprizeGo), kami tidak pernah meminta password atau OTP, dan kontak resmi kami ada di footer. Kalau ragu, coba dulu pratinjaunya yang gratis, bayar baru belakangan."
          : "Aman 🔒 Tautan halaman memakai kode acak panjang dan tidak muncul di Google. Siapa pun yang memegang tautannya bisa membuka, jadi kirim hanya ke orang yang dituju.",
        { link: { href: "/privasi", label: "Baca kebijakan privasi" } },
      ),
  },
  {
    id: "kembali",
    title: "Uang bisa kembali?",
    words: { kembali: 4, uang: 2, batal: 4 },
    reply: () =>
      reply(
        "Pembayaran yang sudah berhasil pada dasarnya tidak bisa dikembalikan 🙏 Tapi kalau halamanmu gagal aktif karena kendala dari kami, hubungi kami dengan bukti bayar, nanti dicek.",
        { contact: true },
      ),
  },
  {
    id: "kendala",
    title: "Sudah bayar tapi belum aktif",
    words: { gagal: 4, belum: 2, kendala: 4, masalah: 3, tidakbisa: 3, rusak: 3, komplain: 4, lapor: 3, cs: 1, hubungi: 1, kontak: 1 },
    reply: () =>
      reply(
        "Waduh, maaf ya kak 🙏 Coba tunggu beberapa menit lalu muat ulang halaman konfirmasi. Kalau masih belum beres, kirim bukti bayar dan tautan halamanmu ke kami biar dicek langsung.",
        { contact: true, suggestions: ["Pembayaran masih pending", "Tautannya tidak bisa dibuka"] },
      ),
  },
  {
    id: "kontak",
    title: "Gimana cara menghubungi kalian?",
    words: { kontak: 5, hubungi: 5, email: 4, cs: 2, manusia: 2, orang: 1, komplain: 2 },
    reply: () =>
      reply(
        `Kamu bisa email ke ${CONTACT_EMAIL} 📧 Biar cepat dibantu, sertakan tautan halaman, bukti bayar, dan penjelasan singkat masalahnya ya.`,
        { contact: true },
      ),
  },
  {
    id: "lupatautan",
    title: "Tautannya hilang, gimana?",
    words: { hilang: 5, tautan: 2, bukti: 2, dapat: 1 },
    reply: () =>
      reply(
        "Tenang dulu 😌 Cek halaman konfirmasi setelah bayar (tautan kejutan dan tautan edit ada di sana) atau riwayat chat tempat kamu pernah menyimpan tautannya. Kalau tetap tidak ketemu, kirim bukti bayar ke kami supaya dicek.",
        { contact: true },
      ),
  },
  {
    id: "tidakterbuka",
    title: "Tautannya tidak bisa dibuka",
    words: { buka: 4, tidakbisa: 2, kosong: 3, gagal: 1 },
    reply: () =>
      reply(
        "Coba muat ulang dan pastikan sinyal stabil 📶 Kalau muncul halaman tidak tersedia, bisa jadi masa aktifnya habis, atau halaman diatur dengan Kapsul waktu dan belum waktunya dibuka. Atau tautannya kurang satu huruf: salin ulang utuh. Masih gagal? Kirim tautannya ke kami.",
        { contact: true },
      ),
  },
  {
    id: "habis",
    title: "Kalau masa aktifnya habis?",
    words: { habis: 5, berakhir: 4, lewat: 3, perpanjang: 4, tamat: 2, aktif: 1 },
    reply: () =>
      reply(
        "Setelah masa aktif habis, halaman tidak bisa dibuka lagi ⏰ Simpan dulu sebagai gambar kartu kenangan kalau mau mengabadikannya. Perpanjangan belum tersedia, tapi kamu bisa membuat halaman baru kapan saja. Paket Hemat aktif 90 hari kalau mau yang lebih lama.",
        { suggestions: ["Halamannya aktif berapa lama?", "Bisa disimpan jadi gambar?"] },
      ),
  },
  {
    id: "hapus",
    title: "Bisa dihapus?",
    words: { hapus: 6, batalkan: 3 },
    reply: () =>
      reply(
        "Halaman otomatis tidak bisa dibuka setelah masa aktifnya habis. Mau dihapus lebih cepat? Hubungi kami dengan menyertakan tautan halamannya 🙏",
        { contact: true },
      ),
  },
  {
    id: "bukti",
    title: "Dapat bukti pembayaran?",
    words: { bukti: 5, konfirmasi: 3, email: 2 },
    reply: () =>
      reply(
        "Setelah pembayaran berhasil, kamu melihat halaman konfirmasi berisi tautan kejutanmu 🧾 Bukti dari metode bayarmu (bank atau e-wallet) juga tersimpan di aplikasinya. Simpan keduanya ya.",
      ),
  },
  {
    id: "berkali",
    title: "Bisa dibuka berkali-kali?",
    words: { berkali: 4, kali: 3, sekali: 2 },
    reply: () =>
      reply("Bisa 🔁 Selama masih aktif, tautannya bisa dibuka berkali-kali oleh siapa pun yang memegangnya. Penerima bebas baca ulang kapan pun!"),
  },
  {
    id: "jawaban",
    title: "Bisa tahu dia sudah buka atau belum?",
    words: { dibaca: 4, terbaca: 4, notifikasi: 4, balas: 3, jawaban: 3, dilihat: 3, tahu: 3, dia: 2 },
    reply: () =>
      reply(
        "Kalau kamu mengisi email saat membuat halaman, kamu dikabari begitu penerima membuka amplopnya 📬 Jawabannya belum dikirim otomatis, jadi tanya langsung ke dia ya. Deg-degannya itu bagian dari serunya 😆",
      ),
  },
  {
    id: "perangkat",
    title: "Bisa dibuka di HP dan laptop?",
    words: { ponsel: 3, laptop: 3, komputer: 3, browser: 3, chrome: 3, safari: 3, iphone: 3, android: 3, ios: 3 },
    reply: () =>
      reply("Bisa 📱💻 Cukup pakai browser seperti Chrome atau Safari, di ponsel maupun laptop. Tampilannya paling nyaman di ponsel, jadi cocok buat kirim lewat WhatsApp. Butuh internet ya, nggak bisa dibuka offline."),
  },
  {
    id: "syarat",
    title: "Isi apa yang dilarang?",
    words: { syarat: 6 },
    reply: () =>
      reply("Jangan isi konten kasar, melecehkan, SARA, atau yang melanggar hukum 🚫 Rinciannya ada di halaman Syarat.", {
        link: { href: "/syarat", label: "Baca syarat" },
      }),
  },
  {
    id: "gratis",
    title: "Ada yang gratis atau promo?",
    words: { gratis: 5, promo: 5, diskon: 4 },
    reply: () => {
      const promo = getActivePromo();
      return reply(
        `Ada 🎁 Amplop pertama gratis lewat paket ${FREE_PLAN.name}: aktif 24 jam, maksimal ${FREE_PLAN.photoLimit} foto, musik bawaan, dan ada tanda "Dibuat dengan SuprizeGo" di halaman penerima. Syaratnya isi email aktif; jatahnya 1 per email dan perangkat. Setelah itu paket berbayar mulai ${rp(PLANS[0]!.price)}.${promo ? `\n\n🎉 Lagi ada ${promo.name}: ${promo.note}.` : ""}\n\nKode teman: kalau kamu menerima kejutan, tombol "Bikin juga buat dia" membawa kode ajakan. Pakai kode itu untuk potongan ${rp(REFERRAL_DISCOUNT)} di paket berbayar, atau 1 amplop gratis tambahan bila jatah gratismu sudah terpakai (sekali per email). Mengisi halaman dan melihat pratinjau tetap gratis tanpa batas.`,
        { link: { href: "/buat?paket=coba", label: "Coba amplop gratis" }, suggestions: ["Harga paketnya berapa?"] },
      );
    },
  },
  {
    id: "pratinjau",
    title: "Bisa lihat pratinjau dulu sebelum bayar?",
    words: { pratinjau: 4, lihat: 2, tampilan: 3, hasil: 2, dulu: 1, sebelum: 1 },
    reply: () =>
      reply(
        "Bisa banget 👀 Sambil mengisi, kamu melihat hasilnya langsung. Kamu juga bisa membuka halaman contoh tiap momen. Bayar baru diperlukan saat halaman mau diaktifkan dan dikirim.",
        { link: { href: "/buat", label: "Mulai dan lihat pratinjau" }, suggestions: ["Harga paketnya berapa?", "Cara bayarnya gimana?"] },
      ),
  },
  {
    id: "pesaing",
    title: "Apa yang bikin SuprizeGo beda?",
    words: { pesaing: 8, beda: 5 },
    reply: () =>
      reply(
        "Aku nggak bisa menilai layanan lain 😄 Tapi SuprizeGo punya desain dan fitur sendiri: 14 jenis permainan Main Berdua, Kapsul waktu, Ucapan bareng, link custom, Spotify, sampai Papan Abadi. Coba pratinjaunya yang gratis, nanti kamu bisa nilai sendiri 😉",
        { link: { href: "/buat", label: "Coba gratis" } },
      ),
  },
  {
    id: "kerjasama",
    title: "Bisa kerja sama atau jadi reseller?",
    words: { kerjasama: 8 },
    reply: () =>
      reply(`Terima kasih atas minatnya! 🤝 Untuk kerja sama, kirim penawaranmu ke ${CONTACT_EMAIL} dan tim kami akan membacanya.`, { contact: true }),
  },
  {
    id: "bantuan",
    title: "CS bisa bantu apa saja?",
    words: { bantu: 3, menu: 3, tanya: 2, layanan: 3 },
    reply: () =>
      reply(
        "Aku bisa jawab soal harga, cara bayar, cara bikin, masa aktif, foto, musik, voice note, permainan, momen, tema hari spesial, dan keamanan 💌 Selain itu aku juga bisa kasih jokes, pantun, gombalan, dan contoh ucapan 😆 Pilih salah satu di bawah atau tulis pertanyaanmu.",
        { suggestions: [...QUICK_QUESTIONS.slice(0, 3), "Kasih jokes dong 😆"] },
      ),
  },
];

const EXTRA_SLANG: Record<string, string> = {
  proposigo: "pesaing", kompetitor: "pesaing", saingan: "pesaing", godieng: "pesaing", dibandingkan: "pesaing", banding: "pesaing",
  mirip: "pesaing", jiplak: "pesaing", plagiat: "pesaing", tiru: "pesaing",
  kerjasama: "kerjasama", reseller: "kerjasama", afiliasi: "kerjasama", sponsor: "kerjasama", endorse: "kerjasama", partner: "kerjasama", b2b: "kerjasama", grosir: "kerjasama", iklan: "kerjasama", kolaborasi: "bareng",
  cantik: "puji", ganteng: "puji", cakep: "puji", manis: "puji", imut: "puji",
  ukuran: "ukuran", pendek: "singkat", unik: "singkat", beda: "beda", bedanya: "beda", perbedaan: "beda", bedain: "beda",
  // sinonim bahasa Inggris dasar
  price: "harga", cost: "harga", pay: "bayar", payment: "bayar", refund: "kembali", free: "gratis", discount: "promo",
  edit: "ubah", delete: "hapus", link: "tautan", photo: "foto", song: "musik", birthday: "ulangtahun", anniversary: "anniversary", sorry: "maaf",
  graduation: "wisuda", expired: "aktif", safe: "aman", scam: "amankah", how: "cara", much: "berapa", package: "paket", plan: "paket",
};

const ALL_INTENTS: Intent[] = [...CHAT_INTENTS, ...EXTRA_INTENTS, ...PRODUCT_INTENTS];
const WORD_MAP: Record<string, string> = { ...SLANG, ...EXTRA_SLANG };

const VOCAB: Set<string> = (() => {
  const set = new Set<string>();
  for (const intent of ALL_INTENTS) for (const key of Object.keys(intent.words)) set.add(key);
  for (const base of Object.values(WORD_MAP)) set.add(base);
  return set;
})();

const SUFFIXES = /(nya|kah|lah|dong|sih|deh|tuh|nih|kok|aja|doang|banget)$/;
const PREFIXES = /^(di|ke|me|mem|men|meng|ng|nge|ny|ber|ter|pe|per|se)/;

function lookup(word: string): string | undefined {
  if (Object.hasOwn(WORD_MAP, word)) return WORD_MAP[word];
  if (VOCAB.has(word)) return word;
  return undefined;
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

function nearestKnown(word: string): string | undefined {
  if (word.length < 5 || word.length > 18) return undefined;
  let best: string | undefined;
  let bestDistance = word.length >= 8 ? 3 : 2;
  for (const known of VOCAB) {
    if (known.length < 5 || Math.abs(known.length - word.length) > 2) continue;
    const dist = distance(word, known);
    if (dist < bestDistance) {
      best = known;
      bestDistance = dist;
    }
  }
  return best;
}

function resolve(raw: string): string {
  const direct = lookup(raw);
  if (direct) return direct;
  const dedupeAll = raw.replace(/(.)\1+/g, "$1");
  const stripped = raw.length > 5 ? raw.replace(SUFFIXES, "") : raw;
  const candidates = new Set<string>([dedupeAll, stripped, stripped.replace(/(.)\1+/g, "$1")]);
  for (const c of [...candidates]) {
    const noPrefix = c.replace(PREFIXES, "");
    if (noPrefix.length >= 3) candidates.add(noPrefix);
  }
  for (const c of candidates) {
    const hit = lookup(c);
    if (hit) return hit;
  }
  return nearestKnown(stripped) ?? stripped;
}

export function normalize(input: string): string[] {
  let text = input.toLowerCase();
  for (const [pattern, replacement] of [...EXTRA_PHRASES, ...PHRASES]) {
    text = text.replace(pattern, replacement as string);
  }
  text = text.replace(/([a-z])\1{3,}/g, "$1$1").replace(/[^a-z0-9]+/g, " ").trim();
  if (!text) return [];
  return text.split(" ").map(resolve);
}

function wordScore(token: string, words: Intent["words"]): number {
  return Object.hasOwn(words, token) ? words[token]! : 0;
}

function decorate(intent: Intent, result: CsReply): CsReply {
  if (intent.chat || result.noDecorate || result.text.length > 380) return result;
  const opener = pick(["", "", "Siap kak! ", "Oke, aku jelasin ya 😄\n\n", "Pertanyaan bagus! ✨\n\n", "Gas, ini jawabannya 🙌\n\n", "Boleh banget! 😊 "]);
  const closer = result.suggestions || result.contact ? "" : pick(["", "", "\n\nAda lagi yang mau ditanya? 😊", "\n\nSemoga membantu ya! ✨", "\n\nKalau masih bingung, tanya lagi aja, jangan sungkan 💌"]);
  return { ...result, text: `${opener}${result.text}${closer}` };
}

const NOT_UNDERSTOOD = [
  "Hmm, aku belum nangkep maksudnya 😅 Coba tulis dengan kata lain, atau pilih salah satu di bawah ya!",
  "Waduh, amplopku bingung nih 🥲 Bisa diulang dengan kalimat lain? Atau pilih topik di bawah, biar cepat.",
  "Maaf kak, aku masih belajar bahasa manusia 🤖💌 Coba tanya soal harga, cara bikin, atau minta jokes juga boleh!",
  "Eh, itu maksudnya gimana ya? 🤔 Aku jago soal SuprizeGo, tapi yang barusan belum ketemu jawabannya. Coba pilih di bawah atau hubungi kami.",
];

export function answer(input: string, ctx: CsContext = {}): CsReply {
  const tokens = [...new Set(normalize(input))];
  if (tokens.length === 0) {
    return reply(pick(["Kok kosong? 😅 Ketik pertanyaanmu ya, kak!", "Hmm, jarinya kepleset ya? 😆 Coba ketik lagi!"]), {
      suggestions: QUICK_QUESTIONS.slice(0, 3),
    });
  }
  const givenName = detectName(input);
  if (givenName) {
    return {
      ...reply(
        pick([
          `Salam kenal, ${givenName}! 💌 Nama yang bagus. Ada yang bisa kubantu soal SuprizeGo, atau mau ngobrol santai dulu?`,
          `Halo ${givenName}! 😄 Senang kenalan. Mau tanya harga, cara bikin, atau minta jokes?`,
        ]),
        { suggestions: QUICK_QUESTIONS.slice(0, 3) },
      ),
      remember: { userName: givenName },
      intent: "nama",
    };
  }
  const tokenSet = new Set(tokens);
  const ask: Ask = { tokens, raw: input, ctx, has: (...words) => words.some((w) => tokenSet.has(w)) };

  // "sudah bayar tapi gagal / belum aktif" adalah keluhan, bukan tanya cara bayar
  const complaint = ask.has("bayar", "transfer") && ask.has("tidakbisa", "gagal", "belum", "sudah", "pending") && !ask.has("cara");

  let ranked = ALL_INTENTS.map((intent) => {
    let score = tokens.reduce((sum, token) => sum + wordScore(token, intent.words), 0);
    if (complaint && intent.id === "kendala") score += 5;
    if (intent.soft) score *= 0.7;
    return { intent, score };
  }).sort((a, b) => b.score - a.score);

  // Pertanyaan lanjutan pendek: "lagi dong", "yang plus?"
  const last = ctx.lastIntent ? ALL_INTENTS.find((i) => i.id === ctx.lastIntent) : undefined;
  if (last && tokens.length <= 3 && (ranked[0]?.score ?? 0) < 6) {
    if (["lawak", "tebakan", "pantun", "gombal", "cerita", "fakta"].includes(last.id) && ask.has("lagi", "lainnya", "next", "lanjut", "oke", "haha") && (ranked[0]?.intent.id === last.id || (ranked[0]?.score ?? 0) < 3)) {
      ranked = [{ intent: last, score: 20 }, ...ranked.filter((r) => r.intent.id !== last.id)];
    } else if (ask.has("lagi", "lainnya") && tokens.length <= 2 && ranked[0]?.intent.chat) {
      ranked = [{ intent: last, score: 20 }, ...ranked.filter((r) => r.intent.id !== last.id)];
    }
  }

  const [first, second] = ranked;
  if (!first || first.score < 1) {
    return reply(pick(NOT_UNDERSTOOD), { suggestions: QUICK_QUESTIONS.slice(0, 3), contact: true });
  }
  if (first.score < 1.5 && second) {
    return reply("Maksud kamu yang mana nih? 🤔", { suggestions: [first.intent.title, second.intent.title] });
  }
  // Dua topik sama kuat: tanyakan balik, jangan menebak.
  if (second && second.score === first.score && first.score < 4) {
    return reply(pick(["Maksud kamu yang mana nih? 🤔", "Hmm, ada dua kemungkinan nih 🤔 Yang mana?"]), {
      suggestions: [first.intent.title, second.intent.title],
    });
  }

  let result = decorate(first.intent, first.intent.reply(ask));
  result.intent = first.intent.id;
  delete result.noDecorate;

  // Satu pesan berisi dua pertanyaan: jawab keduanya.
  if (second && !first.intent.chat && !second.intent.chat && first.score >= 4 && second.score >= first.score * 0.9) {
    const extra = second.intent.reply(ask);
    if (result.text.length + extra.text.length < 900) {
      result = {
        ...result,
        text: `${result.text}\n\nOh iya, soal "${second.intent.title}" sekalian ya 👇\n${extra.text}`,
        suggestions: result.suggestions ?? extra.suggestions,
        contact: result.contact || extra.contact,
      };
    }
  }

  // Dibuka dengan sapaan: balas sapaannya dulu.
  if (tokens[0] === "halo" && !["halo", "salam"].includes(first.intent.id) && !first.intent.chat) {
    const hi = pick(["Halo kak! 👋", "Hai hai! ✨", "Halo juga! 😊"]);
    result = { ...result, text: `${hi}${result.text.includes("\n") ? "\n\n" : " "}${result.text}` };
  }
  return result;
}
