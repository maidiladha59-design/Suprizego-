import { W, disc, glow, rrect } from "@/components/surprise/scene-kit";

/**
 * Revision 157: isi 48 px atas (y -48..0) game Wisuda untuk rasio 2:3, dengan efek tiap game.
 * Tiap fungsi dipanggil sekali per frame; warna dasar sama dengan pita atas adegan agar menyambung.
 */
type C = CanvasRenderingContext2D;
const twinkle = (t: number, i: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.7));

/** Panggung Selamat: kain tirai pelaminan, rel lampu warna-warni, bintang berkedip, pita menjuntai. */
export function topPanggung(c: C, t: number) {
  rrect(c, "#1A0F3A", 0, -48, W, 48, 0);
  for (let i = 0; i < 14; i += 1) disc(c, `rgba(255,255,255,${twinkle(t, i) * 0.7})`, (i * 47 + 9) % W, -46 + ((i * 29) % 22), 0.8);
  rrect(c, "#7A1F3A", 0, -48, W, 9, 0);
  for (let i = 0; i < 8; i += 1) {
    disc(c, "#A82A4A", 10 + i * 20, -40, 10);
    rrect(c, "#FFD84D", 4 + i * 20, -31, 12, 1.4, 0);
  }
  const cols = ["#FF8FB8", "#5CC8FF", "#7CFFB2", "#FFD24A", "#A58CFF"];
  rrect(c, "#2A2A4A", 0, -27, W, 4, 0);
  for (let i = 0; i < 5; i += 1) {
    const x = 16 + i * 32;
    const col = cols[(i + Math.floor(t * 1.2)) % cols.length] ?? "#FFD24A";
    c.save();
    c.beginPath();
    c.moveTo(x - 2, -21);
    c.lineTo(x + 2, -21);
    c.lineTo(x + 12 * Math.sin(t * 0.9 + i), 8);
    c.lineTo(x - 12 * Math.sin(t * 0.9 + i), 8);
    c.closePath();
    c.fillStyle = "rgba(255,244,190,0.07)";
    c.fill();
    c.restore();
    rrect(c, "#3A3A5A", x - 4, -24, 8, 6, 2);
    glow(c, col, x, -17, 6, 0.8);
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 8 + i * 18;
    const len = 6 + ((i * 7) % 5) * 2 + Math.sin(t * 2 + i) * 1.5;
    rrect(c, cols[i % cols.length] ?? "#FFD24A", x + Math.sin(t * 2 + i) * 1.2, -15, 1.6, len, 0.8);
  }
}

/** Gerbang Kampus: langit pagi, matahari berputar sinar, awan geser, burung, bendera pita. */
export function topGerbang(c: C, t: number, cam: number) {
  rrect(c, "#7AC8FF", 0, -48, W, 48, 0);
  rrect(c, "#9AD6FF", 0, -20, W, 20, 0);
  glow(c, "#FFF2B0", 128, -26, 30, 0.5 + 0.1 * Math.sin(t * 2));
  c.save();
  c.translate(128, -26);
  c.rotate(t * 0.15);
  for (let i = 0; i < 8; i += 1) {
    c.rotate(Math.PI / 4);
    rrect(c, "rgba(255,244,190,0.5)", -1, -19, 2, 6, 0);
  }
  c.restore();
  disc(c, "#FFE680", 128, -26, 9);
  disc(c, "#FFF6C8", 126, -28, 4);
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 78 - cam * 0.15 + t * 3) % 230) - 40;
    const y = -40 + i * 13;
    rrect(c, "rgba(255,255,255,0.92)", cx, y + 5, 36, 8, 4);
    rrect(c, "rgba(255,255,255,0.92)", cx + 8, y, 20, 9, 4.5);
  }
  c.save();
  c.strokeStyle = "#33405A";
  c.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    const x = ((t * 16 + i * 62) % 200) - 20;
    const y = -30 + i * 9 + Math.sin(t * 2 + i) * 2;
    const f = Math.sin(t * 9 + i * 2) * 2.5;
    c.beginPath();
    c.moveTo(x - 4, y - f);
    c.lineTo(x, y);
    c.lineTo(x + 4, y - f);
    c.stroke();
  }
  c.restore();
  const flag = ["#E5487D", "#FFD84D", "#3A5CC9", "#7CFFB2"];
  rrect(c, "#FFFFFF", 0, -7, W, 1, 0);
  for (let i = 0; i < 12; i += 1) {
    const x = 6 + i * 13.5;
    const sag = Math.sin((x / W) * Math.PI) * 4;
    c.fillStyle = flag[i % flag.length] ?? "#E5487D";
    c.beginPath();
    c.moveTo(x - 3, -7 + sag);
    c.lineTo(x + 3, -7 + sag);
    c.lineTo(x + Math.sin(t * 3 + i) * 1.2, -1 + sag);
    c.closePath();
    c.fill();
  }
}

