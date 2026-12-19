"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { beep, isMuted, setMuted, startMusic, stopMusic } from "@/lib/pixel-sound";
import { SpeakerIcon } from "@/components/ui/speaker-icon";
import { startAmbience } from "@/lib/scene-ambience";
import { Petualangan } from "@/components/surprise/pixel-adventure";
import { Kelereng, Kunci, Pinata, Siram, Toga } from "@/components/surprise/scene-games";
import { SceneStage } from "@/components/surprise/scene-stage";
import { SceneCanvas } from "@/components/surprise/scene-kit";
import { makeOpening, openingPrompt } from "@/components/surprise/scene-opening";
import { isSceneKind } from "@/lib/scene-story";
import { PixelSprite } from "@/components/landing/pixel-sprite";
import { pixelTheme, type PixelTheme, type Sprite } from "@/lib/pixel-themes";

/** Mini game HD. Alur: layar judul, main, surat ditemukan. Tidak ada kalah. */
export type PixelKind = "loker" | "lorongbuku" | "teleskop" | "lampion" | "cincin" | "bendera" | "petualangan" | "labirin" | "tangkap" | "kembar" | "harta" | "kunci" | "pinata" | "kelereng" | "siram" | "toga" | "bintang" | "balon" | "roket" | "buku" | "gerbang" | "ijazah" | "kado" | "lemari" | "kereta" | "toples" | "sorot" | "poles" | "rumah" | "bianglala" | "piknik" | "mangkuk" | "beruang" | "perahu" | "payung" | "halte" | "lentera" | "pesta" | "loteng" | "salju" | "taman" | "kapur" | "surat" | "awan" | "jembatan" | "jendela" | "mercusuar" | "kotakpos";

/** Game bergaya adegan penuh: punya efek suara tema sendiri, tanpa musik latar. */
const SCENE_KINDS: readonly string[] = ["loker", "lorongbuku", "teleskop", "lampion", "cincin", "bendera", "kunci", "pinata", "kelereng", "siram", "toga", "bintang", "balon", "roket", "buku", "gerbang", "ijazah", "kado", "lemari", "kereta", "toples", "sorot", "poles", "rumah", "bianglala", "piknik", "mangkuk", "beruang", "perahu", "payung", "halte", "lentera", "pesta", "loteng", "salju", "taman", "kapur", "surat", "awan", "jembatan", "jendela", "mercusuar", "kotakpos"];
export const PIXEL_KINDS: readonly string[] = ["petualangan", "labirin", "tangkap", "kembar", "harta", ...SCENE_KINDS];

export function Pixel({ name, color = "#111" }: { name: Sprite; color?: string }) {
  return <PixelSprite name={name} color={color} />;
}

