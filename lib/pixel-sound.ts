/** Suara game 8-bit: efek (gelombang kotak) dan musik latar chiptune, tanpa berkas audio. */
import type { Mood } from "@/lib/pixel-themes";

export type Beep =
  | "langkah" | "ambil" | "luput" | "menang" | "mulai"
  | "lompat" | "koin" | "tabrak" | "klik" | "buka";

type Tone = { f: number; at: number; d: number; w?: OscillatorType; to?: number; v?: number };
const n = (f: number, at: number, d: number, w?: OscillatorType, to?: number, v?: number): Tone => ({ f, at, d, w, to, v });

const EFFECTS: Record<Beep, readonly Tone[]> = {
  langkah: [n(220, 0, 0.05)],
  klik: [n(660, 0, 0.04), n(880, 0.04, 0.05)],
  ambil: [n(988, 0, 0.07), n(1319, 0.07, 0.14)],
  koin: [n(988, 0, 0.06, "square", undefined, 0.14), n(1480, 0.06, 0.22, "square", undefined, 0.14)],
  lompat: [n(260, 0, 0.18, "square", 720, 0.13)],
  luput: [n(196, 0, 0.1), n(131, 0.1, 0.18)],
  tabrak: [n(200, 0, 0.22, "sawtooth", 60, 0.16), n(110, 0.02, 0.18, "square", 50, 0.12)],
  mulai: [n(392, 0, 0.08), n(523, 0.09, 0.08), n(784, 0.18, 0.16)],
  buka: [n(523, 0, 0.08), n(659, 0.08, 0.08), n(784, 0.16, 0.08), n(1047, 0.24, 0.3)],
  menang: [
    n(523, 0, 0.1), n(659, 0.11, 0.1), n(784, 0.22, 0.1), n(1047, 0.33, 0.18),
    n(784, 0.52, 0.1), n(1047, 0.63, 0.1), n(1319, 0.76, 0.5),
    n(262, 0.33, 0.6, "triangle", undefined, 0.16),
  ],
};

const MUTE_KEY = "sg_pixel_mute";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bgmBus: GainNode | null = null;
let muted = false;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      const limiter = ctx.createDynamicsCompressor();
      master.connect(limiter).connect(ctx.destination);
      bgmBus = ctx.createGain();
      bgmBus.gain.value = 0.32;
      bgmBus.connect(master);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function voice(c: AudioContext, dest: AudioNode, tone: Tone, base: number, defaultWave: OscillatorType) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const start = base + tone.at;
  osc.type = tone.w ?? defaultWave;
  osc.frequency.setValueAtTime(tone.f, start);
  if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, start + tone.d);
  gain.gain.setValueAtTime(tone.v ?? 0.12, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + tone.d);
  osc.connect(gain).connect(dest);
  osc.start(start);
  osc.stop(start + tone.d + 0.02);
}

export function beep(kind: Beep) {
  const c = audio();
  if (!c || !master) return;
  for (const tone of EFFECTS[kind]) voice(c, master, tone, c.currentTime, "square");
}

export function isMuted() {
  return muted;
}

/** Baca pilihan senyap yang tersimpan (panggil di useEffect). */
export function loadMuted(): boolean {
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    // Penyimpanan diblokir: pakai nilai bawaan.
  }
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    window.localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    // Abaikan bila penyimpanan diblokir.
  }
  if (ctx && master) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.02);
}

type Song = { bpm: number; root: number; scale: number[]; lead: (number | null)[]; bass: number[] };

