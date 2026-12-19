import { W, bands, disc, glow, rrect } from "@/components/surprise/scene-kit";

/**
 * Revision 162: isi 48 px atas (y -48..0) kategori Kenangan. Warna paling bawah sama dengan warna
 * pertama latar tiap game agar menyambung tanpa garis.
 */
type C = CanvasRenderingContext2D;
const tw = (t: number, i: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.7));

function line(c: C, col: string, w: number, pts: [number, number][]) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.restore();
}

function heart(c: C, col: string, x: number, y: number, s: number) {
  disc(c, col, x - s * 0.5, y - s * 0.25, s * 0.55);
  disc(c, col, x + s * 0.5, y - s * 0.25, s * 0.55);
  c.save();
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - s * 1.02, y - s * 0.05);
  c.lineTo(x + s * 1.02, y - s * 0.05);
  c.lineTo(x, y + s * 1.05);
  c.closePath();
  c.fill();
  c.restore();
}

function cloud(c: C, x: number, y: number, s: number, col = "#FFFFFF") {
  disc(c, col, x, y, 5 * s);
  disc(c, col, x + 6 * s, y - 3 * s, 6.5 * s);
  disc(c, col, x + 13 * s, y, 5 * s);
  rrect(c, col, x - 3 * s, y, 20 * s, 5 * s, 2 * s);
}

function bird(c: C, x: number, y: number, f: number, col = "#1B1226") {
  line(c, col, 1, [[x - 4, y - f], [x, y], [x + 4, y - f]]);
}

function stars(c: C, t: number, n: number, col = "#FFF4E0") {
  for (let i = 0; i < n; i += 1) glow(c, col, (i * 37 + 9) % W, -46 + ((i * 19) % 42), i % 6 === 0 ? 3 : 1.6, 0.3 + 0.5 * tw(t, i));
}

/** Kotak di Loteng: kasau kayu, bohlam gantung berayun, jaring laba-laba, debu di berkas bulan. */
export function topLoteng(c: C, t: number) {
  bands(c, ["#150C06", "#22140B", "#311C0F"], -48, 48);
  for (let i = 0; i < 11; i += 1) rrect(c, "rgba(26,14,6,0.3)", i * 15, -48, 1.4, 48, 0);
  c.save();
  c.fillStyle = "#1A0F08";
  c.beginPath();
  c.moveTo(0, -48);
  c.lineTo(160, -48);
  c.lineTo(160, -40);
  c.lineTo(80, -6);
  c.lineTo(0, -40);
  c.closePath();
  c.fill();
  c.restore();
  line(c, "#5A3A20", 3, [[0, -40], [80, -6]]);
  line(c, "#5A3A20", 3, [[160, -40], [80, -6]]);
  rrect(c, "#4A2E18", 0, -34, W, 3, 0);
  const lx = 50 + Math.sin(t * 0.8) * 2.5;
  line(c, "#C9A878", 1, [[50, -32], [lx, -18]]);
  rrect(c, "#8A8A92", lx - 2.5, -19, 5, 4, 1);
  glow(c, "#FFD98A", lx, -12, 16, 0.32 + 0.06 * Math.sin(t * 5));
  disc(c, "#FFF2B0", lx, -12, 3.2);
  line(c, "rgba(255,255,255,0.35)", 0.7, [[0, -48], [12, -40], [0, -30]]);
  line(c, "rgba(255,255,255,0.35)", 0.7, [[0, -40], [10, -42]]);
  for (let i = 0; i < 10; i += 1) {
    const x = 100 + ((i * 13 + t * 2) % 50);
    const y = -44 + ((i * 17 + t * 1.2) % 42);
    c.fillStyle = `rgba(255,236,160,${0.2 + 0.4 * tw(t, i)})`;
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

/** Bola Salju: langit malam bertabur bintang, tirai aurora tipis, salju turun menerus. */
export function topSalju(c: C, t: number) {
  bands(c, ["#060C20", "#0A1230", "#0E1A3A"], -48, 48);
  stars(c, t, 26);
  for (let k = 0; k < 3; k += 1) {
    c.save();
    c.globalAlpha = 0.1 + 0.04 * Math.sin(t * 0.7 + k);
    c.fillStyle = k % 2 ? "#7CFFC8" : "#9AB8FF";
    c.beginPath();
    c.moveTo(0, -30 + k * 6);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, -30 + k * 6 + Math.sin(x * 0.05 + t * 0.6 + k) * 6);
    c.lineTo(W, -8);
    c.lineTo(0, -8);
    c.closePath();
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 47 + 5 + Math.sin(t * 0.9 + i) * 4 + W) % W;
    const y = -48 + ((t * (6 + (i % 4) * 2) + i * 19) % 48);
    c.fillStyle = `rgba(255,255,255,${0.55 + 0.4 * (i % 3) / 2})`;
    c.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }
}

