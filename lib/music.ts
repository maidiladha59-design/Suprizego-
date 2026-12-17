export type MusicMood = "manis" | "kotak" | "ultah" | "romantis" | "lofi" | "ceria" | "piano" | "bintang" | "pesta" | "tanpa";

type PlayingMood = Exclude<MusicMood, "tanpa">;

export type MusicOption = {
  id: MusicMood;
  name: string;
  tagline: string;
};

export const MUSIC_OPTIONS: readonly MusicOption[] = [
  { id: "manis", name: "Manis Manja", tagline: "Lembut, bikin senyum sendiri." },
  { id: "kotak", name: "Kotak Musik", tagline: "Kecil, lucu, bikin gemas." },
  { id: "ultah", name: "Pesta Ulang Tahun", tagline: "Riang, cocok buat hari lahir." },
  { id: "romantis", name: "Dansa Berdua", tagline: "Irama waltz yang romantis." },
  { id: "lofi", name: "Santai Lofi", tagline: "Kalem, enak buat baca surat." },
  { id: "ceria", name: "Langkah Ceria", tagline: "Gaya game jadul yang semangat." },
  { id: "piano", name: "Piano Rindu", tagline: "Pelan dan menyentuh." },
  { id: "bintang", name: "Lagu Bintang", tagline: "Berkilau seperti malam cerah." },
  { id: "pesta", name: "Joget Bareng", tagline: "Heboh buat rayakan sesuatu." },
  { id: "tanpa", name: "Tanpa Musik", tagline: "Senyap, biar kata-katamu yang main." },
];

export function normalizeMusicMood(value: unknown): MusicMood {
  return MUSIC_OPTIONS.some((option) => option.id === value)
    ? (value as MusicMood)
    : "manis";
}

const SAMPLE_RATE = 44100;

type Chord = {
  bass: number;
  pad: readonly [number, number, number, number];
  arp: readonly [number, number, number, number];
};

function midiToFreq(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function schedulePluck(
  ctx: OfflineAudioContext,
  out: AudioNode,
  midi: number,
  start: number,
  length: number,
  options: {
    type?: OscillatorType;
    gain: number;
    attack?: number;
    filter?: number;
    harmonic?: { ratio: number; gain: number };
  },
) {
  const stop = start + Math.max(length, 0.08);
  const attack = options.attack ?? 0.008;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(options.gain, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, stop);

  let tail: AudioNode = env;
  if (options.filter) {
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = options.filter;
    env.connect(lowpass);
    tail = lowpass;
  }
  tail.connect(out);

  const osc = ctx.createOscillator();
  osc.type = options.type ?? "sine";
  osc.frequency.value = midiToFreq(midi);
  osc.connect(env);
  osc.start(start);
  osc.stop(stop + 0.04);

  if (options.harmonic) {
    const extra = ctx.createOscillator();
    extra.type = "sine";
    extra.frequency.value = midiToFreq(midi) * options.harmonic.ratio;
    const extraGain = ctx.createGain();
    extraGain.gain.value = options.harmonic.gain;
    extra.connect(extraGain);
    extraGain.connect(env);
    extra.start(start);
    extra.stop(stop + 0.04);
  }
}

function schedulePad(
  ctx: OfflineAudioContext,
  out: AudioNode,
  midi: number,
  start: number,
  length: number,
  gain: number,
) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.35);
  env.gain.setValueAtTime(gain, start + Math.max(0.4, length - 0.4));
  env.gain.linearRampToValueAtTime(0, start + length);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 1100;
  env.connect(lowpass);
  lowpass.connect(out);

  for (const detune of [-4, 4]) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = midiToFreq(midi);
    osc.detune.value = detune;
    osc.connect(env);
    osc.start(start);
    osc.stop(start + length + 0.04);
  }
}

function scheduleKick(ctx: OfflineAudioContext, out: AudioNode, start: number, gain: number) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(130, start);
  osc.frequency.exponentialRampToValueAtTime(48, start + 0.14);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
  osc.connect(env);
  env.connect(out);
  osc.start(start);
  osc.stop(start + 0.28);
}

