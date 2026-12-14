"use client";

import { useRef, type PointerEvent } from "react";

export function SignaturePad({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  function draw(event: PointerEvent<HTMLCanvasElement>, start: boolean) {
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d");
    if (!context) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    context.lineWidth = 7;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#1d2a8f";
    if (start) {
      context.beginPath();
      context.moveTo(x, y);
    }
    context.lineTo(x + 0.1, y);
    context.stroke();
  }

  function finish() {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(canvasRef.current?.toDataURL("image/png") ?? null);
  }

  function clear() {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  }

  return (
    <div className="text-center">
      <p className="text-[12px] font-bold">Tanda tangan di sini ✍️</p>
      <canvas
        ref={canvasRef}
        width={480}
        height={180}
        aria-label="Kotak tanda tangan"
        className="mt-1 h-[86px] w-full touch-none rounded-xl border-[3px] border-dashed border-ink bg-white"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drawing.current = true;
          draw(event, true);
        }}
        onPointerMove={(event) => {
          if (drawing.current) draw(event, false);
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      <button type="button" onClick={clear} className="mt-1 min-h-8 text-[11px] font-bold underline">
        Hapus tanda tangan
      </button>
    </div>
  );
}
