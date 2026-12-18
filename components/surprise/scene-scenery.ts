import type { PixelTheme } from "@/lib/pixel-themes";
import { H, W, disc, rect, type Ctx } from "@/components/surprise/scene-kit";

/**
 * Hiasan latar dan efek depan per tema untuk game adegan.
 * sceneBack: digambar tepat setelah langit. sceneFront: digambar paling akhir (hujan, salju, konfeti).
 */
const FLAG_COLORS: Record<string, readonly string[]> = {
  pesta: ["#FF5C8A", "#FFD84D", "#5CC8FF", "#7CFFB2"],
  kampus: ["#2B3A8A", "#FFD84D", "#FFFFFF", "#3A5CC9"],
  merdeka: ["#C8102E", "#FFFFFF"],
};

/** Tema yang memakai bunting di bagian atas (game dengan langit sempit tidak menaruh hiasan lain di sana). */
export function hasBunting(theme: PixelTheme) {
  return theme.scene === "pesta" || theme.scene === "merdeka" || theme.scene === "kampus";
}

function bunting(c: Ctx, t: number, colors: readonly string[], y = 2) {
  for (let x = -4; x < W + 8; x += 1) rect(c, "#111111", x, y + Math.sin(x * 0.06) * 2 + 2, 1, 1);
  for (let i = 0; i < 11; i += 1) {
    const fx = 4 + i * 15;
    const fy = y + Math.sin(fx * 0.06) * 2 + 3;
    const sway = Math.sin(t * 2 + i) > 0.6 ? 1 : 0;
    rect(c, colors[i % colors.length] ?? "#FFFFFF", fx, fy, 7, 4);
    rect(c, colors[i % colors.length] ?? "#FFFFFF", fx + 1, fy + 4, 5, 2 + sway);
    rect(c, colors[i % colors.length] ?? "#FFFFFF", fx + 2, fy + 6, 3, 1);
  }
}

export function sceneBack(c: Ctx, t: number, theme: PixelTheme, h: number) {
  const tall = h >= 90;
  switch (theme.scene) {
    case "pesta": {
      bunting(c, t, FLAG_COLORS.pesta ?? []);
      if (tall) {
        for (let i = 0; i < 6; i += 1) {
          const bx = 14 + i * 27 + Math.sin(t * 0.9 + i) * 4;
          const by = h - ((t * 9 + i * 41) % (h + 24)) + 12;
          const col = ["#FF5C8A", "#FFD84D", "#5CC8FF", "#7CFFB2", "#CDB8FF", "#FF9A5C"][i] ?? "#FF5C8A";
          disc(c, col, bx, by, 5);
          rect(c, "#FFFFFF", bx - 2, by - 3, 2, 2);
          rect(c, "#111111", bx, by + 5, 1, 9);
        }
      }
      break;
    }
    case "merdeka": {
      bunting(c, t, FLAG_COLORS.merdeka ?? []);
      if (tall) {
        rect(c, "#111111", 138, 44, 3, h - 44);
        const wave = Math.sin(t * 4) * 2;
        rect(c, "#C8102E", 141, 44, 16 + wave, 6);
        rect(c, "#FFFFFF", 141, 50, 16 + wave, 6);
      }
      break;
    }
    case "kampus": {
      if (tall) {
        rect(c, "#111111", 18, h - 52, 96, 52);
        rect(c, "#E9D8A6", 20, h - 50, 92, 50);
        rect(c, "#C9B67A", 20, h - 50, 92, 5);
        rect(c, "#111111", 60, h - 64, 12, 14);
        rect(c, "#E9D8A6", 61, h - 63, 10, 12);
        disc(c, "#FFFFFF", 66, h - 57, 4);
        rect(c, "#111111", 66, h - 60, 1, 3);
        rect(c, "#111111", 66, h - 57, 3, 1);
        for (let i = 0; i < 5; i += 1) {
          rect(c, "#FFF8E0", 28 + i * 18, h - 44, 6, 40);
          rect(c, "#C9B67A", 33 + i * 18, h - 44, 1, 40);
        }
        rect(c, "#111111", 20, h - 4, 92, 4);
        for (let k = 0; k < 3; k += 1) {
          const bx = ((t * 14 + k * 53) % (W + 20)) - 10;
          const by = 16 + k * 13 + Math.sin(t * 3 + k) * 2;
          rect(c, "#111111", bx, by, 4, 1);
          rect(c, "#111111", bx + 4, by - 1, 4, 1);
        }
      } else {
        bunting(c, t, FLAG_COLORS.kampus ?? []);
      }
      break;
    }
    case "kota": {
      if (tall) {
        for (let i = 0; i < 11; i += 1) {
          const bh = 16 + ((i * 31) % 28);
          rect(c, "#2A1840", i * 15 - 2, h + 14 - bh, 14, bh);
          for (let k = 0; k < 3; k += 1) if ((i + k) % 2 === 0) rect(c, "#FFE680", i * 15 + 1 + k * 4, h + 14 - bh + 4 + k * 7, 2, 2);
        }
      }
      break;
    }
    case "masjid": {
      if (tall) {
        rect(c, "#0B1A16", 28, h - 20, 70, 34);
        disc(c, "#0B1A16", 63, h - 22, 22);
        rect(c, "#0B1A16", 58, h - 50, 10, 12);
        rect(c, "#FFD84D", 62, h - 58, 2, 8);
        rect(c, "#0B1A16", 118, h - 58, 8, 72);
        rect(c, "#0B1A16", 116, h - 64, 12, 8);
        rect(c, "#FFD84D", 121, h - 72, 2, 8);
        for (let i = 0; i < 3; i += 1) if (Math.floor(t * 2 + i) % 3) rect(c, "#FFE680", 40 + i * 20, h - 2, 4, 5);
      }
      break;
    }
    case "salju": {
      if (tall) {
        for (let i = 0; i < 7; i += 1) {
          const tx = i * 24 + 4;
          rect(c, "#0E3F26", tx + 8, h - 6, 4, 8);
          for (let k = 0; k < 4; k += 1) rect(c, k % 2 ? "#17603A" : "#0E3F26", tx + 10 - (k + 2) * 2, h - 8 - k * 7, (k + 2) * 4, 8);
          rect(c, "#FFFFFF", tx + 9, h - 34, 2, 2);
        }
      }
      break;
    }
    case "taman": {
      if (tall) {
        for (let i = 0; i < 3; i += 1) {
          const lx = 22 + i * 54;
          rect(c, "#111111", lx, h - 40, 3, 44);
          rect(c, "#2A1B3D", lx - 3, h - 44, 9, 5);
          disc(c, "rgba(255,230,128,0.32)", lx + 1, h - 40, 10 + Math.sin(t * 3 + i) * 1.5);
          rect(c, "#FFE680", lx - 1, h - 42, 5, 4);
        }
        for (let i = 0; i < 6; i += 1) {
          const tx = 4 + i * 28;
          disc(c, "#1F4A32", tx + 6, h - 14, 11);
          rect(c, "#3A2418", tx + 5, h - 6, 3, 8);
        }
      } else {
        for (let i = 0; i < 14; i += 1) {
          const lit = Math.floor(t * 2 + i) % 3 !== 0;
          rect(c, "#111111", i * 12 + 2, 5 + Math.sin(i * 0.9) * 2, 1, 2);
          rect(c, lit ? "#FFE680" : "#7A6A40", i * 12 + 1, 7 + Math.sin(i * 0.9) * 2, 3, 3);
        }
      }
      break;
    }
    default: {
      if (tall) {
        rect(c, "#3A2A5E", 0, h - 40, W, 40);
        for (let x = 0; x < W; x += 2) rect(c, "#4C3878", x, h - 28 - Math.abs(Math.sin(x * 0.045 + 1)) * 26, 2, 40);
        for (let i = 0; i < 4; i += 1) {
          const hx = 20 + i * 38;
          const hy = h - ((t * 7 + i * 29) % (h - 20)) - 6;
          rect(c, "#FF8FB8", hx, hy, 3, 2);
          rect(c, "#FF8FB8", hx + 3, hy, 3, 2);
          rect(c, "#FF8FB8", hx + 1, hy + 2, 4, 2);
          rect(c, "#FF8FB8", hx + 2, hy + 4, 2, 1);
        }
      }
    }
  }
}

