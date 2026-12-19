import { SPRITES, type Sprite } from "@/lib/pixel-themes";
import { gridPathD } from "@/lib/smooth-grid";
import { VECTOR_ICONS } from "@/lib/vector-icons";

const cache = new Map<string, string>();
function gridD(name: Sprite) {
  let d = cache.get(name);
  if (!d) {
    d = gridPathD(SPRITES[name]);
    cache.set(name, d);
  }
  return d;
}

/** Ikon satu warna sebagai SVG halus (dipakai ikon galeri dan kartu). */
export function PixelSprite({ name, color = "#111111" }: { name: Sprite; color?: string }) {
  const vec = VECTOR_ICONS[name];
  return (
    <svg viewBox="-0.3 -0.3 7.6 7.6" aria-hidden="true" className="size-full" fill={color} stroke={color} strokeWidth="0.1" strokeLinejoin="round">
      <path d={vec ? vec.d : gridD(name)} fillRule={vec?.rule ?? "nonzero"} />
    </svg>
  );
}