/** Perpustakaan Terakhir: balok langit-langit, jendela lengkung berbulan, burung hantu berkedip, sinar bulan. */
export function topPerpus(c: C, t: number) {
  rrect(c, "#2A1608", 0, -48, W, 48, 0);
  for (let i = 0; i < 5; i += 1) rrect(c, "#3A2414", i * 40 - 3, -48, 6, 48, 0);
  rrect(c, "#4A2E1A", 54, -46, 52, 46, 22);
  rrect(c, "#14204A", 57, -43, 46, 43, 20);
  for (let i = 0; i < 8; i += 1) disc(c, `rgba(255,255,255,${twinkle(t, i)})`, 62 + ((i * 13) % 38), -40 + ((i * 11) % 28), 0.7);
  glow(c, "#DDE8FF", 90, -30, 10, 0.6);
  disc(c, "#FFF2C0", 90, -30, 5);
  rrect(c, "#4A2E1A", 79, -46, 2, 46, 0);
  rrect(c, "#4A2E1A", 54, -22, 52, 2, 0);
  [30, 80, 130].forEach((lx) => rrect(c, "#C8A878", lx - 0.5, -48, 1, 52, 0));
  const blink = Math.sin(t * 1.3) > 0.92;
  rrect(c, "#8A6A44", 10, -20, 9, 11, 4);
  disc(c, "#FFE08A", 12.4, -16, 2);
  disc(c, "#FFE08A", 16.6, -16, 2);
  if (blink) {
    rrect(c, "#8A6A44", 10, -18.5, 9, 3, 0);
  } else {
    disc(c, "#1A1010", 12.4, -16, 0.9);
    disc(c, "#1A1010", 16.6, -16, 0.9);
  }
  c.save();
  c.beginPath();
  c.moveTo(66, 0);
  c.lineTo(94, 0);
  c.lineTo(124, 140);
  c.lineTo(36, 140);
  c.closePath();
  c.fillStyle = "rgba(190,210,255,0.045)";
  c.fill();
  c.restore();
}

/** Gulungan Ijazah: langit malam, bulan besar, bintang jatuh, lampion dan konfeti naik saat peti terbuka. */
export function topIjazah(c: C, t: number, open: number) {
  rrect(c, "#1A2A5A", 0, -48, W, 48, 0);
  for (let i = 0; i < 22; i += 1) glow(c, "#FFE8A0", (i * 37 + 5) % W, -46 + ((i * 17) % 44), i % 5 === 0 ? 2.4 : 1.3, 0.25 + twinkle(t, i) * 0.5);
  glow(c, "#FFF4D0", 130, -26, 22, 0.4);
  disc(c, "#FFF4D0", 130, -26, 12);
  disc(c, "#E8DCB0", 126, -29, 2.4);
  disc(c, "#E8DCB0", 134, -22, 3);
  disc(c, "#E8DCB0", 133, -31, 1.6);
  const k = (t % 6) / 1.3;
  if (k < 1) {
    const x = 150 - k * 120;
    const y = -44 + k * 34;
    c.save();
    c.strokeStyle = `rgba(255,255,255,${1 - k})`;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 16, y - 6);
    c.stroke();
    c.restore();
    glow(c, "#FFFFFF", x, y, 3, 0.8 * (1 - k));
  }
  if (open > 0.3) {
    const cols = ["#FF8FB8", "#FFD84D", "#5CC8FF", "#7CFFB2"];
    for (let i = 0; i < 9; i += 1) {
      const y = 140 - ((t * 16 + i * 41) % 190);
      const x = 12 + i * 17 + Math.sin(t * 1.5 + i) * 5;
      if (y > 100) continue;
      c.globalAlpha = Math.min(1, open);
      if (i % 3 === 0) {
        rrect(c, "#FF9A3D", x - 3, y - 4, 6, 8, 2);
        glow(c, "#FFD98A", x, y, 7, 0.5);
      } else rrect(c, cols[i % cols.length] ?? "#FFD84D", x, y, 2.4, 2.4, 0.4);
      c.globalAlpha = 1;
    }
  }
}

