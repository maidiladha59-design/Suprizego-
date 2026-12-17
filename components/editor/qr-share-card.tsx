"use client";

import Image from "next/image";
import { useState } from "react";
import { DownloadIcon } from "@/components/ui/icons";

const buttonClass =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border-[3px] border-ink bg-white px-2 text-[11px] font-bold uppercase leading-4 text-ink shadow-[3px_3px_0_0_#111] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("QR gagal dimuat"));
    image.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fillStroke(ctx: CanvasRenderingContext2D, fill: string, lineWidth: number) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = "#111111";
  ctx.stroke();
}

/** Menggambar kado: kotak pink, pita kuning, simpul pita. cx = tengah, top = sisi atas simpul, w = lebar kotak. */
function drawGift(ctx: CanvasRenderingContext2D, cx: number, top: number, w: number) {
  const k = w / 200;
  const x = cx - w / 2;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(17,17,17,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, top + 182 * k, 74 * k, 7 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, x + 30 * k, top + 94 * k, 140 * k, 82 * k, 8 * k);
  fillStroke(ctx, "#FF4D8D", 5 * k);
  ctx.fillStyle = "#FFF4E0";
  for (const [dx, dy] of [[52, 118], [56, 152], [146, 120], [142, 154]] as const) {
    ctx.beginPath();
    ctx.arc(x + dx * k, top + dy * k, 5 * k, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.rect(x + 88 * k, top + 94 * k, 24 * k, 82 * k);
  fillStroke(ctx, "#FFCA3A", 4 * k);
  roundRect(ctx, x + 18 * k, top + 64 * k, 164 * k, 38 * k, 9 * k);
  fillStroke(ctx, "#FF8FB8", 5 * k);
  ctx.beginPath();
  ctx.rect(x + 88 * k, top + 64 * k, 24 * k, 38 * k);
  fillStroke(ctx, "#FFCA3A", 4 * k);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, top + 64 * k);
    ctx.bezierCurveTo(cx + dir * 22 * k, top + 56 * k, cx + dir * 44 * k, top + 52 * k, cx + dir * 48 * k, top + 36 * k);
    ctx.bezierCurveTo(cx + dir * 51 * k, top + 22 * k, cx + dir * 34 * k, top + 16 * k, cx + dir * 22 * k, top + 24 * k);
    ctx.bezierCurveTo(cx + dir * 10 * k, top + 32 * k, cx + dir * 2 * k, top + 50 * k, cx, top + 64 * k);
    ctx.closePath();
    fillStroke(ctx, "#FFCA3A", 5 * k);
  }
  ctx.beginPath();
  ctx.arc(cx, top + 64 * k, 11 * k, 0, Math.PI * 2);
  fillStroke(ctx, "#FFCA3A", 5 * k);
  ctx.restore();
}

/** Menggambar kartu QR siap bagikan (1080x1600): kado, ajakan, QR di kartu putih, dan lencana "link aman". */
async function drawCard(qrDataUrl: string, host: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  const qr = await loadImage(qrDataUrl);

  ctx.fillStyle = "#B6F22E";
  ctx.fillRect(0, 0, 1080, 1600);
  ctx.fillStyle = "rgba(17,17,17,0.07)";
  for (let i = -1600; i < 1080; i += 90) {
    ctx.save();
    ctx.translate(i, 0);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(0, -200, 36, 2800);
    ctx.restore();
  }

  drawGift(ctx, 540, 30, 250);

  ctx.textAlign = "center";
  ctx.fillStyle = "#111111";
  ctx.font = "900 78px 'Arial Black', Impact, sans-serif";
  ctx.fillText("ADA KEJUTAN", 540, 370);
  ctx.fillStyle = "#FF4D8D";
  ctx.fillText("BUAT KAMU!", 540, 458);

  // bayangan keras + kartu putih
  ctx.fillStyle = "#111111";
  roundRect(ctx, 150 + 16, 510 + 16, 780, 780, 48);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 150, 510, 780, 780, 48);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#111111";
  ctx.stroke();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 200, 560, 680, 680);
  ctx.imageSmoothingEnabled = true;

  ctx.fillStyle = "#111111";
  ctx.font = "900 50px 'Arial Black', Impact, sans-serif";
  ctx.fillText("PINDAI PAKAI KAMERA HP", 540, 1385);
  ctx.font = "700 38px 'Courier New', monospace";
  ctx.fillText(host, 540, 1440);

  // lencana aman
  const bx = 150;
  const by = 1475;
  const bw = 780;
  const bh = 96;
  ctx.fillStyle = "#111111";
  roundRect(ctx, bx + 8, by + 8, bw, bh, 48);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, bx, by, bw, bh, 48);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx + 56, by + bh / 2, 32, 0, Math.PI * 2);
  fillStroke(ctx, "#B6F22E", 5);
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx + 41, by + bh / 2 + 1);
  ctx.lineTo(bx + 52, by + bh / 2 + 12);
  ctx.lineTo(bx + 73, by + bh / 2 - 11);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";
  ctx.font = "900 34px 'Arial Black', Impact, sans-serif";
  ctx.fillText("LINK AMAN, BUKAN PHISHING", bx + 108, by + 44);
  ctx.font = "700 25px Arial, sans-serif";
  ctx.fillStyle = "#4B463D";
  ctx.fillText("Tanpa minta password atau data bank", bx + 108, by + 76);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Gagal membuat gambar"))), "image/png");
  });
}

