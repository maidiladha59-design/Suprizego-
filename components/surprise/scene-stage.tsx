"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { beep, isMuted, setMuted } from "@/lib/pixel-sound";
import { sfx } from "@/lib/scene-sound";
import { getSceneStory, sceneSecret, storyNotesFor, type SceneKind } from "@/lib/scene-story";
import { vaultDigits } from "@/lib/vault-code";
import { pixelTheme } from "@/lib/pixel-themes";
import { SpeakerIcon } from "@/components/ui/speaker-icon";
import { Kelereng, Kunci, Pinata, Siram, Toga } from "@/components/surprise/scene-games";
import { Harta, Kembar, Labirin, Tangkap } from "@/components/surprise/scene-games-2";
import { Balon, Bintang } from "@/components/surprise/scene-games-3";
import { Roket } from "@/components/surprise/scene-games-4";
import { SceneMascot } from "@/components/surprise/scene-mascot";
import { gridPathD } from "@/lib/smooth-grid";

/**
 * Bingkai penuh untuk game adegan. Alur: tarik amplop -> main game -> baca catatan satu per satu
 * -> gunting amplop rahasia -> lanjut ke surat. Adegan memenuhi lebar bingkai, dialog bisa digulir.
 */
const GAMES = { kunci: Kunci, pinata: Pinata, kelereng: Kelereng, siram: Siram, toga: Toga, labirin: Labirin, tangkap: Tangkap, kembar: Kembar, harta: Harta, bintang: Bintang, balon: Balon, roket: Roket };
const PLUM = "#2A1B3D";
const NOTE_COLORS = ["#F6D55C", "#F28BA8", "#6FD3C4", "#F2A65A"];
const SHADOW_TITLE = "3px 3px 0 #111, -2px -2px 0 #111, 2px -2px 0 #111, -2px 2px 0 #111, 0 4px 0 #111";

type Phase = "intro" | "play" | "notes" | "secret";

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

const HEART_D = gridPathD(["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]);

function Heart({ className }: { className?: string }) {
  return (
    <svg viewBox="-0.3 -0.3 7.6 6.6" aria-hidden="true" className={className} fill="#EC4D78" stroke="#EC4D78" strokeWidth="0.14" strokeLinejoin="round">
      <path d={HEART_D} />
    </svg>
  );
}

function Scissors() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-9 rotate-90" fill="none" stroke="#111" strokeWidth="2.6" strokeLinecap="square">
      <path d="M6 3l12 13M18 3L6 16" />
      <circle cx="6" cy="19.5" r="2.6" />
      <circle cx="18" cy="19.5" r="2.6" />
    </svg>
  );
}

function EnvelopePull({ onPulled, label }: { onPulled: () => void; label: string }) {
  const [dy, setDy] = useState(0);
  const start = useRef<number | null>(null);
  const cur = useRef(0);
  return (
    <div className="absolute left-1/2 top-[55%] w-[58%] -translate-x-1/2 select-none text-center">
      <div className="mx-auto h-3 w-full border-4 border-[#111] bg-[#1d1226]" />
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onPulled();
        }}
        onPointerDown={(e) => {
          start.current = e.clientY;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // abaikan
          }
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          cur.current = Math.max(0, Math.min(150, e.clientY - start.current));
          setDy(cur.current);
        }}
        onPointerUp={() => {
          const pulled = cur.current > 60 || (start.current !== null && cur.current < 4);
          start.current = null;
          cur.current = 0;
          setDy(0);
          if (pulled) onPulled();
        }}
        onPointerCancel={() => {
          start.current = null;
          cur.current = 0;
          setDy(0);
        }}
        style={{ transform: `translateY(${dy}px)`, touchAction: "none" }}
        className="relative -mt-1 cursor-grab"
      >
        <div className="mx-auto w-[86%] border-4 border-[#111] bg-[#FF9DB8] pb-7 pt-5 shadow-[4px_4px_0_#111]">
          <div className="mx-auto h-1.5 w-1/2 bg-[#EC4D78]" />
        </div>
      </div>
      <p className="mt-6 animate-pulse text-sm font-bold text-[#FFD36B]">{label}</p>
    </div>
  );
}

