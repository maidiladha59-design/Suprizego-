"use client";

import { useEffect, useRef } from "react";
import { beep } from "@/lib/pixel-sound";
import { SPRITES, type Hat, type PixelTheme, type Scene } from "@/lib/pixel-themes";
import { Q, bits, label, prepareHd, rect, sprite as pixels } from "@/components/surprise/scene-kit";

/** Petualangan 8-bit: lari otomatis, ketuk untuk melompat, kumpulkan benda tema, capai hadiah. */
const W = 160;
const H = 192;
const GROUND = 150;
const NEED = 6;
const SPEED = 72;
const PX = 28;
const JUMP = 230;
const GRAVITY = 560;

type Palette = { sky: string; far: string; far2: string; ground: string; dirt: string };

const DAY: Record<Scene, Palette> = {
  kampus: { sky: "#CFEFFF", far: "#9DB7E8", far2: "#7C98D6", ground: "#6BBF59", dirt: "#8B5A2B" },
  pesta: { sky: "#FFE9A8", far: "#FFB3D1", far2: "#FF8FB8", ground: "#7BD07A", dirt: "#8B5A2B" },
  bukit: { sky: "#FFD9E8", far: "#F6A5C8", far2: "#E883B0", ground: "#8FD36B", dirt: "#8B5A2B" },
  taman: { sky: "#D9F4FF", far: "#A6E3A1", far2: "#7CCB78", ground: "#6BBF59", dirt: "#8B5A2B" },
  kota: { sky: "#C9E6FF", far: "#8FA6C9", far2: "#6F86AD", ground: "#9AA3AE", dirt: "#6B7380" },
  masjid: { sky: "#FFE4B8", far: "#C9B58A", far2: "#A8946A", ground: "#D8C48C", dirt: "#A8884B" },
  salju: { sky: "#D6ECFF", far: "#9FC7E8", far2: "#7FA9CC", ground: "#FFFFFF", dirt: "#B8D4EA" },
  merdeka: { sky: "#FFF0D6", far: "#F2A0A0", far2: "#E57373", ground: "#6BBF59", dirt: "#8B5A2B" },
};

function palette(scene: Scene, night: boolean): Palette {
  const day = DAY[scene];
  if (!night) return day;
  const snowy = scene === "salju";
  const sandy = scene === "masjid" || scene === "kota";
  return {
    sky: "#151A40",
    far: "#2A3A7A",
    far2: "#202C63",
    ground: snowy ? "#E4EEF8" : sandy ? "#7A6A45" : "#2F5E3A",
    dirt: snowy ? "#9DB8CF" : sandy ? "#4A3C22" : "#3B2A1A",
  };
}

const AMBIENT: Partial<Record<Scene, string[]>> = {
  salju: ["#FFFFFF"],
  pesta: ["#FF8FB8", "#FFD84D", "#5CC8FF", "#7CFFB2"],
  bukit: ["#FF8FB8", "#FFFFFF"],
  taman: ["#FFB3D1", "#FFFFFF"],
};

const BODY = ["........", "........", "..hhhh..", ".hssssh.", ".sksksh.", "..ssss..", ".oooooo.", ".oooooo.", "..pppp..", "..p..p.."];
const BODY_B = ["........", "........", "..hhhh..", ".hssssh.", ".sksksh.", "..ssss..", ".oooooo.", ".oooooo.", "..pppp..", ".p....p."];
const BODY_J = ["........", "........", "..hhhh..", ".hssssh.", ".sksksh.", "..ssss..", "oooooooo", ".oooooo.", ".pppppp.", ".pp..pp."];

