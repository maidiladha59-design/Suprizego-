"use client";

import { sfx } from "@/lib/scene-sound";
import { chibi } from "@/components/surprise/scene-chibi";
import { SPRITES, type PixelTheme } from "@/lib/pixel-themes";
import { catchSkin, digSkin, matchOrder, matchSkin, mazeFor, mazePalette, sceneMode, treasuresFor } from "@/lib/scene-skins";
import { topTaman } from "@/components/surprise/scene-top-b";
import { hasBunting, sceneBack, sceneFront } from "@/components/surprise/scene-scenery";
import { SceneCanvas, reportStep, topState, W, H, bands, bits, burst, digit, disc, drawSparks, glow, label, loop, rect, rrect, stepSparks, type Ctx, type Spark, type SceneSetup } from "@/components/surprise/scene-kit";

/** Empat game adegan beranimasi: Labirin, Hujan Hati, Kartu Kembar, Gali Harta. Latar, benda, dan letak tiap game mengikuti tema (lihat lib/scene-skins.ts). */
type P = { onWin: () => void; t: (text: string) => string; theme: PixelTheme; code?: readonly number[] };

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
      const k = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
      glow(c, PAPER, sx, sy, i % 6 === 0 ? 3.2 : 1.8, 0.35 + k * 0.5);
    }
    glow(c, "#FFF2C9", 128, 24, 24, 0.45);
    disc(c, "#FFF2C9", 128, 24, 9);
    c.save();
    c.globalAlpha = 0.5;
    disc(c, "#E8D6A0", 125, 21, 2);
    disc(c, "#E8D6A0", 131, 27, 1.4);
    c.restore();
  } else {
    glow(c, "#FFF1A8", 128, 24, 30, 0.7);
    disc(c, "#FFE680", 128, 24, 10);
    c.save();
    c.strokeStyle = "#FFE680";
    c.lineWidth = 1.2;
    c.lineCap = "round";
    c.globalAlpha = 0.8;
    c.beginPath();
    for (let k = 0; k < 8; k += 1) {
      const a = t * 0.6 + (k * Math.PI) / 4;
      c.moveTo(128 + Math.cos(a) * 13.5, 24 + Math.sin(a) * 13.5);
      c.lineTo(128 + Math.cos(a) * 17, 24 + Math.sin(a) * 17);
    }
    c.stroke();
    c.restore();
  }
  const cloud = mode === "night" ? "#5A4C9A" : mode === "dusk" ? "#F2B0A0" : "#FFFFFF";
  c.save();
  c.globalAlpha = mode === "day" ? 0.95 : 0.75;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((t * (4 + i * 1.5) + i * 58) % (W + 50)) - 25;
    const cy = 18 + i * 14;
    disc(c, cloud, cx + 6, cy + 2, 4.6);
    disc(c, cloud, cx + 12, cy - 1, 5.6);
    disc(c, cloud, cx + 19, cy + 2, 4.2);
    rrect(c, cloud, cx + 2, cy + 1.5, 21, 5, 2.5);
  }
  c.restore();
  const far = mode === "day" ? "#7BC47F" : mode === "dusk" ? "#4A2A5E" : "#1C1A4A";
  const near = mode === "day" ? "#4FAE5A" : mode === "dusk" ? "#34204A" : "#121038";
  const hill = (color: string, amp: number, base: number, ph: number, f: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, horizon + 4);
    for (let x = 0; x <= W; x += 3) c.lineTo(x, horizon - base - Math.sin((x + ph) * f) * amp - Math.sin(x * 0.19) * 1.2);
    c.lineTo(W, horizon + 4);
    c.closePath();
    c.fill();
  };
  hill(far, 5, 10, t * 4, 0.07);
  hill(near, 3, 3, -t * 9, 0.1);
  if (mode !== "day") {
    for (let i = 0; i < 9; i += 1) {
      const fx = (i * 29 + Math.sin(t * 0.8 + i) * 8 + W) % W;
      const fy = horizon + 6 + ((i * 17 + Math.cos(t * 0.9 + i * 2) * 6) % 70);
      const k = 0.5 + 0.5 * Math.sin(t * 3 + i);
      glow(c, accent, fx, fy, 4, 0.3 + k * 0.5);
      disc(c, accent, fx, fy, 0.9);
    }
  }
}

