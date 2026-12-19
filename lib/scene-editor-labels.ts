import type { SceneKind } from "@/lib/scene-story";

/** Isian editor per game: nama benda/langkah yang memunculkan kata, sesuai adegan di dalam game masing-masing. */
type Labels = { heading: string; hint: string; unit: string; last?: string; fixed?: readonly string[] };

const LABELS: Record<SceneKind, Labels> = {
  kunci: { heading: "Kata di isi brankas", hint: "Penerima mengetuk bingkai foto, buku, dan surat di dalam brankas. Tiap benda memunculkan satu kata darimu.", unit: "", fixed: ["Kata di bingkai foto", "Kata di buku", "Kata di surat", "Kata penutup"] },
  pinata: { heading: "Kata di kartu piñata", hint: "Tiap pukulan yang tepat menjatuhkan kartu ulang tahun. Tulis kata di tiap kartu.", unit: "Kartu ulang tahun", last: "Kartu terakhir (piñata pecah)" },
  kelereng: { heading: "Kata di kelereng", hint: "Tiap kelereng yang masuk toples membuka satu kenangan. Tulis kenangannya.", unit: "Kenangan di kelereng", last: "Kenangan terakhir di toples" },
  siram: { heading: "Kata di kelopak bunga", hint: "Tiap kali bunga hidup, satu kelopak mekar membawa kata maafmu.", unit: "Kelopak", last: "Kelopak terakhir (bunga mekar)" },
  labirin: { heading: "Kata di petunjuk labirin", hint: "Petunjuk muncul di tikungan jalan menuju surat. Tulis kata di tiap petunjuk.", unit: "Petunjuk di tikungan", last: "Kata di ujung labirin" },
  tangkap: { heading: "Kata di hati yang tertangkap", hint: "Tiap beberapa hati yang tertangkap memunculkan satu pesan.", unit: "Pesan di hati", last: "Pesan terakhir" },
  kembar: { heading: "Kata di pasangan kartu", hint: "Tiap pasangan kartu yang cocok memunculkan satu kata.", unit: "Pasangan kartu", last: "Pasangan terakhir" },
  harta: { heading: "Kata di harta galian", hint: "Tiap harta yang digali penerima membawa satu kata darimu.", unit: "Harta", last: "Pesan di peta" },
  toga: { heading: "Kata di tiap sorotan", hint: "Wisudawan berjalan ke tanda sorotan lalu meja hakim. Tiap sorotan memunculkan kata.", unit: "Sorotan", last: "Kata di meja hakim" },
  bintang: { heading: "Kata dari tiap bintang", hint: "Bintang disambung berurutan, tiap bintang memunculkan satu kata.", unit: "Bintang", last: "Bintang penutup" },
  balon: { heading: "Kata di balon rahasia", hint: "Tiap balon yang pecah membuka satu kata rahasia.", unit: "Balon", last: "Balon terakhir" },
  roket: { heading: "Kata di tiap planet", hint: "Tiap roket mendarat di planet, satu kata darimu muncul.", unit: "Planet", last: "Planet terakhir" },
};

export function sceneEditorLabels(kind: SceneKind, count: number) {
  const item = LABELS[kind];
  const labels = Array.from({ length: Math.max(count, item.fixed?.length ?? 0) }, (_, i) =>
    item.fixed?.[i] ?? (i === count - 1 && item.last ? item.last : `${item.unit} ${i + 1}`),
  );
  return { heading: item.heading, hint: item.hint, labels };
}