const TITLE: Record<PixelKind, [string, string]> = {
  petualangan: ["Petualangan", "Ketuk untuk melompat, kumpulkan 6 benda, capai hadiah."],
  labirin: ["Labirin Surat", "Ketuk arah yang dituju, antar tokohmu ke ujung labirin."],
  tangkap: ["Hujan Hati", "Ketuk atau geser di layar, tangkap 8 benda yang jatuh."],
  kembar: ["Kartu Kembar", "Temukan semua pasangan gambar."],
  harta: ["Gali Harta", "Gali tanah dan temukan 3 harta."],
  bintang: ["Rasi Bintang", "Sambung 8 bintang, tiap bintang memunculkan satu kata."],
  balon: ["Balon Rahasia", "Pecahkan balon sesuai nomor, kata rahasia terkumpul."],
  kado: ["Kado Bertumpuk", "Ketuk kado berpita emas, tiap kado membuka satu doa."],
  halte: ["Halte Senja", "Seret balon berpesan ke tali di bangku."],
  lentera: ["Lentera Rindu", "Ketuk lentera yang meredup agar tetap menyala."],
  pesta: ["Pesta Sahabat", "Tiru urutan tos para sahabat."],
  loteng: ["Kotak di Loteng", "Kelupas pita, ketuk tiap kenangan yang melayang keluar."],
  salju: ["Bola Salju", "Kocok bola salju, ketuk bintang emas yang melayang."],
  taman: ["Taman Ibu", "Geser kaleng, siram lima bunga layu sampai mekar."],
  kapur: ["Papan Tulis Guru", "Seret kapur melewati titik-titik di papan tulis."],
  surat: ["Kotak Surat Merah Muda", "Tarik dan lepas untuk melempar surat ke kotak surat."],
  loker: ["Loker Rahasia", "Cari angka di loker, buka loker merah muda."],
  lorongbuku: ["Lari di Lorong Buku", "Lompati buku, ambil catatan kecil."],
  teleskop: ["Rasi Kita", "Geser lensa teleskop ke tiap bintang."],
  lampion: ["Lampion Malam", "Jentik kelereng, nyalakan lampion."],
  cincin: ["Kotak Cincin", "Putar jari melepas pita kotak."],
  bendera: ["Lari Merah Putih", "Ketuk cepat, estafet bendera."],
  kotakpos: ["Kotak Pos Tengah Malam", "Ketuk surat di bawah cahaya lampu jalan."],
  awan: ["Hujan Reda", "Tahan awan hujan sampai reda, pelangi muncul."],
  jembatan: ["Jembatan Damai", "Tahan sisi kiri dan kanan, dua tokoh bertemu di tengah."],
  jendela: ["Jendela Seberang", "Ketuk jendela yang berdenyut hati."],
  mercusuar: ["Mercusuar Senja", "Arahkan cahaya mercusuar ke kapal."],
  mangkuk: ["Mangkuk Emas", "Seret kepingan, sambung dengan emas."],
  beruang: ["Beruang Bertambal", "Seret tambalan ke lubang yang sama bentuknya."],
  perahu: ["Perahu Kertas", "Geser jari, arahkan perahu menghindari batu."],
  payung: ["Payung Bersama", "Geser payung, lindungi dua orang dari hujan."],
  rumah: ["Rumah Kita", "Ketuk saat lantai tepat di atas rumah."],
  bianglala: ["Bianglala Berdua", "Ketuk saat gondola merah muda di peron."],
  piknik: ["Piknik Senja", "Ketuk burung yang mengincar makanan di tikar."],
  sorot: ["Panggung Selamat", "Geser jari, sorotkan lampu ke tiap huruf SELAMAT!."],
  poles: ["Piala Juara", "Gosok piala berdebu sampai berkilau."],
  toples: ["Toples Permen", "Ketuk saat permen tepat di atas toples."],
  kereta: ["Kereta Pesta", "Tahan layar untuk jalan, lepas untuk berhenti di peron."],
  lemari: ["Kue Tengah Malam", "Ketuk lemari dapur, temukan lilin, kue, dan kartu doa."],
  ijazah: ["Gulungan Ijazah", "Putar kode angkatan, buka peti, ketuk isinya."],
  gerbang: ["Gerbang Kampus", "Tahan layar untuk berjalan sampai gerbang kampus."],
  buku: ["Perpustakaan Terakhir", "Ketuk buku berpita hati di rak, tiap buku membuka satu kata."],
  roket: ["Roket Cita-Cita", "Tahan layar untuk mesin, daratkan roket di landasan."],
  kunci: ["Brankas Surat", "Putar roda angka sampai brankas terbuka."],
  pinata: ["Pukul Piñata", "Ayun tongkat saat piñata lewat."],
  kelereng: ["Jentik Kelereng", "Jentik kelereng ke toples hati."],
  siram: ["Siram Bunga Layu", "Tuang air sampai bunga mekar lagi."],
  toga: ["Hari Toga", "Tarik tirai, berjalan ke meja hakim, lempar topi."],
};

type GameProps = { onWin: () => void; t: (text: string) => string; theme: PixelTheme };

const MAZE = ["0001000", "1101010", "0000010", "0111110", "0100000", "0101110", "0001000"];

function Labirin({ onWin, theme }: GameProps) {
  const [[x, y], setPos] = useState<[number, number]>([0, 0]);
  function move(dx: number, dy: number) {
    const nx = x + dx;
    const ny = y + dy;
    if (MAZE[ny]?.[nx] !== "0") return;
    beep("langkah");
    setPos([nx, ny]);
    if (nx === 6 && ny === 6) onWin();
  }
  /** Ketuk labirin: tokoh melangkah satu petak ke arah yang diketuk (relatif terhadap posisinya). */
  function tap(e: ReactPointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const dc = Math.floor(((e.clientX - box.left) / box.width) * 7) - x;
    const dr = Math.floor(((e.clientY - box.top) / box.height) * 7) - y;
    if (dc === 0 && dr === 0) return;
    if (Math.abs(dc) >= Math.abs(dr)) move(Math.sign(dc), 0);
    else move(0, Math.sign(dr));
  }
  return (
    <>
      <div onPointerDown={tap} style={{ touchAction: "none" }} className="grid w-full max-w-[224px] grid-cols-7 border-4 border-ink bg-paper">
        {MAZE.flatMap((row, r) =>
          [...row].map((cell, c) => (
            <div key={`${r}-${c}`} className={`aspect-square p-0.5 ${cell === "1" ? "bg-ink" : ""}`}>
              {c === x && r === y ? <Pixel name="orang" color="#7C5CFF" /> : c === 6 && r === 6 ? <Pixel name={theme.goal} color={theme.color} /> : null}
            </div>
          )),
        )}
      </div>
    </>
  );
}

