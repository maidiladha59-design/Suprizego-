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
};

const WIDTH = 1080;
const HEIGHT = 1350;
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

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const lines = wrapLines(context, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

function displayUrl(value: string) {
  try {
    const url = new URL(value);
    return `${url.host}${url.pathname}`;
  } catch {
    return "suprizego.vercel.app";
  }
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

function box(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) {
  context.fillStyle = INK;
  roundedRect(context, x + 14, y + 16, w, h, 32);
  context.fill();
  context.fillStyle = fill;
  roundedRect(context, x, y, w, h, 32);
  context.fill();
  context.lineWidth = 7;
  context.strokeStyle = INK;
  context.stroke();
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

function drawCard(
  context: CanvasRenderingContext2D,
  input: MemoryCardInput,
  photos: HTMLImageElement[],
  signature: HTMLImageElement | null,
  senderSignature: HTMLImageElement | null,
) {
  context.fillStyle = input.background;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const colors = ["#FF5C9D", "#B6F22E", "#FFC93C", "#5ECBFF", "#FF6A3D"];
  for (let i = 0; i < 90; i += 1) {
    context.save();
    context.translate((i * 197) % WIDTH, (i * 331) % HEIGHT);
    context.rotate(i);
    context.fillStyle = colors[i % colors.length] ?? INK;
    context.fillRect(-10, -16, 20, 32);
    context.restore();
  }

  box(context, 60, 56, WIDTH - 120, HEIGHT - 120, "#FFF4E0");
  context.textAlign = "center";
  context.fillStyle = INK;
  context.font = "900 34px Arial, sans-serif";
  context.fillText("SUPRIZEGO", WIDTH / 2, 130);
  context.font = "700 24px Arial, sans-serif";
  context.fillText(input.momentLabel.toUpperCase(), WIDTH / 2, 170);

  if (photos.length > 0) {
    const size = 270;
    const gap = 290;
    const start = WIDTH / 2 - ((photos.length - 1) * gap) / 2;
    photos.forEach((photo, i) => {
      context.save();
      context.translate(start + i * gap, 370);
      context.rotate((i % 2 === 0 ? -1 : 1) * 0.07);
      box(context, -size / 2, -150, size, 320, "#FFFFFF");
      const side = Math.min(photo.width, photo.height);
      context.drawImage(
        photo,
        (photo.width - side) / 2,
        (photo.height - side) / 2,
        side,
        side,
        -size / 2 + 18,
        -132,
        size - 36,
        size - 36,
      );
      context.fillStyle = colors[i] ?? INK;
      context.fillRect(-55, -172, 110, 36);
      context.restore();
    });
  } else {
    box(context, WIDTH / 2 - 200, 240, 400, 260, input.accent);
    context.beginPath();
    context.moveTo(WIDTH / 2 - 200, 260);
    context.lineTo(WIDTH / 2, 400);
    context.lineTo(WIDTH / 2 + 200, 260);
    context.stroke();
    // Amplop kecil bawaan (pengganti emoji)
    const mx = WIDTH / 2;
    context.save();
    context.fillStyle = "#FFF4E0";
    context.strokeStyle = INK;
    context.lineWidth = 6;
    context.lineJoin = "round";
    context.beginPath();
    context.rect(mx - 48, 360, 96, 64);
    context.fill();
    context.stroke();
    context.beginPath();
    context.moveTo(mx - 48, 362);
    context.lineTo(mx, 398);
    context.lineTo(mx + 48, 362);
    context.stroke();
    context.fillStyle = "#FF8FB8";
    context.beginPath();
    context.arc(mx, 405, 8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  context.fillStyle = INK;
  context.font = "900 72px Arial, sans-serif";
  drawWrappedText(context, `Untuk ${input.recipientName}`, WIDTH / 2, 640, WIDTH - 240, 78, 1);
  context.fillStyle = input.accent;
  roundedRect(context, WIDTH / 2 - 130, 668, 260, 14, 7);
  context.fill();
  context.fillStyle = INK;
  context.font = "700 32px Arial, sans-serif";
  drawWrappedText(
    context,
    input.message?.trim() || "Terima kasih sudah menjadi bagian dari cerita ini.",
    WIDTH / 2,
    740,
    WIDTH - 260,
    46,
    senderSignature ? 4 : 5,
  );
  if (senderSignature) {
    drawFit(context, senderSignature, WIDTH / 2 - 150, 898, 300, 98);
    context.fillStyle = INK;
    context.font = "900 28px Arial, sans-serif";
    context.fillText(`— ${input.senderName}`, WIDTH / 2, 1014);
  } else {
    context.font = "900 36px Arial, sans-serif";
    context.fillText(`— ${input.senderName}`, WIDTH / 2, 990);
  }

  if (signature) {
    box(context, WIDTH / 2 - 220, 1025, 440, 170, "#FFFFFF");
    context.drawImage(signature, WIDTH / 2 - 200, 1035, 400, 150);
    context.fillStyle = INK;
    context.font = "700 22px Arial, sans-serif";
    context.fillText(`Tanda tangan ${input.recipientName}`, WIDTH / 2, 1232);
  }
  context.fillStyle = INK;
  context.font = "700 20px Arial, sans-serif";
  context.fillText(displayUrl(input.pageUrl), WIDTH / 2, 1266);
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

function downloadBlob(blob: Blob, recipientName: string) {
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

export async function saveMemoryCard(input: MemoryCardInput): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas browser tidak tersedia.");
  const loaded = await Promise.all((input.photoUrls ?? []).slice(0, 3).map(loadImage));
  const photos = loaded.filter((image): image is HTMLImageElement => image !== null);
  const signature = input.signature ? await loadImage(input.signature) : null;
  const senderSignature = input.senderSignature ? await loadImage(input.senderSignature) : null;
  drawCard(context, input, photos, signature, senderSignature);
  const blob = await canvasToBlob(canvas);
  downloadBlob(blob, input.recipientName);
}
