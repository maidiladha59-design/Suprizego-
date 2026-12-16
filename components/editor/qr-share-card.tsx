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

/** Menggambar kartu QR siap bagikan (1080x1350): latar lime, QR di kartu putih bergaris hitam. */
async function drawCard(qrDataUrl: string, host: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  const qr = await loadImage(qrDataUrl);

  ctx.fillStyle = "#B6F22E";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "rgba(17,17,17,0.07)";
  for (let i = -1350; i < 1080; i += 90) {
    ctx.save();
    ctx.translate(i, 0);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(0, -200, 36, 2400);
    ctx.restore();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#111111";
  ctx.font = "900 78px 'Arial Black', Impact, sans-serif";
  ctx.fillText("ADA KEJUTAN", 540, 190);
  ctx.fillText("BUAT KAMU!", 540, 280);

  // bayangan keras + kartu putih
  ctx.fillStyle = "#111111";
  roundRect(ctx, 150 + 16, 340 + 16, 780, 780, 48);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 150, 340, 780, 780, 48);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#111111";
  ctx.stroke();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 200, 390, 680, 680);
  ctx.imageSmoothingEnabled = true;

  ctx.fillStyle = "#111111";
  ctx.font = "900 50px 'Arial Black', Impact, sans-serif";
  ctx.fillText("PINDAI PAKAI KAMERA HP", 540, 1220);
  ctx.font = "700 38px 'Courier New', monospace";
  ctx.fillText(host, 540, 1285);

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
