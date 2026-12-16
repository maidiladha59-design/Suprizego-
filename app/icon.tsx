import { ImageResponse } from "next/og";
import { ogFavicon } from "@/lib/og-mark";

export const size = {
  width: 192,
  height: 192,
};

export const contentType = "image/png";
export const alt = "SuprizeGo";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: size.width,
          height: size.height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {ogFavicon(192)}
      </div>
    ),
    size,
  );
}