const HATS: Record<Hat, { rows: string[]; colors: Record<string, string> }> = {
  none: { rows: [], colors: {} },
  toga: { rows: ["aaaaaaaa", "..aaaa.y"], colors: { a: "#111111", y: "#FFD84D" } },
  pesta: { rows: ["...yy...", "..aaaa.."], colors: { a: "#FF8FB8", y: "#FFD84D" } },
  santa: { rows: ["..rrrr.w", ".rrrrrr.", ".wwwwww."], colors: { r: "#D7263D", w: "#FFFFFF" } },
  peci: { rows: ["........", "..aaaa..", "..aaaa.."], colors: { a: "#1B1B1B" } },
  bunga: { rows: [".a.aa.a.", "..aaaa.."], colors: { a: "#FF8FB8" } },
  ikat: { rows: ["........", "..rrrr..", ".rwrwrw."], colors: { r: "#C8102E", w: "#FFFFFF" } },
};

type Ent = { kind: "item" | "obs" | "goal"; x: number; y: number; w: number; h: number; seed: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Fleck = { x: number; y: number; v: number; color: string };

type State = {
  scroll: number;
  t: number;
  py: number;
  vy: number;
  ground: boolean;
  stun: number;
  buffer: number;
  collected: number;
  spawnIn: number;
  pattern: number;
  goalSpawned: boolean;
  won: boolean;
  shake: number;
  ents: Ent[];
  parts: Particle[];
  flecks: Fleck[];
  frame: number;
};

const PATTERN = ["low", "obs", "high", "obs", "low", "high", "obs", "low"] as const;

function hill(c: CanvasRenderingContext2D, cx: number, w: number, h: number, color: string, base = GROUND) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(cx, base, w / 2, h, 0, Math.PI, 0);
  c.closePath();
  c.fill();
}

function bunting(c: CanvasRenderingContext2D, ox: number, colors: string[], y: number) {
  rect(c, "#6B5B4B", ox, y, W, 1);
  for (let i = 0; i < 10; i += 1) {
    const color = colors[i % colors.length] ?? "#fff";
    for (let row = 0; row < 6; row += 1) rect(c, color, ox + i * 16 + 2 + row, y + 1 + row, 12 - row * 2, 1);
  }
}

