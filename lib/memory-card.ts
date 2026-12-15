export type MemoryCardInput = {
  recipientName: string;
  senderName: string;
  momentLabel: string;
  pageUrl: string;
  background: string;
  accent: string;
  accentSoft: string;
  surface: string;
  message?: string;
  photoUrls?: string[];
  /** Tanda tangan penerima (digambar di layar penutup). */
  signature?: string | null;
  /** Tanda tangan pembuat halaman (digambar di editor). */
  senderSignature?: string | null;
  /** Jawaban penerima, contoh "MAU". Dicetak di pita hijau "JAWABANNYA". */
  answerLabel?: string | null;
  /** Hasil singkat permainan, contoh "Kuis 1/2 benar". Maksimal 2 yang dicetak. */
  chips?: string[];
};

const WIDTH = 1080;
const HEIGHT = 1920;
const INK = "#111111";

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function splitLongWord(context: CanvasRenderingContext2D, word: string, maxWidth: number) {
  const parts: string[] = [];
  let current = "";
  for (const character of word) {
    const next = current + character;
    if (current && context.measureText(next).width > maxWidth) {
      parts.push(current);
      current = character;
    } else {
      current = next;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const paragraph of text.split(/\n+/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = "";
    for (const word of words.flatMap((item) => splitLongWord(context, item, maxWidth))) {
      const next = current ? `${current} ${word}` : word;
      if (current && context.measureText(next).width > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawFit(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.min(w / image.width, h / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.drawImage(image, x + (w - width) / 2, y + (h - height) / 2, width, height);
}

const LIME = "#B6F22E";
const CREAM = "#FFF4E0";
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };
type Fonts = { display: string; mono: string };

function resolveFonts(): Fonts {
  const read = (className: string, fallback: string) => {
    const element = document.createElement("span");
    element.className = className;
    element.style.cssText = "position:absolute;visibility:hidden";
    document.body.appendChild(element);
    const family = getComputedStyle(element).fontFamily;
    element.remove();
    return family || fallback;
  };
  return {
    display: read("font-display", '"Arial Black", Arial, sans-serif'),
    mono: read("font-sans", "monospace"),
  };
}

function dateLabel() {
  const now = new Date();
  return `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
}

function hardRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string,
  shadow = 12,
  border = 8,
) {
  if (shadow > 0) {
    roundedRect(context, x + shadow, y + shadow, w, h, radius);
    context.fillStyle = INK;
    context.fill();
  }
  roundedRect(context, x, y, w, h, radius);
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = border;
  context.strokeStyle = INK;
  context.lineJoin = "round";
  context.stroke();
}

function drawHeart(context: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string) {
  const w = size;
  const h = size * 0.9;
  context.beginPath();
  context.moveTo(cx, cy + h * 0.45);
  context.bezierCurveTo(cx - w * 0.62, cy + h * 0.05, cx - w * 0.5, cy - h * 0.5, cx, cy - h * 0.2);
  context.bezierCurveTo(cx + w * 0.5, cy - h * 0.5, cx + w * 0.62, cy + h * 0.05, cx, cy + h * 0.45);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = Math.max(4, size * 0.09);
  context.strokeStyle = INK;
  context.lineJoin = "round";
  context.stroke();
}

function drawSparkle(context: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string, stroke = true) {
  context.beginPath();
  context.moveTo(cx, cy - r);
  context.quadraticCurveTo(cx, cy, cx + r, cy);
  context.quadraticCurveTo(cx, cy, cx, cy + r);
  context.quadraticCurveTo(cx, cy, cx - r, cy);
  context.quadraticCurveTo(cx, cy, cx, cy - r);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.lineWidth = 6;
    context.strokeStyle = INK;
    context.lineJoin = "round";
    context.stroke();
  }
}

function drawEnvelope(context: CanvasRenderingContext2D, cx: number, cy: number, size: number, accent: string) {
  const w = size;
  const h = size * 0.68;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const line = Math.max(4, size * 0.04);
  context.save();
  // surat yang menyembul
  roundedRect(context, x + w * 0.14, y - h * 0.34, w * 0.72, h * 0.8, size * 0.04);
  context.fillStyle = "#FFFFFF";
  context.fill();
  context.lineWidth = line;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  for (const offset of [0.5, 0.64]) {
    context.moveTo(x + w * 0.26, y - h * 0.34 + h * 0.8 * (offset - 0.3));
    context.lineTo(x + w * 0.74, y - h * 0.34 + h * 0.8 * (offset - 0.3));
  }
  context.stroke();
  // badan amplop
  roundedRect(context, x, y, w, h, size * 0.06);
  context.fillStyle = CREAM;
  context.fill();
  context.lineWidth = line;
  context.stroke();
  context.beginPath();
  context.moveTo(x + line, y + h * 0.04);
  context.lineTo(cx, cy + h * 0.12);
  context.lineTo(x + w - line, y + h * 0.04);
  context.stroke();
  drawHeart(context, cx, cy + h * 0.22, size * 0.22, accent);
  context.restore();
}

function cover(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / image.width, h / image.height);
  const dw = image.width * scale;
  const dh = image.height * scale;
  context.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function fitText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && context.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function drawPolaroid(
  context: CanvasRenderingContext2D,
  fonts: Fonts,
  image: HTMLImageElement,
  box: { x: number; y: number; w: number; h: number; angle: number },
  caption: string,
  tape: string,
) {
  const { x, y, w, h, angle } = box;
  context.save();
  context.translate(x + w / 2, y + h / 2);
  context.rotate((angle * Math.PI) / 180);
  context.translate(-w / 2, -h / 2);
  hardRect(context, 0, 0, w, h, 10, "#FFFFFF", 14, 8);
  const pad = 26;
  const ph = h - pad - 104;
  context.save();
  context.beginPath();
  context.rect(pad, pad, w - pad * 2, ph);
  context.clip();
  cover(context, image, pad, pad, w - pad * 2, ph);
  context.restore();
  context.lineWidth = 6;
  context.strokeStyle = INK;
  context.strokeRect(pad, pad, w - pad * 2, ph);
  context.fillStyle = INK;
  context.font = `700 34px ${fonts.mono}`;
  context.textAlign = "center";
  context.fillText(fitText(context, caption, w - 60), w / 2, h - 40);
  context.save();
  context.translate(w / 2, -4);
  context.rotate((-4 * Math.PI) / 180);
  hardRect(context, -92, -30, 184, 58, 6, tape, 0, 6);
  context.restore();
  context.restore();
}

function drawCard(
  context: CanvasRenderingContext2D,
  input: MemoryCardInput,
  fonts: Fonts,
  photos: HTMLImageElement[],
  signature: HTMLImageElement | null,
  senderSignature: HTMLImageElement | null,
) {
  const ctx = context as Ctx;
  const accent = input.accent || "#FF6A3D";
  context.textBaseline = "alphabetic";

  // Latar + pola titik
  context.fillStyle = input.background;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "rgba(17,17,17,0.16)";
  for (let row = 0, y = 48; y < HEIGHT - 110; row += 1, y += 90) {
    for (let x = row % 2 ? 90 : 45; x < WIDTH; x += 90) {
      context.beginPath();
      context.arc(x, y, 6, 0, Math.PI * 2);
      context.fill();
    }
  }

  // Isi kartu diperkecil sedikit supaya ajakan di bawah punya ruang.
  const scale = 0.93;
  context.save();
  context.translate((WIDTH * (1 - scale)) / 2, 0);
  context.scale(scale, scale);

  // Baris atas: pita momen + tanggal
  context.textAlign = "left";
  context.font = `900 42px ${fonts.display}`;
  const tag = input.momentLabel.toUpperCase();
  const tagWidth = Math.min(560, context.measureText(tag).width + 88);
  hardRect(context, 70, 64, tagWidth, 84, 42, accent, 10, 8);
  context.fillStyle = INK;
  context.fillText(fitText(context, tag, tagWidth - 70), 70 + 44, 120);

  context.font = `700 36px ${fonts.mono}`;
  const date = dateLabel();
  const dateWidth = context.measureText(date).width + 64;
  roundedRect(context, WIDTH - 70 - dateWidth, 72, dateWidth, 72, 14);
  context.setLineDash([14, 10]);
  context.lineWidth = 6;
  context.strokeStyle = INK;
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = INK;
  context.fillText(date, WIDTH - 70 - dateWidth + 32, 120);
  drawSparkle(context, WIDTH - 100, 222, 34, CREAM);

  // Foto polaroid (atau amplop besar bila tidak ada foto)
  if (photos.length >= 2) {
    drawPolaroid(context, fonts, photos[0]!, { x: 70, y: 262, w: 450, h: 580, angle: -4 }, "Kenangan #1", LIME);
    drawPolaroid(context, fonts, photos[1]!, { x: 570, y: 330, w: 430, h: 540, angle: 5 }, "Kenangan #2", accent);
    drawHeart(context, 548, 905, 96, accent);
  } else if (photos.length === 1) {
    drawPolaroid(context, fonts, photos[0]!, { x: 250, y: 250, w: 580, h: 690, angle: -3 }, "Kenangan kita", LIME);
    drawHeart(context, 820, 930, 96, accent);
  } else {
    drawEnvelope(context, WIDTH / 2, 600, 560, accent);
    drawSparkle(context, 190, 380, 40, CREAM);
    drawSparkle(context, 900, 780, 30, CREAM);
  }

  // UNTUK + nama
  context.fillStyle = INK;
  context.textAlign = "left";
  context.font = `700 36px ${fonts.mono}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "12px";
  context.fillText("UNTUK", 70, 1030);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  const name = input.recipientName.toUpperCase();
  let size = 170;
  context.font = `900 ${size}px ${fonts.display}`;
  while (size > 70 && context.measureText(name).width > 680) {
    size -= 6;
    context.font = `900 ${size}px ${fonts.display}`;
  }
  context.fillText(name, 66, 1030 + size * 0.86 + 6);

  // Lencana amplop bulat
  const bx = 900;
  const by = 1110;
  context.beginPath();
  context.arc(bx + 12, by + 12, 108, 0, Math.PI * 2);
  context.fillStyle = INK;
  context.fill();
  context.beginPath();
  context.arc(bx, by, 108, 0, Math.PI * 2);
  context.fillStyle = CREAM;
  context.fill();
  context.lineWidth = 10;
  context.strokeStyle = INK;
  context.stroke();
  drawEnvelope(context, bx, by + 6, 118, accent);

  // Kotak surat
  const boxX = 60;
  const boxY = 1268;
  const boxW = WIDTH - 120;
  const boxH = 350;
  hardRect(context, boxX, boxY, boxW, boxH, 8, input.surface || CREAM, 14, 8);
  context.font = `900 30px ${fonts.display}`;
  const labelWidth = context.measureText("SURATNYA").width + 60;
  hardRect(context, boxX + 40, boxY - 30, labelWidth, 60, 30, LIME, 0, 6);
  context.fillStyle = INK;
  context.textAlign = "center";
  context.fillText("SURATNYA", boxX + 40 + labelWidth / 2, boxY + 11);

  context.textAlign = "left";
  context.font = `700 36px ${fonts.mono}`;
  const text = (input.message ?? "").trim() || "Terima kasih sudah baca sampai sini.";
  const allLines = wrapLines(context, text, boxW - 90);
  const lines = allLines.slice(0, 3);
  if (allLines.length > 3) lines[2] = fitText(context, `${lines[2]}…`, boxW - 90);
  lines.forEach((line, i) => context.fillText(line, boxX + 45, boxY + 92 + i * 52));

  const rightX = boxX + boxW - 45;
  if (senderSignature) drawFit(context, senderSignature, rightX - 260, boxY + 220, 260, 62);
  context.textAlign = "right";
  context.font = `900 44px ${fonts.display}`;
  context.fillText(`— ${fitText(context, input.senderName, 420)}`, rightX, boxY + boxH - 34);
  if (signature) {
    hardRect(context, boxX + 45, boxY + 214, 250, 92, 8, "#FFFFFF", 0, 5);
    drawFit(context, signature, boxX + 53, boxY + 220, 234, 80);
    context.textAlign = "left";
    context.font = `700 22px ${fonts.mono}`;
    context.fillText(fitText(context, `ttd ${input.recipientName}`, 250), boxX + 45, boxY + 332);
  }

  // Pita jawaban
  let nextY = 1668;
  if (input.answerLabel) {
    context.font = `900 40px ${fonts.display}`;
    const answer = `JAWABANNYA: ${input.answerLabel.toUpperCase()}`;
    const pillW = Math.min(960, context.measureText(answer).width + 190);
    context.save();
    context.translate(WIDTH / 2, nextY + 42);
    context.rotate((-2 * Math.PI) / 180);
    hardRect(context, -pillW / 2, -42, pillW, 84, 42, LIME, 10, 8);
    drawSparkle(context, -pillW / 2 + 52, 0, 17, INK, false);
    drawSparkle(context, pillW / 2 - 52, 0, 17, INK, false);
    context.fillStyle = INK;
    context.textAlign = "center";
    context.fillText(answer, 0, 14);
    context.restore();
    nextY += 108;
  }

  // Chip hasil permainan
  const chips = (input.chips ?? []).slice(0, 2).map((chip) => chip.slice(0, 26));
  if (chips.length > 0) {
    context.font = `700 30px ${fonts.mono}`;
    const widths = chips.map((chip) => context.measureText(chip).width + 56);
    let x = (WIDTH - (widths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 24)) / 2;
    chips.forEach((chip, i) => {
      roundedRect(context, x, nextY, widths[i]!, 62, 12);
      context.fillStyle = "#FFFFFF";
      context.fill();
      context.setLineDash([12, 9]);
      context.lineWidth = 5;
      context.strokeStyle = INK;
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = INK;
      context.textAlign = "center";
      context.fillText(chip, x + widths[i]! / 2, nextY + 42);
      x += widths[i]! + 24;
    });
  }

  context.restore();

  // Ajakan + alamat web. Ditulis di gambar karena Story sering membuang teks kiriman.
  let host = "suprizego.us.ci";
  try {
    host = new URL(input.pageUrl).host || host;
  } catch {
    /* pakai bawaan */
  }
  const top = HEIGHT - 196;
  context.fillStyle = INK;
  context.fillRect(0, top, WIDTH, 196);
  context.textAlign = "center";
  context.fillStyle = CREAM;
  context.font = `900 42px ${fonts.display}`;
  context.fillText(fitText(context, "MAU BIKIN KEJUTAN KAYAK GINI?", WIDTH - 80), WIDTH / 2, top + 64);
  context.font = `900 46px ${fonts.display}`;
  const link = fitText(context, `Bikin di ${host}`, WIDTH - 160);
  const linkWidth = context.measureText(link).width + 90;
  roundedRect(context, (WIDTH - linkWidth) / 2, top + 92, linkWidth, 80, 40);
  context.fillStyle = LIME;
  context.fill();
  context.fillStyle = INK;
  context.fillText(link, WIDTH / 2, top + 147);
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Kartu PNG gagal dibuat."));
    }, "image/png");
  });
}

function safeFileName(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "kenangan";
}

/** Gambar kartu kenangan (PNG 1080×1920, rasio Story) dan kembalikan sebagai Blob. */
export async function renderMemoryCard(input: MemoryCardInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas browser tidak tersedia.");
  if (document.fonts?.ready) await document.fonts.ready;
  const fonts = resolveFonts();
  const loaded = await Promise.all((input.photoUrls ?? []).slice(0, 2).map(loadImage));
  const photos = loaded.filter((image): image is HTMLImageElement => image !== null);
  const signature = input.signature ? await loadImage(input.signature) : null;
  const senderSignature = input.senderSignature ? await loadImage(input.senderSignature) : null;
  drawCard(context, input, fonts, photos, signature, senderSignature);
  return canvasToBlob(canvas);
}

export function downloadMemoryCard(blob: Blob, recipientName: string) {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `kartu-${safeFileName(recipientName)}.png`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

/**
 * Bagikan kartu lewat lembar bagikan bawaan HP (ada pilihan Story Instagram, WhatsApp, dll).
 * Bila browser tidak mendukung berbagi file, kartu diunduh sebagai gantinya.
 */
export async function shareMemoryCard(
  blob: Blob,
  recipientName: string,
  text: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], `kartu-${safeFileName(recipientName)}.png`, { type: "image/png" });
  if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Kartu kenangan", text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  downloadMemoryCard(blob, recipientName);
  return "downloaded";
}
