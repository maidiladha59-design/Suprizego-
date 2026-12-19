"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { beep, isMuted, setMuted } from "@/lib/pixel-sound";
import { sfx } from "@/lib/scene-sound";
import { startAmbience } from "@/lib/scene-ambience";
import { SCENE_FX, SceneFxContext } from "@/components/surprise/scene-fx";
import { SceneCanvas, captionBus, stepBus } from "@/components/surprise/scene-kit";
import { makeOpening, openingPrompt } from "@/components/surprise/scene-opening";
import { getSceneStory, storyNotesFor, type SceneKind } from "@/lib/scene-story";
import { vaultDigits } from "@/lib/vault-code";
import { pixelTheme } from "@/lib/pixel-themes";
import { SpeakerIcon } from "@/components/ui/speaker-icon";
import { Kelereng, Kunci, Siram, Toga } from "@/components/surprise/scene-games";
import { PinataGame as Pinata } from "@/components/surprise/scene-pinata";
import { Harta, Kembar, Labirin, Tangkap } from "@/components/surprise/scene-games-2";
import { Balon, Bintang } from "@/components/surprise/scene-games-3";
import { Roket } from "@/components/surprise/scene-games-4";
import { Buku } from "@/components/surprise/scene-games-5";
import { Gerbang } from "@/components/surprise/scene-games-6";
import { Ijazah } from "@/components/surprise/scene-games-7";
import { Kado } from "@/components/surprise/scene-games-8";
import { Lemari } from "@/components/surprise/scene-games-9";
import { Kereta } from "@/components/surprise/scene-games-10";
import { Toples } from "@/components/surprise/scene-games-11";
import { Poles, Sorot } from "@/components/surprise/scene-games-12";
import { Bianglala, Piknik, Rumah } from "@/components/surprise/scene-games-13";
import { Beruang, Mangkuk, Payung, Perahu } from "@/components/surprise/scene-games-14";
import { Halte, Lentera, Pesta } from "@/components/surprise/scene-games-15";
import { Kapur, Loteng, Salju, Surat, Taman } from "@/components/surprise/scene-games-16";
import { Awan, Jembatan, Jendela, Mercusuar } from "@/components/surprise/scene-games-17";
import { KotakPos } from "@/components/surprise/scene-games-18";
import { Loker, LorongBuku } from "@/components/surprise/scene-games-20";
import { Teleskop, Lampion, Cincin, Bendera } from "@/components/surprise/scene-games-19";

/**
 * Bingkai penuh untuk game adegan. Alur: pembuka khas game -> main game (kata impian muncul tiap tahap selesai) -> langsung lanjut
 * ke halaman berikutnya (foto kenangan) tanpa amplop atau deretan catatan. Adegan memenuhi lebar bingkai, dialog bisa digulir.
 */
const GAMES = { loker: Loker, lorongbuku: LorongBuku, teleskop: Teleskop, lampion: Lampion, cincin: Cincin, bendera: Bendera, kunci: Kunci, pinata: Pinata, kelereng: Kelereng, siram: Siram, toga: Toga, labirin: Labirin, tangkap: Tangkap, kembar: Kembar, harta: Harta, bintang: Bintang, balon: Balon, roket: Roket, buku: Buku, gerbang: Gerbang, ijazah: Ijazah, kado: Kado, lemari: Lemari, kereta: Kereta, toples: Toples, sorot: Sorot, poles: Poles, rumah: Rumah, bianglala: Bianglala, piknik: Piknik, mangkuk: Mangkuk, beruang: Beruang, perahu: Perahu, payung: Payung, halte: Halte, lentera: Lentera, pesta: Pesta, loteng: Loteng, salju: Salju, taman: Taman, kapur: Kapur, surat: Surat, awan: Awan, kotakpos: KotakPos, jembatan: Jembatan, jendela: Jendela, mercusuar: Mercusuar };
const PLUM = "#2A1B3D";

type Phase = "intro" | "play";

type Props = {
  kind: SceneKind;
  moment: string;
  specialDay?: string | null;
  recipient: string;
  notes?: readonly string[];
  /** Kode brankas 3 angka (hanya dipakai game Brankas Surat). */
  vaultCode?: string | null;
  t: (text: string) => string;
  onTap: () => void;
  onDone: () => void;
  hideSound?: boolean;
};