function renderManis(ctx: OfflineAudioContext, master: AudioNode) {
  const bpm = 96;
  const beat = 60 / bpm;
  const bars: readonly Chord[] = [
    { bass: 36, pad: [60, 64, 67, 71], arp: [72, 76, 79, 83] },
    { bass: 43, pad: [59, 62, 67, 71], arp: [71, 74, 79, 83] },
    { bass: 45, pad: [57, 60, 64, 67], arp: [69, 72, 76, 79] },
    { bass: 41, pad: [53, 57, 60, 64], arp: [65, 69, 72, 76] },
  ];
  const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3] as const;

  bars.forEach((chord, bar) => {
    const barStart = bar * 4 * beat;
    const [padA, padB, padC, padD] = chord.pad;
    for (const note of [padA, padB, padC, padD]) {
      schedulePad(ctx, master, note, barStart, 4 * beat - 0.05, 0.022);
    }

    schedulePluck(ctx, master, chord.bass, barStart, 1.9 * beat, { gain: 0.11, filter: 320 });
    schedulePluck(ctx, master, chord.bass + 7, barStart + 2 * beat, 1.35 * beat, {
      gain: 0.07,
      filter: 320,
    });

    const [arpA, arpB, arpC, arpD] = chord.arp;
    const arpNotes = [arpA, arpB, arpC, arpD] as const;
    arpPattern.forEach((pattern, step) => {
      const note = arpNotes[pattern];
      schedulePluck(ctx, master, note, barStart + step * 0.5 * beat, 0.55 * beat, {
        type: "triangle",
        gain: 0.045,
        filter: 2600,
        harmonic: { ratio: 2, gain: 0.18 },
      });
    });

    scheduleKick(ctx, master, barStart, 0.1);
    scheduleKick(ctx, master, barStart + 2 * beat, 0.08);
  });

  const melody: readonly [number, number, number][] = [
    [0 + 0, 76, 1.2],
    [0 + 1.5, 79, 0.8],
    [0 + 2.5, 81, 1.3],
    [4 + 0, 79, 1],
    [4 + 1, 76, 0.75],
    [4 + 2, 74, 1.6],
    [8 + 0.5, 72, 1],
    [8 + 1.5, 74, 0.9],
    [8 + 2.5, 76, 1.4],
    [12 + 0, 74, 1.1],
    [12 + 1.2, 72, 0.9],
    [12 + 2.2, 69, 1.7],
  ];
  for (const [beatAt, midi, beats] of melody) {
    schedulePluck(ctx, master, midi, beatAt * beat, beats * beat, {
      type: "triangle",
      gain: 0.095,
      filter: 3200,
      harmonic: { ratio: 2, gain: 0.12 },
    });
  }
}

function renderKotak(ctx: OfflineAudioContext, master: AudioNode) {
  const bpm = 84;
  const beat = 60 / bpm;
  const duration = 12 * beat;
  const bars: readonly Chord[] = [
    { bass: 48, pad: [72, 76, 79, 84], arp: [84, 88, 91, 96] },
    { bass: 45, pad: [69, 72, 76, 81], arp: [81, 84, 88, 93] },
    { bass: 41, pad: [65, 69, 72, 77], arp: [77, 81, 84, 89] },
    { bass: 43, pad: [67, 71, 74, 79], arp: [79, 83, 86, 91] },
  ];

  bars.forEach((chord, bar) => {
    const barStart = bar * 3 * beat;
    schedulePluck(ctx, master, chord.bass, barStart, 1.9 * beat, {
      gain: 0.1,
      filter: 500,
      harmonic: { ratio: 2, gain: 0.12 },
    });

    for (let step = 0; step < 3; step += 1) {
      const note = chord.arp[step] ?? chord.arp[0];
      const start = barStart + step * beat;
      const length = Math.min(1.15 * beat, duration - start - 0.05);
      schedulePluck(ctx, master, note, start, length, {
        gain: 0.07,
        attack: 0.004,
        harmonic: { ratio: 3, gain: 0.3 },
      });
    }

    schedulePad(ctx, master, chord.pad[0], barStart, 3 * beat - 0.05, 0.012);
  });

  const melody: readonly [number, number, number][] = [
    [0 + 0.5, 91, 0.9],
    [0 + 1.5, 88, 1.2],
    [6 + 0.5, 89, 0.9],
    [6 + 1.5, 84, 1.2],
  ];
  for (const [beatAt, midi, beats] of melody) {
    schedulePluck(ctx, master, midi, beatAt * beat, beats * beat, {
      gain: 0.045,
      attack: 0.004,
      harmonic: { ratio: 3, gain: 0.25 },
    });
  }
}