/** Piala Juara: kain tirai beledu berumbai emas, tiga lampu sorot ke piala, kilau bertambah tiap bagian bersih. */
export function topPiala(c: C, t: number, shine: number) {
  rrect(c, "#4A1428", 0, -48, W, 48, 0);
  rrect(c, "#8A1A34", 0, -48, W, 20, 0);
  for (let i = 0; i < 16; i += 1) rrect(c, i % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.12)", i * 10, -48, 5, 20, 0);
  for (let i = 0; i < 10; i += 1) {
    disc(c, "#8A1A34", 8 + i * 16, -28, 8);
    rrect(c, "#FFD24A", 4 + i * 16, -21, 8, 1.4, 0);
    rrect(c, "#FFD24A", 7.4 + i * 16, -20, 1.2, 3 + Math.sin(t * 2 + i) * 0.8, 0);
  }
  [30, 80, 130].forEach((lx, i) => {
    c.save();
    c.beginPath();
    c.moveTo(lx - 3, -14);
    c.lineTo(lx + 3, -14);
    c.lineTo(80 + 26, 70);
    c.lineTo(80 - 26, 70);
    c.closePath();
    c.fillStyle = `rgba(255,232,160,${0.05 + shine * 0.09})`;
    c.fill();
    c.restore();
    rrect(c, "#2A2A2A", lx - 5, -18, 10, 6, 2);
    glow(c, "#FFF2B0", lx, -12, 7, 0.5 + 0.2 * Math.sin(t * 3 + i));
  });
  for (let i = 0; i < 6; i += 1) {
    if (shine <= 0) break;
    const a = twinkle(t, i) * shine;
    const x = 14 + ((i * 29) % 130);
    const y = -8 - ((i * 7) % 6);
    rrect(c, `rgba(255,255,255,${a})`, x - 0.6, y - 2.4, 1.2, 4.8, 0);
    rrect(c, `rgba(255,255,255,${a})`, x - 2.4, y - 0.6, 4.8, 1.2, 0);
  }
}

/** Hari Toga: lanjutan kain atas panggung wisuda, tali spanduk, dua lampu gantung berkelip. */
/** Revision 166: warna tirai satu pola (periode 8, simetris) dipakai tirai, kain atas, dan isi atas agar tanpa patahan. */
export function drapeColor(x: number) {
  const f = (x < W / 2 ? x : W - x) % 8;
  return f === 0 ? "#6A0A1C" : f === 1 ? "#8E1028" : f === 4 ? "#D42A44" : "#B01630";
}

export function topToga(c: C, t: number, open = 1) {
  for (let x = 0; x < W; x += 1) rrect(c, drapeColor(x), x, -48, 1, 48, 0);
  if (open < 1) {
    // garis tengah tirai tertutup menyambung ke atas
    const half = Math.round(80 - 62 * open);
    rrect(c, "#1b1226", half - 1, -48, 1, 48, 0);
    rrect(c, "#FFD24A", half - 2, -48, 1, 48, 0);
    rrect(c, "#1b1226", W - half, -48, 1, 48, 0);
    rrect(c, "#FFD24A", W - half + 1, -48, 1, 48, 0);
  }
  rrect(c, "#FFD24A", 0, -48, W, 3, 0);
  rrect(c, "#C9A24A", 0, -45, W, 1, 0);
  for (let x = 0; x < W; x += 3) rrect(c, "#FFD24A", x, -44, 1, 2, 0);
  [26, 112].forEach((bx) => {
    rrect(c, "#C9A24A", bx + 3, -42, 1, open < 1 ? 42 : 54, 0);
    rrect(c, "#C9A24A", bx + 18, -42, 1, open < 1 ? 42 : 54, 0);
  });
  [55, 105].forEach((x, i) => {
    rrect(c, "#C9A24A", x - 0.5, -42, 1, 22, 0);
    rrect(c, "#3A2A12", x - 9, -20, 18, 3, 1);
    rrect(c, "#C9A24A", x - 7, -17, 14, 2, 1);
    for (let k = 0; k < 5; k += 1) {
      const fx = x - 8 + k * 4;
      const fl = 0.7 + 0.3 * Math.sin(t * 9 + k * 2 + i * 3);
      rrect(c, "#FFF2B0", fx - 0.6, -25 - fl * 2, 1.2, 4 + fl * 2, 0.6);
      glow(c, "#FFD98A", fx, -23, 4.5, 0.35 * fl);
    }
  });
  for (let i = 0; i < 6; i += 1) {
    const a = twinkle(t, i);
    rrect(c, `rgba(255,255,255,${a})`, 12 + ((i * 29) % 136), -34 + ((i * 7) % 20), 1, 1, 0);
  }
}

