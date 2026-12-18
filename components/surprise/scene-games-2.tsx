"use client";

import { sfx } from "@/lib/scene-sound";
import { SPRITES, type PixelTheme } from "@/lib/pixel-themes";
import { SceneCanvas, W, H, bands, bits, burst, digit, disc, drawSparks, label, loop, rect, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/** Empat game adegan beranimasi: Labirin, Hujan Hati, Kartu Kembar, Gali Harta. Latar bergerak, suara sesuai tema. */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme };

const INK = "#111111";
const SUN = "#FFD84D";
const PAPER = "#FFF4E0";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Mode = "day" | "dusk" | "night";

/** Latar hidup: langit bertingkat, bintang/awan bergerak, bukit bergeser, kunang-kunang. */
function backdrop(c: Ctx, t: number, mode: Mode, accent: string, horizon = 100) {
  const sky: Record<Mode, string[]> = {
    day: ["#6EC3FF", "#8DD3FF", "#AEE0FF", "#CFEFFF", "#E8F8FF"],
    dusk: ["#2B1B4E", "#5C2F73", "#A24A7C", "#E8795F", "#F6A66A"],
    night: ["#0E0B2A", "#171546", "#241F5E", "#352B78", "#4A3C8C"],
  };
  bands(c, sky[mode], 0, horizon);
  if (mode !== "day") {
    for (let i = 0; i < 26; i += 1) {
      const sx = (i * 37) % W;
      const sy = (i * 19) % (horizon - 30);
      if (Math.floor(t * 2.2 + i * 1.7) % 5) rect(c, PAPER, sx, sy, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1);
    }
    disc(c, "#FFF2C9", 128, 24, 9);
    disc(c, "#E8D6A0", 125, 21, 2);
  } else {
    disc(c, "#FFE680", 128, 24, 10);
    for (let k = 0; k < 8; k += 1) {
      const a = t * 0.6 + (k * Math.PI) / 4;
      rect(c, "#FFE680", 128 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, 2, 2);
    }
  }
  const cloud = mode === "night" ? "#5A4C9A" : mode === "dusk" ? "#F2B0A0" : "#FFFFFF";
  for (let i = 0; i < 4; i += 1) {
    const cx = ((t * (4 + i * 1.5) + i * 58) % (W + 50)) - 25;
    const cy = 18 + i * 14;
    rect(c, cloud, cx, cy, 22, 5);
    rect(c, cloud, cx + 4, cy - 3, 12, 4);
    rect(c, cloud, cx + 14, cy - 1, 10, 3);
  }
  const far = mode === "day" ? "#7BC47F" : mode === "dusk" ? "#4A2A5E" : "#1C1A4A";
  const near = mode === "day" ? "#4FAE5A" : mode === "dusk" ? "#34204A" : "#121038";
  for (let x = 0; x < W; x += 2) {
    const h1 = 10 + Math.sin((x + t * 4) * 0.07) * 5 + Math.sin(x * 0.19) * 2;
    rect(c, far, x, horizon - h1, 2, h1 + 2);
    const h2 = 6 + Math.sin((x - t * 9) * 0.1) * 3;
    rect(c, near, x, horizon - h2 + 6, 2, h2 + 2);
  }
  if (mode !== "day") {
    for (let i = 0; i < 9; i += 1) {
      const fx = (i * 29 + Math.sin(t * 0.8 + i) * 8 + W) % W;
      const fy = horizon + 6 + ((i * 17 + Math.cos(t * 0.9 + i * 2) * 6) % 70);
      if (Math.floor(t * 3 + i) % 3) rect(c, accent, fx, fy, 2, 2);
    }
  }
}

/* ───────── 1. Labirin Surat ───────── */
const MAZE = ["0001000", "1101010", "0000010", "0111110", "0100000", "0101110", "0001000"];
const CELL = 20;
const MX = 10;
const MY = 44;
const open = (x: number, y: number) => MAZE[y]?.[x] === "0";