function SecretEnvelope({ t, onCut, recipient, title, drag: dragLabel }: { t: (s: string) => string; onCut: () => void; recipient: string; title: string; drag: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const drag = useRef(false);
  const ticks = useRef(0);
  const done = useRef(false);
  function move(clientX: number) {
    const box = track.current?.getBoundingClientRect();
    if (!box || done.current) return;
    const v = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
    const tick = Math.floor(v * 10);
    if (tick > ticks.current) sfx("tick", tick);
    ticks.current = Math.max(ticks.current, tick);
    setP((old) => Math.max(old, v));
    if (v > 0.93) {
      done.current = true;
      setP(1);
      sfx("snip");
      window.setTimeout(onCut, 750);
    }
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[5%]">
      <div className="max-h-full w-full overflow-y-auto border-4 border-[#FF9DB8] bg-[#FFEFD8] p-1 shadow-[0_0_0_4px_#2A1B3D]">
        <div className="border-4 px-3 py-6" style={{ borderColor: PLUM }}>
          <Heart className="mx-auto h-9" />
          <p className="mt-3 text-sm font-bold" style={{ color: "#7a3f5c" }}>{t(title)}</p>
          <div
            ref={track}
            onPointerDown={(e) => {
              drag.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // abaikan
              }
              move(e.clientX);
            }}
            onPointerMove={(e) => drag.current && move(e.clientX)}
            onPointerUp={() => (drag.current = false)}
            onPointerCancel={() => (drag.current = false)}
            style={{ touchAction: "none" }}
            className="relative mx-auto mt-5 h-[112px] w-full overflow-hidden border-4 border-[#2A1B3D] bg-[#FF93A9]"
          >
            <div className="absolute inset-x-0 top-0 h-[46px] bg-[#FFB1BC]" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
            <div className="absolute left-0 right-0 top-[18px] border-t-[3px] border-dashed border-[#2A1B3D]" />
            <div className="absolute left-0 top-[18px] h-[3px] bg-[#FFEFD8]" style={{ width: `${p * 100}%`, transform: "translateY(-3px)" }} />
            <div
              className="absolute top-[2px] flex size-[34px] items-center justify-center border-[3px] border-[#2A1B3D] bg-[#FFC857]"
              style={{ left: `calc(${p * 100}% - ${p * 34}px)` }}
            >
              <Scissors />
            </div>
          </div>
          <p className="mt-4 text-sm font-bold" style={{ color: PLUM }}>
            {t(dragLabel)} →
          </p>
          <p data-no-translate className="mt-1 text-xs font-bold" style={{ color: "#7a3f5c" }}>{recipient}</p>
        </div>
      </div>
    </div>
  );
}