function Tangkap({ onWin, theme }: GameProps) {
  const [state, setState] = useState({ basket: 2, x: 0, y: 0, score: 0 });
  const won = state.score >= 8;
  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => {
      setState((s) => {
        if (s.y < 5) return { ...s, y: s.y + 1 };
        const caught = s.x === s.basket;
        return { ...s, y: 0, x: (s.x * 3 + 2) % 5, score: s.score + (caught ? 1 : 0) };
      });
    }, 260);
    return () => window.clearInterval(id);
  }, [won]);
  useEffect(() => {
    if (won) onWin();
  }, [won, onWin]);
  useEffect(() => {
    if (state.score > 0 && state.score < 8) beep("ambil");
  }, [state.score]);
  /** Ketuk atau geser di area game: keranjang pindah ke kolom yang disentuh. */
  const aim = (e: ReactPointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const col = Math.min(4, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * 5)));
    setState((s) => ({ ...s, basket: col }));
  };
  return (
    <>
      <p className="mb-2 text-xs font-bold">{state.score}/8</p>
      <div onPointerDown={aim} onPointerMove={(e) => (e.buttons ? aim(e) : undefined)} style={{ touchAction: "none" }} className="grid w-full max-w-[200px] grid-cols-5 border-4 border-ink bg-ink">
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="aspect-square p-1">
            {i === state.y * 5 + state.x ? <Pixel name={theme.item} color="#FF8FB8" /> : i === 30 + state.basket ? <Pixel name="keranjang" color="#FFD84D" /> : null}
          </div>
        ))}
      </div>
    </>
  );
}

function Kembar({ onWin, theme }: GameProps) {
  const extra = (["hati", "bintang", "surat", "bunga", "kunci", "orang"] as Sprite[]).filter((n) => n !== theme.item && n !== theme.goal);
  const faces: Sprite[] = [theme.item, theme.goal, ...extra.slice(0, 4)];
  const CARDS = [0, 3, 2, 4, 5, 1, 3, 0, 4, 2, 1, 5].map((n) => faces[n] ?? "hati");
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Sprite[]>([]);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function flip(i: number) {
    const card = CARDS[i];
    if (!card || open.length === 2 || open.includes(i) || found.includes(card)) return;
    beep("langkah");
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const match = CARDS[next[0] ?? 0] === card;
    timer.current = window.setTimeout(() => {
      setOpen([]);
      if (!match) return beep("luput");
      beep("ambil");
      setFound([...found, card]);
      if (found.length === 5) onWin();
    }, match ? 300 : 700);
  }
  return (
    <div className="grid w-full max-w-[240px] grid-cols-3 gap-2">
      {CARDS.map((card, i) => {
        const shown = open.includes(i) || found.includes(card);
        return (
          <button key={i} type="button" onClick={() => flip(i)} aria-label={`Kartu ${i + 1}`} className={`aspect-square border-4 border-ink p-2.5 shadow-[3px_3px_0_#111] ${shown ? "bg-paper" : "bg-pink"}`}>
            {shown ? <Pixel name={card} color={theme.color} /> : null}
          </button>
        );
      })}
    </div>
  );
}

const KEYS = [4, 11, 18];

