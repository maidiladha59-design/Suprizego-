import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogMark } from "@/lib/og-mark";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "SuprizeGo — tak perlu pidato, biarkan linknya bercerita";

export default async function OpenGraphImage() {
  const font = await readFile(join(process.cwd(), "assets/ArchivoBlack-Regular.ttf"));
  const pill = { display: "flex", border: "6px solid #111111", boxShadow: "8px 8px 0 #111111" } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "40px 56px 48px",
          color: "#111111",
          fontFamily: "Archivo",
          backgroundColor: "#B6F22E",
          backgroundImage: "repeating-linear-gradient(135deg, #B6F22E 0px, #B6F22E 28px, #C3F54F 28px, #C3F54F 56px)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {ogMark(92)}
            <div style={{ display: "flex", fontSize: 46 }}>SUPRIZEGO</div>
          </div>
          <div style={{ ...pill, backgroundColor: "#FF8FB8", borderRadius: 18, padding: "12px 24px", fontSize: 26, transform: "rotate(2deg)" }}>
            HALAMAN KEJUTAN INTERAKTIF
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 76 }}>TAK PERLU PIDATO.</div>
          <div style={{ ...pill, backgroundColor: "#FFF4E0", borderRadius: 24, padding: "14px 30px", fontSize: 66, transform: "rotate(-1.5deg)" }}>
            BIARKAN LINKNYA BERCERITA.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ ...pill, backgroundColor: "#111111", color: "#FFF4E0", borderRadius: 20, padding: "18px 34px", fontSize: 34 }}>
            BIKIN KEJUTANMU SEKARANG
          </div>
          <div style={{ display: "flex", fontSize: 34 }}>suprizego.us.ci</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: font, weight: 400, style: "normal" }] },
  );
}
