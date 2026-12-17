import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { ogHeart, ogMark, ogSparkle } from "@/lib/og-mark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ada kejutan buat kamu! Tautan resmi SuprizeGo, aman dibuka.";

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://suprizego.us.ci";

/** Kado besar: kotak pink, pita kuning, simpul pita. Hanya elemen SVG dasar supaya aman untuk Satori. */
function giftBox(width: number) {
  return (
    <svg width={width} height={(width * 190) / 200} viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="182" rx="74" ry="7" fill="#111111" opacity="0.25" />
      <rect x="36" y="100" width="140" height="82" rx="8" fill="#111111" />
      <rect x="30" y="94" width="140" height="82" rx="8" fill="#FF4D8D" stroke="#111111" strokeWidth="5" />
      <circle cx="52" cy="118" r="5" fill="#FFF4E0" />
      <circle cx="56" cy="152" r="5" fill="#FFF4E0" />
      <circle cx="146" cy="120" r="5" fill="#FFF4E0" />
      <circle cx="142" cy="154" r="5" fill="#FFF4E0" />
      <rect x="88" y="94" width="24" height="82" fill="#FFCA3A" stroke="#111111" strokeWidth="4" />
      <rect x="18" y="64" width="164" height="38" rx="9" fill="#FF8FB8" stroke="#111111" strokeWidth="5" />
      <rect x="88" y="64" width="24" height="38" fill="#FFCA3A" stroke="#111111" strokeWidth="4" />
      <path d="M100 64C78 56 56 52 52 36 49 22 66 16 78 24 90 32 98 50 100 64Z" fill="#FFCA3A" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />
      <path d="M100 64C122 56 144 52 148 36 151 22 134 16 122 24 110 32 102 50 100 64Z" fill="#FFCA3A" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="64" r="11" fill="#FFCA3A" stroke="#111111" strokeWidth="5" />
    </svg>
  );
}

function checkMark(size: number) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 12.8l4.6 4.6L19 7.4" fill="none" stroke="#111111" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function SurpriseOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const safeSlug = /^[A-Za-z0-9_-]{1,80}$/.test(slug) ? slug : "";
  const pageUrl = `${SITE}/p/${safeSlug}`;
  const host = new URL(SITE).host;

  const font = await readFile(join(process.cwd(), "assets/ArchivoBlack-Regular.ttf"));
  const qr = await QRCode.toDataURL(pageUrl, {
    width: 300,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#111111", light: "#FFFFFF" },
  });
  const hard = { display: "flex", border: "6px solid #111111", boxShadow: "8px 8px 0 #111111" } as const;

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
        {/* kolom kiri: ajakan dan lencana aman */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, padding: "40px 0 44px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {ogMark(70)}
            <div style={{ display: "flex", fontSize: 38 }}>SUPRIZEGO</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 94, lineHeight: 0.98 }}>
              <div style={{ display: "flex" }}>ADA KEJUTAN</div>
              <div style={{ display: "flex", color: "#FF4D8D" }}>BUAT KAMU!</div>
            </div>
            <div style={{ ...hard, backgroundColor: "#FFF4E0", borderRadius: 22, padding: "10px 24px", fontSize: 30, alignSelf: "flex-start", transform: "rotate(-1.5deg)" }}>
              PINDAI QR / KETUK TAUTAN
            </div>
          </div>

          {/* lencana aman: pembeda dari link phishing */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ ...hard, alignItems: "center", gap: 16, backgroundColor: "#FFFFFF", borderRadius: 26, padding: "12px 26px 12px 14px", alignSelf: "flex-start", boxShadow: "8px 8px 0 #111111" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 62, height: 62, borderRadius: 62, backgroundColor: "#B6F22E", border: "5px solid #111111" }}>
                {checkMark(38)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
                <div style={{ display: "flex", fontSize: 30 }}>LINK AMAN</div>
                <div style={{ display: "flex", fontSize: 21, color: "#4B463D" }}>Bukan phishing, tanpa minta password</div>
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 24, paddingLeft: 6 }}>{host}</div>
          </div>
        </div>

        {/* kolom kanan: kado dan QR */}
        <div style={{ position: "absolute", left: 770, top: 14, display: "flex", transform: "rotate(5deg)" }}>{giftBox(290)}</div>
        <div style={{ position: "absolute", left: 1010, top: 40, display: "flex", transform: "rotate(14deg)" }}>{ogHeart(64, "#FF4D8D")}</div>
        <div style={{ position: "absolute", left: 742, top: 44, display: "flex" }}>{ogSparkle(52, "#FFF4E0")}</div>
        <div style={{ position: "absolute", left: 1080, top: 210, display: "flex" }}>{ogSparkle(40, "#4CC9F0")}</div>
        <div
          style={{
            ...hard,
            position: "absolute",
            left: 1062,
            top: 26,
            alignItems: "center",
            justifyContent: "center",
            width: 84,
            height: 84,
            borderRadius: 84,
            backgroundColor: "#FFCA3A",
            fontSize: 56,
            boxShadow: "5px 5px 0 #111111",
            border: "5px solid #111111",
          }}
        >
          ?
        </div>

        <div
          style={{
            ...hard,
            position: "absolute",
            left: 800,
            top: 300,
            width: 330,
            height: 330,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFFFFF",
            borderRadius: 36,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={280} height={280} alt="" />
        </div>
        <div
          style={{
            ...hard,
            position: "absolute",
            left: 770,
            top: 270,
            backgroundColor: "#FF6A3D",
            borderRadius: 18,
            padding: "6px 18px",
            fontSize: 24,
            transform: "rotate(-6deg)",
            boxShadow: "5px 5px 0 #111111",
            border: "5px solid #111111",
          }}
        >
          PINDAI AKU
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: font, weight: 400, style: "normal" }] },
  );
}
