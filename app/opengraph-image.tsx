import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogHeart, ogMark, ogMascot, ogSparkle } from "@/lib/og-mark";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "SuprizeGo — tak perlu pidato, biarkan linknya bercerita";

/** Titik confetti berwarna di sekitar maskot dan di tepi gambar. */
const DOTS = [
  { x: 690, y: 150, s: 30, c: "#FF8FB8", r: 0 },
  { x: 1140, y: 110, s: 22, c: "#4CC9F0", r: 0 },
  { x: 1120, y: 470, s: 34, c: "#FFCA3A", r: 0 },
  { x: 720, y: 520, s: 26, c: "#FF6A3D", r: 0 },
  { x: 1150, y: 300, s: 18, c: "#FF4D8D", r: 0 },
  { x: 768, y: 96, s: 16, c: "#FFF4E0", r: 0 },
] as const;

const BARS = [
  { x: 1090, y: 210, w: 46, h: 18, c: "#4CC9F0", r: 28 },
  { x: 700, y: 260, w: 40, h: 16, c: "#FF4D8D", r: -24 },
  { x: 1000, y: 40, w: 44, h: 16, c: "#FFCA3A", r: 18 },
  { x: 820, y: 580, w: 44, h: 16, c: "#4CC9F0", r: -16 },
] as const;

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
          position: "relative",
          color: "#111111",
          fontFamily: "Archivo",
          backgroundColor: "#B6F22E",
          backgroundImage: "repeating-linear-gradient(135deg, #B6F22E 0px, #B6F22E 28px, #C3F54F 28px, #C3F54F 56px)",
        }}
      >
        {/* confetti warna-warni */}
        {DOTS.map((dot) => (
          <div
            key={`${dot.x}-${dot.y}`}
            style={{
              position: "absolute",
              left: dot.x,
              top: dot.y,
              width: dot.s,
              height: dot.s,
              borderRadius: dot.s,
              backgroundColor: dot.c,
              border: "4px solid #111111",
            }}
          />
        ))}
        {BARS.map((bar) => (
          <div
            key={`${bar.x}-${bar.y}`}
            style={{
              position: "absolute",
              left: bar.x,
              top: bar.y,
              width: bar.w,
              height: bar.h,
              borderRadius: 6,
              backgroundColor: bar.c,
              border: "4px solid #111111",
              transform: `rotate(${bar.r}deg)`,
            }}
          />
        ))}

        {/* kolom kiri: merek dan pesan */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 740,
            padding: "40px 0 48px 56px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {ogMark(84)}
            <div style={{ display: "flex", fontSize: 44 }}>SUPRIZEGO</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 88, lineHeight: 0.98 }}>
              <div style={{ display: "flex" }}>TAK PERLU</div>
              <div style={{ display: "flex" }}>PIDATO.</div>
            </div>
            <div
              style={{
                ...pill,
                flexDirection: "column",
                backgroundColor: "#FFF4E0",
                borderRadius: 24,
                padding: "12px 30px 16px",
                fontSize: 46,
                lineHeight: 1.08,
                transform: "rotate(-1.5deg)",
              }}
            >
              <div style={{ display: "flex" }}>BIARKAN LINKNYA</div>
              <div style={{ display: "flex", color: "#FF4D8D" }}>BERCERITA.</div>
            </div>
          </div>

          <div style={{ display: "flex" }}>
            <div style={{ ...pill, backgroundColor: "#111111", color: "#FFF4E0", borderRadius: 20, padding: "16px 30px", fontSize: 30, boxShadow: "8px 8px 0 #FF6A3D" }}>
              BIKIN KEJUTANMU SEKARANG
            </div>
          </div>
        </div>

        {/* label kanan atas */}
        <div
          style={{
            ...pill,
            position: "absolute",
            right: 52,
            top: 36,
            backgroundColor: "#FF8FB8",
            borderRadius: 18,
            padding: "10px 22px",
            fontSize: 22,
            transform: "rotate(2deg)",
          }}
        >
          HALAMAN KEJUTAN INTERAKTIF
        </div>

        {/* panggung maskot */}
        <div
          style={{
            position: "absolute",
            left: 806,
            top: 128,
            width: 340,
            height: 340,
            borderRadius: 340,
            backgroundColor: "#FFCA3A",
            border: "8px solid #111111",
            boxShadow: "12px 12px 0 #111111",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 842,
            top: 168,
            width: 268,
            height: 268,
            borderRadius: 268,
            backgroundColor: "#FFE9A8",
            border: "5px dashed #111111",
          }}
        />
        <div style={{ position: "absolute", left: 776, top: 108, display: "flex" }}>{ogMascot(400)}</div>

        {/* hati dan bintang melayang */}
        <div style={{ position: "absolute", left: 1062, top: 118, display: "flex", transform: "rotate(14deg)" }}>{ogHeart(72, "#FF4D8D")}</div>
        <div style={{ position: "absolute", left: 786, top: 100, display: "flex", transform: "rotate(-12deg)" }}>{ogHeart(50, "#FF8FB8")}</div>
        <div style={{ position: "absolute", left: 1090, top: 360, display: "flex" }}>{ogSparkle(56, "#FFF4E0")}</div>
        <div style={{ position: "absolute", left: 770, top: 400, display: "flex" }}>{ogSparkle(44, "#4CC9F0")}</div>

        {/* stiker ajakan */}
        <div
          style={{
            ...pill,
            position: "absolute",
            left: 790,
            top: 452,
            flexDirection: "column",
            backgroundColor: "#FF6A3D",
            borderRadius: 22,
            padding: "10px 24px 12px",
            fontSize: 30,
            lineHeight: 1.1,
            transform: "rotate(-5deg)",
          }}
        >
          <div style={{ display: "flex" }}>ADA KEJUTAN</div>
          <div style={{ display: "flex" }}>BUAT KAMU!</div>
        </div>

        <div style={{ position: "absolute", left: 876, top: 566, display: "flex", fontSize: 30 }}>suprizego.us.ci</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: font, weight: 400, style: "normal" }] },
  );
}