const setupLabirin: SceneSetup = (c, canvas, to, opts) => {
  const me = { x: 0, y: 0, dx: 0, dy: 0 };
  let held: { x: number; y: number } | null = null;
  let cool = 0;
  let steps = 0;
  let won = false;
  let timer = 0;
  const sparks: Spark[] = [];

  const aim = () => {
    if (!held || won || cool > 0) return;
    const px = MX + me.x * CELL + CELL / 2;
    const py = MY + me.y * CELL + CELL / 2;
    const ddx = held.x - px;
    const ddy = held.y - py;
    if (Math.abs(ddx) < 6 && Math.abs(ddy) < 6) return;
    const horizontal = Math.abs(ddx) > Math.abs(ddy);
    const nx = me.x + (horizontal ? Math.sign(ddx) : 0);
    const ny = me.y + (horizontal ? 0 : Math.sign(ddy));
    if (!open(nx, ny)) return;
    me.x = nx;
    me.y = ny;
    steps += 1;
    cool = 0.13;
    sfx("tick", steps % 10);
    if (nx === 6 && ny === 6) {
      won = true;
      sfx("unlock");
      burst(sparks, MX + 6 * CELL + 10, MY + 6 * CELL + 10, [opts.current.theme.color, SUN, "#FFFFFF", "#FF8FB8"], 36, 90, 160);
      timer = window.setTimeout(() => opts.current.onWin(), 1300);
    }
  };
  const down = (e: PointerEvent) => {
    held = to(e);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  const move = (e: PointerEvent) => {
    if (held) held = to(e);
  };
  const up = () => (held = null);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const stop = loop((dt, t) => {
    cool = Math.max(0, cool - dt);
    aim();
    me.dx += (me.x - me.dx) * Math.min(1, dt * 16);
    me.dy += (me.y - me.dy) * Math.min(1, dt * 16);
    stepSparks(sparks, dt);
    const th = opts.current.theme;
    backdrop(c, t, "night", th.color, 36);
    // tanah taman
    rect(c, "#1F3B2B", 0, 38, W, H - 38);
    for (let i = 0; i < 30; i += 1) rect(c, "#2C5A3A", (i * 23) % W, 40 + ((i * 41) % 150), 3, 1);
    // papan labirin
    rect(c, INK, MX - 4, MY - 4, 7 * CELL + 8, 7 * CELL + 8);
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const px = MX + x * CELL;
        const py = MY + y * CELL;
        if (open(x, y)) {
          rect(c, (x + y) % 2 ? "#D9C9A8" : "#CDBB96", px, py, CELL, CELL);
          rect(c, "#B8A682", px + 3, py + 4, 2, 1);
        } else {
          rect(c, "#2E7A3E", px, py, CELL, CELL);
          rect(c, "#3FA352", px + 1, py + 1, CELL - 2, 6);
          for (let k = 0; k < 4; k += 1) rect(c, "#5CC96E", px + 2 + k * 5 + ((k + x) % 2), py + 3 + ((k * 5 + y) % 10), 2, 2);
          rect(c, "#1D5A2B", px, py + CELL - 3, CELL, 3);
        }
      }
    }
    // obor di sudut
    for (const tx of [4, W - 8]) {
      rect(c, "#6B4A3A", tx, 26, 4, 8);
      const f = Math.floor(t * 8) % 3;
      rect(c, "#FF9A2E", tx, 22 - f, 4, 4 + f);
      rect(c, "#FFE680", tx + 1, 23, 2, 2);
    }
    // surat tujuan
    const gx = MX + 6 * CELL + 3;
    const gy = MY + 6 * CELL + 4 + Math.sin(t * 4) * 1.5;
    disc(c, "rgba(255,230,128,0.35)", gx + 7, gy + 6, 11 + Math.sin(t * 5) * 1.5);
    bits(c, SPRITES.surat, gx, gy, 2, "#FFFFFF");
    // tokoh
    const hop = won ? Math.abs(Math.sin(t * 12)) * 4 : 0;
    bits(c, SPRITES.orang, MX + me.dx * CELL + 3, MY + me.dy * CELL + 2 - hop, 2, th.color);
    drawSparks(c, sparks);
    if (t < 7 && !won) label(c, "Geser jari ke arah tujuan", 80, 186, "#FFE9A8", 6);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
};

export function Labirin({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game labirin surat" caption={t("Geser jari ke arah tujuan untuk menggerakkan tokoh sampai surat.")} setup={setupLabirin} onWin={onWin} theme={theme} />;
}

/* ───────── 2. Hujan Hati ───────── */
type Drop = { x: number; y: number; v: number; kind: number; spin: number };
const NEED = 8;

const setupTangkap: SceneSetup = (c, canvas, to, opts) => {
  const sparks: Spark[] = [];
  const drops: Drop[] = [];
  let bx = 80;
  let target = 80;
  let caught = 0;
  let spawn = 0;
  let won = false;
  let timer = 0;
  const move = (e: PointerEvent) => (target = clamp(to(e).x, 16, W - 16));
  const down = (e: PointerEvent) => {
    move(e);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // abaikan
    }
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);

  const stop = loop((dt, t) => {
    const th = opts.current.theme;
    bx += (target - bx) * Math.min(1, dt * 12);
    spawn -= dt;
    if (spawn <= 0 && !won) {
      spawn = 0.55 + Math.random() * 0.4;
      drops.push({ x: 14 + Math.random() * (W - 28), y: -8, v: 38 + Math.random() * 26, kind: Math.floor(Math.random() * 3), spin: Math.random() * 6 });
    }
    for (const d of drops) d.y += d.v * dt;
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i];
      if (!d) continue;
      if (!won && d.y > 150 && d.y < 166 && Math.abs(d.x - bx) < 15) {
        drops.splice(i, 1);
        caught += 1;
        sfx("catch");
        burst(sparks, d.x, 152, [th.color, SUN, "#FF8FB8", "#FFFFFF"], 12, 60, 140);
        if (caught >= NEED) {
          won = true;
          sfx("cheer");
          timer = window.setTimeout(() => opts.current.onWin(), 1200);
        } else if (caught % 3 === 0) sfx("ting");
      } else if (d.y > H + 8) drops.splice(i, 1);
    }
    stepSparks(sparks, dt);

    backdrop(c, t, "dusk", th.color, 110);
    // kota kecil
    for (let i = 0; i < 11; i += 1) {
      const bh = 16 + ((i * 31) % 28);
      rect(c, "#2A1840", i * 15 - 2, 124 - bh, 14, bh);
      for (let k = 0; k < 3; k += 1) if ((i + k) % 2 === 0) rect(c, "#FFE680", i * 15 + 1 + k * 4, 124 - bh + 4 + k * 7, 2, 2);
    }
    rect(c, "#3A5A2E", 0, 168, W, 24);
    rect(c, INK, 0, 167, W, 2);
    for (let i = 0; i < 24; i += 1) rect(c, "#4F7A3C", (i * 13 + Math.sin(t * 2 + i) * 1) % W, 172 + (i % 3) * 6, 2, 3);
    // benda jatuh
    const cols = [th.color, "#FF8FB8", SUN];
    for (const d of drops) {
      const name = d.kind === 2 ? SPRITES.bintang : SPRITES.hati;
      bits(c, name, d.x - 7, d.y - 7 + Math.sin(t * 6 + d.spin) * 1, 2, cols[d.kind] ?? th.color);
    }
    // keranjang
    const jig = won ? Math.sin(t * 20) * 2 : 0;
    bits(c, SPRITES.keranjang, bx - 14 + jig, 152, 4, "#C98A4B");
    rect(c, "#A86A32", bx - 12 + jig, 162, 24, 2);
    drawSparks(c, sparks);
    // papan skor
    rect(c, INK, 4, 4, 8 * 9 + 6, 12);
    for (let i = 0; i < NEED; i += 1) bits(c, SPRITES.hati, 7 + i * 9, 7, 1, i < caught ? "#FF5D8F" : "#5A4C6A", false);
    if (t < 6 && caught === 0) label(c, "Geser keranjang, tangkap hatinya", 80, 186, "#FFE9A8", 6);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
  };
};