/** Taman Ibu: langit cerah makin tinggi, matahari berkilau, awan berjalan, kupu-kupu dan burung. */
export function topTamanIbu(c: C, t: number) {
  bands(c, ["#6CB8F2", "#83C6F8", "#9AD4FF"], -48, 48);
  glow(c, "#FFF4B0", 132, -28, 24, 0.4);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + t * 0.35;
    line(c, "rgba(255,244,170,0.7)", 1.3, [[132 + Math.cos(a) * 9, -28 + Math.sin(a) * 9], [132 + Math.cos(a) * 13, -28 + Math.sin(a) * 13]]);
  }
  disc(c, "#FFE98A", 132, -28, 7);
  cloud(c, ((t * 4 + 12) % (W + 50)) - 25, -32, 1);
  cloud(c, ((t * 2.5 + 90) % (W + 50)) - 25, -14, 0.75);
  for (let i = 0; i < 2; i += 1) bird(c, ((t * 12 + i * 50) % (W + 30)) - 15, -40 + i * 8 + Math.sin(t * 2 + i) * 2, Math.sin(t * 9 + i) * 2);
  for (let i = 0; i < 3; i += 1) {
    const x = 30 + i * 45 + Math.sin(t * 0.9 + i * 2) * 10;
    const y = -12 + Math.cos(t * 1.3 + i) * 5;
    const f = Math.abs(Math.sin(t * 10 + i)) * 2.5 + 0.5;
    const col = ["#FF8FB8", "#FFD24A", "#C8A0FF"][i] ?? "#FF8FB8";
    rrect(c, col, x - f * 2, y - 2, f * 2, 4, 1.5);
    rrect(c, col, x + 0.5, y - 2, f * 2, 4, 1.5);
    rrect(c, "#1B1226", x - 0.5, y - 1, 1, 3, 0);
  }
}