/** Roket Cita-Cita: langit antariksa lebih tinggi, nebula, bintang, satelit lewat, komet berkala. */
export function topRoket(c: C, t: number, sky: string) {
  rrect(c, sky, 0, -48, W, 48, 0);
  glow(c, "#6A4AC8", 40, -26, 34, 0.18);
  glow(c, "#C84A9A", 118, -14, 30, 0.14);
  for (let i = 0; i < 30; i += 1) {
    const big = i % 7 === 0;
    const a = twinkle(t, i);
    rrect(c, `rgba(255,255,255,${a})`, (i * 53 + 7) % W, -47 + ((i * 31) % 46), big ? 2 : 1, big ? 2 : 1, 0);
  }
  const sx = ((t * 9 + 40) % 220) - 30;
  const sy = -30 + Math.sin(t * 0.6) * 4;
  rrect(c, "#C8CCDA", sx - 3, sy - 1.5, 6, 3, 0.5);
  rrect(c, "#3A7AE8", sx - 9, sy - 2, 5, 4, 0);
  rrect(c, "#3A7AE8", sx + 4, sy - 2, 5, 4, 0);
  const k = (t % 7) / 1.2;
  if (k < 1) {
    const x = 20 + k * 130;
    const y = -44 + k * 38;
    c.save();
    c.strokeStyle = `rgba(255,236,170,${1 - k})`;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 18, y - 8);
    c.stroke();
    c.restore();
    glow(c, "#FFE9A0", x, y, 3.5, 0.9 * (1 - k));
  }
}

/* ---------------- Revision 159: kategori Anniversary ---------------- */

const fill = (c: C, col: string) => rrect(c, col, 0, -48, W, 48, 0);

/** Rasi Kita: pita Bima Sakti miring, bintang rapat berkedip, satelit, dua bintang jatuh bergantian. */
export function topRasi(c: C, t: number) {
  fill(c, "#0A0A22");
  c.save();
  c.translate(80, -24);
  c.rotate(-0.35);
  glow(c, "#A58CFF", -40, 0, 36, 0.16);
  glow(c, "#FF8FB8", 0, 2, 34, 0.14);
  glow(c, "#7AB2FF", 44, -2, 34, 0.14);
  c.restore();
  for (let i = 0; i < 40; i += 1) {
    const big = i % 9 === 0;
    rrect(c, `rgba(255,255,255,${twinkle(t, i) * (big ? 1 : 0.75)})`, (i * 41 + 3) % W, -47 + ((i * 23) % 46), big ? 1.8 : 1, big ? 1.8 : 1, 0);
  }
  const sx = ((t * 7 + 90) % 200) - 20;
  rrect(c, "#C8CCDA", sx, -20 + Math.sin(t) * 2, 3, 2, 0);
  glow(c, "#FFFFFF", sx + 1, -19, 2.5, 0.5);
  for (let n = 0; n < 2; n += 1) {
    const k = ((t + n * 3.2) % 6.4) / 1.1;
    if (k >= 1) continue;
    const x = (n ? 40 : 150) - (n ? -1 : 1) * k * 90;
    const y = -44 + k * 30;
    c.save();
    c.strokeStyle = `rgba(255,255,255,${1 - k})`;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (n ? -14 : 14), y - 5);
    c.stroke();
    c.restore();
  }
}

/** Kotak Cincin: untai lampu hati menjuntai berkelip, kelopak dan hati melayang naik. */
export function topCincin(c: C, t: number) {
  fill(c, "#2A0F2A");
  rrect(c, "#4A2A3A", 0, -48, W, 2, 0);
  for (let i = 0; i < 12; i += 1) {
    const x = 6 + i * 13.6;
    const sag = Math.sin((x / W) * Math.PI) * 10;
    const y = -40 + sag;
    rrect(c, "rgba(255,226,168,0.5)", x - 6, y - 0.5 - (Math.sin(((x - 6) / W) * Math.PI) - Math.sin((x / W) * Math.PI)) * 10, 13.6, 1, 0);
    const on = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3);
    glow(c, i % 2 ? "#FF8FB8" : "#FFD98A", x, y + 3, 7, 0.25 + on * 0.5);
    disc(c, i % 2 ? "#FF8FB8" : "#FFE8A0", x, y + 3, 1.8);
  }
  for (let i = 0; i < 7; i += 1) {
    const y = 8 - ((t * 9 + i * 17) % 60);
    const x = 14 + i * 21 + Math.sin(t * 1.2 + i) * 6;
    c.globalAlpha = 0.6;
    disc(c, i % 2 ? "#FF8FB8" : "#FFC6DA", x - 1, y, 1.6);
    disc(c, i % 2 ? "#FF8FB8" : "#FFC6DA", x + 1, y, 1.6);
    rrect(c, i % 2 ? "#FF8FB8" : "#FFC6DA", x - 1.6, y, 3.2, 2.6, 1);
    c.globalAlpha = 1;
  }
}

