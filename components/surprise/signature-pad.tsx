"use client";

import { useRef, type PointerEvent } from "react";

const PEN_COLOR = "#1d2a8f";
const MAX_WIDTH = 8;
const MIN_WIDTH = 2.5;

type Stroke = {
  px: number;
  py: number;
  mx: number;
  my: number;
  width: number;
  time: number;
};

/**
 * Kotak tanda tangan gambar tangan. Garis dibuat halus (kurva) dan menipis
 * saat goresan cepat, supaya hasilnya terasa seperti tinta pulpen asli.
 * Hasilnya PNG transparan, bisa ditaruh di atas kertas surat.
 */
export function SignaturePad({
  onChange,
  label = "Tanda tangan di sini",
  clearLabel = "Hapus tanda tangan",
  className = "mt-1 aspect-[8/3] w-full",
}: {
  onChange: (dataUrl: string | null) => void;
  label?: string;
  clearLabel?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stroke = useRef<Stroke | null>(null);
  const hasInk = useRef(false);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function begin(event: PointerEvent<HTMLCanvasElement>) {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.fillStyle = PEN_COLOR;
    context.beginPath();
    context.arc(x, y, MAX_WIDTH / 2 - 0.5, 0, Math.PI * 2);
    context.fill();
    stroke.current = { px: x, py: y, mx: x, my: y, width: MAX_WIDTH - 1, time: performance.now() };
    hasInk.current = true;
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const current = stroke.current;
    const context = event.currentTarget.getContext("2d");
    if (!current || !context) return;
    const { x, y } = point(event);
    const now = performance.now();
    const distance = Math.hypot(x - current.px, y - current.py);
    if (distance < 0.8) return;

    const speed = distance / Math.max(now - current.time, 1);
    const target = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, MAX_WIDTH - speed * 3.2));
    const width = current.width * 0.7 + target * 0.3;
    const midX = (current.px + x) / 2;
    const midY = (current.py + y) / 2;

    context.strokeStyle = PEN_COLOR;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(current.mx, current.my);
    context.quadraticCurveTo(current.px, current.py, midX, midY);
    context.stroke();

    stroke.current = { px: x, py: y, mx: midX, my: midY, width, time: now };
  }

  function finish() {
    if (!stroke.current) return;
    stroke.current = null;
    if (hasInk.current) onChange(canvasRef.current?.toDataURL("image/png") ?? null);
  }

  function clear() {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    stroke.current = null;
    hasInk.current = false;
    onChange(null);
  }

  return (
    <div className="text-center">
      <p className="text-[12px] font-bold">{label}</p>
      <canvas
        ref={canvasRef}
        width={480}
        height={180}
        aria-label="Kotak tanda tangan"
        className={`${className} touch-none select-none rounded-xl border-[3px] border-dashed border-ink bg-white`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          begin(event);
        }}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      <button type="button" onClick={clear} className="sg-link-btn mt-1 min-h-8 text-[11px] font-bold underline">
        {clearLabel}
      </button>
    </div>
  );
}