function drawFar(c: CanvasRenderingContext2D, scene: Scene, p: Palette, night: boolean, ox: number, theme: PixelTheme) {
  const lit = night ? "#FFE680" : "#EAF4FF";
  if (scene === "kampus") {
    rect(c, p.far, ox + 6, GROUND - 52, 46, 52);
    for (let row = 0; row < 3; row += 1) for (let col = 0; col < 4; col += 1) rect(c, lit, ox + 11 + col * 10, GROUND - 46 + row * 14, 6, 8);
    rect(c, p.far2, ox + 64, GROUND - 40, 38, 40);
    rect(c, "#5E74B8", ox + 60, GROUND - 46, 46, 6);
    rect(c, "#3B4C8A", ox + 78, GROUND - 14, 10, 14);
    rect(c, "#444444", ox + 124, GROUND - 46, 2, 46);
    rect(c, theme.color, ox + 126, GROUND - 46, 12, 8);
  } else if (scene === "pesta") {
    bunting(c, ox, ["#FF8FB8", "#FFD84D", "#5CC8FF", "#7CFFB2"], 24);
    for (const [bx, by, color] of [[20, 62, "#FF8FB8"], [70, 48, "#5CC8FF"], [118, 68, "#FFD84D"]] as const) {
      rect(c, color, ox + bx + 2, by, 8, 12);
      rect(c, color, ox + bx, by + 2, 12, 8);
      rect(c, "#FFFFFF", ox + bx + 2, by + 2, 2, 3);
      rect(c, "#6B5B4B", ox + bx + 5, by + 12, 1, 18);
    }
  } else if (scene === "bukit") {
    hill(c, ox + 30, 120, 46, p.far);
    hill(c, ox + 110, 100, 34, p.far2);
    bits(c, SPRITES.hati, ox + 58, GROUND - 74, 1, "#FF4F8B", false);
    bits(c, SPRITES.hati, ox + 124, GROUND - 56, 1, "#FF4F8B", false);
  } else if (scene === "taman") {
    for (const tx of [20, 100]) {
      rect(c, "#8B5A2B", ox + tx + 6, GROUND - 24, 4, 24);
      rect(c, p.far2, ox + tx - 2, GROUND - 46, 20, 14);
      rect(c, p.far, ox + tx + 2, GROUND - 52, 12, 8);
      rect(c, p.far, ox + tx, GROUND - 40, 16, 8);
    }
    [50, 66, 134].forEach((fx, i) => {
      rect(c, "#3E8E3E", ox + fx, GROUND - 5, 1, 5);
      rect(c, ["#FF8FB8", "#FFD84D", "#FFFFFF"][i % 3] ?? "#fff", ox + fx - 1, GROUND - 8, 3, 3);
    });
  } else if (scene === "kota") {
    const list = [[0, 24, 46], [26, 20, 64], [48, 26, 38], [76, 18, 56], [96, 28, 72], [126, 22, 44], [150, 16, 58]] as const;
    list.forEach(([bx, bw, bh], i) => {
      rect(c, i % 2 ? p.far2 : p.far, ox + bx, GROUND - bh, bw, bh);
      for (let wy = GROUND - bh + 6; wy < GROUND - 8; wy += 10) {
        for (let wx = bx + 4; wx < bx + bw - 4; wx += 8) {
          const on = !night || (wx * 7 + wy * 3) % 5 !== 0;
          rect(c, on ? lit : "#16204F", ox + wx, wy, 3, 4);
        }
      }
    });
  } else if (scene === "masjid") {
    const cx = ox + 60;
    rect(c, p.far, cx - 34, GROUND - 24, 68, 24);
    hill(c, cx, 36, 20, "#E8C25B", GROUND - 24);
    rect(c, "#FFD84D", cx - 3, GROUND - 51, 6, 6);
    rect(c, p.sky, cx - 1, GROUND - 52, 5, 5);
    rect(c, night ? "#FFE680" : "#7A5C2E", cx - 6, GROUND - 18, 12, 18);
    for (const mx of [cx - 56, cx + 48]) {
      rect(c, p.far2, mx, GROUND - 62, 8, 62);
      hill(c, mx + 4, 12, 10, "#E8C25B", GROUND - 62);
      rect(c, lit, mx + 2, GROUND - 50, 4, 6);
    }
  } else if (scene === "salju") {
    [[24, 50], [84, 40], [130, 56]].forEach(([x, h]) => {
      if (x === undefined || h === undefined) return;
      rect(c, "#6B4A2B", ox + x - 2, GROUND - 6, 4, 6);
      for (let i = 0; i < 5; i += 1) {
        const w = 8 + i * 6;
        rect(c, "#2F7D4F", ox + x - w / 2, GROUND - h + i * 8, w, 8);
        rect(c, "#FFFFFF", ox + x - w / 2, GROUND - h + i * 8, w, 2);
      }
    });
  } else {
    hill(c, ox + 40, 110, 34, p.far);
    hill(c, ox + 130, 90, 26, p.far2);
    bunting(c, ox, ["#C8102E", "#FFFFFF"], 14);
    rect(c, "#444444", ox + 120, GROUND - 60, 2, 60);
    rect(c, "#C8102E", ox + 122, GROUND - 60, 26, 7);
    rect(c, "#FFFFFF", ox + 122, GROUND - 53, 26, 7);
  }
}

function lighten(hex: string, k: number) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const ch = (i: number) => Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) + (255 - parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) * k).toString(16).padStart(2, "0");
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function circle(c: CanvasRenderingContext2D, color: string, x: number, y: number, r: number, alpha = 1) {
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
}

function cloud(c: CanvasRenderingContext2D, x: number, y: number) {
  c.fillStyle = "rgba(255,255,255,0.92)";
  c.beginPath();
  c.ellipse(x + 13, y + 8, 14, 5, 0, 0, Math.PI * 2);
  c.ellipse(x + 8, y + 5, 7, 5.5, 0, 0, Math.PI * 2);
  c.ellipse(x + 17, y + 4, 8, 6.5, 0, 0, Math.PI * 2);
  c.fill();
}

