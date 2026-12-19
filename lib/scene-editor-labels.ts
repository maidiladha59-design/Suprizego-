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
