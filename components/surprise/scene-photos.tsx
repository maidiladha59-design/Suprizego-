"use client";

import { useRef, useState } from "react";
import { sfx } from "@/lib/scene-sound";

/** Galeri foto bergaya game: bingkai krem, geser kiri/kanan, hitung "Foto 1 / 2". */
type Photo = { id: string; url: string; caption: string };
const PLUM = "#2A1B3D";

export function ScenePhotos({ photos, label, hint, next, onContinue }: { photos: Photo[]; label: string; hint: string; next: string; onContinue: () => void }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const x0 = useRef<number | null>(null);
  const photo = photos[i];

  function go(d: number) {
    const n = Math.max(0, Math.min(photos.length - 1, i + d));
    if (n === i) return;
    sfx("page");
    setI(n);
    setSeen((old) => (old.includes(n) ? old : [...old, n]));
  }

  if (!photo) return null;
  const all = seen.length >= photos.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-6 font-mono" style={{ background: "linear-gradient(#2b1a3f,#170f22)" }}>
      <div className="w-full max-w-[420px] border-4 border-[#FFC857] bg-[#FFEFD0] p-1 shadow-[0_0_0_4px_#2A1B3D]">
        <div
          className="border-4 px-4 py-5 text-center"
          style={{ borderColor: PLUM, touchAction: "pan-y" }}
          onPointerDown={(e) => (x0.current = e.clientX)}
          onPointerUp={(e) => {
            if (x0.current === null) return;
            const d = e.clientX - x0.current;
            x0.current = null;
            if (Math.abs(d) > 40) go(d < 0 ? 1 : -1);
          }}
        >
          <p className="text-sm font-bold" style={{ color: "#7a3f5c" }}>{label} {i + 1} / {photos.length}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt={photo.caption} draggable={false} className="mt-3 aspect-[4/3] w-full border-4 bg-[#2A1B3D] object-contain" style={{ borderColor: PLUM }} />
          <p className="mt-3 break-words text-base font-bold" style={{ color: PLUM }}>{photo.caption}</p>
          {photos.length > 1 ? (
            <div className="mt-3 flex items-center justify-center gap-4 text-sm font-bold" style={{ color: PLUM }}>
              <button type="button" aria-label="Foto sebelumnya" onClick={() => go(-1)} disabled={i === 0} className="size-10 border-4 disabled:opacity-30" style={{ borderColor: PLUM }}>←</button>
              <span>{hint}</span>
              <button type="button" aria-label="Foto berikutnya" onClick={() => go(1)} disabled={i === photos.length - 1} className="size-10 border-4 disabled:opacity-30" style={{ borderColor: PLUM }}>→</button>
            </div>
          ) : null}
          {all ? (
            <button type="button" onClick={onContinue} className="mt-5 border-4 px-5 py-3 font-bold shadow-[0_4px_0_#b8566e]" style={{ borderColor: PLUM, backgroundColor: "#FFC857", color: PLUM }}>
              {next}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