const PENTA = [0, 2, 4, 7, 9];
const MINOR_PENTA = [0, 3, 5, 7, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

// Melodi karangan sendiri. Angka = urutan nada dalam tangga nada, null = jeda.
const SONGS: Record<Mood, Song> = {
  ceria: { bpm: 132, root: 72, scale: PENTA, lead: [0, 2, 4, 2, 5, 4, 2, null, 4, 5, 6, 5, 4, 2, 0, null, 0, 2, 4, 2, 5, 6, 5, 4, 2, 4, 2, 0, 1, null, 0, null], bass: [0, 0, 2, 0, 0, 0, 1, 2] },
  pesta: { bpm: 150, root: 74, scale: PENTA, lead: [0, 0, 2, 0, 4, 4, 2, null, 5, 5, 4, 2, 4, 2, 0, null, 2, 2, 4, 2, 6, 6, 5, null, 4, 5, 6, 7, 5, 4, 2, null], bass: [0, 2, 0, 2, 1, 3, 1, 2] },
  syahdu: { bpm: 84, root: 69, scale: MINOR_PENTA, lead: [0, null, 2, 3, 2, null, 1, 0, 3, null, 4, 3, 2, null, 1, null, 0, null, 2, 3, 4, null, 5, 4, 3, 2, 1, 2, 0, null, null, null], bass: [0, 0, 3, 2, 0, 0, 2, 0] },
  romantis: { bpm: 96, root: 72, scale: MAJOR, lead: [4, null, 5, 4, 2, null, 0, null, 2, null, 4, 2, 1, null, null, null, 4, null, 5, 4, 7, null, 6, 5, 4, 2, 1, 2, 0, null, null, null], bass: [0, 5, 3, 4, 0, 5, 3, 4] },
  natal: { bpm: 112, root: 72, scale: MAJOR, lead: [0, 2, 4, 7, 4, 2, 0, null, 2, 4, 5, 4, 2, null, 0, null, 4, 5, 7, 9, 7, 5, 4, null, 2, 4, 2, 0, 0, null, null, null], bass: [0, 0, 3, 4, 0, 0, 4, 0] },
  megah: { bpm: 120, root: 72, scale: MAJOR, lead: [0, null, 0, 2, 4, null, 4, null, 2, 4, 5, 7, 4, null, null, null, 7, null, 7, 5, 4, null, 2, 4, 5, 4, 2, 1, 0, null, null, null], bass: [0, 0, 4, 0, 3, 3, 4, 4] },
};

function freq(song: Song, degree: number, shift: number) {
  const len = song.scale.length;
  const octave = Math.floor(degree / len);
  const note = song.root + shift + (song.scale[((degree % len) + len) % len] ?? 0) + 12 * octave;
  return 440 * 2 ** ((note - 69) / 12);
}

let timer = 0;
let song: GainNode | null = null;

export function stopBgm() {
  window.clearInterval(timer);
  timer = 0;
  if (song && ctx) {
    song.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    const old = song;
    window.setTimeout(() => old.disconnect(), 600);
  }
  song = null;
}

/** Putar musik latar berulang sesuai suasana tema. Aman dipanggil berkali-kali. */
export function startBgm(mood: Mood) {
  stopBgm();
  const c = audio();
  if (!c || !bgmBus) return;
  const data = SONGS[mood];
  const out = c.createGain();
  out.gain.value = 1;
  out.connect(bgmBus);
  song = out;
  const step = 60 / data.bpm / 2;
  let next = c.currentTime + 0.1;
  let index = 0;
  const length = data.lead.length;
  const tick = () => {
    while (next < c.currentTime + 0.3) {
      const note = data.lead[index % length];
      if (note !== null && note !== undefined) voice(c, out, n(freq(data, note, 0), 0, step * 1.6, "square", undefined, 0.11), next, "square");
      if (index % 4 === 0) {
        const bass = data.bass[(index / 4) % data.bass.length];
        if (bass !== undefined) voice(c, out, n(freq(data, bass, -24), 0, step * 3.4, "triangle", undefined, 0.2), next, "triangle");
      }
      if (index % 2 === 1) voice(c, out, n(7000, 0, 0.025, "square", undefined, 0.012), next, "square");
      next += step;
      index += 1;
    }
  };
  tick();
  timer = window.setInterval(tick, 90);
}