/** Rumah Kita: langit cerah, matahari, awan, pesawat berspanduk, burung terbang. */
export function topRumah(c: C, t: number) {
  fill(c, "#7AB8F0");
  rrect(c, "#9CCBF6", 0, -22, W, 22, 0);
  glow(c, "#FFF6C8", 24, -30, 22, 0.5);
  disc(c, "#FFE680", 24, -30, 8);
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 80 + t * 4) % 230) - 40;
    rrect(c, "rgba(255,255,255,0.95)", cx, -34 + i * 11, 36, 8, 4);
    rrect(c, "rgba(255,255,255,0.95)", cx + 9, -40 + i * 11, 20, 9, 4.5);
  }
  const px = ((t * 15 + 30) % 260) - 70;
  rrect(c, "#FFFFFF", px, -14, 12, 4, 2);
  rrect(c, "#E5487D", px + 9, -15, 4, 3, 1);
  rrect(c, "#C8D4E8", px + 3, -17, 5, 4, 0);
  rrect(c, "#E5487D", px - 32, -13, 28, 6, 1);
  rrect(c, "rgba(255,255,255,0.8)", px - 28, -11.5, 20, 1.6, 0);
  c.save();
  c.strokeStyle = "#33405A";
  c.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    const x = ((t * 18 + i * 55) % 210) - 20;
    const y = -38 + i * 7 + Math.sin(t * 2 + i) * 2;
    const f = Math.sin(t * 9 + i * 2) * 2;
    c.beginPath();
    c.moveTo(x - 3, y - f);
    c.lineTo(x, y);
    c.lineTo(x + 3, y - f);
    c.stroke();
  }
  c.restore();
}

/** Bianglala Berdua: bintang malam dan kembang api meletus bergantian. */
export function topBianglala(c: C, t: number) {
  fill(c, "#1A1050");
  for (let i = 0; i < 20; i += 1) rrect(c, `rgba(255,255,255,${twinkle(t, i) * 0.8})`, (i * 47 + 11) % W, -47 + ((i * 19) % 46), 1, 1, 0);
  const cols = ["#FF8FB8", "#FFD84D", "#5CC8FF", "#7CFFB2"];
  for (let n = 0; n < 3; n += 1) {
    const k = ((t + n * 1.7) % 5.1) / 2.2;
    if (k >= 1) continue;
    const cx = 30 + n * 50 + Math.sin(n * 9) * 6;
    const cy = -24 + (n % 2) * 8;
    const col = cols[(n + Math.floor((t + n * 1.7) / 5.1)) % cols.length] ?? "#FFD84D";
    if (k < 0.25) {
      rrect(c, col, cx - 0.5, cy + 30 - k * 4 * 30, 1, 4, 0);
      continue;
    }
    const e = (k - 0.25) / 0.75;
    for (let j = 0; j < 12; j += 1) {
      const a = (j / 12) * Math.PI * 2;
      const r = 4 + e * 16;
      c.globalAlpha = 1 - e;
      rrect(c, col, cx + Math.cos(a) * r - 0.7, cy + Math.sin(a) * r + e * 5 - 0.7, 1.4, 1.4, 0);
    }
    c.globalAlpha = 1;
    glow(c, col, cx, cy, 12 * (1 - e), 0.4 * (1 - e));
  }
}

/** Piknik Senja: awan senja jingga, kawanan burung berbaris V, layangan melayang. */
export function topPiknik(c: C, t: number) {
  fill(c, "#FF9A7A");
  rrect(c, "#FFAE88", 0, -20, W, 20, 0);
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 85 + t * 3) % 230) - 40;
    rrect(c, "rgba(255,226,200,0.85)", cx, -30 + i * 9, 44, 6, 3);
    rrect(c, "rgba(255,214,190,0.8)", cx + 10, -35 + i * 9, 22, 7, 3.5);
  }
  c.save();
  c.strokeStyle = "#5A2A3A";
  c.lineWidth = 1;
  for (let i = 0; i < 7; i += 1) {
    const row = Math.floor((i + 1) / 2);
    const side = i % 2 ? 1 : -1;
    const x = ((t * 14) % 220) - 30 + side * row * 8;
    const y = -30 + row * 5 + Math.sin(t * 2 + i) * 1.5;
    const f = Math.sin(t * 8 + i) * 2;
    c.beginPath();
    c.moveTo(x - 3.5, y - f);
    c.lineTo(x, y);
    c.lineTo(x + 3.5, y - f);
    c.stroke();
  }
  const kx = 128 + Math.sin(t * 0.9) * 6;
  const ky = -26 + Math.sin(t * 1.2) * 4;
  c.strokeStyle = "rgba(90,42,58,0.7)";
  c.beginPath();
  c.moveTo(kx, ky + 5);
  c.quadraticCurveTo(kx - 8, ky + 22, kx + 6, ky + 44);
  c.stroke();
  c.restore();
  c.fillStyle = "#E5487D";
  c.beginPath();
  c.moveTo(kx, ky - 6);
  c.lineTo(kx + 5, ky);
  c.lineTo(kx, ky + 6);
  c.lineTo(kx - 5, ky);
  c.closePath();
  c.fill();
}

