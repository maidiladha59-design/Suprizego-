import type { SceneKind } from "@/lib/scene-story";

/** Isian editor per game: nama benda/langkah yang memunculkan kata, sesuai adegan di dalam game masing-masing. */
type Labels = { heading: string; hint: string; unit: string; fixed?: readonly string[] };

/** Tiap game memunculkan 3 kata selama dimainkan. */
export const WORDS_PER_GAME = 3;

const LABELS: Record<SceneKind, Labels> = {
  kunci: { heading: "Kata di isi brankas", hint: "Penerima mengetuk bingkai foto, buku, dan surat di dalam brankas. Tiap benda memunculkan satu kata darimu.", unit: "", fixed: ["Kata di bingkai foto", "Kata di buku", "Kata di surat"] },
  pinata: { heading: "Kata di piñata, kado, dan kartu", hint: "Kata pertama muncul saat piñata pecah, kata kedua saat penerima membuka kado, kata ketiga saat membuka kartu ulang tahun.", unit: "", fixed: ["Kata saat piñata pecah", "Kata di kado", "Kata di kartu ulang tahun"] },
  kelereng: { heading: "Kata di kelereng", hint: "Tiap kelereng yang masuk toples membuka satu kenangan. Tulis kenangannya.", unit: "Kenangan di kelereng" },
  siram: { heading: "Kata di kelopak bunga", hint: "Tiap kali bunga hidup, satu kelopak mekar membawa kata maafmu.", unit: "Kelopak" },
  labirin: { heading: "Kata di petunjuk labirin", hint: "Petunjuk muncul di tikungan jalan menuju surat. Tulis kata di tiap petunjuk.", unit: "Petunjuk di tikungan" },
  tangkap: { heading: "Kata di hati yang tertangkap", hint: "Tiap beberapa hati yang tertangkap memunculkan satu pesan.", unit: "Pesan di hati" },
  kembar: { heading: "Kata di pasangan kartu", hint: "Tiap pasangan kartu yang cocok memunculkan satu kata.", unit: "Pasangan kartu" },
  harta: { heading: "Kata di harta galian", hint: "Tiap harta yang digali penerima membawa satu kata darimu.", unit: "Harta" },
  toga: { heading: "Kata di tiap sorotan", hint: "Wisudawan berjalan ke tanda sorotan lalu meja hakim. Tiap sorotan memunculkan kata.", unit: "Sorotan" },
  bintang: { heading: "Kata dari tiap bintang", hint: "Bintang disambung berurutan, tiap bintang memunculkan satu kata.", unit: "Bintang" },
  kado: { heading: "Doa di kado berpita emas", hint: "Tiap kado berpita emas yang dibuka penerima memunculkan satu kata darimu.", unit: "Kado" },
  halte: { heading: "Kata di tiap balon", hint: "Tiap balon yang terikat di bangku halte memunculkan satu kata darimu.", unit: "Balon" },
  lentera: { heading: "Kata di sepanjang malam", hint: "Tiap sepertiga malam yang berhasil dijaga lenteranya membuka satu kata darimu.", unit: "Bagian malam" },
  loteng: { heading: "Kata di tiap kenangan kotak", hint: "Tiap barang yang diambil penerima dari kotak loteng memunculkan satu kata darimu.", unit: "Kenangan" },
  salju: { heading: "Kata di tiap bintang emas", hint: "Tiap bintang emas yang tertangkap di bola salju memunculkan satu kata darimu.", unit: "Bintang emas" },
  taman: { heading: "Kata di tiap bunga", hint: "Tiap bunga layu yang mekar disiram memunculkan satu kata darimu.", unit: "Bunga" },
  kapur: { heading: "Kata di tiap gambar kapur", hint: "Tiap gambar kapur yang selesai (gelombang, hati, bintang) memunculkan satu kata darimu.", unit: "Gambar kapur" },
  surat: { heading: "Kata di tiap surat", hint: "Tiap surat yang berhasil masuk kotak surat memunculkan satu kata darimu.", unit: "Surat" },
  loker: { heading: "Kata di tiap angka loker", hint: "Tiap angka kode yang ditemukan dan loker merah muda yang terbuka memunculkan satu kata darimu.", unit: "Loker" },
  lorongbuku: { heading: "Kata di tiap catatan rak", hint: "Tiap catatan kecil yang diambil di lorong buku memunculkan satu kata darimu.", unit: "Catatan" },
  teleskop: { heading: "Kata di tiap pasang bintang", hint: "Tiap dua bintang yang terkunci lewat lensa teleskop memunculkan satu kata darimu.", unit: "Pasang bintang" },
  lampion: { heading: "Kata di tiap lampion", hint: "Tiap lampion yang menyala terkena kelereng memunculkan satu kata darimu.", unit: "Lampion" },
  cincin: { heading: "Kata di tiap lapis pita", hint: "Tiap lapis pita kotak cincin yang terlepas memunculkan satu kata darimu.", unit: "Lapis pita" },
  bendera: { heading: "Kata di tiap pos estafet", hint: "Tiap gapura estafet yang dilewati memunculkan satu kata darimu.", unit: "Pos" },
  kotakpos: { heading: "Kata di tiap surat malam", hint: "Tiap surat yang berhasil diketuk di bawah lampu dan masuk kotak pos memunculkan satu kata darimu.", unit: "Surat" },
  awan: { heading: "Kata di tiap awan hujan", hint: "Tiap awan hujan yang reda memunculkan satu kata darimu dan menambah pelangi.", unit: "Awan" },
  jembatan: { heading: "Kata di tiap lampion jembatan", hint: "Tiap lampion di jembatan yang menyala memunculkan satu kata darimu.", unit: "Lampion" },
  jendela: { heading: "Kata di tiap sinyal jendela", hint: "Tiap jendela berdenyut hati yang berhasil diketuk memunculkan satu kata darimu.", unit: "Sinyal" },
  mercusuar: { heading: "Kata di tiap kapal", hint: "Tiap kapal yang terpandu cahaya ke dermaga memunculkan satu kata darimu.", unit: "Kapal" },
  pesta: { heading: "Kata di tiap putaran tos", hint: "Tiap putaran urutan tos yang ditiru dengan benar memunculkan satu kata darimu.", unit: "Putaran" },
  mangkuk: { heading: "Kata di tiap kepingan", hint: "Tiap kepingan mangkuk yang tersambung emas memunculkan satu kata darimu.", unit: "Kepingan" },
  beruang: { heading: "Kata di tiap tambalan", hint: "Tiap tambalan yang menutup lubang beruang memunculkan satu kata darimu.", unit: "Tambalan" },
  perahu: { heading: "Kata di sepanjang sungai", hint: "Tiap sepertiga sungai yang dilewati perahu membuka satu kata darimu.", unit: "Bagian sungai" },
  payung: { heading: "Kata di sepanjang hujan", hint: "Tiap sepertiga hujan yang berhasil ditahan payung membuka satu kata darimu.", unit: "Bagian hujan" },
  rumah: { heading: "Kata di tiap lantai rumah", hint: "Tiap lantai yang tersusun rapi memunculkan satu kata darimu.", unit: "Lantai" },
  bianglala: { heading: "Kata di tiap gondola", hint: "Tiap kali gondola merah muda dinaiki tepat di peron, satu kata darimu muncul.", unit: "Gondola" },
  piknik: { heading: "Kata di tiap senja", hint: "Tiap sepertiga senja yang berhasil dijaga dari burung membuka satu kata darimu.", unit: "Senja" },
  sorot: { heading: "Kata di spanduk panggung", hint: "Tiap dua huruf SELAMAT! yang tersorot lampu, satu kata darimu muncul.", unit: "Huruf" },
  poles: { heading: "Kata di piala", hint: "Tiap bagian piala yang selesai digosok (mangkuk, tangkai, alas) memunculkan satu kata darimu.", unit: "", fixed: ["Kata di mangkuk piala", "Kata di tangkai piala", "Kata di alas piala"] },
  toples: { heading: "Doa di toples permen", hint: "Tiap tiga permen masuk toples, satu kata darimu muncul.", unit: "Doa" },
  kereta: { heading: "Kata di tiap stasiun", hint: "Tiap kali kereta berhenti tepat di peron, satu kata darimu muncul.", unit: "Stasiun" },
  lemari: { heading: "Kata di isi lemari dapur", hint: "Lilin, kue, dan kartu doa di dalam lemari masing-masing memunculkan satu kata darimu.", unit: "", fixed: ["Kata di lilin", "Kata di kue", "Kata di kartu doa"] },
  ijazah: { heading: "Kata di isi peti ijazah", hint: "Gulungan ijazah, topi toga, dan medali masing-masing memunculkan satu kata darimu.", unit: "", fixed: ["Kata di gulungan ijazah", "Kata di topi toga", "Kata di medali"] },
  gerbang: { heading: "Kata di taman kampus", hint: "Di bangku, air mancur, dan gerbang kampus muncul satu kata darimu.", unit: "Titik taman" },
  buku: { heading: "Kata di buku kenangan", hint: "Tiap buku berpita hati yang ditemukan membuka satu kata darimu.", unit: "Buku" },
  balon: { heading: "Kata di balon rahasia", hint: "Tiap balon yang pecah membuka satu kata rahasia.", unit: "Balon" },
  roket: { heading: "Kata di tiap planet", hint: "Tiap roket mendarat di planet, satu kata darimu muncul.", unit: "Planet" },
};

export function sceneEditorLabels(kind: SceneKind, count: number) {
  const item = LABELS[kind];
  const labels = Array.from({ length: count }, (_, i) => item.fixed?.[i] ?? `${item.unit} ${i + 1}`);
  return { heading: item.heading, hint: item.hint, labels };
}
