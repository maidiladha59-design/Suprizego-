import { isMuted } from "@/lib/pixel-sound";

/** Suara latar khas tiap game (Web Audio, tanpa berkas audio): burung, air, ombak, kail, hujan, jangkrik, dan lainnya. */
type Bed = "waves" | "river" | "wind" | "rain" | "room" | "none";
type Ev =
  | "bird" | "gull" | "cricket" | "owl" | "plop" | "reel" | "drip" | "tick" | "chime" | "bell"
  | "thunder" | "flap" | "clack" | "pop" | "blip" | "rail";
type Profile = { bed: Bed; ev: readonly (readonly [Ev, number, number])[] };

const P = {
  sea: { bed: "waves", ev: [["gull", 5, 10], ["bell", 9, 16]] },
  river: { bed: "river", ev: [["bird", 3, 7], ["plop", 4, 9]] },
  fishing: { bed: "river", ev: [["reel", 5, 9], ["plop", 3, 6], ["bird", 6, 12]] },
  park: { bed: "wind", ev: [["bird", 1.5, 4]] },
  flag: { bed: "wind", ev: [["flap", 1.2, 3], ["bird", 5, 10]] },
  rain: { bed: "rain", ev: [["thunder", 9, 16], ["drip", 3, 6]] },
  garden: { bed: "river", ev: [["drip", 0.6, 1.6], ["bird", 5, 10]] },
  party: { bed: "none", ev: [["pop", 2, 5], ["chime", 4, 8]] },
  night: { bed: "wind", ev: [["cricket", 1.2, 3], ["owl", 9, 16]] },
  indoor: { bed: "room", ev: [["tick", 0.9, 1.1], ["chime", 10, 18]] },
  cave: { bed: "wind", ev: [["drip", 1.5, 3.5], ["owl", 12, 20]] },
  dig: { bed: "wind", ev: [["clack", 2, 5], ["bird", 5, 10]] },
  marble: { bed: "room", ev: [["clack", 1.5, 4], ["chime", 8, 14]] },
  snow: { bed: "wind", ev: [["chime", 3, 6]] },
  train: { bed: "wind", ev: [["rail", 1, 1.4], ["bell", 8, 14]] },
  rocket: { bed: "wind", ev: [["blip", 1.5, 3.5], ["cricket", 5, 9]] },
  fair: { bed: "wind", ev: [["chime", 2, 5], ["bird", 6, 11]] },
  grad: { bed: "wind", ev: [["bell", 6, 11], ["bird", 2, 5]] },
} satisfies Record<string, Profile>;

