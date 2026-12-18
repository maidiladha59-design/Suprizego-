import { isMuted } from "@/lib/pixel-sound";
/** Efek suara pendek dibuat langsung dengan Web Audio, tanpa berkas. */
export type Sfx = "tap" | "msg" | "win" | "yes" | "no" | "envelope"
  | "kartu" | "gosok" | "roda" | "pasangan" | "tangkap" | "ketuk" | "kata" | "angka" | "sepaham" | "puzzle";

// [frekuensi Hz, mulai (detik), lama (detik), volume]
const NOTES: Record<Sfx, ReadonlyArray<readonly [number, number, number, number]>> = {
  tap: [[520, 0, 0.06, 0.1]],
  msg: [[880, 0, 0.1, 0.14], [1175, 0.07, 0.14, 0.12]],
  win: [[523, 0, 0.14, 0.16], [659, 0.1, 0.14, 0.16], [784, 0.2, 0.14, 0.16], [1047, 0.3, 0.34, 0.18]],
  yes: [[659, 0, 0.14, 0.18], [880, 0.1, 0.16, 0.18], [1319, 0.22, 0.36, 0.16]],
  no: [[440, 0, 0.2, 0.12], [349, 0.16, 0.34, 0.11]],
  // Amplop: debam segel retak, kertas ditarik, lalu denting berkilau naik.
  envelope: [
    [140, 0, 0.14, 0.34],
    [196, 0.3, 0.16, 0.26],
    [784, 0.3, 0.22, 0.16],
    [988, 0.37, 0.22, 0.16],
    [1175, 0.44, 0.26, 0.16],
    [1568, 0.52, 0.5, 0.18],
    [2093, 0.6, 0.5, 0.1],
  ],
  kartu: [[392, 0, 0.06, 0.12], [784, 0.05, 0.09, 0.12]],
  gosok: [[1500, 0, 0.03, 0.06], [1250, 0.035, 0.03, 0.06], [1650, 0.07, 0.03, 0.06]],
  roda: Array.from({ length: 14 }, (_, i) => [950, i * i * 0.011, 0.025, 0.1] as const),
  pasangan: [[587, 0, 0.1, 0.13], [740, 0.08, 0.14, 0.13]],
  tangkap: [[988, 0, 0.06, 0.12], [1480, 0.045, 0.16, 0.11]],
  ketuk: [[180, 0, 0.1, 0.26]],
  kata: [[700, 0, 0.05, 0.11], [930, 0.03, 0.06, 0.09]],
  angka: [[440, 0, 0.07, 0.11], [660, 0.06, 0.07, 0.11]],
  sepaham: [[523, 0, 0.22, 0.1], [659, 0, 0.22, 0.1]],
  puzzle: [[260, 0, 0.05, 0.18], [520, 0.035, 0.08, 0.12]],
};

/** Pengali volume semua efek (sebelumnya terlalu pelan). */
const SFX_BOOST = 3;

let context: AudioContext | null = null;
let bus: GainNode | null = null;

/** Semua efek lewat satu jalur: diperkeras lalu dibatasi supaya tidak pecah. */
function getBus(ctx: AudioContext): GainNode {
  if (bus) return bus;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.knee.value = 8;
  limiter.ratio.value = 14;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.18;
  bus = ctx.createGain();
  bus.gain.value = 1.35;
  bus.connect(limiter);
  limiter.connect(ctx.destination);
  return bus;
}

/** Desis kertas: segel retak lalu kertas ditarik. */
function rustle(ctx: AudioContext, out: AudioNode) {
  for (const [start, length, freq, level] of [[0, 0.12, 3400, 1.4], [0.28, 0.5, 1700, 1.2]] as const) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(out);
    source.start(ctx.currentTime + start);
  }
}

export function playSfx(name: Sfx) {
  if (typeof window === "undefined" || !window.AudioContext) return;
  if (isMuted()) return;
  try {
    context ??= new window.AudioContext();
    // Browser menahan audio sebelum ada ketukan pertama.
    if (context.state === "suspended") void context.resume();
    const out = getBus(context);
    if (name === "envelope") rustle(context, out);
    const now = context.currentTime;
    for (const [freq, start, length, volume] of NOTES[name]) {
      const level = Math.min(volume * SFX_BOOST, 0.95);
      // Nada utama + satu lapis oktaf di atasnya supaya terdengar jelas di speaker HP.
      for (const [ratio, type, share] of [[1, "triangle", 1], [2, "sine", 0.35]] as const) {
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = type;
        osc.frequency.value = freq * ratio;
        gain.gain.setValueAtTime(level * share, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + length);
        osc.connect(gain).connect(out);
        osc.start(now + start);
        osc.stop(now + start + length);
      }
    }
  } catch {
    // Suara hanya pemanis; abaikan kalau browser menolak.
  }
}