/** Mercusuar Senja: langit atas mengikuti pr (0 senja, 1 malam), bintang muncul, bulan sabit, camar lewat. */
export function topMercusuar(c: C, t: number, color: string, pr: number) {
  fill(c, color);
  for (let i = 0; i < 24; i += 1) {
    if (i / 24 > pr) break;
    rrect(c, `rgba(255,255,255,${twinkle(t, i) * 0.9})`, (i * 43 + 5) % W, -47 + ((i * 17) % 46), 1, 1, 0);
  }
  c.globalAlpha = 0.4 + 0.6 * pr;
  disc(c, "#FFF2C0", 124, -26, 7);
  disc(c, color, 127, -28, 6);
  c.globalAlpha = 1;
  c.save();
  c.strokeStyle = pr > 0.5 ? "#8A93B8" : "#4A3A5A";
  c.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    const x = ((t * 12 + i * 70) % 220) - 30;
    const y = -22 + i * 6 + Math.sin(t * 2 + i) * 1.5;
    const f = Math.sin(t * 7 + i) * 2;
    c.beginPath();
    c.moveTo(x - 4, y - f);
    c.quadraticCurveTo(x - 2, y - f - 2, x, y);
    c.quadraticCurveTo(x + 2, y - f - 2, x + 4, y - f);
    c.stroke();
  }
  c.restore();
}

/** Toples Kenangan (kelereng): gelembung cahaya warna tema melayang pelan dan pita kertas warna-warni. */
export function topKelereng(c: C, t: number, color: string) {
  fill(c, color);
  for (let i = 0; i < 9; i += 1) {
    const x = 10 + i * 18 + Math.sin(t * 0.7 + i * 2) * 5;
    const y = -8 - ((i * 13 + t * 5) % 40);
    c.globalAlpha = 0.35;
    disc(c, "#FFFFFF", x, y, 4 + (i % 3) * 1.5);
    c.globalAlpha = 0.8;
    disc(c, "#FFFFFF", x - 1.2, y - 1.4, 0.9);
    c.globalAlpha = 1;
  }
  const cols = ["#FF8FB8", "#FFD84D", "#5CC8FF", "#7CFFB2", "#A58CFF"];
  for (let i = 0; i < 10; i += 1) {
    const x = 8 + i * 16;
    const len = 8 + ((i * 5) % 9);
    rrect(c, cols[i % cols.length] ?? "#FFD84D", x + Math.sin(t * 2 + i) * 1.5, -48, 1.8, len + Math.sin(t * 3 + i) * 2, 0.9);
  }
}

/* ---------------- Revision 160: kategori Minta Maaf ---------------- */

const clip = (c: C) => {
  c.beginPath();
  c.rect(0, -48, W, 48);
  c.clip();
};

/** Hujan Reda: awan gelap dan hujan memudar seiring pr, pelangi terbentuk di atas. */
export function topAwan(c: C, t: number, color: string, pr: number) {
  fill(c, color);
  c.save();
  clip(c);
  const rb = ["#FF5C5C", "#FF9A4A", "#FFE04A", "#6AD88A", "#5CB8FF", "#8A7CFF"];
  rb.forEach((col, i) => {
    c.globalAlpha = Math.max(0, pr - 0.25) * 0.85;
    c.strokeStyle = col;
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(80, 54, 80 - i * 2.2, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
  });
  c.globalAlpha = 1;
  c.restore();
  for (let i = 0; i < 6; i += 1) {
    const x = ((i * 34 + t * 5) % 200) - 20;
    c.globalAlpha = 1 - pr * 0.8;
    disc(c, "#4A5472", x, -34 + (i % 3) * 8, 11);
    disc(c, "#58628A", x + 10, -38 + (i % 2) * 8, 9);
    c.globalAlpha = 1;
  }
  c.save();
  clip(c);
  c.strokeStyle = `rgba(180,210,255,${0.5 * (1 - pr)})`;
  c.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 13 + 4) % W;
    const y = -48 + ((t * 70 + i * 23) % 52);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 1.5, y + 5);
    c.stroke();
  }
  c.restore();
}