export function SceneStage({ kind, moment, specialDay, recipient, notes, vaultCode, t, onTap, onDone, hideSound = false }: Props) {
  const story = useMemo(() => getSceneStory(kind, moment, specialDay ?? null), [kind, moment, specialDay]);
  const secret = sceneSecret(specialDay ? "pengakuan" : moment);
  const theme = pixelTheme(moment, specialDay ?? null, kind);
  const code = useMemo(() => vaultDigits(vaultCode), [vaultCode]);
  const list = useMemo(() => storyNotesFor(story, recipient, notes), [story, recipient, notes]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [open, setOpen] = useState<number | null>(null);
  const [read, setRead] = useState<number[]>([]);
  const [muted, setMutedState] = useState(false);
  const [drops, setDrops] = useState(0);
  const [toast, setToast] = useState<number | null>(null);
  const taps = useRef(0);
  const readCount = useRef(0);
  const toastTimer = useRef<number | null>(null);
  const Game = GAMES[kind];
  /** Amplop yang bisa didapat saat bermain: satu catatan terakhir sengaja disimpan untuk setelah menang. */
  const maxDrops = Math.max(0, list.length - 1);
  const STEP_TAPS = 5;

  function onGameTap() {
    if (phase !== "play" || drops >= maxDrops) return;
    taps.current += 1;
    if (taps.current % STEP_TAPS !== 0) return;
    const idx = drops;
    setDrops(idx + 1);
    setToast(idx);
    sfx("note");
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    setMutedState(isMuted());
  }, []);

  function onWin() {
    beep("menang");
    sfx("ting");
    setToast(null);
    setPhase((p) => (p === "play" ? (readCount.current >= list.length ? "secret" : "notes") : p));
  }

  function openNote(i: number) {
    sfx("note");
    setToast(null);
    setOpen(i);
  }

  function closeNote() {
    if (open === null) return;
    sfx("page");
    const next = read.includes(open) ? read : [...read, open];
    setRead(next);
    readCount.current = next.length;
    setOpen(null);
    if (phase === "notes" && next.length >= list.length) window.setTimeout(() => setPhase("secret"), 500);
  }

  const caption =
    phase === "intro"
      ? `${t("Untuk")} ${recipient}\n${t(secret.pullHint)} ↓`
      : phase === "play"
        ? drops > 0 ? `${t(story.hint)}\n✉ ${drops}/${maxDrops}` : t(story.hint)
        : phase === "notes"
          ? `${read.length}/${list.length} ${t(story.noteLabel.toLowerCase())} ${t("dibaca")}\n${t(story.shelf)}`
          : t(secret.drag) + " →";

  const noteCard: ReactNode =
    open === null ? null : (
          <div className="absolute inset-0 flex items-center justify-center p-[6%]">
            <div className="max-h-full w-full overflow-y-auto border-4 border-[#FFC857] bg-[#FFEFD0] p-1 shadow-[0_0_0_4px_#2A1B3D]">
              <div className="border-4 px-4 py-6" style={{ borderColor: PLUM }}>
                <p className="text-sm font-bold" style={{ color: "#7a3f5c" }}>
                  {t(story.noteLabel)} {open + 1} / {list.length}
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
                  {t(story.back)}
                </button>
              </div>
            </div>
          </div>
    );

  const playOverlay: ReactNode = (
    <div className="pointer-events-none absolute inset-0">
      {drops > 0 ? (
        <div className="absolute left-2 top-2 z-20 flex items-center gap-1.5 rounded-full border-[3px] border-[#FFC857] bg-[#1d1226]/90 px-3 py-1.5 text-xs font-bold text-[#FFC857]">
          <span aria-hidden="true">✉</span>
          <span>
            {drops}/{maxDrops}
          </span>
        </div>
      ) : null}
      {toast !== null && open === null ? (
        <button
          type="button"
          onClick={() => openNote(toast)}
          className="pointer-events-auto absolute inset-x-[6%] bottom-[9%] z-20 flex items-center gap-3 rounded-2xl border-[3px] border-[#2A1B3D] bg-[#FFEFD0] px-3 py-3 text-left shadow-[0_6px_0_rgba(0,0,0,0.35)] animate-bounce"
          style={{ animationIterationCount: 2, animationDuration: "0.7s" }}
        >
          <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-[#2A1B3D] text-xl" style={{ backgroundColor: NOTE_COLORS[toast % NOTE_COLORS.length] }}>
            ✉
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold" style={{ color: "#7a3f5c" }}>{t("Amplop didapat!")} · {t("Ketuk untuk membuka")}</span>
            <span data-no-translate className="mt-0.5 block truncate text-sm font-bold" style={{ color: PLUM }}>{(list[toast] ?? "").slice(0, 38)}…</span>
          </span>
        </button>
      ) : null}
      {open !== null ? <div className="pointer-events-auto absolute inset-0 bg-[#140d1c]/60">{noteCard}</div> : null}
    </div>
  );

  const overlay: ReactNode =
    phase === "intro" ? (
      <div className="pointer-events-auto absolute inset-0 bg-[#140d1c]/45">
        <h2
          className="sg-scene-title absolute inset-x-0 top-[30%] px-3 font-display uppercase leading-[0.92]"
          style={{ textShadow: SHADOW_TITLE }}
        >
          <span className="block text-[#FFF4E0]">{t(story.title[0])}</span>
          <span className="block text-[#FFC857]">{t(story.title[1])}</span>
        </h2>
        <EnvelopePull
          label={t(secret.pull)}
          onPulled={() => {
            sfx("page");
            onTap();
            setPhase("play");
          }}
        />
      </div>
    ) : phase === "notes" ? (
      <div className="pointer-events-auto absolute inset-0 bg-[#140d1c]/60">
        {open === null ? (
          <div className="absolute inset-x-0 top-[38%] flex flex-wrap items-center justify-center gap-3 px-[8%]">
            {list.map((_, i) => (
              <NoteChip key={i} i={i} color={NOTE_COLORS[i % NOTE_COLORS.length] ?? "#F6D55C"} done={read.includes(i)} onOpen={() => openNote(i)} />
            ))}
          </div>
        ) : (
          noteCard
        )}
      </div>
    ) : phase === "secret" ? (
      <div className="pointer-events-auto absolute inset-0 bg-[#140d1c]/60">
        <SecretEnvelope t={t} recipient={recipient} title={secret.title} drag={secret.drag} onCut={() => onDone()} />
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
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="sg-fit relative shrink-0" onPointerDownCapture={onGameTap}>
            <Game onWin={onWin} t={t} theme={theme} code={code} />
            <div className="pointer-events-none absolute left-0 top-0 aspect-[160/192] w-full">
              {overlay}
              <SceneMascot pet={story.pet} interactive={phase !== "play"} className="absolute left-[30%] top-[10%] z-10 w-[36%]" />
            </div>
            {hideSound ? null : (
              <button
                type="button"
                aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
                onClick={() => {
                  setMuted(!muted);
                  setMutedState(!muted);
                }}
                className="absolute right-2 top-2 z-20 flex size-11 items-center justify-center rounded-full border-[3px] border-[#FFC857] bg-[#1d1226] text-[#FFC857]"
              >
                <SpeakerIcon muted={muted} className="size-6" />
              </button>
            )}
          </div>
        </div>
      </div>
      <p className="mx-auto min-h-[3.25rem] w-full max-w-[420px] shrink-0 whitespace-pre-line px-4 py-2 text-xs font-bold leading-snug text-[#FFD36B]">{caption}</p>
    </div>
  );
}

function NoteChip({ i, color, done, onOpen }: { i: number; color: string; done: boolean; onOpen: () => void }) {
  const [dy, setDy] = useState(0);
  const y0 = useRef<number | null>(null);
  const cur = useRef(0);
  return (
    <button
      type="button"
      aria-label={`${i + 1}`}
      onPointerDown={(e) => {
        y0.current = e.clientY;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // abaikan
        }
      }}
      onPointerMove={(e) => {
        if (y0.current === null) return;
        cur.current = Math.min(0, Math.max(-60, e.clientY - y0.current));
        setDy(cur.current);
      }}
      onPointerUp={() => {
        y0.current = null;
        cur.current = 0;
        setDy(0);
        onOpen();
      }}
      style={{ backgroundColor: color, transform: `translateY(${dy}px) rotate(${(i % 2 ? 4 : -4)}deg)`, touchAction: "none", opacity: done ? 0.55 : 1 }}
      className="relative flex size-[72px] items-center justify-center border-[3px] border-[#2A1B3D] font-display text-3xl text-[#2A1B3D] shadow-[3px_3px_0_#111]"
    >
      <span className="absolute -top-2 left-1/2 h-3 w-8 -translate-x-1/2 bg-[#FFF4E0]/70" />
      {done ? "✓" : i + 1}
    </button>
  );
}
