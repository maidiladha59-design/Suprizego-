import { PixelSprite } from "@/components/landing/pixel-sprite";
import type { Sprite } from "@/lib/pixel-themes";
import type { GalleryCategoryId } from "@/lib/gallery";

const ICON: Record<GalleryCategoryId, { sprite: Sprite; color: string }> = {
  pengakuan: { sprite: "surat", color: "#E5487D" },
  "ulang-tahun": { sprite: "kue", color: "#7C5CFF" },
  anniversary: { sprite: "cincin", color: "#C9356E" },
  "minta-maaf": { sprite: "hati", color: "#2B7BB3" },
  wisuda: { sprite: "toga", color: "#1F3A93" },
  kenangan: { sprite: "kado", color: "#FF6A3D" },
};

/** Ikon kategori piksel buatan sendiri, dengan garis bayangan tebal khas SuprizeGo. */
export function GalleryIcon({ id }: { id: GalleryCategoryId }) {
  const { sprite, color } = ICON[id];
  return (
    <span className="relative block size-11" style={{ filter: "drop-shadow(3px 3px 0 #111)" }}>
      <PixelSprite name={sprite} color={color} />
      {id === "minta-maaf" ? (
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-2.5 w-7 -translate-x-1/2 -translate-y-1/2 -rotate-45 border-2 border-ink bg-sun" />
      ) : null}
      {id === "pengakuan" ? (
        <span aria-hidden="true" className="absolute -right-1 -top-1 size-4"><PixelSprite name="hati" color="#FF8FB8" /></span>
      ) : null}
    </span>
  );
}