function drawWorld(c: CanvasRenderingContext2D, s: State, theme: PixelTheme, p: Palette) {
  const night = theme.night;
  const sky = c.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, night ? "#0B0F2E" : lighten(p.sky, 0.0));
  sky.addColorStop(1, night ? p.sky : lighten(p.sky, 0.55));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, GROUND);
  if (night) {
    for (let i = 0; i < 24; i += 1) {
      const big = (Math.floor(s.t * 2) + i) % 5 === 0;
      circle(c, "#FFF8C9", (i * 53 + 7) % W, (i * 29 + 5) % 90, big ? 1.1 : 0.6, big ? 1 : 0.8);
    }
    circle(c, "#FFF3B0", 130, 28, 20, 0.14);
    circle(c, "#FFF3B0", 130, 28, 13, 0.22);
    circle(c, "#FFF6C9", 130, 28, 8);
    circle(c, p.sky, 134, 26, 7);
  } else {
    circle(c, "#FFE98A", 129, 23, 24, 0.16);
    circle(c, "#FFE98A", 129, 23, 16, 0.28);
    circle(c, "#FFD84D", 129, 23, 9);
    circle(c, "#FFF3A0", 126.5, 20.5, 4, 0.7);
    for (let i = 0; i < 3; i += 1) {
      const x = ((((i * 70 - s.scroll * 0.1) % 220) + 220) % 220) - 30;
      cloud(c, x, 22 + i * 18);
    }
  }
  const off = (s.scroll * 0.25) % W;
  for (const ox of [-off - W, -off, W - off]) drawFar(c, theme.scene, p, night, ox, theme);

  const grass = c.createLinearGradient(0, GROUND, 0, GROUND + 8);
  grass.addColorStop(0, lighten(p.ground, 0.25));
  grass.addColorStop(1, p.ground);
  c.fillStyle = grass;
  c.fillRect(0, GROUND, W, 7);
  const soil = c.createLinearGradient(0, GROUND + 6, 0, H);
  soil.addColorStop(0, p.dirt);
  soil.addColorStop(1, "rgba(27,18,38,0.55)");
  c.fillStyle = p.dirt;
  c.fillRect(0, GROUND + 6, W, H - GROUND - 6);
  c.fillStyle = soil;
  c.fillRect(0, GROUND + 6, W, H - GROUND - 6);
  for (let i = -1; i < 11; i += 1) {
    const x = i * 16 - (s.scroll % 16);
    circle(c, "rgba(0,0,0,0.12)", x + 3, GROUND + 1.5, 1.4);
    circle(c, "rgba(0,0,0,0.16)", x + 7, GROUND + 15, 2.4);
    circle(c, "rgba(0,0,0,0.16)", x + 14, GROUND + 27, 1.8);
  }
  for (const f of s.flecks) circle(c, f.color, f.x, f.y, 1.1, 0.9);
}

function drawPlayer(c: CanvasRenderingContext2D, s: State, theme: PixelTheme) {
  const body = !s.ground ? BODY_J : s.frame % 2 ? BODY_B : BODY;
  const colors = { h: "#3B2314", s: "#FFC9A0", k: "#111111", o: theme.color, p: "#2B2B55" };
  const x = PX;
  const y = s.py - 20 + (s.stun > 0 && Math.floor(s.t * 20) % 2 ? -2 : 0);
  if (s.stun > 0 && Math.floor(s.t * 14) % 2) return;
  c.fillStyle = "rgba(27,18,38,0.22)";
  c.beginPath();
  c.ellipse(x + 8, GROUND + 2, 8 - Math.max(0, (GROUND - s.py) * 0.04), 2, 0, 0, Math.PI * 2);
  c.fill();
  pixels(c, body, x, y, 2, colors);
  const hat = HATS[theme.hat];
  pixels(c, hat.rows, x, y, 2, hat.colors);
}

