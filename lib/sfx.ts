/** Efek suara pendek dibuat langsung dengan Web Audio, tanpa berkas. */
export type Sfx = "tap" | "msg" | "win" | "yes" | "no";

// [frekuensi Hz, mulai (detik), lama (detik), volume]
const NOTES: Record<Sfx, ReadonlyArray<readonly [number, number, number, number]>> = {
  tap: [[520, 0, 0.05, 0.08]],
  msg: [[880, 0, 0.09, 0.12], [1175, 0.07, 0.12, 0.1]],
  win: [[523, 0, 0.12, 0.14], [659, 0.1, 0.12, 0.14], [784, 0.2, 0.12, 0.14], [1047, 0.3, 0.28, 0.16]],
  yes: [[659, 0, 0.12, 0.16], [880, 0.1, 0.14, 0.16], [1319, 0.22, 0.3, 0.14]],
  no: [[440, 0, 0.18, 0.1], [349, 0.16, 0.3, 0.09]],
};

let context: AudioContext | null = null;

export function playSfx(name: Sfx) {
  if (typeof window === "undefined" || !window.AudioContext) return;
  try {
    context ??= new window.AudioContext();
    // Browser menahan audio sebelum ada ketukan pertama.
    if (context.state === "suspended") void context.resume();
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