/** Papan Tulis Guru: dinding kelas, lampu neon berkedip, jam dinding, untai huruf. */
export function topKapur(c: C, t: number) {
  bands(c, ["#C8B48A", "#D9C79C", "#E8D8B0"], -48, 48);
  rrect(c, "#B89868", 0, -48, W, 5, 0);
  const fl = Math.sin(t * 17) > 0.96 ? 0.55 : 1;
  rrect(c, "#8A8A92", 40, -43, 80, 4, 1);
  rrect(c, `rgba(255,252,224,${fl})`, 42, -39, 76, 4, 1);
  glow(c, "#FFFBE0", 80, -33, 36, 0.18 * fl);
  disc(c, "#1B1226", 20, -22, 10);
  disc(c, "#FFF4E0", 20, -22, 8.4);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    rrect(c, "#1B1226", 20 + Math.sin(a) * 7 - 0.5, -22 - Math.cos(a) * 7 - 0.5, 1, 1, 0);
  }
  const ma = (Math.floor(t / 6) % 12) * (Math.PI / 6);
  line(c, "#1B1226", 1.2, [[20, -22], [20 + Math.sin(ma) * 7, -22 - Math.cos(ma) * 7]]);
  line(c, "#1B1226", 1.4, [[20, -22], [20 - 1.5, -29]]);
  line(c, "#6B5B4B", 1, Array.from({ length: 13 }, (_, i) => [50 + (i * 100) / 12, -20 + 4 * Math.sin((Math.PI * i) / 12)] as [number, number]));
  const letters = "ABCDEFG";
  const cols = ["#FF8FB8", "#5CC8FF", "#FFD24A", "#7CFFB2", "#A58CFF"];
  for (let i = 0; i < 7; i += 1) {
    const x = 56 + i * 15;
    const y = -20 + 4 * Math.sin((Math.PI * (x - 50)) / 100);
    rrect(c, "#1B1226", x - 5, y, 10, 11, 1);
    rrect(c, cols[i % 5] ?? "#FFD24A", x - 4, y + 1, 8, 9, 1);
    c.save();
    c.fillStyle = "#1B1226";
    c.font = "bold 7px monospace";
    c.textAlign = "center";
    c.fillText(letters[i] ?? "A", x, y + 8 + Math.sin(t * 2 + i) * 0.4);
    c.restore();
  }
}

/** Kotak Surat Merah Muda: untai hati bergantung, hati melayang naik, kilau. */
export function topSurat(c: C, t: number) {
  bands(c, ["#FFF1F6", "#FFE2EC", "#FFD0E0"], -48, 48);
  for (const [y, n, off] of [[-40, 9, 0], [-24, 8, 1]] as const) {
    line(c, "#D96A98", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, y + 5 * Math.sin((Math.PI * i) / 16)] as [number, number]));
    for (let i = 0; i < n; i += 1) {
      const x = 10 + (i * (W - 20)) / (n - 1);
      const yy = y + 5 * Math.sin((Math.PI * x) / W) + 3 + Math.sin(t * 1.4 + i + off) * 1;
      heart(c, ["#FF6FA5", "#FF8FB8", "#E5304F"][(i + off) % 3] ?? "#FF6FA5", x, yy + 2, 3.2);
    }
  }
  for (let i = 0; i < 6; i += 1) {
    const x = (i * 31 + 14 + Math.sin(t + i) * 5 + W) % W;
    const y = -((t * 6 + i * 13) % 50) + 2;
    c.save();
    c.globalAlpha = 0.65;
    heart(c, "#FF8FB8", x, y, 2.2);
    c.restore();
  }
  for (let i = 0; i < 8; i += 1) {
    const x = (i * 43 + 17) % W;
    const y = -46 + ((i * 13) % 40);
    c.fillStyle = `rgba(255,255,255,${tw(t, i)})`;
    c.fillRect(x, y - 2, 1, 5);
    c.fillRect(x - 2, y, 5, 1);
  }
}

