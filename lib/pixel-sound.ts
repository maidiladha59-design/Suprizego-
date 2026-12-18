/** Efek suara 8-bit (gelombang kotak), tanpa berkas audio. */
export type Beep = "langkah" | "ambil" | "luput" | "menang" | "mulai" | "lompat" | "koin" | "tabrak" | "buka" | "klik";

// [frekuensi Hz, mulai (detik), lama (detik)]
const NOTES: Record<Beep, readonly (readonly [number, number, number])[]> = {
  langkah: [[220, 0, 0.05]],
  ambil: [[988, 0, 0.07], [1319, 0.07, 0.14]],
  luput: [[196, 0, 0.1], [131, 0.1, 0.18]],
  mulai: [[392, 0, 0.08], [523, 0.09, 0.08], [784, 0.18, 0.16]],
  lompat: [[330, 0, 0.06], [494, 0.05, 0.09]],
  koin: [[988, 0, 0.06], [1319, 0.06, 0.12]],
  tabrak: [[150, 0, 0.08], [100, 0.08, 0.14]],
  buka: [[392, 0, 0.1], [523, 0.1, 0.1], [659, 0.2, 0.1], [784, 0.3, 0.1], [1047, 0.42, 0.3]],
  klik: [[600, 0, 0.04]],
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

/** Musik latar chiptune sederhana, berputar sampai dihentikan. */
export type MusicMood = "ceria" | "pesta" | "syahdu" | "romantis" | "natal" | "megah";
const MELODY: Record<MusicMood, { tempo: number; notes: number[] }> = {
  ceria: { tempo: 190, notes: [523, 659, 784, 659, 523, 659, 784, 1047, 784, 659, 784, 659, 523, 392, 523, 0] },
  pesta: { tempo: 150, notes: [659, 784, 880, 784, 659, 523, 659, 784, 880, 1047, 880, 784, 659, 784, 659, 0] },
  syahdu: { tempo: 320, notes: [440, 0, 523, 0, 659, 0, 523, 0, 392, 0, 494, 0, 587, 0, 494, 0] },
  romantis: { tempo: 280, notes: [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 659, 0] },
  natal: { tempo: 230, notes: [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0] },
  megah: { tempo: 240, notes: [392, 523, 659, 784, 659, 523, 659, 784, 1047, 784, 659, 523, 587, 659, 523, 0] },
};
let musicTimer = 0;

export function stopMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = 0;
}

export function startMusic(mood: MusicMood) {
  stopMusic();
  const { tempo, notes } = MELODY[mood];
  let step = 0;
  const tick = () => {
    const freq = notes[step % notes.length] ?? 0;
    step += 1;
    if (!freq || isMuted()) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime;
      osc.type = "triangle";
      osc.frequency.value = freq / 2;
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + tempo / 1000);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + tempo / 1000);
    } catch {
      // Tanpa Web Audio: tanpa musik.
    }
  };
  musicTimer = window.setInterval(tick, tempo);
}