type ExtraMood = Exclude<PlayingMood, "manis" | "kotak">;

/** Lagu tambahan (karangan sendiri). Angka = nada MIDI; melodi 0 = jeda. */
type Song = {
  bpm: number;
  beats: number; // ketukan per birama
  chords: readonly (readonly number[])[]; // [bass, nada1, nada2, nada3]
  arp: readonly number[]; // urutan petikan per birama (indeks 0-2)
  melody: readonly number[];
  step: number; // panjang satu nada melodi (ketukan)
  wave: OscillatorType;
  kick: readonly number[]; // ketukan yang diberi dentum
  pad: number;
};

const C = [36, 60, 64, 67], G = [43, 59, 62, 67], Am = [45, 57, 60, 64], F = [41, 57, 60, 65];

const SONGS: Record<ExtraMood, Song> = {
  ultah: { bpm: 116, beats: 4, chords: [C, F, G, C], arp: [0, 1, 2, 1, 0, 1, 2, 1], step: 1, wave: "triangle", kick: [0, 2], pad: 0.014,
    melody: [76, 79, 84, 79, 81, 84, 81, 77, 79, 83, 86, 83, 84, 79, 76, 0] },
  romantis: { bpm: 92, beats: 3, chords: [C, Am, F, G], arp: [0, 1, 2], step: 1.5, wave: "sine", kick: [0], pad: 0.024,
    melody: [79, 76, 81, 76, 77, 81, 79, 74] },
  lofi: { bpm: 72, beats: 4, chords: [F, Am, C, G], arp: [0, 2, 1, 2], step: 2, wave: "sine", kick: [0, 2.5], pad: 0.03,
    melody: [72, 76, 76, 72, 79, 76, 74, 71] },
  ceria: { bpm: 132, beats: 4, chords: [C, G, Am, F], arp: [0, 2, 1, 2, 0, 2, 1, 2], step: 0.5, wave: "square", kick: [0, 1, 2, 3], pad: 0.006,
    melody: [72, 76, 79, 76, 84, 0, 79, 0, 74, 79, 83, 79, 86, 0, 83, 0, 76, 81, 84, 81, 88, 0, 84, 0, 77, 81, 84, 81, 86, 84, 81, 79] },
  piano: { bpm: 66, beats: 4, chords: [Am, F, C, G], arp: [0, 1, 2, 1, 0, 1, 2, 1], step: 2, wave: "triangle", kick: [], pad: 0.016,
    melody: [76, 72, 77, 81, 79, 76, 74, 71] },
  bintang: { bpm: 80, beats: 4, chords: [C, F, Am, G], arp: [0, 1, 2, 1], step: 1, wave: "sine", kick: [], pad: 0.022,
    melody: [88, 0, 91, 84, 89, 0, 93, 0, 88, 84, 0, 81, 86, 0, 83, 0] },
  pesta: { bpm: 124, beats: 4, chords: [Am, F, C, G], arp: [0, 0, 2, 0, 1, 0, 2, 1], step: 0.5, wave: "sawtooth", kick: [0, 1, 2, 3], pad: 0.01,
    melody: [81, 0, 81, 84, 0, 81, 79, 0, 77, 0, 77, 81, 0, 77, 76, 0, 79, 0, 79, 84, 0, 79, 76, 0, 74, 0, 74, 79, 0, 83, 86, 0] },
};

function songLength(song: Song) {
  return song.chords.length * song.beats * (60 / song.bpm);
}