function burst(s: State, x: number, y: number, colors: string[], count: number) {
  for (let i = 0; i < count; i += 1) {
    s.parts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 110,
      vy: -30 - Math.random() * 90,
      life: 0.5 + Math.random() * 0.4,
      color: colors[i % colors.length] ?? "#fff",
    });
  }
}

function hits(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

type Props = { onWin: () => void; t: (text: string) => string; theme: PixelTheme };

export function Petualangan({ onWin, t, theme }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const jumpRef = useRef<() => void>(() => undefined);
  const hint = t("Ketuk untuk melompat");

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    prepareHd(el, c, W, H);
    const p = palette(theme.scene, theme.night);
    const colors = AMBIENT[theme.scene];
    const s: State = {
      scroll: 0, t: 0, py: GROUND, vy: 0, ground: true, stun: 0, buffer: 0, collected: 0,
      spawnIn: 70, pattern: 0, goalSpawned: false, won: false, shake: 0, ents: [], parts: [], frame: 0,
      flecks: colors ? Array.from({ length: 16 }, (_, i) => ({ x: (i * 37) % W, y: (i * 61) % GROUND, v: 14 + (i % 4) * 6, color: colors[i % colors.length] ?? "#fff" })) : [],
    };
    let raf = 0;
    let last = performance.now();
    let finished = false;

    jumpRef.current = () => {
      s.buffer = 0.14;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        event.preventDefault();
        s.buffer = 0.14;
      }
    };
    window.addEventListener("keydown", onKey);

    const spawn = () => {
      const kind = PATTERN[s.pattern % PATTERN.length] ?? "low";
      s.pattern += 1;
      if (kind === "obs") s.ents.push({ kind: "obs", x: W + 8, y: GROUND - 14, w: 14, h: 14, seed: s.pattern });
      else s.ents.push({ kind: "item", x: W + 8, y: kind === "low" ? GROUND - 18 : GROUND - 58, w: 14, h: 14, seed: s.pattern });
      s.spawnIn = 90 + ((s.pattern * 37) % 50);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.t += dt;

      // Gerak pemain
      s.buffer = Math.max(0, s.buffer - dt);
      s.stun = Math.max(0, s.stun - dt);
      if (s.buffer > 0 && s.ground && !s.won) {
        s.vy = -JUMP;
        s.ground = false;
        s.buffer = 0;
        beep("lompat");
      }
      if (!s.ground) {
        s.vy += GRAVITY * dt;
        s.py += s.vy * dt;
        if (s.py >= GROUND) {
          s.py = GROUND;
          s.vy = 0;
          s.ground = true;
        }
      } else if (s.won) {
        s.py = GROUND - Math.abs(Math.sin(s.t * 8)) * 6;
      }
      const speed = s.won ? 0 : SPEED * (s.stun > 0 ? 0.35 : 1);
      s.scroll += speed * dt;
      if (s.ground && speed > 0) s.frame = Math.floor(s.t / 0.12);

      // Munculkan rintangan, benda, hadiah
      if (!s.goalSpawned) {
        s.spawnIn -= speed * dt;
        if (s.collected >= NEED) {
          s.goalSpawned = true;
          s.ents.push({ kind: "goal", x: W + 40, y: GROUND - 28, w: 28, h: 28, seed: 0 });
        } else if (s.spawnIn <= 0) {
          spawn();
        }
      }

      const body = { x: PX + 3, y: s.py - 17, w: 10, h: 17 };
      for (const e of s.ents) {
        e.x -= speed * dt;
        if (s.won) continue;
        const box = e.kind === "obs" ? { x: e.x + 2, y: e.y + 3, w: e.w - 4, h: e.h - 3 } : { x: e.x, y: e.y, w: e.w, h: e.h };
        if (!hits(body, box)) continue;
        if (e.kind === "item") {
          e.x = -99;
          s.collected += 1;
          beep("koin");
          burst(s, e.x < 0 ? PX + 8 : e.x, s.py - 10, [theme.color, "#FFD84D", "#FFFFFF"], 10);
        } else if (e.kind === "obs" && s.stun <= 0) {
          e.x = -99;
          s.stun = 0.5;
          s.shake = 0.25;
          beep("tabrak");
          burst(s, PX + 8, s.py - 8, ["#6B5B4B", "#B8A48F", "#FFFFFF"], 8);
        } else if (e.kind === "goal") {
          s.won = true;
          beep("buka");
          burst(s, e.x + 14, e.y + 10, [theme.color, "#FFD84D", "#FF8FB8", "#5CC8FF", "#FFFFFF"], 46);
          window.setTimeout(() => {
            if (!finished) {
              finished = true;
              onWin();
            }
          }, 900);
        }
      }
      s.ents = s.ents.filter((e) => e.x > -40);

      for (const f of s.flecks) {
        f.y += f.v * dt;
        f.x -= (speed * 0.3 + 4) * dt;
        if (f.y > GROUND) f.y = 0;
        if (f.x < -2) f.x = W;
      }
      for (const q of s.parts) {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vy += 260 * dt;
        q.life -= dt;
      }
      s.parts = s.parts.filter((q) => q.life > 0);
      s.shake = Math.max(0, s.shake - dt);

      // Gambar
      c.save();
      if (s.shake > 0) c.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
      drawWorld(c, s, theme, p);
      for (const e of s.ents) {
        const bob = e.kind === "item" ? Math.round(Math.sin(s.t * 5 + e.seed) * 2) : 0;
        if (e.kind === "obs") {
          bits(c, SPRITES[theme.obstacle], e.x, e.y, 2, "#7B6A58");
        } else if (e.kind === "item") {
          bits(c, SPRITES[theme.item], e.x, e.y + bob, 2, theme.color);
        } else {
          rect(c, "#FFD84D", e.x - 4, GROUND - 3, 36, 3);
          if (Math.floor(s.t * 4) % 2) rect(c, "#FFFFFF", e.x - 2, e.y - 8, 3, 3);
          rect(c, "#FFFFFF", e.x + 30, e.y - 4 + (Math.floor(s.t * 3) % 2) * 3, 2, 2);
          bits(c, SPRITES[theme.goal], e.x, e.y + Math.round(Math.sin(s.t * 4) * 2), 4, theme.color);
        }
      }
      drawPlayer(c, s, theme);
      for (const q of s.parts) circle(c, q.color, q.x, q.y, 1.4, Math.min(1, q.life * 2.4));
      c.restore();

      // HUD: kotak progres
      for (let i = 0; i < NEED; i += 1) {
        circle(c, "#1b1226", 10 + i * 11, 10, 5.2);
        circle(c, i < s.collected ? theme.color : "#FFFFFF", 10 + i * 11, 10, 4);
      }
      if (s.t < 3 && !s.won) label(c, hint, W / 2, 40, "#FFFFFF", 8);

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);
    return () => {
      finished = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [theme, onWin, hint]);

  return (
    <div className="flex w-full flex-col items-center">
      <canvas
        ref={canvas}
        width={W * Q}
        height={H * Q}
        role="img"
        aria-label="Game petualangan"
        onPointerDown={() => jumpRef.current()}
        style={{ touchAction: "none" }}
        className="aspect-[160/192] w-full max-w-[290px] border-4 border-ink bg-paper shadow-[4px_4px_0_#111]"
      />
      <button
        type="button"
        onPointerDown={() => jumpRef.current()}
        className="mt-3 h-12 w-48 border-4 border-ink bg-sun font-bold uppercase text-ink shadow-[4px_4px_0_#111] active:translate-y-0.5"
      >
        ▲ {t("Lompat")}
      </button>
    </div>
  );
}
