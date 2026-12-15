"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  MAX_WORD_LENGTH,
  getAgreeItems,
  type AgreeGame,
  type CardGame,
  type ExtraGame,
  type NumberGame,
  type ScratchGame,
  type WheelGame,
  type WordGame,
} from "@/lib/games";
import { SgIcon, type SgIconName } from "@/components/ui/sg-icons";
import { Confetti, GameShell, NextButton, senderLabel, type GameViewProps } from "./game-ui";

type Props = GameViewProps & { game: ExtraGame; photoUrls: string[] };
type Shared = GameViewProps;

const panel =
  "relative overflow-hidden rounded-2xl border-[3px] border-ink bg-paper p-4 shadow-[4px_4px_0_0_#111]";
const chip =
  "inline-block rounded-xl border-[3px] border-ink px-3 py-1.5 font-display text-xs uppercase shadow-[3px_3px_0_0_#111]";
const COLORS = ["#FF8FB8", "#FFCA3A", "#B6F22E", "#FF6A3D", "#7DD3FC", "#C4B5FD"];

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function nextLabel(isLast: boolean) {
  return isLast ? "Lanjut" : "Game berikutnya";
}

/** Kartu hasil akhir yang dipakai bersama semua game. */
function Result({
  icon,
  title,
  big,
  text,
  isLast,
  onAdvance,
}: {
  icon: SgIconName;
  title: string;
  big?: string;
  text: string;
  isLast: boolean;
  onAdvance: () => void;
}) {
  return (
    <div className={`${panel} text-center`} role="status">
      <Confetti />
      <div aria-hidden="true" className="sg-party-icons relative">
        <SgIcon name={icon} className="size-14" />
      </div>
      <p className="relative mt-2 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
        {title}
      </p>
      {big ? <p className="relative mt-1 font-display text-5xl leading-none">{big}</p> : null}
      <p className="relative mt-3 text-sm font-bold leading-5">{text}</p>
      <NextButton onClick={onAdvance} dark>
        {nextLabel(isLast)}
      </NextButton>
    </div>
  );
}

export function ExtraGameView(props: Props) {
  return (
    <div className="contents" data-game={props.game.type}>
      <GameByType {...props} />
    </div>
  );
}

function GameByType({ game, photoUrls, ...shared }: Props) {
  switch (game.type) {
    case "kartu":
      return <CardView game={game} {...shared} />;
    case "gosok":
      return <ScratchView game={game} {...shared} />;
    case "roda":
      return <WheelView game={game} {...shared} />;
    case "pasangan":
      return <MemoryView {...shared} />;
    case "tangkap":
      return <CatchView {...shared} />;
    case "ketuk":
      return <TapView {...shared} />;
    case "kata":
      return <WordView game={game} {...shared} />;
    case "angka":
      return <NumberView game={game} {...shared} />;
    case "sepaham":
      return <AgreeView game={game} {...shared} />;
    case "puzzle":
      return <PuzzleView photoUrl={photoUrls[0] ?? ""} {...shared} />;
  }
}

function Shell({
  shared,
  title,
  subtitle,
  skip = true,
  children,
}: {
  shared: Shared;
  title: string;
  subtitle: string;
  skip?: boolean;
  children: ReactNode;
}) {
  return (
    <GameShell
      gameNumber={shared.gameNumber}
      totalGames={shared.totalGames}
      title={title}
      subtitle={subtitle}
      onSkip={shared.onSkip}
      showSkip={skip}
      embedded={shared.embedded}
    >
      {children}
    </GameShell>
  );
}

