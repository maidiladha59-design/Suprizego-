import { ImageResponse } from "next/og";
import { ogFavicon } from "@/lib/og-mark";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";
export const alt = "SuprizeGo";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: size.width, height: size.height, display: "flex" }}>
        {ogFavicon(180, false)}
      </div>
    ),
    size,
  );
}