function renderSong(ctx: OfflineAudioContext, master: AudioNode, song: Song) {
  const beat = 60 / song.bpm;
  const bright = song.wave === "square" || song.wave === "sawtooth";
  song.chords.forEach(([bass, ...notes], bar) => {
    const start = bar * song.beats * beat;
    for (const note of notes) schedulePad(ctx, master, note, start, song.beats * beat - 0.05, song.pad);
    schedulePluck(ctx, master, bass ?? 36, start, song.beats * beat * 0.9, { gain: 0.11, filter: 360 });
    const gap = (song.beats * beat) / song.arp.length;
    song.arp.forEach((index, i) => {
      schedulePluck(ctx, master, (notes[index] ?? 60) + 12, start + i * gap, gap * 1.1, { type: "triangle", gain: 0.035, filter: 2400 });
    });
    for (const at of song.kick) scheduleKick(ctx, master, start + at * beat, 0.09);
  });
  song.melody.forEach((midi, i) => {
    if (!midi) return;
    schedulePluck(ctx, master, midi, i * song.step * beat, song.step * beat * 0.95, {
      type: song.wave,
      gain: bright ? 0.035 : 0.09,
      filter: bright ? 2200 : 3600,
      harmonic: { ratio: 2, gain: 0.14 },
    });
  });
}

function buildOffline(mood: PlayingMood) {
  const duration =
    mood === "manis" ? 16 * (60 / 96) : mood === "kotak" ? 12 * (60 / 84) : songLength(SONGS[mood]);
  const ctx = new OfflineAudioContext(2, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE);
  const master = ctx.createGain();
  master.gain.value = 3.4;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.knee.value = 12;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.24;
  master.connect(compressor);
  compressor.connect(ctx.destination);

  if (mood === "manis") renderManis(ctx, master);
  else if (mood === "kotak") renderKotak(ctx, master);
  else renderSong(ctx, master, SONGS[mood]);

  return ctx.startRendering();
}

let audioContext: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeGain: GainNode | null = null;
let activeMood: MusicMood | null = null;
const rendered = new Map<PlayingMood, AudioBuffer>();
const rendering = new Map<PlayingMood, Promise<AudioBuffer>>();
const listeners = new Set<(mood: MusicMood | null) => void>();

function emit() {
  for (const listener of listeners) listener(activeMood);
}

function getContext() {
  audioContext ??= new AudioContext();
  return audioContext;
}

/** Jalur keluaran musik: diperkeras lalu dibatasi supaya tidak pecah. */
let musicBus: GainNode | null = null;
function getMusicBus(ctx: AudioContext) {
  if (musicBus) return musicBus;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.knee.value = 8;
  limiter.ratio.value = 14;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  musicBus = ctx.createGain();
  musicBus.gain.value = 1.7;
  musicBus.connect(limiter);
  limiter.connect(ctx.destination);
  return musicBus;
}

export function subscribeMusicPreview(listener: (mood: MusicMood | null) => void) {
  listeners.add(listener);
  listener(activeMood);
  return () => {
    listeners.delete(listener);
  };
}

export function stopMusicPreview() {
  const source = activeSource;
  const gain = activeGain;
  const ctx = audioContext;
  activeSource = null;
  activeGain = null;
  activeMood = null;
  if (!source || !gain || !ctx) {
    emit();
    return;
  }
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
  gain.gain.linearRampToValueAtTime(0.0001, now + 0.16);
  try {
    source.stop(now + 0.18);
  } catch {
    // sumber mungkin sudah berhenti
  }
  window.setTimeout(() => {
    source.disconnect();
    gain.disconnect();
  }, 420);
  emit();
}

export async function toggleMusicPreview(mood: MusicMood): Promise<MusicMood | null> {
  if (mood === "tanpa") {
    stopMusicPreview();
    return null;
  }
  if (activeMood === mood) {
    stopMusicPreview();
    return null;
  }

  const ctx = getContext();
  await ctx.resume();

  let buffer = rendered.get(mood);
  if (!buffer) {
    let pending = rendering.get(mood);
    if (!pending) {
      pending = buildOffline(mood)
        .then((next) => {
          rendered.set(mood, next);
          rendering.delete(mood);
          return next;
        })
        .catch((error: unknown) => {
          rendering.delete(mood);
          throw error;
        });
      rendering.set(mood, pending);
    }
    buffer = await pending;
  }

  stopMusicPreview();

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.25);
  source.connect(gain);
  gain.connect(getMusicBus(ctx));
  source.start();

  activeSource = source;
  activeGain = gain;
  activeMood = mood;
  emit();
  return mood;
}