const MAP: Record<string, keyof typeof P> = {
  perahu: "fishing", jembatan: "river", mercusuar: "sea", piknik: "park", halte: "train", taman: "park", bendera: "flag",
  payung: "rain", awan: "rain", siram: "garden", pinata: "party", toga: "grad", kado: "party", pesta: "party",
  kereta: "train", bianglala: "fair", kelereng: "marble", lampion: "night", lentera: "night", teleskop: "night",
  bintang: "night", kotakpos: "night", jendela: "night", loteng: "indoor", salju: "snow", roket: "rocket",
  harta: "dig", labirin: "cave", tangkap: "rain", balon: "fair", petualangan: "park", kembar: "party",
  loker: "indoor", lorongbuku: "indoor", buku: "indoor", gerbang: "grad", ijazah: "grad", lemari: "indoor",
  toples: "indoor", poles: "grad", sorot: "party", rumah: "park", kunci: "indoor", kapur: "indoor", surat: "night",
  cincin: "indoor", mangkuk: "indoor", beruang: "indoor",
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export function startAmbience(kind: string, night = false): () => void {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return () => {};
  const prof: Profile = P[MAP[kind] ?? "park"];
  const c = new AudioContext();
  if (c.state === "suspended") void c.resume();
  const master = c.createGain();
  master.gain.value = isMuted() ? 0 : 1;
  master.connect(c.destination);
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  const stops: (() => void)[] = [];

  const noise = (loop: boolean) => {
    const s = c.createBufferSource();
    s.buffer = buf;
    s.loop = loop;
    return s;
  };
  const tone = (type: OscillatorType, f0: number, f1: number, at: number, len: number, vol: number) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t0 = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + len);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + len + 0.02);
  };
  const puff = (kindF: BiquadFilterType, f: number, q: number, at: number, len: number, vol: number) => {
    const s = noise(false);
    const fl = c.createBiquadFilter();
    const g = c.createGain();
    const t0 = c.currentTime + at;
    fl.type = kindF;
    fl.frequency.value = f;
    fl.Q.value = q;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
    s.connect(fl).connect(g).connect(master);
    s.start(t0);
    s.stop(t0 + Math.min(len + 0.02, 1.9));
  };

  // alas suara yang terus mengalir
  const bedSetup = (type: BiquadFilterType, f: number, q: number, vol: number, lfoHz: number, depth: number) => {
    const s = noise(true);
    const fl = c.createBiquadFilter();
    const g = c.createGain();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    g.gain.value = vol;
    s.connect(fl).connect(g).connect(master);
    if (lfoHz > 0) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.frequency.value = lfoHz;
      og.gain.value = depth;
      o.connect(og).connect(g.gain);
      o.start();
      stops.push(() => o.stop());
    }
    s.start();
    stops.push(() => s.stop());
  };
  if (prof.bed === "waves") bedSetup("lowpass", 520, 0.7, 0.07, 0.13, 0.055);
  else if (prof.bed === "river") bedSetup("bandpass", 900, 0.6, 0.035, 0.7, 0.012);
  else if (prof.bed === "wind") bedSetup("bandpass", 420, 0.8, 0.028, 0.2, 0.02);
  else if (prof.bed === "rain") bedSetup("highpass", 2600, 0.5, 0.05, 0, 0);
  else if (prof.bed === "room") bedSetup("lowpass", 220, 0.7, 0.012, 0, 0);

  const play = (e: Ev) => {
    const ev: Ev = night && e === "bird" ? "cricket" : e;
    if (isMuted()) return;
    switch (ev) {
      case "bird": {
        const n = 2 + Math.floor(Math.random() * 3);
        const f = rnd(2600, 4200);
        for (let i = 0; i < n; i += 1) tone("sine", f, f * rnd(0.7, 1.5), i * 0.11, 0.08, 0.05);
        break;
      }
      case "gull":
        tone("sine", 1500, 950, 0, 0.45, 0.04);
        tone("sine", 1400, 900, 0.5, 0.4, 0.035);
        break;
      case "cricket":
        for (let g = 0; g < 3; g += 1) for (let i = 0; i < 4; i += 1) tone("sine", 4300, 4200, g * 0.3 + i * 0.045, 0.03, 0.025);
        break;
      case "owl":
        tone("sine", 390, 330, 0, 0.35, 0.05);
        tone("sine", 380, 310, 0.55, 0.45, 0.05);
        break;
      case "plop":
        tone("sine", 650, 160, 0, 0.14, 0.07);
        puff("bandpass", 1800, 1, 0, 0.06, 0.04);
        break;
      case "reel": // kail dilempar: desing tali lalu klik penggulung
        puff("bandpass", 3200, 2, 0, 0.35, 0.03);
        for (let i = 0; i < 6; i += 1) tone("square", 1800, 1700, 0.45 + i * 0.06, 0.012, 0.03);
        tone("sine", 700, 140, 1.0, 0.14, 0.07);
        break;
      case "drip":
        tone("sine", 1300, 750, 0, 0.09, 0.05);
        break;
      case "tick":
        tone("square", 950, 900, 0, 0.014, 0.025);
        tone("square", 760, 700, 0.5, 0.014, 0.02);
        break;
      case "chime":
        tone("sine", 1568, 1560, 0, 0.6, 0.03);
        tone("sine", 2093, 2080, 0.18, 0.7, 0.025);
        break;
      case "bell":
        tone("sine", 880, 870, 0, 1.0, 0.03);
        tone("sine", 1760, 1750, 0, 0.5, 0.012);
        break;
      case "thunder":
        puff("lowpass", 130, 0.7, 0, 1.8, 0.16);
        break;
      case "flap":
        for (let i = 0; i < 3; i += 1) puff("bandpass", 700, 1.2, i * 0.09, 0.07, 0.05);
        break;
      case "clack":
        tone("square", 720, 300, 0, 0.035, 0.035);
        break;
      case "pop":
        tone("sine", 480, 1000, 0, 0.06, 0.05);
        puff("highpass", 3000, 0.5, 0, 0.05, 0.03);
        break;
      case "blip":
        tone("sine", 1000, 1000, 0, 0.05, 0.03);
        tone("sine", 1400, 1400, 0.1, 0.05, 0.03);
        break;
      case "rail":
        for (let i = 0; i < 4; i += 1) {
          tone("square", 500, 380, i * 0.5, 0.03, 0.02);
          tone("square", 460, 340, i * 0.5 + 0.13, 0.03, 0.02);
        }
        break;
    }
  };

  const timers: number[] = [];
  for (const [e, lo, hi] of prof.ev) {
    const next = (first: boolean) => {
      timers.push(
        window.setTimeout(() => {
          play(e);
          next(false);
        }, rnd(lo, hi) * 1000 * (first ? 0.5 : 1)),
      );
    };
    next(true);
  }
  // tombol suara memengaruhi alas suara secara langsung
  const watch = window.setInterval(() => {
    master.gain.value = isMuted() ? 0 : 1;
  }, 400);

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    window.clearInterval(watch);
    stops.forEach((fn) => {
      try {
        fn();
      } catch {
        /* sudah berhenti */
      }
    });
    master.gain.value = 0;
    void c.close().catch(() => undefined);
  };
}
