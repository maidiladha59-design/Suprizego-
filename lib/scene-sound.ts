import { isMuted } from "@/lib/pixel-sound";

/** Efek suara bertema untuk game piksel baru (Web Audio, tanpa berkas audio). */
export type SceneSfx =
  | "tick" | "unlock" | "chirp"
  | "whack" | "swish" | "candy" | "pop"
  | "launch" | "clink" | "plink"
  | "grow" | "splash" | "oops"
  | "whoosh" | "catch" | "ting" | "applause" | "cheer"
  | "page" | "snip" | "meow" | "note";

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

function audio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function tone(c: AudioContext, type: OscillatorType, from: number, to: number, at: number, len: number, vol: number) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const start = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + len);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + len);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + len + 0.02);
}

function hiss(c: AudioContext, kind: BiquadFilterType, from: number, to: number, q: number, at: number, len: number, vol: number) {
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  const start = c.currentTime + at;
  src.buffer = noiseBuffer(c);
  filter.type = kind;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  if (to !== from) filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + len);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + len);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(start);
  src.stop(start + Math.min(len + 0.02, 0.98));
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function applause(c: AudioContext, level: number) {
  const span = 0.5 + level * 0.45;
  for (let i = 0; i < 18 + level * 16; i += 1) hiss(c, "bandpass", rand(1800, 4200), 0, 0.7, rand(0, span), rand(0.02, 0.05), 0.07 + level * 0.01);
}

/** `arg` memberi variasi: angka roda, urutan kelereng, tingkat tepuk tangan. */
export function sfx(name: SceneSfx, arg = 0) {
  if (isMuted()) return;
  try {
    const c = audio();
    switch (name) {
      case "tick": // roda angka berdetak
        tone(c, "square", 1300 + arg * 70, 900 + arg * 40, 0, 0.03, 0.07);
        hiss(c, "highpass", 3500, 3500, 0.7, 0, 0.025, 0.1);
        break;
      case "unlock": // gerendel terbuka lalu denting
        tone(c, "square", 190, 70, 0, 0.12, 0.16);
        hiss(c, "lowpass", 900, 300, 0.8, 0, 0.14, 0.25);
        tone(c, "sine", 784, 784, 0.2, 0.16, 0.14);
        tone(c, "sine", 1047, 1047, 0.3, 0.2, 0.14);
        tone(c, "sine", 1319, 1319, 0.42, 0.4, 0.14);
        break;
      case "chirp": // cicit burung
        tone(c, "sine", 2400, 3300, 0, 0.06, 0.07);
        tone(c, "sine", 2800, 3700, 0.09, 0.06, 0.07);
        tone(c, "sine", 3200, 2400, 0.2, 0.09, 0.06);
        break;
      case "whack": // pukulan tongkat ke piñata
        hiss(c, "bandpass", 700, 400, 1, 0, 0.09, 0.5);
        tone(c, "triangle", 260, 80, 0, 0.12, 0.32);
        break;
      case "swish":
        hiss(c, "bandpass", 500, 2200, 0.8, 0, 0.16, 0.22);
        break;
      case "candy": // permen berhamburan
        for (let i = 0; i < 8; i += 1) {
          const at = rand(0, 0.4);
          hiss(c, "highpass", 4500, 4500, 0.7, at, 0.03, 0.12);
          tone(c, "sine", rand(2400, 4200), rand(2000, 3200), at, 0.05, 0.05);
        }
        break;
      case "pop": // piñata pecah
        hiss(c, "lowpass", 2800, 400, 0.7, 0, 0.3, 0.6);
        tone(c, "square", 420, 90, 0, 0.16, 0.14);
        for (let i = 0; i < 12; i += 1) tone(c, "sine", rand(2400, 4300), rand(2000, 3000), rand(0.08, 0.6), 0.05, 0.05);
        break;
      case "launch": // jentikan kelereng
        tone(c, "triangle", 620, 280, 0, 0.06, 0.18);
        hiss(c, "bandpass", 2200, 2200, 1, 0, 0.03, 0.15);
        break;
      case "clink": // kelereng beradu
        tone(c, "sine", 2600, 2450, 0, 0.22, 0.12);
        tone(c, "sine", 3900, 3700, 0, 0.14, 0.06);
        hiss(c, "highpass", 5000, 5000, 0.7, 0, 0.02, 0.12);
        break;
      case "plink": // kelereng jatuh ke toples kaca
        [1568, 1319, 1047].forEach((f, i) => tone(c, "sine", f * (1 + arg * 0.06), f * (1 + arg * 0.06), i * 0.09, 0.13, 0.13));
        hiss(c, "lowpass", 800, 300, 0.8, 0, 0.12, 0.22);
        break;
      case "grow": // bunga mekar
        [523, 659, 784, 1047].forEach((f, i) => tone(c, "sine", f, f, i * 0.08, 0.2, 0.12));
        hiss(c, "highpass", 6000, 6000, 0.7, 0.22, 0.3, 0.05);
        break;
      case "splash":
        hiss(c, "lowpass", 1400, 500, 0.7, 0, 0.38, 0.32);
        tone(c, "sine", 320, 110, 0, 0.22, 0.14);
        break;
      case "oops":
        tone(c, "triangle", 320, 140, 0, 0.3, 0.2);
        break;
      case "whoosh": // topi melambung
        hiss(c, "bandpass", 300, 2600, 0.7, 0, 0.38, 0.28);
        break;
      case "catch": // topi ditangkap
        tone(c, "sine", 150, 50, 0, 0.14, 0.34);
        hiss(c, "lowpass", 600, 300, 0.8, 0, 0.08, 0.28);
        break;
      case "ting":
        tone(c, "sine", 1760, 1700, 0, 0.3, 0.14);
        tone(c, "sine", 2637, 2600, 0.02, 0.22, 0.08);
        break;
      case "applause":
        applause(c, Math.max(1, Math.min(3, arg || 1)));
        break;
      case "page": // kertas ditarik
        hiss(c, "bandpass", 1800, 900, 0.6, 0, 0.14, 0.2);
        tone(c, "triangle", 440, 330, 0, 0.05, 0.06);
        break;
      case "snip": // gunting memotong
        hiss(c, "highpass", 4200, 4200, 0.8, 0, 0.04, 0.3);
        hiss(c, "highpass", 5000, 5000, 0.8, 0.07, 0.05, 0.3);
        tone(c, "square", 1500, 900, 0, 0.05, 0.06);
        tone(c, "sine", 880, 880, 0.2, 0.18, 0.12);
        tone(c, "sine", 1319, 1319, 0.3, 0.3, 0.12);
        break;
      case "meow": // mengeong manja
        tone(c, "triangle", 520, 880, 0, 0.14, 0.12);
        tone(c, "triangle", 880, 420, 0.14, 0.22, 0.12);
        break;
      case "note": // catatan dibuka
        tone(c, "sine", 988, 988, 0, 0.08, 0.1);
        tone(c, "sine", 1319, 1319, 0.07, 0.16, 0.1);
        hiss(c, "bandpass", 2400, 1500, 0.6, 0, 0.08, 0.12);
        break;
      case "cheer":
        tone(c, "sawtooth", 300, 520, 0, 0.45, 0.04);
        applause(c, 3);
        break;
    }
  } catch {
    // Browser tanpa Web Audio: game tetap jalan tanpa suara.
  }
}