export function sceneFront(c: Ctx, t: number, theme: PixelTheme) {
  if (theme.weather === "hujan") {
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 29 + t * 18) % W;
      const y = (i * 47 + t * 150) % H;
      rect(c, "rgba(170,205,255,0.55)", x, y, 1, 4);
    }
    for (let i = 0; i < 5; i += 1) {
      const ph = (t * 1.4 + i * 0.7) % 1;
      const x = 14 + i * 32;
      const y = H - 5 - (i % 2) * 5;
      rect(c, "rgba(200,225,255,0.5)", x - ph * 4, y, ph * 8 + 1, 1);
    }
    return;
  }
  switch (theme.scene) {
    case "pesta":
    case "merdeka":
      for (let i = 0; i < 16; i += 1) {
        const x = (i * 37 + Math.sin(t * 1.3 + i) * 6 + W) % W;
        const y = (i * 53 + t * 22) % H;
        const colors = theme.scene === "merdeka" ? ["#C8102E", "#FFFFFF"] : ["#FF5C8A", "#FFD84D", "#5CC8FF", "#7CFFB2"];
        rect(c, colors[i % colors.length] ?? "#FFFFFF", x, y, 2, 2);
      }
      break;
    case "salju":
      for (let i = 0; i < 32; i += 1) {
        const x = (i * 31 + Math.sin(t * 0.9 + i) * 7 + W) % W;
        const y = (i * 41 + t * (14 + (i % 4) * 4)) % H;
        rect(c, "#FFFFFF", x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      }
      break;
    case "taman":
      for (let i = 0; i < 10; i += 1) {
        const x = (i * 41 + Math.sin(t + i * 2) * 10 + W) % W;
        const y = (i * 67 + t * 12) % H;
        rect(c, i % 2 ? "#FFB3D0" : "#FFFFFF", x, y, 2, 1);
        rect(c, i % 2 ? "#FFB3D0" : "#FFFFFF", x + 1, y + 1, 2, 1);
      }
      break;
    case "kampus":
      for (let i = 0; i < 8; i += 1) {
        if (Math.floor(t * 3 + i * 1.3) % 4 === 0) {
          const x = (i * 23 + 11) % W;
          const y = (i * 37 + 17) % 120;
          rect(c, "#FFD84D", x, y, 1, 3);
          rect(c, "#FFD84D", x - 1, y + 1, 3, 1);
        }
      }
      break;
    case "masjid":
    case "kota":
      for (let i = 0; i < 9; i += 1) {
        if (Math.floor(t * 2.4 + i * 1.7) % 3) {
          const x = (i * 43 + 7) % W;
          const y = (i * 29 + 5) % 90;
          rect(c, "#FFE680", x, y, 1, 1);
        }
      }
      break;
    default:
      for (let i = 0; i < 8; i += 1) {
        const x = (i * 47 + 9 + Math.sin(t * 1.1 + i) * 5 + W) % W;
        const y = H - ((t * 16 + i * 31) % H);
        rect(c, "#FF8FB8", x, y, 2, 2);
        rect(c, "#FF8FB8", x + 2, y, 2, 2);
      }
  }
}