/* ───────── 1. Labirin Surat ───────── */
const CELL = 20;
const MX = 10;
const MY = 44;

const setupLabirin: SceneSetup = (c, canvas, to, opts) => {
  topState.own = true;
  const maze = mazeFor(opts.current.theme);
  const pal = mazePalette(opts.current.theme);
  const open = (x: number, y: number) => maze[y]?.[x] === "0";
  const me = { x: 0, y: 0, dx: 0, dy: 0 };
  let held: { x: number; y: number } | null = null;
  let cool = 0;
  let steps = 0;
  let best = 0;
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
    if (nx + ny > best && !(nx === 6 && ny === 6)) {
      best = nx + ny;
      reportStep(best, 12);
    }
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
    topTaman(c, t, sceneMode(th));
    backdrop(c, t, sceneMode(th), th.color, 36);
    sceneBack(c, t, th, 36);
    // tanah di sekeliling papan
    rect(c, pal.ground, 0, 38, W, H - 38);
    for (let i = 0; i < 30; i += 1) rect(c, pal.groundDot, (i * 23) % W, 40 + ((i * 41) % 150), 3, 1);
    // papan labirin
    rect(c, INK, MX - 4, MY - 4, 7 * CELL + 8, 7 * CELL + 8);
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const px = MX + x * CELL;
        const py = MY + y * CELL;
        if (open(x, y)) {
          rect(c, (x + y) % 2 ? pal.floorA : pal.floorB, px, py, CELL, CELL);
          rect(c, pal.floorDot, px + 3, py + 4, 2, 1);
        } else {
          rect(c, pal.wall, px, py, CELL, CELL);
          rect(c, pal.wallTop, px + 1, py + 1, CELL - 2, 6);
          for (let k = 0; k < 4; k += 1) rect(c, pal.wallDot, px + 2 + k * 5 + ((k + x) % 2), py + 3 + ((k * 5 + y) % 10), 2, 2);
          rect(c, pal.wallShade, px, py + CELL - 3, CELL, 3);
        }
      }
    }
    // Taman Lampu: lampu hias warna-warni mengelilingi papan taman
    if (th.setting === "taman-lampu") {
      const bulb = ["#FFD24A", "#FF8FB8", "#7CFFB2", "#5CC8FF"];
      for (let i = 0; i <= 7; i += 1) {
        for (const by of [MY - 4, MY + 7 * CELL + 4]) {
          glow(c, bulb[i % 4] ?? "#FFD24A", MX + i * CELL, by, 6 + Math.sin(t * 3 + i + by) * 1, 0.6);
          disc(c, "#FFFFFF", MX + i * CELL, by, 1.5);
        }
      }
    }
    // obor di sudut (tema malam/senja) atau tiang bendera kecil (tema siang)
    for (const tx of [4, W - 8]) {
      if (sceneMode(th) === "day") {
        rect(c, "#111111", tx + 1, 14, 2, 20);
        rect(c, th.color, tx + 3, 14, 7, 4 + (Math.floor(t * 5) % 2));
        continue;
      }
      rect(c, "#6B4A3A", tx, 26, 4, 8);
      const f = Math.floor(t * 8) % 3;
      rect(c, "#FF9A2E", tx, 22 - f, 4, 4 + f);
      rect(c, "#FFE680", tx + 1, 23, 2, 2);
    }
    // surat tujuan
    const gx = MX + 6 * CELL + 3;
    const gy = MY + 6 * CELL + 4 + Math.sin(t * 4) * 1.5;
    disc(c, "rgba(255,230,128,0.35)", gx + 7, gy + 6, 11 + Math.sin(t * 5) * 1.5);
    bits(c, SPRITES[th.goal], gx, gy, 2, "#FFFFFF");
    // tokoh
    const hop = won ? Math.abs(Math.sin(t * 12)) * 4 : 0;
    const moving = Math.abs(me.x - me.dx) > 0.05 || Math.abs(me.y - me.dy) > 0.05;
    chibi(c, MX + me.dx * CELL + CELL / 2, MY + me.dy * CELL + CELL - 2 - hop, 0.82, { shirt: th.color, hat: th.hat, pose: won ? "cheer" : moving ? "walk" : "stand", step: t * 2.2 });
    drawSparks(c, sparks);
    sceneFront(c, t, th);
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

