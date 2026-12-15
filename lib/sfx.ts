/** Efek suara pendek dibuat langsung dengan Web Audio, tanpa berkas. */
export type Sfx = "tap" | "msg" | "win" | "yes" | "no" | "envelope"
  | "kartu" | "gosok" | "roda" | "pasangan" | "tangkap" | "ketuk" | "kata" | "angka" | "sepaham" | "puzzle";

// [frekuensi Hz, mulai (detik), lama (detik), volume]
const NOTES: Record<Sfx, ReadonlyArray<readonly [number, number, number, number]>> = {
  tap: [[520, 0, 0.05, 0.08]],
  msg: [[880, 0, 0.09, 0.12], [1175, 0.07, 0.12, 0.1]],
  win: [[523, 0, 0.12, 0.14], [659, 0.1, 0.12, 0.14], [784, 0.2, 0.12, 0.14], [1047, 0.3, 0.28, 0.16]],
  yes: [[659, 0, 0.12, 0.16], [880, 0.1, 0.14, 0.16], [1319, 0.22, 0.3, 0.14]],
  no: [[440, 0, 0.18, 0.1], [349, 0.16, 0.3, 0.09]],
  envelope: [[784, 0.42, 0.2, 0.1], [1175, 0.52, 0.35, 0.1]],
  kartu: [[392, 0, 0.05, 0.1], [784, 0.05, 0.08, 0.1]],
  gosok: [[1500, 0, 0.03, 0.05], [1250, 0.035, 0.03, 0.05], [1650, 0.07, 0.03, 0.05]],
  roda: Array.from({ length: 14 }, (_, i) => [950, i * i * 0.011, 0.025, 0.08] as const),
  pasangan: [[587, 0, 0.09, 0.11], [740, 0.08, 0.12, 0.11]],
  tangkap: [[988, 0, 0.05, 0.1], [1480, 0.045, 0.14, 0.09]],
  ketuk: [[180, 0, 0.09, 0.22]],
  kata: [[700, 0, 0.04, 0.09], [930, 0.03, 0.05, 0.07]],
  angka: [[440, 0, 0.06, 0.09], [660, 0.06, 0.06, 0.09]],
  sepaham: [[523, 0, 0.2, 0.08], [659, 0, 0.2, 0.08]],
  puzzle: [[260, 0, 0.04, 0.16], [520, 0.035, 0.07, 0.1]],
};

/** Desis kertas: segel retak lalu kertas ditarik. */
function rustle(ctx: AudioContext) {
  for (const [start, length, freq] of [[0, 0.09, 3200], [0.42, 0.45, 1800]] as const) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    gain.gain.value = 0.35;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + start);
  }
}

let context: AudioContext | null = null;

export function playSfx(name: Sfx) {
  if (typeof window === "undefined" || !window.AudioContext) return;
  try {
    context ??= new window.AudioContext();
    // Browser menahan audio sebelum ada ketukan pertama.
    if (context.state === "suspended") void context.resume();
    if (name === "envelope") rustle(context);
    const now = context.currentTime;
    for (const [freq, start, length, volume] of NOTES[name]) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + length);
      osc.connect(gain).connect(context.destination);
      osc.start(now + start);
      osc.stop(now + start + length);
    }
  } catch {
    // Suara hanya pemanis; abaikan kalau browser menolak.
  }
}