/** Suara berkelanjutan (kelereng bergulir, air mengalir). level 0..1 diatur tiap frame. */
export type Loop = { set: (level: number) => void; stop: () => void };
const SILENT: Loop = { set: () => {}, stop: () => {} };

function startLoop(opts: { filter: number; filterSpan: number; q: number; gain: number; lfo: number; lfoSpan: number; depth: number }): Loop {
  try {
    const c = audio();
    const src = c.createBufferSource();
    const filter = c.createBiquadFilter();
    const amp = c.createGain();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    src.buffer = noiseBuffer(c);
    src.loop = true;
    filter.type = "bandpass";
    filter.Q.value = opts.q;
    filter.frequency.value = opts.filter;
    amp.gain.value = 0;
    lfo.frequency.value = opts.lfo;
    lfoGain.gain.value = 0;
    lfo.connect(lfoGain).connect(amp.gain);
    src.connect(filter).connect(amp).connect(c.destination);
    src.start();
    lfo.start();
    let stopped = false;
    return {
      set(level: number) {
        if (stopped) return;
        const v = isMuted() ? 0 : Math.max(0, Math.min(1, level));
        const now = c.currentTime;
        amp.gain.setTargetAtTime(v * opts.gain, now, 0.05);
        lfoGain.gain.setTargetAtTime(v * opts.gain * opts.depth, now, 0.05);
        filter.frequency.setTargetAtTime(opts.filter + v * opts.filterSpan, now, 0.05);
        lfo.frequency.setTargetAtTime(opts.lfo + v * opts.lfoSpan, now, 0.05);
      },
      stop() {
        if (stopped) return;
        stopped = true;
        try {
          amp.gain.setTargetAtTime(0, c.currentTime, 0.03);
          window.setTimeout(() => {
            try {
              src.stop();
              lfo.stop();
            } catch {
              // sudah berhenti
            }
          }, 200);
        } catch {
          // abaikan
        }
      },
    };
  } catch {
    return SILENT;
  }
}

/** Kelereng bergelinding: gemuruh kayu yang makin cepat dan tinggi saat laju naik. */
export const startRoll = () => startLoop({ filter: 220, filterSpan: 1100, q: 1.3, gain: 0.3, lfo: 6, lfoSpan: 26, depth: 0.45 });

/** Air dituang: gemericik yang bergelembung. */
export const startPour = () => startLoop({ filter: 1300, filterSpan: 500, q: 2.2, gain: 0.22, lfo: 9, lfoSpan: 5, depth: 0.5 });