/** Pesta Sahabat: bola disko berputar dengan berkas cahaya, pita krep, konfeti. */
export function topPesta(c: C, t: number) {
  bands(c, ["#4A32C8", "#6246E8", "#7A5CFF"], -48, 48);
  const cols = ["#FF8FB8", "#5CC8FF", "#FFD24A", "#7CFFB2"];
  for (let k = 0; k < 4; k += 1) {
    const a = t * 0.6 + k * 1.57;
    c.save();
    c.fillStyle = `${["rgba(255,143,184,", "rgba(92,200,255,", "rgba(255,210,74,", "rgba(124,255,178,"][k]}0.13)`;
    c.beginPath();
    c.moveTo(80, -20);
    c.lineTo(80 + Math.cos(a) * 90 - 8, -20 + Math.abs(Math.sin(a)) * 70);
    c.lineTo(80 + Math.cos(a) * 90 + 8, -20 + Math.abs(Math.sin(a)) * 70);
    c.closePath();
    c.fill();
    c.restore();
  }
  line(c, "#C9C2F0", 1, [[80, -48], [80, -29]]);
  disc(c, "#1B1226", 80, -20, 10);
  disc(c, "#C9C2F0", 80, -20, 9);
  for (let i = 0; i < 9; i += 1) {
    const a = t * 1.4 + i * 0.7;
    const x = 80 + Math.sin(a) * 6;
    const y = -20 + Math.cos(i * 2.1) * 6;
    c.fillStyle = i % 2 ? "#FFFFFF" : cols[i % 4] ?? "#FFFFFF";
    c.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  glow(c, "#FFFFFF", 77, -23, 5, 0.4);
  for (const [x, col] of [[12, "#FF8FB8"], [40, "#5CC8FF"], [122, "#FFD24A"], [148, "#7CFFB2"]] as const) {
    const sw = Math.sin(t * 1.6 + x) * 2.5;
    line(c, col, 2, [[x, -48], [x + sw * 0.4, -34], [x + sw, -20]]);
  }
  for (let i = 0; i < 12; i += 1) {
    const x = (i * 53 + 11 + Math.sin(t + i) * 4 + W) % W;
    const y = -48 + ((t * 9 + i * 17) % 48);
    c.fillStyle = cols[i % 4] ?? "#FFD24A";
    c.fillRect(Math.round(x), Math.round(y), 2, i % 2 ? 1 : 3);
  }
}

/** Lari Merah Putih: langit cerah, bendera merah putih berjajar, burung, awan. */
export function topBendera(c: C, t: number) {
  bands(c, ["#7FC4F8", "#9FD6FC", "#BFE6FF"], -48, 48);
  glow(c, "#FFF4C0", 130, -10, 24, 0.3);
  cloud(c, ((t * 3 + 40) % (W + 50)) - 25, -30, 0.9);
  line(c, "#6B5B4B", 1, Array.from({ length: 17 }, (_, i) => [(i * W) / 16, -42 + 5 * Math.sin((Math.PI * i) / 16)] as [number, number]));
  for (let i = 0; i < 10; i += 1) {
    const x = 7 + (i * (W - 14)) / 9;
    const y = -42 + 5 * Math.sin((Math.PI * x) / W);
    const sw = Math.sin(t * 1.6 + i) * 1.2;
    c.save();
    c.fillStyle = i % 2 ? "#FFFFFF" : "#E5304F";
    c.beginPath();
    c.moveTo(x - 5, y);
    c.lineTo(x + 5, y);
    c.lineTo(x + sw, y + 11);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(27,18,38,0.45)";
    c.lineWidth = 0.7;
    c.stroke();
    c.restore();
  }
  for (let i = 0; i < 3; i += 1) bird(c, ((t * 14 + i * 55) % (W + 30)) - 15, -20 + i * 5 + Math.sin(t * 2 + i) * 2, Math.sin(t * 9 + i) * 2);
}

/** Lentera Rindu: langit malam makin tinggi, bintang, bintang jatuh, tali penggantung lentera. */
export function topLentera(c: C, t: number, ropes: readonly (readonly [number, number])[]) {
  bands(c, ["#020A0E", "#04101A", "#06141A"], -48, 48);
  stars(c, t, 26, "#FFE8A0");
  const k = (t % 9) / 1.3;
  if (k < 1) {
    for (let j = 0; j < 8; j += 1) {
      const kk = k - j * 0.025;
      if (kk < 0) continue;
      c.fillStyle = `rgba(255,236,170,${(1 - kk) * (1 - j / 8)})`;
      c.fillRect(Math.round(20 + kk * 100), Math.round(-44 + kk * 34), 1, 1);
    }
  }
  for (const [x, y] of ropes) line(c, "#C9A060", 1, [[x, -48], [x, y]]);
  line(c, "#5A4A30", 1, [[0, -46], [W, -46]]);
}