const setupTangkap: SceneSetup = (c, canvas, to, opts) => {
  const skin = catchSkin(opts.current.theme);
  const NEED = skin.need;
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
      spawn = skin.gap[0] + Math.random() * skin.gap[1];
      drops.push({ x: 14 + Math.random() * (W - 28), y: -8, v: skin.speed[0] + Math.random() * skin.speed[1], kind: Math.floor(Math.random() * 3), spin: Math.random() * 6 });
    }
    for (const d of drops) d.y += d.v * dt;
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i];
      if (!d) continue;
      if (!won && d.y > 150 && d.y < 166 && Math.abs(d.x - bx) < 15) {
        drops.splice(i, 1);
        caught += 1;
        sfx("catch");
        burst(sparks, d.x, 152, [th.color, SUN, skin.colors[1], "#FFFFFF"], 12, 60, 140);
        if (caught >= NEED) {
          won = true;
          sfx("cheer");
          timer = window.setTimeout(() => opts.current.onWin(), 1200);
        } else {
          reportStep(caught, NEED);
          if (caught % 3 === 0) sfx("ting");
        }
      } else if (d.y > H + 8) drops.splice(i, 1);
    }
    stepSparks(sparks, dt);

    backdrop(c, t, sceneMode(th), th.color, 110);
    sceneBack(c, t, th, 110);
    rect(c, skin.ground[0], 0, 168, W, 24);
    rect(c, INK, 0, 167, W, 2);
    for (let i = 0; i < 24; i += 1) rect(c, skin.ground[1], (i * 13 + Math.sin(t * 2 + i) * 1) % W, 172 + (i % 3) * 6, 2, 3);
    // benda jatuh (tiap tema punya bendanya sendiri)
    for (const d of drops) {
      bits(c, SPRITES[skin.items[d.kind] ?? skin.items[0]], d.x - 7, d.y - 7 + Math.sin(t * 6 + d.spin) * 1, 2, skin.colors[d.kind] ?? th.color);
    }
    // penampung: keranjang, atau topi toga untuk tema wisuda
    const jig = won ? Math.sin(t * 20) * 2 : 0;
    if (skin.basket === "toga") {
      bits(c, SPRITES.toga, bx - 14 + jig, 144, 4, skin.basketColor);
    } else {
      bits(c, SPRITES.keranjang, bx - 14 + jig, 152, 4, skin.basketColor);
      rect(c, "#A86A32", bx - 12 + jig, 162, 24, 2);
    }
    drawSparks(c, sparks);
    sceneFront(c, t, th);
    // papan skor
    rect(c, INK, 4, 4, NEED * 9 + 6, 12);
    for (let i = 0; i < NEED; i += 1) bits(c, SPRITES[skin.items[0]], 7 + i * 9, 7, 1, i < caught ? skin.colors[0] : "#5A4C6A", false);
    if (t < 6 && caught === 0) label(c, "Geser penampung, tangkap yang jatuh", 80, 186, "#FFE9A8", 6);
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
const CW = 40;
const CH = 34;
const CX0 = 12;
const CY0 = 34;
const CG = 4;

