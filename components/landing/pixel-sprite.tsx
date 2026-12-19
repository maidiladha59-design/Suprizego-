import { SPRITES, type Sprite } from "@/lib/pixel-themes";
import { gridPathD } from "@/lib/smooth-grid";

const cache = new Map<string, string>();
function gridD(name: Sprite) {
  let d = cache.get(name);
  if (!d) {
    d = gridPathD(SPRITES[name]);
    cache.set(name, d);
  }
  return d;
}

/** Ikon satu warna bergaya piksel (sudut tajam), dipakai ikon galeri dan kartu. */
export function PixelSprite({ name, color = "#111111" }: { name: Sprite; color?: string }) {
  return (
    <svg viewBox="-0.3 -0.3 7.6 7.6" aria-hidden="true" className="size-full" fill={color} shapeRendering="crispEdges">
      <path d={gridD(name)} />
    </svg>
  );
}
