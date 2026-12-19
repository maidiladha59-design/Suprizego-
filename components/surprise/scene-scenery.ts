import type { PixelTheme } from "@/lib/pixel-themes";
import { H, W, disc, glow, rect, rrect, vgrad, type Ctx } from "@/components/surprise/scene-kit";
import { settingBack } from "@/components/surprise/scene-settings";

/**
 * Hiasan latar dan efek depan per tema untuk game adegan (gaya vektor halus).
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

function tri(c: Ctx, color: string, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fill();
}

function bunting(c: Ctx, t: number, colors: readonly string[], y = 2) {
  c.strokeStyle = "rgba(26,18,38,0.75)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let x = -4; x <= W + 4; x += 4) {
    const yy = y + 2 + Math.sin(x * 0.06) * 2;
    if (x === -4) c.moveTo(x, yy);
    else c.lineTo(x, yy);
  }
  c.stroke();
  for (let i = 0; i < 11; i += 1) {
    const fx = 4 + i * 15;
    const fy = y + 2.5 + Math.sin(fx * 0.06) * 2;
    const sway = Math.sin(t * 2 + i) * 0.8;
    tri(c, colors[i % colors.length] ?? "#FFFFFF", fx, fy, fx + 8, fy, fx + 4 + sway, fy + 8);
  }
}

function lamp(c: Ctx, x: number, y: number, t: number, i: number) {
  rrect(c, "#2A1B3D", x - 0.6, y, 1.6, 44, 0.8);
  rrect(c, "#2A1B3D", x - 4, y - 4, 8.6, 4.5, 2);
  glow(c, "#FFE680", x + 0.2, y - 1, 14 + Math.sin(t * 3 + i) * 1.5, 0.55);
  disc(c, "#FFF3B0", x + 0.2, y - 1.5, 2.2);
}

export function sceneBack(c: Ctx, t: number, theme: PixelTheme, h: number) {
  if (settingBack(c, t, theme, h)) return;
  const tall = h >= 90;
  switch (theme.scene) {
    case "pesta": {
      bunting(c, t, FLAG_COLORS.pesta ?? []);
      if (tall) {
        for (let i = 0; i < 6; i += 1) {
          const bx = 14 + i * 27 + Math.sin(t * 0.9 + i) * 4;
          const by = h - ((t * 9 + i * 41) % (h + 24)) + 12;
          const col = ["#FF5C8A", "#FFD84D", "#5CC8FF", "#7CFFB2", "#CDB8FF", "#FF9A5C"][i] ?? "#FF5C8A";
          c.strokeStyle = "rgba(26,18,38,0.5)";
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(bx, by + 6);
          c.quadraticCurveTo(bx + 3, by + 11, bx - 1, by + 16);
          c.stroke();
          c.fillStyle = col;
          c.beginPath();
          c.ellipse(bx, by, 5, 6.2, 0, 0, Math.PI * 2);
          c.fill();
          c.save();
          c.globalAlpha = 0.55;
          disc(c, "#FFFFFF", bx - 1.8, by - 2.4, 1.3);
          c.restore();
        }
      }
      break;
    }
    case "merdeka": {
      bunting(c, t, FLAG_COLORS.merdeka ?? []);
      if (tall) {
        rrect(c, "#4A3A33", 138, 44, 2.6, h - 44, 1.2);
        const wave = Math.sin(t * 4) * 1.6;
        c.fillStyle = "#C8102E";
        c.beginPath();
        c.moveTo(140.6, 44);
        c.quadraticCurveTo(148, 42 + wave, 157, 44);
        c.lineTo(157, 50);
        c.quadraticCurveTo(148, 48 + wave, 140.6, 50);
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.moveTo(140.6, 50);
        c.quadraticCurveTo(148, 48 + wave, 157, 50);
        c.lineTo(157, 56);
        c.quadraticCurveTo(148, 54 + wave, 140.6, 56);
        c.fill();
      }
      break;
    }
    case "kampus": {
      if (tall) {
        c.save();
        c.globalAlpha = 0.25;
        rrect(c, "#000000", 20, h - 3, 94, 5, 2);
        c.restore();
        vgrad(c, "#F3E4B4", "#D8C58C", 20, h - 50, 92, 50);
        rect(c, "#B9A468", 20, h - 50, 92, 3);
        tri(c, "#C9B67A", 17, h - 50, 115, h - 50, 66, h - 66);
        tri(c, "#E9D8A6", 24, h - 50, 108, h - 50, 66, h - 62);
        disc(c, "#FFFFFF", 66, h - 55, 4.2);
        c.strokeStyle = "#2A1B3D";
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(66, h - 55);
        c.lineTo(66, h - 58);
        c.moveTo(66, h - 55);
        c.lineTo(68.4, h - 55);
        c.stroke();
        for (let i = 0; i < 5; i += 1) {
          const cx = 28 + i * 18;
          vgrad(c, "#FFFDF0", "#E4D7A8", cx, h - 44, 6, 40);
          rect(c, "#C9B67A", cx + 5, h - 44, 0.8, 40);
        }
        rect(c, "#B9A468", 18, h - 4, 96, 4);
        c.strokeStyle = "rgba(26,18,38,0.7)";
        c.lineWidth = 0.9;
        c.lineCap = "round";
        for (let k = 0; k < 3; k += 1) {
          const bx = ((t * 14 + k * 53) % (W + 20)) - 10;
          const by = 16 + k * 13 + Math.sin(t * 3 + k) * 2;
          const fl = Math.sin(t * 14 + k) * 1.4;
          c.beginPath();
          c.moveTo(bx - 4, by - 1 - fl);
          c.quadraticCurveTo(bx - 2, by + 1, bx, by);
          c.quadraticCurveTo(bx + 2, by + 1, bx + 4, by - 1 - fl);
          c.stroke();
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
          const top = h + 14 - bh;
          vgrad(c, "#3A2458", "#1E1033", i * 15 - 2, top, 14, bh);
          for (let k = 0; k < 3; k += 1) {
            if ((i + k) % 2 === 0) {
              glow(c, "#FFE680", i * 15 + 2.2 + k * 4, top + 5 + k * 7, 4, 0.4);
              rrect(c, "#FFE680", i * 15 + 1 + k * 4, top + 4 + k * 7, 2.4, 2.4, 0.6);
            }
          }
        }
      }
      break;
    }
    case "masjid": {
      if (tall) {
        vgrad(c, "#14302A", "#0B1A16", 28, h - 20, 70, 34);
        c.fillStyle = "#0F2822";
        c.beginPath();
        c.arc(63, h - 20, 22, Math.PI, 0);
        c.fill();
        rrect(c, "#0F2822", 58, h - 50, 10, 14, 2);
        tri(c, "#FFD84D", 61, h - 50, 65, h - 50, 63, h - 58);
        rrect(c, "#0F2822", 118, h - 58, 8, 72, 2);
        tri(c, "#0F2822", 116, h - 58, 128, h - 58, 122, h - 66);
        disc(c, "#FFD84D", 122, h - 68, 1.6);
        for (let i = 0; i < 3; i += 1) {
          if (Math.floor(t * 2 + i) % 3) {
            glow(c, "#FFE680", 42 + i * 20, h - 1, 6, 0.5);
            rrect(c, "#FFE680", 40 + i * 20, h - 3, 4, 6, 1.5);
          }
        }
      }
      break;
    }
    case "salju": {
      if (tall) {
        for (let i = 0; i < 7; i += 1) {
          const tx = i * 24 + 4;
          rrect(c, "#3A2418", tx + 8, h - 6, 4, 8, 1);
          for (let k = 0; k < 4; k += 1) {
            const w = (k + 2) * 4;
            const y0 = h - 8 - k * 7;
            tri(c, k % 2 ? "#1B6B42" : "#14502F", tx + 10 - w / 2 - 1, y0 + 8, tx + 10 + w / 2 + 1, y0 + 8, tx + 10, y0 - 3);
            tri(c, "rgba(255,255,255,0.8)", tx + 10 - w / 4, y0 + 1, tx + 10 + w / 4, y0 + 1, tx + 10, y0 - 3);
          }
          glow(c, "#FFFFFF", tx + 10, h - 34, 5, 0.5);
        }
      }
      break;
    }
    case "taman": {
      if (tall) {
        for (let i = 0; i < 6; i += 1) {
          const tx = 4 + i * 28;
          rrect(c, "#3A2418", tx + 4.5, h - 8, 3.2, 10, 1);
          disc(c, "#1C4430", tx + 6, h - 15, 11.5);
          disc(c, "#26593F", tx + 3.5, h - 18, 6.5);
        }
        for (let i = 0; i < 3; i += 1) lamp(c, 22 + i * 54, h - 40, t, i);
      } else {
        for (let i = 0; i < 14; i += 1) {
          const lit = Math.floor(t * 2 + i) % 3 !== 0;
          const lx = i * 12 + 2.5;
          const ly = 7 + Math.sin(i * 0.9) * 2;
          rect(c, "rgba(26,18,38,0.6)", lx, 3 + Math.sin(i * 0.9) * 2, 0.7, 4);
          if (lit) glow(c, "#FFE680", lx, ly + 1, 6, 0.55);
          disc(c, lit ? "#FFE680" : "#7A6A40", lx, ly + 1, 1.7);
        }
      }
      break;
    }
    default: {
      if (tall) {
        c.fillStyle = "#4C3878";
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= W; x += 4) c.lineTo(x, h - 20 - Math.abs(Math.sin(x * 0.045 + 1)) * 22);
        c.lineTo(W, h);
        c.fill();
        vgrad(c, "#3A2A5E", "#2A1B45", 0, h - 14, W, 14);
        for (let i = 0; i < 4; i += 1) {
          const hx = 20 + i * 38;
          const hy = h - ((t * 7 + i * 29) % (h - 20)) - 6;
          c.save();
          c.globalAlpha = 0.85;
          heart(c, "#FF8FB8", hx, hy, 3.4);
          c.restore();
        }
      }
    }
  }
}

function heart(c: Ctx, color: string, x: number, y: number, s: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.3);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.9);
  c.fill();
}

export function sceneFront(c: Ctx, t: number, theme: PixelTheme) {
  if (theme.weather === "hujan") {
    c.strokeStyle = "rgba(190,220,255,0.55)";
    c.lineWidth = 0.6;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 29 + t * 18) % W;
      const y = (i * 47 + t * 150) % H;
      c.moveTo(x, y);
      c.lineTo(x - 0.9, y + 5);
    }
    c.stroke();
    for (let i = 0; i < 5; i += 1) {
      const ph = (t * 1.4 + i * 0.7) % 1;
      const x = 14 + i * 32;
      const y = H - 5 - (i % 2) * 5;
      c.save();
      c.globalAlpha = 0.5 * (1 - ph);
      c.strokeStyle = "#C8E1FF";
      c.lineWidth = 0.5;
      c.beginPath();
      c.ellipse(x, y, ph * 5 + 1, ph * 1.6 + 0.4, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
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
        c.save();
        c.translate(x, y);
        c.rotate(t * 2 + i);
        rrect(c, colors[i % colors.length] ?? "#FFFFFF", -1.6, -0.9, 3.2, 1.8, 0.5);
        c.restore();
      }
      break;
    case "salju":
      for (let i = 0; i < 32; i += 1) {
        const x = (i * 31 + Math.sin(t * 0.9 + i) * 7 + W) % W;
        const y = (i * 41 + t * (14 + (i % 4) * 4)) % H;
        c.save();
        c.globalAlpha = 0.9;
        disc(c, "#FFFFFF", x, y, i % 5 === 0 ? 1.4 : 0.8);
        c.restore();
      }
      break;
    case "taman":
      for (let i = 0; i < 10; i += 1) {
        const x = (i * 41 + Math.sin(t + i * 2) * 10 + W) % W;
        const y = (i * 67 + t * 12) % H;
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(t * 2 + i) * 0.8);
        c.fillStyle = i % 2 ? "#FFB3D0" : "#FFFFFF";
        c.beginPath();
        c.ellipse(0, 0, 2.2, 1.1, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      break;
    case "kampus":
      for (let i = 0; i < 8; i += 1) {
        const ph = (t * 0.75 + i * 0.33) % 1;
        const x = (i * 23 + 11) % W;
        const y = (i * 37 + 17) % 120;
        const k = Math.sin(ph * Math.PI);
        glow(c, "#FFD84D", x, y, 2 + k * 4, 0.7 * k);
      }
      break;
    case "masjid":
    case "kota":
      for (let i = 0; i < 9; i += 1) {
        const k = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
        const x = (i * 43 + 7) % W;
        const y = (i * 29 + 5) % 90;
        glow(c, "#FFE680", x, y, 2 + k * 3, 0.5 * k + 0.2);
      }
      break;
    default:
      for (let i = 0; i < 8; i += 1) {
        const x = (i * 47 + 9 + Math.sin(t * 1.1 + i) * 5 + W) % W;
        const y = H - ((t * 16 + i * 31) % H);
        c.save();
        c.globalAlpha = 0.8;
        heart(c, "#FF8FB8", x, y, 2.4);
        c.restore();
      }
  }
}