export function Tangkap({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game hujan hati" caption={t("Geser keranjang, tangkap 8 hati dan bintang yang jatuh.")} setup={setupTangkap} onWin={onWin} theme={theme} />;
}

/* ───────── 3. Kartu Kembar ───────── */
const FACES = ["hati", "bintang", "bunga", "kue", "bulan", "kado"] as const;
const FACE_COL = ["#FF5D8F", SUN, "#7CFFB2", "#FF9A5C", "#CDB8FF", "#5CC8FF"];
const CW = 40;
const CH = 34;
const CX0 = 12;
const CY0 = 34;
const CG = 4;

const setupKembar: SceneSetup = (c, canvas, to, opts) => {
  const order = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5].map((v, i) => ({ v, r: Math.sin(i * 12.9898) * 43758.5453 })).sort((a, b) => (a.r % 1) - (b.r % 1)).map((o) => o.v);
  const cards = order.map((face) => ({ face, flip: 0, up: false, done: false, pop: 0 }));
  const sparks: Spark[] = [];
  let first = -1;
  let lock = 0;
  let pairs = 0;
  let won = false;
  let timer = 0;
  let back = -1;
  let back2 = -1;

  const down = (e: PointerEvent) => {
    if (lock > 0 || won) return;
    const p = to(e);
    const col = Math.floor((p.x - CX0) / (CW + CG));
    const row = Math.floor((p.y - CY0) / (CH + CG));
    if (col < 0 || col > 2 || row < 0 || row > 3) return;
    const i = row * 3 + col;
    const card = cards[i];
    if (!card || card.up || card.done) return;
    card.up = true;
    sfx("tick", i);
    if (first < 0) {
      first = i;
      return;
    }
    const other = cards[first];
    if (other && other.face === card.face) {
      other.done = true;
      card.done = true;
      other.pop = 1;
      card.pop = 1;
      pairs += 1;
      sfx("plink", pairs);
      burst(sparks, p.x, p.y, [FACE_COL[card.face] ?? SUN, "#FFFFFF", SUN], 16, 70, 140);
      first = -1;
      if (pairs === 6) {
        won = true;
        sfx("applause", 2);
        timer = window.setTimeout(() => opts.current.onWin(), 1300);
      }
    } else {
      back = first;
      back2 = i;
      first = -1;
      lock = 0.8;
      sfx("oops");
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    if (lock > 0) {
      lock -= dt;
      if (lock <= 0) {
        for (const k of [back, back2]) {
          const cd = cards[k];
          if (cd && !cd.done) cd.up = false;
        }
      }
    }
    for (const cd of cards) {
      cd.flip += ((cd.up ? 1 : 0) - cd.flip) * Math.min(1, dt * 12);
      cd.pop = Math.max(0, cd.pop - dt * 2);
    }
    stepSparks(sparks, dt);
    const th = opts.current.theme;
    backdrop(c, t, "dusk", th.color, 30);
    rect(c, "#3B2347", 0, 30, W, H - 30);
    for (let i = 0; i < 40; i += 1) rect(c, "#4A2D5A", (i * 27) % W, 34 + ((i * 43) % 156), 2, 2);
    // lampion bergoyang
    for (let i = 0; i < 5; i += 1) {
      const lx = 16 + i * 32 + Math.sin(t * 1.6 + i) * 3;
      rect(c, INK, lx + 4, 0, 1, 10);
      rect(c, i % 2 ? "#FF5D8F" : SUN, lx, 10, 10, 9);
      rect(c, "#FFFFFF", lx + 2, 12, 3, 2);
      rect(c, INK, lx, 19, 10, 1);
    }
    for (let i = 0; i < 12; i += 1) {
      const cd = cards[i];
      if (!cd) continue;
      const x = CX0 + (i % 3) * (CW + CG);
      const y = CY0 + Math.floor(i / 3) * (CH + CG) - cd.pop * 3;
      const sx = Math.abs(Math.cos(cd.flip * Math.PI));
      const w = Math.max(2, CW * sx);
      const ox = x + (CW - w) / 2;
      const faceUp = cd.flip > 0.5;
      rect(c, INK, ox - 1, y - 1, w + 2, CH + 2);
      if (faceUp) {
        rect(c, cd.done ? "#FFF9C4" : PAPER, ox, y, w, CH);
        if (sx > 0.4) bits(c, SPRITES[FACES[cd.face] ?? "hati"], x + CW / 2 - 7, y + CH / 2 - 7, 2, FACE_COL[cd.face] ?? "#FF5D8F");
      } else {
        rect(c, th.color, ox, y, w, CH);
        if (sx > 0.4) {
          rect(c, "rgba(255,255,255,0.3)", ox + 3, y + 3, w - 6, CH - 6);
          const s = Math.floor(t * 3 + i) % 4;
          rect(c, "#FFFFFF", x + 8 + s * 6, y + 8 + (s % 2) * 8, 2, 2);
          rect(c, INK, x + CW / 2 - 1, y + CH / 2 - 1, 3, 3);
        }
      }
    }
    drawSparks(c, sparks);
    label(c, `${pairs}/6`, 80, 187, "#FFE9A8", 7);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Kembar({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game kartu kembar" caption={t("Ketuk kartu, temukan semua 6 pasangan gambar.")} setup={setupKembar} onWin={onWin} theme={theme} />;
}

/* ───────── 4. Gali Harta ───────── */
const TREASURE = [4, 11, 18];
const GX0 = 6;
const GY0 = 62;
const GS = 28;

const setupHarta: SceneSetup = (c, canvas, to, opts) => {
  const dug = new Array<number>(20).fill(0);
  const sparks: Spark[] = [];
  let found = 0;
  let won = false;
  let timer = 0;
  let shake = 0;
  const near = (i: number) => Math.min(...TREASURE.map((k) => Math.abs((k % 5) - (i % 5)) + Math.abs(Math.floor(k / 5) - Math.floor(i / 5))));

  const down = (e: PointerEvent) => {
    if (won) return;
    const p = to(e);
    const col = Math.floor((p.x - GX0) / (GS + 2));
    const row = Math.floor((p.y - GY0) / (GS + 2));
    if (col < 0 || col > 4 || row < 0 || row > 3) return;
    const i = row * 5 + col;
    if (dug[i]) return;
    const hit = TREASURE.includes(i);
    dug[i] = hit ? 2 : 1;
    shake = 0.2;
    const cx = GX0 + col * (GS + 2) + GS / 2;
    const cy = GY0 + row * (GS + 2) + GS / 2;
    if (hit) {
      found += 1;
      sfx("plink", found);
      burst(sparks, cx, cy, [SUN, "#FFFFFF", opts.current.theme.color], 22, 80, 150);
      if (found === 3) {
        won = true;
        sfx("cheer");
        timer = window.setTimeout(() => opts.current.onWin(), 1300);
      }
    } else {
      sfx("catch");
      burst(sparks, cx, cy, ["#8B5A2B", "#B5713C", "#6B4220"], 10, 50, 180);
    }
  };
  canvas.addEventListener("pointerdown", down);

  const stop = loop((dt, t) => {
    shake = Math.max(0, shake - dt);
    stepSparks(sparks, dt);
    const th = opts.current.theme;
    backdrop(c, t, "day", th.color, 56);
    rect(c, "#5A8F3A", 0, 56, W, 6);
    rect(c, "#7B5230", 0, 62, W, H - 62);
    for (let i = 0; i < 40; i += 1) rect(c, "#6B4420", (i * 31) % W, 64 + ((i * 47) % 126), 3, 2);
    // rumput di tepi dan kincir kecil
    for (let i = 0; i < 20; i += 1) rect(c, "#3F7A2C", i * 8 + Math.sin(t * 2 + i) * 1, 52, 2, 5);
    rect(c, INK, 6, 36, 3, 18);
    for (let a = 0; a < 4; a += 1) {
      const ang = t * 2 + (a * Math.PI) / 2;
      rect(c, "#FFFFFF", 7 + Math.cos(ang) * 8, 36 + Math.sin(ang) * 8, 3, 3);
    }
    for (let i = 0; i < 20; i += 1) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = GX0 + col * (GS + 2);
      const y = GY0 + row * (GS + 2);
      const state = dug[i] ?? 0;
      if (!state) {
        rect(c, INK, x - 1, y - 1, GS + 2, GS + 2);
        rect(c, "#A9642E", x, y, GS, GS);
        rect(c, "#C27B3E", x + 1, y + 1, GS - 2, 8);
        rect(c, "#5FA83A", x, y, GS, 4);
        for (let k = 0; k < 5; k += 1) rect(c, "#7CCB4E", x + 1 + k * 6, y + 3 + ((k + i) % 2), 3, 2);
        rect(c, "#8A4F22", x + 6, y + 14, 4, 3);
        rect(c, "#8A4F22", x + 17, y + 19, 4, 3);
      } else {
        rect(c, INK, x - 1, y - 1, GS + 2, GS + 2);
        rect(c, state === 2 ? "#3A2412" : "#4A2C16", x, y, GS, GS);
        rect(c, "#2E1A0C", x + 2, y + 2, GS - 4, GS - 4);
        if (state === 2) {
          disc(c, "rgba(255,230,128,0.4)", x + 14, y + 14, 11 + Math.sin(t * 6) * 1.5);
          bits(c, SPRITES.kunci, x + 7, y + 8 + Math.sin(t * 5 + i) * 1.5, 2, SUN);
        } else {
          digit(c, near(i), x + 11, y + 9, 2, PAPER);
        }
      }
    }
    // papan hitung
    rect(c, INK, 40, 70 + 0, 0, 0);
    rect(c, INK, 4, 4, 38, 14);
    for (let i = 0; i < 3; i += 1) bits(c, SPRITES.kunci, 7 + i * 12, 7, 1, i < found ? SUN : "#5A4C6A", false);
    drawSparks(c, sparks);
    if (shake > 0) rect(c, "rgba(255,255,255,0.08)", 0, 0, W, H);
    if (t < 7 && found === 0) label(c, "Ketuk tanah, angka = jarak harta", 80, 188, "#FFF4E0", 6);
  });
  return () => {
    stop();
    window.clearTimeout(timer);
    canvas.removeEventListener("pointerdown", down);
  };
};

export function Harta({ onWin, t, theme }: P) {
  return <SceneCanvas aria="Game gali harta" caption={t("Ketuk tanah untuk menggali. Angka = jarak ke harta terdekat. Temukan 3 harta.")} setup={setupHarta} onWin={onWin} theme={theme} />;
}
