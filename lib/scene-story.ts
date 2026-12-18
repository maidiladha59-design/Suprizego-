/** Alur cerita tiap game adegan: judul, petunjuk, maskot, dan catatan bawaan. */
export type SceneKind = "kunci" | "pinata" | "kelereng" | "siram" | "toga" | "labirin" | "tangkap" | "kembar" | "harta";
export type Pet = "cat" | "dog" | "bunny";

export type SceneStory = {
  title: [string, string];
  hint: string;
  pet: Pet;
  noteLabel: string;
  back: string;
  shelf: string;
  notes: string[];
};

export const SCENE_STORY: Record<SceneKind, SceneStory> = {
  kunci: {
    title: ["BRANKAS", "SURAT"],
    hint: "Geser atau ketuk roda angka sampai cocok dengan kode di kertas.",
    pet: "cat",
    noteLabel: "Catatan",
    back: "Simpan lagi ke brankas",
    shelf: "Tarik catatan keluar dari brankas.",
    notes: [
      "Hai {n}. Aku bikin halaman ini karena kalau ngomong langsung, lidahku kelu.",
      "Tiap kamu lewat, hariku mendadak punya warna.",
      "Kamu sering ketawa di hal receh, dan itu yang paling kuingat.",
      "Di brankas ini cuma ada satu hal berharga: rasa yang mau kukatakan.",
    ],
  },
  pinata: {
    title: ["PUKUL", "PIÑATA"],
    hint: "Ketuk untuk mengayun tongkat saat piñata lewat. 5 pukulan sampai pecah!",
    pet: "dog",
    noteLabel: "Kartu",
    back: "Selipkan lagi",
    shelf: "Ketuk kartu yang jatuh dari piñata.",
    notes: [
      "Selamat ulang tahun, {n}! Semoga hari ini manisnya sampai ke mana-mana.",
      "Doaku: tawamu makin sering, capekmu makin jarang.",
      "Terima kasih sudah jadi orang yang bikin sekitarmu hangat.",
      "Tiup lilinnya, sebut satu harapan. Aku ikut mengaminkan.",
    ],
  },
  kelereng: {
    title: ["JENTIK", "KELERENG"],
    hint: "Tarik kelereng ke belakang lalu lepas. Masukkan 3 kelereng ke toples hati.",
    pet: "cat",
    noteLabel: "Kenangan",
    back: "Masukkan lagi ke toples",
    shelf: "Ambil gulungan kertas dari toples.",
    notes: [
      "Satu kelereng, satu kenangan kita. Toples ini hampir penuh, {n}.",
      "Aku masih ingat hari kita ngobrol lama sampai lupa waktu.",
      "Hal-hal kecil bersamamu selalu jadi yang paling kuingat.",
      "Semoga toples ini terus penuh sampai tahun-tahun berikutnya.",
    ],
  },
  siram: {
    title: ["BUNGA", "LAYU"],
    hint: "Tahan layar untuk menyiram, lepas saat air tepat di zona hijau. Hidupkan bunganya 3 kali.",
    pet: "bunny",
    noteLabel: "Kelopak",
    back: "Simpan di bunga",
    shelf: "Petik kelopak yang baru mekar.",
    notes: [
      "{n}, aku minta maaf. Aku tahu kata saja belum cukup.",
      "Aku salah, dan aku nggak mau berlindung di balik alasan.",
      "Yang paling kusesali: membuatmu merasa sendirian.",
      "Kalau kamu mau memberi kesempatan, aku mau memperbaikinya pelan-pelan.",
    ],
  },
  labirin: {
    title: ["LABIRIN", "SURAT"],
    hint: "Geser jari ke arah tujuan untuk menggerakkan tokoh sampai surat.",
    pet: "bunny",
    noteLabel: "Petunjuk",
    back: "Simpan petunjuk",
    shelf: "Ketuk petunjuk yang tersangkut di semak.",
    notes: [
      "{n}, kamu berhasil menemukan jalannya. Aku sudah menunggu di ujung.",
      "Jalan ke kamu memang berliku, tapi tiap belokannya kuingat.",
      "Apa pun tikungannya, aku senang tersesat bersamamu.",
      "Surat di ujung ini cuma ingin bilang: aku sayang kamu.",
    ],
  },
  tangkap: {
    title: ["HUJAN", "HATI"],
    hint: "Geser keranjang, tangkap 8 hati dan bintang yang jatuh.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di keranjang",
    shelf: "Ketuk pesan yang ikut tertangkap.",
    notes: [
      "Delapan hati sudah kamu tangkap, {n}. Satu lagi ada di aku.",
      "Setiap hati yang jatuh itu satu alasan aku senyum karena kamu.",
      "Kamu gesit menangkap hati, semoga juga mau menjaganya.",
      "Terima kasih sudah mau main sampai sini.",
    ],
  },
  kembar: {
    title: ["KARTU", "KEMBAR"],
    hint: "Ketuk kartu, temukan semua 6 pasangan gambar.",
    pet: "dog",
    noteLabel: "Pasangan",
    back: "Simpan pasangan",
    shelf: "Ketuk pasangan kartu yang sudah cocok.",
    notes: [
      "{n}, kamu menemukan semua pasangannya. Ingatanmu hebat.",
      "Dari seribu kartu, rasanya cuma kamu yang cocok denganku.",
      "Kita seperti kartu kembar: beda gambar, tapi saling melengkapi.",
      "Semoga kita pasangan yang cocok juga di dunia nyata.",
    ],
  },
  harta: {
    title: ["GALI", "HARTA"],
    hint: "Ketuk tanah untuk menggali. Angka = jarak ke harta terdekat. Temukan 3 harta.",
    pet: "dog",
    noteLabel: "Harta",
    back: "Kubur lagi",
    shelf: "Ketuk harta yang sudah kamu gali.",
    notes: [
      "Tiga harta ketemu, {n}! Tapi yang paling berharga itu kamu.",
      "Aku sengaja menaruhnya dekat-dekat supaya kamu mau menggali sabar.",
      "Harta terbesar yang kutemukan adalah hari-hari bersamamu.",
      "Peta ini berakhir di sini, perjalanan kita belum.",
    ],
  },
  toga: {
    title: ["LEMPAR", "TOGA"],
    hint: "Ketuk untuk melempar topi toga. Kenai bintang 3 kali sampai penonton bersorak!",
    pet: "dog",
    noteLabel: "Sorotan",
    back: "Lanjut jalan",
    shelf: "Ketuk sorotan untuk membaca pidato.",
    notes: [
      "{n}, hari ini kamu resmi menyandang gelar sarjana!",
      "Semua begadang dan revisi itu akhirnya terbayar.",
      "Bangga banget sama kamu. Ini baru awal.",
    ],
  },
};

export const SCENE_KIND_IDS = Object.keys(SCENE_STORY) as SceneKind[];

export function isSceneKind(value: string): value is SceneKind {
  return value in SCENE_STORY;
}

/** Catatan di dalam game: pakai isi kolom Alasan pembuat, jika kosong pakai bawaan. */
export function storyNotes(kind: SceneKind, recipient: string, custom?: readonly string[]): string[] {
  const own = (custom ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 4);
  if (own.length > 0) return own;
  return SCENE_STORY[kind].notes.map((line) => line.replace("{n}", recipient));
}
