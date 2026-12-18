/** Efek suara 8-bit (gelombang kotak), tanpa berkas audio. */
export type Beep = "langkah" | "ambil" | "luput" | "menang" | "mulai";

// [frekuensi Hz, mulai (detik), lama (detik)]
const NOTES: Record<Beep, readonly (readonly [number, number, number])[]> = {
  langkah: [[220, 0, 0.05]],
  ambil: [[988, 0, 0.07], [1319, 0.07, 0.14]],
  luput: [[196, 0, 0.1], [131, 0.1, 0.18]],
  mulai: [[392, 0, 0.08], [523, 0.09, 0.08], [784, 0.18, 0.16]],
  menang: [[523, 0, 0.1], [659, 0.11, 0.1], [784, 0.22, 0.1], [1047, 0.33, 0.18], [784, 0.52, 0.1], [1047, 0.63, 0.4]],
};

let ctx: AudioContext | null = null;

const MUTE_KEY = "suprizego:mute";
let muted: boolean | null = null;

/** Suara game dimatikan/dinyalakan; pilihan tersimpan di browser. */
export function isMuted(): boolean {
  if (muted === null) {
    try {
      muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    // Penyimpanan diblokir: pilihan hanya berlaku sampai halaman ditutup.
  }
}

export function beep(kind: Beep) {
  if (isMuted()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    for (const [freq, at, length] of NOTES[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + at;
      osc.type = "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length);
    }
  } catch {
    // Browser tanpa Web Audio: game tetap jalan tanpa suara.
  }
}