export function SceneStage({ kind, moment, specialDay, recipient, notes, vaultCode, t, onTap, onDone, hideSound = false }: Props) {
  const story = useMemo(() => getSceneStory(kind, moment, specialDay ?? null), [kind, moment, specialDay]);
  const theme = pixelTheme(moment, specialDay ?? null, kind);
  const code = useMemo(() => vaultDigits(vaultCode), [vaultCode]);
  const list = useMemo(() => storyNotesFor(story, recipient, notes), [story, recipient, notes]);
  const [phase, setPhase] = useState<Phase>(kind === "loker" || kind === "lorongbuku" || kind === "teleskop" || kind === "lampion" || kind === "cincin" || kind === "bendera" || kind === "roket" || kind === "toga" || kind === "buku" || kind === "gerbang" || kind === "ijazah" || kind === "kado" || kind === "lemari" || kind === "kereta" || kind === "toples" || kind === "sorot" || kind === "poles" || kind === "rumah" || kind === "bianglala" || kind === "piknik" || kind === "mangkuk" || kind === "beruang" || kind === "perahu" || kind === "payung" || kind === "halte" || kind === "lentera" || kind === "pesta" || kind === "loteng" || kind === "salju" || kind === "taman" || kind === "kapur" || kind === "surat" || kind === "awan" || kind === "kotakpos" || kind === "jembatan" || kind === "jendela" || kind === "mercusuar" ? "play" : "intro");
  const [open, setOpen] = useState<number | null>(null);
  const [muted, setMutedState] = useState(false);
  const [drops, setDrops] = useState(0);
  const [gameCaption, setGameCaption] = useState<{ text: string; withName: boolean } | null>(null);
  const [backLabel, setBackLabel] = useState<string | null>(null);
  const openRef = useRef<number | null>(null);
  const winRef = useRef(false);
  const pendingWin = useRef(false);
  const totalRef = useRef(0);
  const dropsRef = useRef(0);
  const phaseRef = useRef<Phase>(phase);
  const resumeRef = useRef<(() => void) | null>(null);
  const gameBox = useRef<HTMLDivElement>(null);
  const openingTitle0 = t(story.title[0]);
  const openingTitle1 = t(story.title[1]);
  const openingText = t(openingPrompt(kind));
  const opening = useMemo(() => makeOpening(kind, [openingTitle0, openingTitle1], openingText), [kind, openingTitle0, openingTitle1, openingText]);
  const Game = GAMES[kind];
  useEffect(() => {
    if (phase !== "play") return;
    return startAmbience(kind, theme.night);
  }, [phase, kind, theme.night]);
  captionBus.handler = (text, withName = false) => setGameCaption({ text, withName });
  phaseRef.current = phase;
  openRef.current = open;

  /** Dipanggil game tiap satu tahap selesai: tampilkan catatan berikutnya. true = game menunggu resume. */
  function onStep(n: number, total: number, resume?: () => void, back?: string): boolean {
    if (phaseRef.current !== "play") return false;
    // Maksimal 3 kata per game. Game dengan 3 tahap atau kurang (mis. Brankas, Toga) juga membuka kata di tahap terakhir.
    const want = Math.min(list.length, 3);
    const useLast = want > total - 1;
    const maxDrops = useLast ? Math.min(want, total) : want;
    totalRef.current = maxDrops;
    if (dropsRef.current >= maxDrops) return false;
    const marks = new Set<number>();
    for (let k = 1; k <= maxDrops; k += 1) {
      const th = useLast ? k : Math.floor((total * k) / (maxDrops + 1));
      if (th >= 1 && th <= total) marks.add(th);
    }
    const order = [...marks].sort((a, b) => a - b);
    if (!order.includes(n)) return false;
    const idx = dropsRef.current;
    dropsRef.current = idx + 1;
    setDrops(idx + 1);
    // lepas sentuhan yang masih tertahan di kanvas game supaya tidak "menempel" saat catatan terbuka
    const cv = gameBox.current?.querySelector("canvas");
    for (const type of ["pointerup", "pointercancel", "pointerleave"]) cv?.dispatchEvent(new Event(type));
    resumeRef.current = resume ?? null;
    setBackLabel(back ? t(back) : null);
    window.setTimeout(() => {
      sfx("note");
      setOpen(idx);
    }, 450);
    return resume !== undefined;
  }
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  useEffect(() => {
    stepBus.handler = (n, total, resume, back) => onStepRef.current(n, total, resume, back);
    return () => {
      stepBus.handler = null;
      captionBus.handler = null;
    };
  }, []);

  useEffect(() => {
    setMutedState(isMuted());
  }, []);

  function finish() {
    if (winRef.current) return;
    winRef.current = true;
    window.setTimeout(() => onDone(), 400);
  }

  function onWin() {
    beep("menang");
    sfx("ting");
    if (phaseRef.current !== "play") return;
    // bila kartu kata impian masih terbuka, tunggu ditutup dulu
    if (openRef.current !== null) {
      winRef.current = false;
      pendingWin.current = true;
      return;
    }
    finish();
  }

  function closeNote() {
    if (open === null) return;
    sfx("page");
    setOpen(null);
    if (resumeRef.current) {
      const go = resumeRef.current;
      resumeRef.current = null;
      go();
    }
    if (pendingWin.current) {
      pendingWin.current = false;
      finish();
    }
  }

  const caption =
    phase === "intro"
      ? `${t("Untuk")} ${recipient}\n${openingText}`
      : gameCaption
        ? `${gameCaption.withName ? `${t("Untuk")} ${recipient}\n` : ""}${gameCaption.text}`
        : drops > 0 ? `${t(story.hint)}\n✉ ${drops}/${totalRef.current}` : t(story.hint);

  const noteCard: ReactNode =
    open === null ? null : (
          <div className="absolute inset-0 flex items-center justify-center p-[6%]">
            <div className="max-h-full w-full overflow-y-auto border-4 border-[#FFC857] bg-[#FFEFD0] p-1 shadow-[0_0_0_4px_#2A1B3D]">
              <div className="border-4 px-4 py-6" style={{ borderColor: PLUM }}>
                <p className="text-sm font-bold" style={{ color: "#7a3f5c" }}>
                  {t(story.noteLabel)} {open + 1} / {totalRef.current}
                </p>
                <p data-no-translate className="mt-4 break-words font-bold leading-snug" style={{ color: PLUM, fontSize: "clamp(1.05rem, 5.4vw, 1.5rem)" }}>
                  {list[open]}
                </p>
                <button
                  type="button"
                  onClick={closeNote}
                  className="mt-5 border-4 px-4 py-3 font-bold shadow-[0_4px_0_#b8566e]"
                  style={{ borderColor: PLUM, backgroundColor: "#FFC857", color: PLUM }}
                >
                  {backLabel ?? t(story.back)}
                </button>
              </div>
            </div>
          </div>
    );

  const playOverlay: ReactNode = (
    <div className="pointer-events-none absolute inset-0">
      {open !== null ? <div className="pointer-events-auto absolute inset-0 bg-[#140d1c]/60">{noteCard}</div> : null}
    </div>
  );

  const overlay: ReactNode =
    phase === "intro" ? (
      <div className="pointer-events-auto absolute inset-0">
        <div className="absolute inset-0">
          <SceneCanvas
            aria={openingText}
            caption=""
            setup={opening}
            theme={theme}
            onWin={() => {
              sfx("page");
              onTap();
              setPhase("play");
            }}
          />
        </div>
      </div>
    ) : phase === "play" ? (
      playOverlay
    ) : null;

  return (
    <div
      className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden text-center font-mono"
      style={{ background: `linear-gradient(#2b1a3f, color-mix(in srgb, ${theme.color} 16%, #170f22))` }}
    >
      {/* Adegan selalu muat utuh di ruang yang tersedia (tanpa digulir): lebarnya mengikuti tinggi kotak. */}
      <div className="sg-fit-box relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-start justify-center">
          <div className="sg-fit relative shrink-0"  ref={gameBox}>
            <SceneFxContext.Provider value={SCENE_FX[kind] ?? null}>
              <Game key={phase === "intro" ? "intro" : "run"} onWin={onWin} t={t} theme={theme} code={code} />
            </SceneFxContext.Provider>
            <div className="pointer-events-none absolute left-0 top-0 aspect-[160/192] w-full">
              {overlay}
            </div>
      <div className="flex min-h-[3.25rem] w-full items-center gap-2 px-3 py-2">
        <p className="min-w-0 flex-1 whitespace-pre-line text-xs font-bold leading-snug text-[#FFD36B]">{caption}</p>
        {hideSound ? null : (
          <button
            type="button"
            aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
            onClick={() => {
              setMuted(!muted);
              setMutedState(!muted);
            }}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-[#FFC857] bg-[#1d1226] text-[#FFC857]"
          >
            <SpeakerIcon muted={muted} className="size-5" />
          </button>
        )}
      </div>
          </div>
        </div>
      </div>
    </div>
  );
}