const setupKembar: SceneSetup = (c, canvas, to, opts) => {
  const skin = matchSkin(opts.current.theme);
  const order = matchOrder(opts.current.theme);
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
      if (pairs < 6) reportStep(pairs, 6);
      sfx("plink", pairs);
      burst(sparks, p.x, p.y, [skin.colors[card.face] ?? SUN, "#FFFFFF", SUN], 16, 70, 140);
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
    const pal = mazePalette(th);
    backdrop(c, t, sceneMode(th), th.color, 30);
    rect(c, pal.ground, 0, 30, W, H - 30);
    for (let i = 0; i < 40; i += 1) rect(c, pal.groundDot, (i * 27) % W, 34 + ((i * 43) % 156), 2, 2);
    sceneBack(c, t, th, 30);
    // lampion bergoyang (tema berbunting memakai bunting, bukan lampion)
    for (let i = 0; i < (hasBunting(th) ? 0 : 5); i += 1) {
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
        if (sx > 0.4) bits(c, SPRITES[skin.faces[cd.face] ?? "hati"], x + CW / 2 - 7, y + CH / 2 - 7, 2, skin.colors[cd.face] ?? "#FF5D8F");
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
    sceneFront(c, t, th);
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
const GX0 = 6;
const GY0 = 62;
const GS = 28;

const setupHarta: SceneSetup = (c, canvas, to, opts) => {
  const TREASURE = treasuresFor(opts.current.theme);
  const ds = digSkin(opts.current.theme);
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
      reportStep(found, 3);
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
    backdrop(c, t, sceneMode(th), th.color, 56);
    sceneBack(c, t, th, 56);
    rect(c, ds.grass, 0, 56, W, 6);
    rect(c, ds.soilDark, 0, 62, W, H - 62);
    for (let i = 0; i < 40; i += 1) rect(c, ds.soilTop, (i * 31) % W, 64 + ((i * 47) % 126), 3, 2);
    // rumput di tepi dan kincir kecil
    for (let i = 0; i < 20; i += 1) rect(c, ds.grassTop, i * 8 + Math.sin(t * 2 + i) * 1, 52, 2, 5);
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
        rect(c, ds.soil, x, y, GS, GS);
        rect(c, ds.soilTop, x + 1, y + 1, GS - 2, 8);
        rect(c, ds.grass, x, y, GS, 4);
        for (let k = 0; k < 5; k += 1) rect(c, ds.grassTop, x + 1 + k * 6, y + 3 + ((k + i) % 2), 3, 2);
        rect(c, "#8A4F22", x + 6, y + 14, 4, 3);
        rect(c, "#8A4F22", x + 17, y + 19, 4, 3);
      } else {
        rect(c, INK, x - 1, y - 1, GS + 2, GS + 2);
        rect(c, state === 2 ? "#3A2412" : "#4A2C16", x, y, GS, GS);
        rect(c, "#2E1A0C", x + 2, y + 2, GS - 4, GS - 4);
        if (state === 2) {
          disc(c, "rgba(255,230,128,0.4)", x + 14, y + 14, 11 + Math.sin(t * 6) * 1.5);
          bits(c, SPRITES[ds.treasure], x + 7, y + 8 + Math.sin(t * 5 + i) * 1.5, 2, SUN);
        } else {
          digit(c, near(i), x + 11, y + 9, 2, PAPER);
        }
      }
    }
    // papan hitung
    rect(c, INK, 40, 70 + 0, 0, 0);
    rect(c, INK, 4, 4, 38, 14);
    for (let i = 0; i < 3; i += 1) bits(c, SPRITES[ds.treasure], 7 + i * 12, 7, 1, i < found ? SUN : "#5A4C6A", false);
    drawSparks(c, sparks);
    sceneFront(c, t, th);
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
