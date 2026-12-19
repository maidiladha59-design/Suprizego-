"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { BAYER4, displayFont, INK } from "@/components/surprise/scene-kit";
import { BalonKejutan, Atap, Halte, Jendela, KadoBertumpuk, KeretaPesta, KotakPos, KueMalam, Lampion, Loker, Lorong, PinataPesta, TamanLampu, ToplesPermen } from "@/components/landing/design-art-a";
import { Bianglala, BeruangTambal, BungaLayu, HujanReda, JembatanDamai, KotakCincin, MangkukEmas, Mercusuar, PayungBersama, PerahuKertas, PiknikSenja, RasiKita, RumahKita, TeplesKenangan } from "@/components/landing/design-art-b";
import { BolaSalju, GerbangKampus, GulunganIjazah, HariToga, KotakSuratMerahMuda, LenteraRindu, Loteng, MerahPutih, PanggungSelamat, PapanTulis, PerpusTerakhir, PestaSahabat, PialaJuara, RoketCita, TamanIbu } from "@/components/landing/design-art-c";

/** Satu thumbnail per desain galeri (digambar vektor, lalu diubah jadi piksel saat tampil), dipetakan lewat id galeri. */
const ART: Record<string, ComponentType> = {
  "pengakuan-loker": Loker,
  "pengakuan-jendela": Jendela,
  "pengakuan-kotak-pos": KotakPos,
  "pengakuan-atap": Atap,
  "pengakuan-lorong": Lorong,
  "pengakuan-halte": Halte,
  "pengakuan-lampion": Lampion,
  "ulang-tahun-kue": KueMalam,
  "ulang-tahun-balon": BalonKejutan,
  "ulang-tahun-pinata": PinataPesta,
  "ulang-tahun-kado": KadoBertumpuk,
  "ulang-tahun-toples": ToplesPermen,
  "ulang-tahun-kereta": KeretaPesta,
  "ulang-tahun-taman": TamanLampu,
  "anniversary-rasi": RasiKita,
  "anniversary-rumah": RumahKita,
  "anniversary-cincin": KotakCincin,
  "anniversary-bianglala": Bianglala,
  "anniversary-toples": TeplesKenangan,
  "anniversary-mercusuar": Mercusuar,
  "anniversary-piknik": PiknikSenja,
  "minta-maaf-hujan": HujanReda,
  "minta-maaf-mangkuk": MangkukEmas,
  "minta-maaf-bunga": BungaLayu,
  "minta-maaf-perahu": PerahuKertas,
  "minta-maaf-payung": PayungBersama,
  "minta-maaf-jembatan": JembatanDamai,
  "minta-maaf-beruang": BeruangTambal,
  "wisuda-toga": HariToga,
  "wisuda-roket": RoketCita,
  "wisuda-panggung": PanggungSelamat,
  "wisuda-gerbang": GerbangKampus,
  "wisuda-perpus": PerpusTerakhir,
  "wisuda-ijazah": GulunganIjazah,
  "wisuda-piala": PialaJuara,
  "kenangan-loteng": Loteng,
  "kenangan-salju": BolaSalju,
  "kenangan-lentera": LenteraRindu,
  "kenangan-merah-putih": MerahPutih,
  "kenangan-taman-ibu": TamanIbu,
  "kenangan-papan-tulis": PapanTulis,
  "kenangan-kotak-surat": KotakSuratMerahMuda,
  "kenangan-pesta-sahabat": PestaSahabat,
};

export function hasDesignArt(id: string) {
  return id in ART;
}

/** Ukuran gambar piksel (sumber vektor 300 x 360 dibagi 2,5) dan jumlah tingkat warna per kanal. */
const SCALE = 2.5;
const PW = 120;
const PH = 144;
const LEVELS = 10;

const cache = new Map<string, string>();

type TitleLine = { text: string; x: number; y: number; fill: string; size: number };

/** Mengubah SVG thumbnail menjadi gambar piksel kecil (warna dikurangi, judul digambar ulang tajam). */
async function pixelate(svg: SVGSVGElement): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const titles: TitleLine[] = [];
  clone.querySelectorAll("[data-art-title]").forEach((g) => {
    const size = parseFloat(g.getAttribute("font-size") ?? "28");
    g.querySelectorAll("text").forEach((t) => {
      titles.push({
        text: t.textContent ?? "",
        x: parseFloat(t.getAttribute("x") ?? "150"),
        y: parseFloat(t.getAttribute("y") ?? "70"),
        fill: t.getAttribute("fill") ?? "#ffffff",
        size,
      });
    });
    g.remove();
  });
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "300");
  clone.setAttribute("height", "360");
  clone.removeAttribute("class");
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  await new Promise<void>((ok, bad) => {
    img.onload = () => ok();
    img.onerror = () => bad(new Error("svg"));
    img.src = url;
  });
  URL.revokeObjectURL(url);

  const big = document.createElement("canvas");
  big.width = 300;
  big.height = 360;
  big.getContext("2d")?.drawImage(img, 0, 0, 300, 360);
  const small = document.createElement("canvas");
  small.width = PW;
  small.height = PH;
  const c = small.getContext("2d");
  if (!c) throw new Error("canvas");
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(big, 0, 0, PW, PH);

  // palet dikurangi dengan dither berpola (Bayer), seperti gambar game lama
  const data = c.getImageData(0, 0, PW, PH);
  const px = data.data;
  for (let yy = 0; yy < PH; yy += 1) {
    for (let xx = 0; xx < PW; xx += 1) {
      const thr = ((BAYER4[(yy & 3) * 4 + (xx & 3)] as number) + 0.5) / 16;
      const o = (yy * PW + xx) * 4;
      for (let k = 0; k < 3; k += 1) {
        const v = ((px[o + k] as number) / 255) * (LEVELS - 1);
        const lo = Math.floor(v);
        const q = Math.min(LEVELS - 1, lo + (v - lo > thr ? 1 : 0));
        px[o + k] = Math.round((q * 255) / (LEVELS - 1));
      }
      px[o + 3] = 255;
    }
  }
  c.putImageData(data, 0, 0);

  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  for (const t of titles) {
    c.font = displayFont(t.size / SCALE);
    c.strokeStyle = INK;
    c.lineWidth = 5 / SCALE;
    c.strokeText(t.text, t.x / SCALE, t.y / SCALE);
    c.fillStyle = t.fill;
    c.fillText(t.text, t.x / SCALE, t.y / SCALE);
  }
  return small.toDataURL("image/png");
}

export function DesignArt({ id }: { id: string }) {
  const Art = ART[id];
  const holder = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(() => cache.get(id) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hit = cache.get(id);
    if (hit) {
      setSrc(hit);
      return;
    }
    const svg = holder.current?.querySelector("svg");
    if (!svg) return;
    let alive = true;
    pixelate(svg)
      .then((url) => {
        cache.set(id, url);
        if (alive) setSrc(url);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!Art) return <div className="size-full bg-ink" aria-hidden="true" />;
  return (
    <div className="relative size-full bg-ink" aria-hidden="true">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={{ imageRendering: "pixelated" }} />
      ) : null}
      {/* Sumber vektor: disembunyikan, hanya dipakai untuk dibuat jadi piksel (tampil bila gagal). */}
      <div ref={holder} hidden={!failed} className="size-full">
        {src ? null : <Art />}
      </div>
    </div>
  );
}