/** Mangkuk Emas: balok kayu, tiga lampion kertas berkelip, serbuk emas naik. */
export function topMangkuk(c: C, t: number) {
  fill(c, "#3A2418");
  rrect(c, "#2A1810", 0, -48, W, 7, 0);
  rrect(c, "#5A3A26", 0, -41, W, 2, 0);
  [34, 80, 126].forEach((x, i) => {
    const sw = Math.sin(t * 1.1 + i * 2) * 1.5;
    rrect(c, "#C8A878", x - 0.5, -41, 1, 12 + i * 2, 0);
    const y = -27 + i * 2;
    glow(c, "#FFC870", x + sw, y + 5, 14, 0.35 + 0.1 * Math.sin(t * 5 + i));
    rrect(c, "#E5487D", x - 6 + sw, y, 12, 10, 4);
    rrect(c, "#FFD24A", x - 6 + sw, y, 12, 1.6, 0);
    rrect(c, "#FFD24A", x - 6 + sw, y + 8.4, 12, 1.6, 0);
  });
  for (let i = 0; i < 9; i += 1) {
    const y = 4 - ((t * 7 + i * 13) % 52);
    c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + i);
    rrect(c, "#FFD24A", 8 + i * 17 + Math.sin(t + i) * 3, y, 1.4, 1.4, 0);
    c.globalAlpha = 1;
  }
}

/** Beruang Bertambal: mobil bayi bintang-bulan-awan berayun, hati kecil melayang. */
export function topBeruang(c: C, t: number) {
  fill(c, "#FFE9F2");
  rrect(c, "#FFC6DA", 0, -48, W, 3, 0);
  rrect(c, "#E5487D", 30, -40, 100, 2, 1);
  const items = [
    { x: 42, len: 14, col: "#FFD84D" },
    { x: 80, len: 22, col: "#B9A8FF" },
    { x: 118, len: 12, col: "#FFFFFF" },
  ];
  items.forEach((it, i) => {
    const sw = Math.sin(t * 1.4 + i * 1.8) * 3;
    rrect(c, "#C8A8B8", it.x, -38, 0.8, it.len, 0);
    const y = -38 + it.len;
    if (i === 0) disc(c, it.col, it.x + sw, y + 4, 4.5);
    else if (i === 1) {
      disc(c, it.col, it.x + sw, y + 4, 5);
      disc(c, "#FFE9F2", it.x + sw + 2.5, y + 2.5, 4.2);
    } else {
      rrect(c, it.col, it.x - 6 + sw, y + 1, 12, 6, 3);
      rrect(c, it.col, it.x - 3 + sw, y - 2, 8, 6, 3);
    }
  });
  for (let i = 0; i < 6; i += 1) {
    const y = 4 - ((t * 6 + i * 11) % 50);
    const x = 14 + i * 26 + Math.sin(t + i) * 4;
    c.globalAlpha = 0.7;
    disc(c, "#FF8FB8", x - 1, y, 1.6);
    disc(c, "#FF8FB8", x + 1, y, 1.6);
    rrect(c, "#FF8FB8", x - 1.7, y, 3.4, 2.6, 1);
    c.globalAlpha = 1;
  }
}

/** Payung Bersama: awan badai gelap, kilat berkala menerangi, hujan miring. */
export function topPayung(c: C, t: number) {
  fill(c, "#5A6A8A");
  for (let i = 0; i < 7; i += 1) disc(c, "#44526F", 12 + i * 24, -38 + (i % 2) * 9, 13);
  for (let i = 0; i < 6; i += 1) disc(c, "#505E7E", 22 + i * 26, -28 + (i % 3) * 5, 11);
  const k = (t % 6) / 0.5;
  if (k < 1) {
    const flick = k < 0.3 || (k > 0.5 && k < 0.7);
    if (flick) {
      c.globalAlpha = 0.28;
      fill(c, "#FFFFFF");
      c.globalAlpha = 1;
      c.save();
      c.strokeStyle = "#FFF8C0";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(104, -34);
      c.lineTo(98, -22);
      c.lineTo(104, -20);
      c.lineTo(96, -4);
      c.stroke();
      c.restore();
    }
  }
  c.save();
  clip(c);
  c.strokeStyle = "rgba(200,220,255,0.55)";
  c.lineWidth = 1;
  for (let i = 0; i < 16; i += 1) {
    const x = ((i * 11 + 3) % W) + ((t * 30 + i * 9) % 12);
    const y = -48 + ((t * 90 + i * 19) % 54);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 3, y + 6);
    c.stroke();
  }
  c.restore();
}