function Harta({ onWin, t, theme }: GameProps) {
  const [dug, setDug] = useState<number[]>([]);
  const count = dug.filter((i) => KEYS.includes(i)).length;
  function dig(i: number) {
    if (dug.includes(i)) return;
    beep(KEYS.includes(i) ? "ambil" : "langkah");
    setDug([...dug, i]);
    if (KEYS.includes(i) && count === 2) onWin();
  }
  return (
    <>
      <p className="mb-2 text-xs font-bold">{count}/3</p>
      <div className="grid w-full max-w-[240px] grid-cols-5 gap-1">
        {Array.from({ length: 20 }, (_, i) => (
          <button key={i} type="button" onClick={() => dig(i)} aria-label={`Petak ${i + 1}`} className={`aspect-square border-[3px] border-ink p-1 ${dug.includes(i) ? "bg-paper" : "bg-[#B5713C]"}`}>
            {dug.includes(i) ? (
              KEYS.includes(i) ? <Pixel name={theme.item} color={theme.color} /> : (
                <span className="text-xs font-bold text-ink">{Math.min(...KEYS.map((k) => Math.abs((k % 5) - (i % 5)) + Math.abs(Math.floor(k / 5) - Math.floor(i / 5))))}</span>
              )
            ) : null}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] font-bold">{t("Angka = jarak ke harta terdekat")}</p>
    </>
  );
}

const GAMES = { petualangan: Petualangan, labirin: Labirin, tangkap: Tangkap, kembar: Kembar, harta: Harta, kunci: Kunci, pinata: Pinata, kelereng: Kelereng, siram: Siram, toga: Toga };

type Props = { moment: string; specialDay?: string | null; kind: PixelKind; recipient: string; notes?: readonly string[]; vaultCode?: string | null; t: (text: string) => string; onTap: () => void; onDone: () => void; hideSound?: boolean };

export function PixelGame(props: Props) {
  if (isSceneKind(props.kind)) {
    return <SceneStage {...props} kind={props.kind} />;
  }
  return <ClassicPixelGame {...props} />;
}

function ClassicPixelGame({ moment, specialDay, kind, recipient, t, onTap, onDone, hideSound = false }: Props) {
  const [phase, setPhase] = useState<"title" | "play" | "won">("title");
  const Game = GAMES[kind as keyof typeof GAMES];
  const [name, hint] = TITLE[kind];
  const theme = pixelTheme(moment, specialDay, kind);
  const music = false; // Revision 144: tanpa musik latar, hanya efek suara game
  const [muted, setMutedState] = useState(false);
  const openText = t(openingPrompt("petualangan"));
  const opening = useMemo(() => makeOpening("petualangan", ["PETUALANGAN", "8-BIT"], openText), [openText]);
  useEffect(() => {
    setMutedState(isMuted());
    return () => stopMusic();
  }, []);
  useEffect(() => {
    if (phase !== "play") return;
    return startAmbience(kind, theme.night);
  }, [phase, kind, theme.night]);
  const win = useRef(() => {
    stopMusic();
    beep("menang");
    setPhase("won");
  }).current;

  return (
    <div style={{ backgroundColor: theme.bg }} className="relative my-1 flex min-h-0 flex-1 flex-col items-center overflow-y-auto rounded-2xl border-4 border-ink px-2 py-3 text-center font-mono text-ink [justify-content:safe_center]">
      <span className="border-4 border-ink bg-lime px-3 py-1 text-xs font-bold uppercase text-ink shadow-[4px_4px_0_#111]">{t(name)}</span>
      {hideSound ? null : <button
        type="button"
        aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
        onClick={() => { setMuted(!muted); setMutedState(!muted); if (muted && music) startMusic(theme.mood); else stopMusic(); }}
        className="absolute right-2 top-2 z-10 size-9 border-4 border-ink bg-paper text-sm"
      >
        <SpeakerIcon muted={muted} className="mx-auto size-5" />
      </button>}
      <span className="mt-2 text-[11px] font-bold uppercase">{t(theme.label)}</span>
      {phase === "title" ? (
        <>
          <p className="mt-3 text-xs font-bold uppercase">{t("Ada titipan buat…")}</p>
          <h1 data-no-translate className="max-w-full break-words font-display text-3xl uppercase">{recipient}</h1>
          <div className="mt-3 w-full max-w-[300px]">
            <SceneCanvas
              aria={openText}
              caption=""
              setup={opening}
              theme={theme}
              onWin={() => {
                beep("mulai");
                if (music) startMusic(theme.mood);
                onTap();
                setPhase("play");
              }}
            />
          </div>
        </>
      ) : phase === "play" ? (
        <>
          <p className="my-3 max-w-[260px] text-xs font-bold">{t(hint)}</p>
          <Game onWin={win} t={t} theme={theme} />
        </>
      ) : (
        <>
          <div className="my-6 size-32 animate-float-soft"><Pixel name={theme.goal} color={theme.color} /></div>
          <p className="mb-5 text-sm font-bold uppercase">{t("Level selesai! Suratnya ketemu.")}</p>
          <button type="button" onClick={onDone} className="border-4 border-ink bg-lime px-6 py-3 font-bold uppercase text-ink shadow-[4px_4px_0_#111]">
            {t("Buka suratnya")}
          </button>
        </>
      )}
    </div>
  );
}