export function QrShareCard({ qrDataUrl, pageUrl }: { qrDataUrl: string; pageUrl: string }) {
  const [busy, setBusy] = useState<"" | "download" | "share">("");
  const [message, setMessage] = useState("");
  const host = (() => {
    try {
      return new URL(pageUrl).host;
    } catch {
      return "SuprizeGo";
    }
  })();

  async function makeBlob() {
    return drawCard(qrDataUrl, host);
  }

  async function downloadCard() {
    setBusy("download");
    setMessage("");
    try {
      const blob = await makeBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kartu-qr-suprizego.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMessage("Kartu QR tersimpan.");
    } catch {
      setMessage("Kartu belum bisa dibuat. Coba tombol Unduh QR polos.");
    } finally {
      setBusy("");
    }
  }

  async function shareCard() {
    setBusy("share");
    setMessage("");
    try {
      const blob = await makeBlob();
      const file = new File([blob], "kartu-qr-suprizego.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Kejutan dari SuprizeGo", text: `Pindai QR ini atau buka ${pageUrl}` });
      } else {
        setMessage("Perangkat ini belum bisa berbagi gambar langsung. Pakai Unduh kartu QR lalu kirim manual.");
      }
    } catch {
      /* dibatalkan pengguna */
    } finally {
      setBusy("");
    }
  }

  return (
    <figure className="mx-auto mt-7 w-full max-w-[300px] rounded-2xl border-4 border-ink bg-lime p-4 shadow-[6px_6px_0_0_#111]">
      <p className="text-center font-display text-sm uppercase leading-5">Bagikan lewat QR</p>
      <div className="mt-3 rounded-xl border-2 border-ink bg-white p-2">
        <Image src={qrDataUrl} alt="Kode QR tautan kejutan" width={240} height={240} unoptimized className="h-auto w-full" />
      </div>
      <figcaption className="mt-3 text-center text-xs font-bold leading-4">
        Penerima cukup memindai dengan kamera HP, tanpa perlu mengetik tautan.
      </figcaption>
      <p className="mt-2 flex items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-white px-2 py-1 text-[11px] font-bold leading-4">
        <span aria-hidden="true">✅</span> Link aman, bukan phishing
      </p>
      <div className="mt-3 grid gap-2">
        <button type="button" onClick={() => void shareCard()} disabled={busy !== ""} className={`${buttonClass} bg-pink`}>
          {busy === "share" ? "Menyiapkan..." : "Bagikan kartu QR"}
        </button>
        <button type="button" onClick={() => void downloadCard()} disabled={busy !== ""} className={buttonClass}>
          <DownloadIcon className="size-4" /> {busy === "download" ? "Menyiapkan..." : "Unduh kartu QR"}
        </button>
        <a href={qrDataUrl} download="suprizego-qr.png" className={buttonClass}>
          <DownloadIcon className="size-4" /> Unduh QR polos
        </a>
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-4 text-center text-[11px] font-bold leading-4">
        {message}
      </p>
    </figure>
  );
}