/* ───────────── Kartu Rahasia ───────────── */
function CardView({ game, ...shared }: Shared & { game: CardGame }) {
  const cards = game.messages.map((m) => m.trim()).filter(Boolean);
  const [picked, setPicked] = useState<number | null>(null);
  const icons: SgIconName[] = ["mail", "gift", "star", "clover"];
  return (
    <Shell
      shared={shared}
      title="Kartu Rahasia"
      subtitle={game.prompt.trim() || "Pilih satu kartu rahasia"}
      skip={picked === null}
    >
      <div className="grid grid-cols-2 gap-3">
        {cards.map((message, index) => {
          const open = picked === index;
          const closed = picked !== null && !open;
          return (
            <button
              key={index}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(index)}
              aria-label={open ? message : `Kartu ${index + 1}`}
              className={`relative flex min-h-32 flex-col items-center justify-center rounded-2xl border-[3px] border-ink p-3 text-center shadow-[4px_4px_0_0_#111] transition-all duration-500 ${
                open ? "col-span-2 scale-[1.02] bg-sun" : closed ? "scale-95 opacity-40" : "hover:-translate-y-1 active:translate-y-0.5"
              }`}
              style={open ? undefined : { backgroundColor: COLORS[index % COLORS.length] }}
            >
              {open ? (
                <>
                  <SgIcon name={icons[index % icons.length]!} className="sg-party-icons size-10" />
                  <span className="mt-2 text-base font-extrabold leading-6">{message}</span>
                </>
              ) : (
                <>
                  <SgIcon name={icons[index % icons.length]!} className="size-11" />
                  <span className="mt-1 font-display text-[11px] uppercase">Kartu {index + 1}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <NextButton onClick={shared.onAdvance} dark>
          {nextLabel(shared.isLast)}
        </NextButton>
      ) : null}
    </Shell>
  );
}

/* ───────────── Kartu Gosok ───────────── */
function ScratchView({ game, ...shared }: Shared & { game: ScratchGame }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const wrap = box.current;
    if (!el || !wrap) return;
    el.width = wrap.clientWidth;
    el.height = wrap.clientHeight;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, el.width, el.height);
    grad.addColorStop(0, "#d9d9d9");
    grad.addColorStop(0.5, "#f5f5f5");
    grad.addColorStop(1, "#b8b8b8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.fillStyle = "#6b6b6b";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOSOK DI SINI", el.width / 2, el.height / 2 + 5);
  }, []);

  function scratch(x: number, y: number) {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  function check() {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 64) if (data[i] === 0) clear += 1;
    if (clear / (data.length / 64) > 0.45) setDone(true);
  }

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    scratch(event.clientX - rect.left, event.clientY - rect.top);
  }

  return (
    <Shell shared={shared} title="Kartu Gosok" subtitle={game.prompt.trim() || "Gosok untuk buka kejutan"} skip={!done}>
      <div ref={box} className="relative h-44 overflow-hidden rounded-2xl border-[3px] border-ink bg-sun shadow-[4px_4px_0_0_#111]">
        <div className="absolute inset-0 flex items-center justify-center p-5 text-center">
          <p className="text-lg font-extrabold leading-6">{game.secret}</p>
        </div>
        <canvas
          ref={canvas}
          aria-label="Area gosok"
          className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : ""}`}
          onPointerDown={(event) => {
            drawing.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            point(event);
          }}
          onPointerMove={(event) => drawing.current && point(event)}
          onPointerUp={() => {
            drawing.current = false;
            check();
          }}
        />
      </div>
      {done ? (
        <NextButton onClick={shared.onAdvance} dark>
          {nextLabel(shared.isLast)}
        </NextButton>
      ) : (
        <button
          type="button"
          onClick={() => setDone(true)}
          className="mx-auto mt-3 block border-b border-ink/70 text-[12px] font-bold"
        >
          buka langsung
        </button>
      )}
    </Shell>
  );
}

/* ───────────── Roda Janji ───────────── */
function WheelView({ game, ...shared }: Shared & { game: WheelGame }) {
  const segments = game.segments.map((s) => s.trim()).filter(Boolean);
  const n = segments.length;
  const step = 360 / n;
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const gradient = segments
    .map((_, i) => `${COLORS[i % COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`)
    .join(", ");

  function spin() {
    if (spinning || winner !== null) return;
    const target = Math.floor(Math.random() * n);
    const base = rotation - (rotation % 360);
    setRotation(base + 360 * 5 + (360 - (target + 0.5) * step));
    setSpinning(true);
    window.setTimeout(() => {
      setSpinning(false);
      setWinner(target);
    }, 4200);
  }

  if (winner !== null) {
    return (
      <Shell shared={shared} title="Roda Janji" subtitle="Rodanya sudah berhenti!" skip={false}>
        <Result
          icon="wheel"
          title="Janji untukmu"
          text={segments[winner] ?? ""}
          isLast={shared.isLast}
          onAdvance={shared.onAdvance}
        />
      </Shell>
    );
  }

  return (
    <Shell shared={shared} title="Roda Janji" subtitle={game.prompt.trim() || "Putar rodanya!"} skip={!spinning}>
      <div className="relative mx-auto aspect-square w-full max-w-64">
        <div
          aria-hidden="true"
          className="absolute -top-2 left-1/2 z-10 size-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-ink"
        />
        <div
          className="relative size-full rounded-full border-4 border-ink shadow-[4px_4px_0_0_#111]"
          style={{
            background: `conic-gradient(${gradient})`,
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 1)" : "none",
          }}
        >
          {segments.map((label, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{ transform: `rotate(${(i + 0.5) * step}deg)` }}
            >
              <span className="absolute left-1/2 top-[9%] w-[34%] -translate-x-1/2 text-center text-[10px] font-extrabold leading-3">
                {label}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-ink bg-paper text-xl">
          <SgIcon name="heart" className="size-7" />
        </div>
      </div>
      <NextButton onClick={spin}>{spinning ? "Berputar..." : "Putar sekarang"}</NextButton>
    </Shell>
  );
}

/* ───────────── Cocokkan Kartu ───────────── */
const PAIRS: SgIconName[] = ["heart", "gift", "rose", "chocolate", "balloon", "star"];

function MemoryView(shared: Shared) {
  const deck = useMemo(() => shuffle([...PAIRS, ...PAIRS]), []);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const done = matched.length === deck.length;

  function flip(index: number) {
    if (open.length >= 2 || open.includes(index) || matched.includes(index)) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next as [number, number];
      if (deck[a] === deck[b]) {
        setMatched((m) => [...m, a, b]);
        setOpen([]);
      } else {
        window.setTimeout(() => setOpen([]), 750);
      }
    }
  }

  return (
    <Shell shared={shared} title="Cocokkan Kartu" subtitle={`Cari 6 pasangan yang sama · ${moves} langkah`} skip={!done}>
      {done ? (
        <Result
          icon="cards"
          title="Semua pasangan ketemu"
          big={`${moves}`}
          text={moves <= 8 ? "Ingatanmu tajam banget!" : moves <= 14 ? "Lumayan jago!" : "Yang penting selesai. Hebat!"}
          isLast={shared.isLast}
          onAdvance={shared.onAdvance}
        />
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {deck.map((emoji, index) => {
            const show = open.includes(index) || matched.includes(index);
            const hit = matched.includes(index);
            return (
              <button
                key={index}
                type="button"
                onClick={() => flip(index)}
                aria-label={show ? "Kartu terbuka" : "Kartu tertutup"}
                className={`sg-flip ${show ? "is-open" : ""} ${hit ? "is-hit" : ""}`}
              >
                <span className="sg-flip__inner">
                  <span className="sg-flip__back"><SgIcon name="mail" className="size-8" /></span>
                  <span className="sg-flip__front">{show ? <SgIcon name={emoji} className="size-9" /> : null}</span>
                </span>
                {hit ? (
                  <span aria-hidden="true" className="sg-burst">
                    {Array.from({ length: 8 }, (_, n) => <i key={n} style={{ rotate: `${n * 45}deg` }} />)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

/* ───────────── Tangkap Hati ───────────── */
type Drop = { id: number; x: number; emoji: SgIconName; dur: number; bad: boolean };

function CatchView(shared: Shared) {
  const [phase, setPhase] = useState<"ready" | "play" | "done">("ready");
  const [drops, setDrops] = useState<Drop[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(20);
  const counter = useRef(0);

  useEffect(() => {
    if (phase !== "play") return;
    const spawn = window.setInterval(() => {
      counter.current += 1;
      const bad = Math.random() < 0.2;
      const drop: Drop = {
        id: counter.current,
        x: 4 + Math.random() * 82,
        emoji: bad ? "heart-broken" : (["heart", "heart-orange", "rose", "gift"] as SgIconName[])[Math.floor(Math.random() * 4)]!,
        dur: 2.2 + Math.random() * 1.6,
        bad,
      };
      setDrops((list) => [...list.slice(-12), drop]);
    }, 480);
    const tick = window.setInterval(() => {
      setLeft((t) => {
        if (t <= 1) {
          setPhase("done");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(spawn);
      window.clearInterval(tick);
    };
  }, [phase]);

  function hit(drop: Drop) {
    setDrops((list) => list.filter((d) => d.id !== drop.id));
    setScore((s) => Math.max(0, s + (drop.bad ? -2 : 1)));
  }

  if (phase === "done") {
    return (
      <Shell shared={shared} title="Tangkap Hati" subtitle="Waktu habis!" skip={false}>
        <Result
          icon="heart"
          title="Hati yang kamu tangkap"
          big={`${score}`}
          text={score >= 20 ? "Penangkap hati sejati!" : score >= 10 ? "Lumayan, hatinya banyak!" : "Coba lagi nanti, ya. Tetap lucu."}
          isLast={shared.isLast}
          onAdvance={shared.onAdvance}
        />
      </Shell>
    );
  }

  return (
    <Shell shared={shared} title="Tangkap Hati" subtitle={phase === "play" ? `Sisa ${left} detik · skor ${score}` : "Tap hati yang jatuh, hindari hati patah"} skip={phase === "ready"}>
      <div className="relative h-72 touch-manipulation overflow-hidden rounded-2xl border-[3px] border-ink bg-[linear-gradient(#fff4e0,#ffd6e6)] shadow-[4px_4px_0_0_#111]">
        {phase === "ready" ? (
          <div className="absolute inset-0 grid place-items-center p-4">
            <NextButton onClick={() => setPhase("play")}>Mulai · 20 detik</NextButton>
          </div>
        ) : (
          drops.map((drop) => (
            <button
              key={drop.id}
              type="button"
              aria-label={drop.bad ? "Hati patah" : "Hati"}
              onPointerDown={() => hit(drop)}
              onAnimationEnd={() => setDrops((list) => list.filter((d) => d.id !== drop.id))}
              className="absolute top-0 text-4xl leading-none"
              style={{ left: `${drop.x}%`, animation: `sg-gfall ${drop.dur}s linear forwards` }}
            >
              <SgIcon name={drop.emoji} className="size-10" />
            </button>
          ))
        )}
      </div>
    </Shell>
  );
}

/* ───────────── Ketuk Cinta ───────────── */
function TapView(shared: Shared) {
  const [phase, setPhase] = useState<"ready" | "play" | "done">("ready");
  const [taps, setTaps] = useState(0);
  const [left, setLeft] = useState(10);

  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setInterval(() => {
      setLeft((t) => {
        if (t <= 1) {
          setPhase("done");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  if (phase === "done") {
    return (
      <Shell shared={shared} title="Ketuk Cinta" subtitle="Waktu habis!" skip={false}>
        <Result
          icon="bolt"
          title="Total ketukan"
          big={`${taps}`}
          text={taps >= 60 ? "Jari kilat!" : taps >= 40 ? "Cepat banget!" : taps >= 20 ? "Lumayan gesit!" : "Santai dulu, jarinya butuh pemanasan."}
          isLast={shared.isLast}
          onAdvance={shared.onAdvance}
        />
      </Shell>
    );
  }

  return (
    <Shell shared={shared} title="Ketuk Cinta" subtitle={phase === "play" ? `Sisa ${left} detik · ${taps} ketukan` : "Ketuk tombol sebanyak mungkin dalam 10 detik"} skip={phase === "ready"}>
      <button
        type="button"
        onPointerDown={() => {
          if (phase === "ready") setPhase("play");
          setTaps((t) => t + 1);
        }}
        className="mx-auto grid size-44 touch-manipulation select-none place-items-center rounded-full border-4 border-ink bg-candy text-6xl shadow-[6px_6px_0_0_#111] transition-transform active:translate-y-1.5 active:scale-95 active:shadow-none"
      >
        <SgIcon name={phase === "ready" ? "tap" : "heart"} className="size-24" />
      </button>
      <p className="mt-4 text-center text-xs font-bold">{phase === "ready" ? "Ketuk sekali untuk mulai" : "Terus ketuk!"}</p>
    </Shell>
  );
}

/* ───────────── Teka-Teki Kata ───────────── */
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_WRONG = 6;

function WordView({ game, ...shared }: Shared & { game: WordGame }) {
  const word = game.word.slice(0, MAX_WORD_LENGTH);
  const [guessed, setGuessed] = useState<string[]>([]);
  const wrong = guessed.filter((l) => !word.includes(l)).length;
  const won = word.split("").every((l) => guessed.includes(l));
  const lost = wrong >= MAX_WRONG;
  const over = won || lost;

  return (
    <Shell shared={shared} title="Teka-Teki Kata" subtitle={game.hint.trim() ? `Petunjuk: ${game.hint}` : "Tebak kata rahasia"} skip={!over}>
      <div className={panel}>
        <p className="text-center" aria-label={`Sisa nyawa ${MAX_WRONG - wrong}`}>
          {Array.from({ length: MAX_WRONG }, (_, i) => (
            <SgIcon key={i} name={i < MAX_WRONG - wrong ? "heart" : "heart-dark"} className="mx-0.5 size-6" />
          ))}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {word.split("").map((letter, i) => (
            <span
              key={i}
              className="grid h-11 w-8 place-items-center rounded-lg border-[3px] border-ink bg-white font-display text-xl"
            >
              {guessed.includes(letter) || lost ? letter : ""}
            </span>
          ))}
        </div>
        {over ? (
          <div className="mt-4 text-center">
            <p className={`${chip} ${won ? "bg-lime" : "bg-sun"}`}>{won ? "Benar! Kamu hebat" : "Hampir! Itu kata rahasianya"}</p>
            <NextButton onClick={shared.onAdvance} dark>
              {nextLabel(shared.isLast)}
            </NextButton>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {LETTERS.map((letter) => {
              const used = guessed.includes(letter);
              const hit = used && word.includes(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={used}
                  onClick={() => setGuessed((g) => [...g, letter])}
                  className={`h-9 rounded-md border-2 border-ink font-display text-sm ${
                    hit ? "bg-lime" : used ? "bg-ink/20 opacity-50" : "bg-white active:translate-y-0.5"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ───────────── Tebak Angka ───────────── */
const MAX_TRIES = 7;

function NumberView({ game, ...shared }: Shared & { game: NumberGame }) {
  const [value, setValue] = useState("");
  const [tries, setTries] = useState<{ n: number; hint: "naik" | "turun" | "pas" }[]>([]);
  const won = tries.some((t) => t.hint === "pas");
  const over = won || tries.length >= MAX_TRIES;

  function guess() {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 999 || over) return;
    setTries((list) => [...list, { n, hint: n === game.answer ? "pas" : n < game.answer ? "naik" : "turun" }]);
    setValue("");
  }

  return (
    <Shell shared={shared} title="Tebak Angka" subtitle={`${game.prompt.trim() || "Tebak angka favoritku"} · 1–999`} skip={!over}>
      <div className={panel}>
        <p className="text-center text-xs font-bold">Sisa kesempatan: {MAX_TRIES - tries.length}</p>
        <ul className="mt-3 space-y-1.5">
          {tries.map((t, i) => (
            <li key={i} className="flex items-center justify-between rounded-lg border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold">
              <span className="font-display text-lg">{t.n}</span>
              <span className="inline-flex items-center gap-1.5">
                <SgIcon name={t.hint === "pas" ? "check" : t.hint === "naik" ? "up" : "down"} className="size-5" />
                {t.hint === "pas" ? "Tepat!" : t.hint === "naik" ? "Lebih tinggi" : "Lebih rendah"}
              </span>
            </li>
          ))}
        </ul>
        {over ? (
          <div className="mt-4 text-center">
            <p className={`${chip} ${won ? "bg-lime" : "bg-sun"}`}>{won ? `Benar! ${game.answer}` : `Jawabannya ${game.answer}`}</p>
            <NextButton onClick={shared.onAdvance} dark>
              {nextLabel(shared.isLast)}
            </NextButton>
          </div>
        ) : (
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              value={value}
              onChange={(e) => setValue(e.target.value.slice(0, 3))}
              onKeyDown={(e) => e.key === "Enter" && guess()}
              aria-label="Tebakanmu"
              className="h-12 min-w-0 flex-1 rounded-full border-[3px] border-ink bg-white px-4 text-center font-display text-xl"
            />
            <button type="button" onClick={guess} className="h-12 rounded-xl border-[3px] border-ink bg-lime px-5 font-display text-xs uppercase shadow-[3px_3px_0_0_#111] active:translate-y-0.5">
              Tebak
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ───────────── Kita Sepaham? ───────────── */
function AgreeView({ game, ...shared }: Shared & { game: AgreeGame }) {
  const items = getAgreeItems(game);
  const sender = senderLabel(shared.senderName);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<0 | 1 | null>(null);
  const [same, setSame] = useState(0);
  const [finished, setFinished] = useState(false);
  const item = items[index];
  if (!item) return null;

  function pick(side: 0 | 1) {
    if (choice !== null) return;
    setChoice(side);
    if (side === item!.pick) setSame((s) => s + 1);
  }

  function next() {
    if (index >= items.length - 1) setFinished(true);
    else {
      setIndex((i) => i + 1);
      setChoice(null);
    }
  }

  if (finished) {
    return (
      <Shell shared={shared} title="Kita Sepaham?" subtitle="Semua pertanyaan sudah dijawab." skip={false}>
        <Result
          icon="match"
          title={`Kecocokan dengan ${sender}`}
          big={`${same}/${items.length}`}
          text={same === items.length ? "Kalian kembar selera!" : same >= items.length / 2 ? "Cukup sehati. Cocok!" : "Beda selera itu seru, saling melengkapi."}
          isLast={shared.isLast}
          onAdvance={shared.onAdvance}
        />
      </Shell>
    );
  }

  return (
    <Shell shared={shared} title="Kita Sepaham?" subtitle={`Pilih salah satu · ${index + 1}/${items.length}`}>
      <div className={panel}>
        <div className="space-y-3">
          {([item.a, item.b] as const).map((text, side) => {
            const mine = choice === side;
            const theirs = choice !== null && item.pick === side;
            return (
              <button
                key={side}
                type="button"
                disabled={choice !== null}
                onClick={() => pick(side as 0 | 1)}
                className={`flex min-h-16 w-full items-center justify-between gap-2 rounded-2xl border-[3px] border-ink px-4 py-3 text-left text-base font-extrabold shadow-[3px_3px_0_0_#111] transition-all ${
                  theirs ? "bg-lime" : mine ? "bg-candy" : "bg-white hover:-translate-y-0.5"
                }`}
              >
                <span>{text}</span>
                <span className="shrink-0 text-[10px] font-bold uppercase">
                  {theirs ? `pilihan ${sender}` : ""} {mine ? "· kamu" : ""}
                </span>
              </button>
            );
          })}
        </div>
        {choice !== null ? (
          <>
            <p className="mt-3 text-center text-sm font-extrabold">{choice === item.pick ? "Sama! Sehati" : "Beda, tapi nggak apa-apa"}</p>
            <NextButton onClick={next} dark>
              {index >= items.length - 1 ? "Lihat hasil" : "Berikutnya"}
            </NextButton>
          </>
        ) : null}
      </div>
    </Shell>
  );
}

/* ───────────── Puzzle Foto ───────────── */
const SIZE = 3;
const BLANK = SIZE * SIZE - 1;

function makePuzzle() {
  const tiles = Array.from({ length: SIZE * SIZE }, (_, i) => i);
  let blank = BLANK;
  let last = -1;
  for (let i = 0; i < 80; i += 1) {
    const r = Math.floor(blank / SIZE);
    const c = blank % SIZE;
    const moves = [
      r > 0 ? blank - SIZE : -1,
      r < SIZE - 1 ? blank + SIZE : -1,
      c > 0 ? blank - 1 : -1,
      c < SIZE - 1 ? blank + 1 : -1,
    ].filter((m) => m >= 0 && m !== last);
    const target = moves[Math.floor(Math.random() * moves.length)]!;
    [tiles[blank], tiles[target]] = [tiles[target]!, tiles[blank]!];
    last = blank;
    blank = target;
  }
  return tiles;
}

function PuzzleView({ photoUrl, ...shared }: Shared & { photoUrl: string }) {
  const [tiles, setTiles] = useState(makePuzzle);
  const [moves, setMoves] = useState(0);
  const solved = tiles.every((t, i) => t === i);

  function move(index: number) {
    if (solved) return;
    const blank = tiles.indexOf(BLANK);
    const near =
      (Math.abs(index - blank) === SIZE) ||
      (Math.abs(index - blank) === 1 && Math.floor(index / SIZE) === Math.floor(blank / SIZE));
    if (!near) return;
    const copy = [...tiles];
    [copy[index], copy[blank]] = [copy[blank]!, copy[index]!];
    setTiles(copy);
    setMoves((m) => m + 1);
  }

  const image = `url(${JSON.stringify(photoUrl)})`;
  return (
    <Shell shared={shared} title="Puzzle Foto" subtitle={`Geser kotak sampai fotonya utuh · ${moves} langkah`} skip={!solved}>
      <div className="mx-auto grid aspect-square w-full max-w-72 grid-cols-3 gap-1 rounded-2xl border-[3px] border-ink bg-ink p-1 shadow-[4px_4px_0_0_#111]">
        {tiles.map((tile, index) => {
          const hidden = tile === BLANK && !solved;
          return (
            <button
              key={tile}
              type="button"
              onClick={() => move(index)}
              aria-label={hidden ? "Kotak kosong" : `Potongan ${tile + 1}`}
              className={`rounded-md bg-no-repeat transition-all duration-150 ${hidden ? "bg-ink/10" : "active:scale-95"}`}
              style={
                hidden
                  ? undefined
                  : {
                      backgroundImage: image,
                      backgroundSize: `${SIZE * 100}% ${SIZE * 100}%`,
                      backgroundPosition: `${(tile % SIZE) * 50}% ${Math.floor(tile / SIZE) * 50}%`,
                    }
              }
            />
          );
        })}
      </div>
      {solved ? (
        <div className="mt-3">
          <p className={`${chip} mx-auto block w-fit bg-lime`}>Selesai dalam {moves} langkah</p>
          <NextButton onClick={shared.onAdvance} dark>
            {nextLabel(shared.isLast)}
          </NextButton>
        </div>
      ) : null}
    </Shell>
  );
}