/** Perahu Kertas: langit senja gelap berbintang, lampion kertas naik, kelelawar lewat. */
export function topPerahu(c: C, t: number) {
  fill(c, "#2B3A8C");
  for (let i = 0; i < 26; i += 1) rrect(c, `rgba(255,255,255,${twinkle(t, i) * 0.85})`, (i * 37 + 9) % W, -47 + ((i * 19) % 44), i % 8 === 0 ? 2 : 1, i % 8 === 0 ? 2 : 1, 0);
  for (let i = 0; i < 4; i += 1) {
    const y = 6 - ((t * 7 + i * 19) % 60);
    const x = 24 + i * 38 + Math.sin(t * 0.8 + i) * 5;
    glow(c, "#FFC870", x, y, 8, 0.4);
    rrect(c, "#FF9A5C", x - 3, y - 4, 6, 8, 2);
    rrect(c, "#FFE08A", x - 3, y - 4, 6, 1.4, 0);
  }
  const bx = ((t * 20 + 50) % 220) - 30;
  const f = Math.sin(t * 12) * 2.5;
  c.save();
  c.strokeStyle = "#14102E";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(bx - 5, -22 - f);
  c.quadraticCurveTo(bx - 2, -26, bx, -22);
  c.quadraticCurveTo(bx + 2, -26, bx + 5, -22 - f);
  c.stroke();
  c.restore();
}

/** Jembatan Damai: awan senja berpinggir emas, burung pulang, untai lampion menyala. */
export function topJembatan(c: C, t: number) {
  fill(c, "#FFB3A0");
  rrect(c, "#FFC2A6", 0, -18, W, 18, 0);
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 80 + t * 3) % 230) - 40;
    rrect(c, "rgba(255,230,190,0.9)", cx, -30 + i * 8, 40, 7, 3.5);
    rrect(c, "rgba(255,244,214,0.9)", cx + 9, -35 + i * 8, 20, 8, 4);
  }
  c.save();
  c.strokeStyle = "#7A3A4A";
  c.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const x = ((t * 13 + i * 50) % 210) - 25;
    const y = -36 + i * 4 + Math.sin(t * 2 + i) * 1.5;
    const f = Math.sin(t * 8 + i) * 2;
    c.beginPath();
    c.moveTo(x - 3, y - f);
    c.lineTo(x, y);
    c.lineTo(x + 3, y - f);
    c.stroke();
  }
  c.restore();
  rrect(c, "#7A4A3A", 0, -44, W, 1.2, 0);
  for (let i = 0; i < 7; i += 1) {
    const x = 11 + i * 23;
    const sw = Math.sin(t * 1.5 + i) * 1.2;
    rrect(c, "#7A4A3A", x, -44, 0.8, 5, 0);
    glow(c, "#FFC060", x + sw, -30, 8, 0.4 + 0.15 * Math.sin(t * 4 + i));
    rrect(c, i % 2 ? "#E5487D" : "#FF9A3D", x - 4 + sw, -39, 8, 10, 3);
    rrect(c, "#FFE08A", x - 4 + sw, -39, 8, 1.4, 0);
  }
}

/** Bunga Layu: langit mengikuti tahap tanam, matahari berkilau, kupu-kupu dan burung. */
export function topSiram(c: C, t: number, color: string) {
  fill(c, color);
  glow(c, "#FFF4C0", 132, -26, 26, 0.45);
  disc(c, "#FFE680", 132, -26, 8);
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 80 + t * 4) % 230) - 40;
    rrect(c, "rgba(255,255,255,0.9)", cx, -32 + i * 10, 36, 8, 4);
    rrect(c, "rgba(255,255,255,0.9)", cx + 9, -38 + i * 10, 20, 9, 4.5);
  }
  for (let i = 0; i < 2; i += 1) {
    const x = 40 + i * 60 + Math.sin(t * 1.3 + i * 3) * 18;
    const y = -12 + Math.sin(t * 2.1 + i) * 5;
    const f = Math.abs(Math.sin(t * 10 + i)) * 3;
    rrect(c, i ? "#FF8FB8" : "#FFD84D", x - 3.5, y - f, 3, 3 + f * 0.4, 1);
    rrect(c, i ? "#FF8FB8" : "#FFD84D", x + 0.5, y - f, 3, 3 + f * 0.4, 1);
    rrect(c, "#3A2A2A", x - 0.4, y, 0.8, 3, 0);
  }
}
