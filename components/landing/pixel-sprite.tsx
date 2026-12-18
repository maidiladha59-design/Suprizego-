import { SPRITES, type Sprite } from "@/lib/pixel-themes";

/** Sprite piksel satu warna sebagai SVG (dipakai ikon galeri dan kartu). */
export function PixelSprite({ name, color = "#111111" }: { name: Sprite; color?: string }) {
  return (
    <svg viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true" className="size-full" fill={color}>
      {SPRITES[name].flatMap((row, y) =>
        [...row].map((bit, x) => (bit === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
      )}
    </svg>
  );
}
