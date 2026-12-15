"use client";

import { CardCannons, useCannons } from "./card-cannon";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { ArrowRightIcon, MusicIcon } from "@/components/ui/icons";
import type { MomentId } from "@/lib/moments";
import { splitIntoBubbles } from "@/lib/reader";
import { useLanguage } from "@/components/i18n/language-provider";
import { playSfx } from "@/lib/sfx";

const nextClass =
  "sg-shine inline-flex h-[54px] w-full max-w-[230px] shrink-0 items-center justify-center gap-2 self-center rounded-2xl border-4 border-ink bg-lime px-4 font-display text-[13px] uppercase text-ink shadow-[5px_5px_0_0_var(--special-accent,#FF8FB8)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50";

function NextButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={nextClass}>
      {label} <ArrowRightIcon className="size-4" />
    </button>
  );
}

/** Logo SuprizeGo yang melayang dan berganti ekspresi. */
export function AnimatedLogo({ size = 96 }: { size?: number }) {
  return (
    <div className="demo-float flex justify-center">
      <Logo size={size} />
    </div>
  );
}

/** Gelembung latar yang naik pelan. Sama di siang dan malam. */
export function Ambient() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="reader-dot"
          style={{ left: `${(i * 37 + 7) % 94}%`, animationDelay: `${(i % 6) * 0.9}s` }}
        />
      ))}
    </div>
  );
}

export function GreetingStep({
  moment,
  recipient,
  sender,
  label,
  dateLabel,
  onContinue,
}: {
  moment: MomentId;
  recipient: string;
  sender: string;
  label: string;
  dateLabel: string | null;
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const line =
    moment === "minta-maaf"
      ? "Ada yang mau aku jelaskan pelan-pelan."
      : moment === "ulang-tahun"
        ? "Hari ini punyamu. Aku siapin sesuatu."
        : moment === "wisuda"
          ? "Kamu berhasil. Ayo dirayakan."
          : "Aku nyimpen sesuatu buat kamu.";

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4 text-center">
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="my-auto space-y-3 py-2">
          <AnimatedLogo />
          <h2 className="break-words font-display text-3xl uppercase leading-8">
            {t("Hai, {recipient}!", { recipient })}
          </h2>
          <p className="text-[11px] font-bold opacity-70">{dateLabel ?? t(label)}</p>
          {[t("{recipient}, lagi senggang?", { recipient }), t(line)].map((text, i) => (
            <div
              key={text}
              className="reader-surface animate-pop-in rounded-2xl px-4 py-3 text-left"
              style={{ animationDelay: `${0.4 + i * 0.9}s` }}
            >
              <p className="font-display text-[10px] uppercase">{sender}</p>
              <p className="mt-1 break-words text-[13px] font-bold leading-5">{text}</p>
            </div>
          ))}
        </div>
      </div>
      <NextButton label={t("Balas: apa tuh?")} onClick={onContinue} />
    </div>
  );
}

const NIGHT_LINES: Record<MomentId, readonly string[]> = {
  pengakuan: ["Udah malam. Kamu masih melek?", "Ada yang belum sempat aku bilang tadi."],
  "ulang-tahun": ["Udah larut. Hari spesialmu belum habis.", "Ada satu doa yang aku simpan buat tengah malam."],
  anniversary: ["Udah malam. Kamu masih inget hari ini?", "Aku masih senyum-senyum sendiri mikirin kita."],
  "minta-maaf": ["Udah malam. Maaf kalau ganggu.", "Aku nggak bisa tidur sebelum jujur sama kamu."],
  wisuda: ["Udah larut. Kamu masih ngerayain?", "Tarik napas dulu. Ada yang mau aku bilang."],
};

/** Chat Malam: halaman gelap tersendiri, terpisah dari amplop. */
export function ChatMalamStep({
  moment,
  recipient,
  sender,
  onContinue,
}: {
  moment: MomentId;
  recipient: string;
  sender: string;
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const lines = [t("{recipient}, udah tidur?", { recipient }), ...NIGHT_LINES[moment].map((line) => t(line))];
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4 text-center">
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="my-auto space-y-3 py-2">
          <div className="demo-float flex justify-center" aria-hidden="true">
            <Logo size={72} />
          </div>
          <h2 className="font-display text-2xl uppercase leading-8">{t("Chat malam")}</h2>
          {lines.map((text, i) => (
            <div
              key={text}
              className="reader-surface animate-pop-in rounded-2xl px-4 py-3 text-left"
              style={{ animationDelay: `${0.25 + i * 0.6}s` }}
            >
              <p className="font-display text-[10px] uppercase">{sender}</p>
              <p className="mt-1 break-words text-[13px] font-bold leading-5">{text}</p>
            </div>
          ))}
        </div>
      </div>
      <NextButton label={t("Balas: aku di sini")} onClick={onContinue} />
    </div>
  );
}

/** Memunculkan isi satu per satu. Mode malam menampilkan jeda "sedang mengetik". */
function useReveal(total: number) {
  const [count, setCount] = useState(1);
  const [readyCount, setReadyCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const visible = Math.min(count, total);
  const typing = readyCount < visible;

  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => {
      setReadyCount(visible);
      playSfx("msg");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [typing, visible]);

  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [visible, typing]);

  return {
    scrollRef,
    typing,
    shown: typing ? visible - 1 : visible,
    done: !typing && visible >= total,
    more: () => {
      setReadyCount((current) => Math.max(current, visible));
      setCount(visible + 1);
    },
  };
}

function ChatList({
  items,
  sender,
  reveal,
  letter = false,
  signatureUrl = null,
}: {
  items: string[];
  letter?: boolean;
  sender: string;
  signatureUrl?: string | null;
  reveal: ReturnType<typeof useReveal>;
}) {
  const { t } = useLanguage();
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b border-current/20 pb-3">
        <span className="grid size-9 place-items-center rounded-full bg-lime font-display text-ink">
          {sender.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-[12px] uppercase">{sender}</p>
          <p className="text-[10px] font-bold opacity-70">
            {reveal.typing ? t("sedang mengetik…") : "online"}
          </p>
        </div>
      </div>
      <div
        ref={reveal.scrollRef}
        aria-live="polite"
        className={`no-scrollbar min-h-0 flex-1 overflow-y-auto ${
          letter ? "sg-paper space-y-3 rounded-2xl border-4 border-ink p-4" : "space-y-2 py-3"
        }`}
      >
        {items.slice(0, reveal.shown).map((text, i) => (
          <p
            key={`${i}-${text}`}
            className={
              letter
                ? "sg-line whitespace-pre-line break-words text-left text-[13px] font-bold leading-6"
                : "sg-bubble mr-8 w-fit break-words rounded-2xl rounded-bl-sm border-[3px] border-ink px-3.5 py-2.5 text-[13px] font-bold leading-5"
            }
          >
            {text}
          </p>
        ))}
        {reveal.typing ? (
          <p className="reader-surface reader-typing w-fit rounded-2xl px-4 py-2" aria-hidden="true">
            <span>●</span>
            <span>●</span>
            <span>●</span>
          </p>
        ) : null}
        {letter && signatureUrl && reveal.done ? (
          <div className="pt-1 text-right">
            {/* eslint-disable-next-line @next/next/no-img-element -- tanda tangan PNG kecil dari storage privat */}
            <img
              src={signatureUrl}
              alt={t("Tanda tangan {sender}", { sender })}
              draggable={false}
              className="sg-signature ml-auto h-14 w-auto max-w-[70%] -rotate-2 select-none"
            />
            <p className="mt-0.5 text-[10px] font-bold uppercase">{sender}</p>
          </div>
        ) : null}
      </div>
    </>
  );
}

function ChatStep({
  text,
  sender,
  onContinue,
  letter,
  signatureUrl,
}: {
  letter?: boolean;
  text: string | null;
  sender: string;
  signatureUrl?: string | null;
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const items = useMemo(() => splitIntoBubbles(text), [text]);
  const reveal = useReveal(items.length);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <ChatList
        items={items}
        sender={sender}
        reveal={reveal}
        letter={letter}
        signatureUrl={signatureUrl}
      />
      <NextButton
        label={reveal.done ? t("Lanjut") : t("Terusin")}
        disabled={reveal.typing}
        onClick={reveal.done ? onContinue : reveal.more}
      />
    </div>
  );
}

export function StoryStep({
  story,
  sender,
  onContinue,
}: {
  story: string | null;
  sender: string;
  onContinue: () => void;
}) {
  return <ChatStep text={story} sender={sender} onContinue={onContinue} />;
}

export function ReasonsStep({
  title,
  reasons,
  onContinue,
}: {
  title: string;
  reasons: string[];
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const [opened, setOpened] = useState<number[]>([]);
  const { shots, fire } = useCannons();
  const openedCount = reasons.filter((_, i) => opened.includes(i)).length;
  const done = openedCount === reasons.length;
  // Kartu muncul satu per satu: kartu berikutnya tampil setelah kartu sebelumnya dibalik.
  const visibleCount = Math.min(openedCount + 1, reasons.length);
  const listEnd = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (visibleCount > 1) listEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [visibleCount]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 text-center">
      <h2 className="shrink-0 font-display text-xl uppercase leading-6">{t(title)}</h2>
      <p className="text-[11px] font-bold" role="status">
        {t("{opened} dari {total} kartu dibuka", { opened: openedCount, total: reasons.length })}
      </p>
      <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-1 py-2">
        {reasons.slice(0, visibleCount).map((reason, i) => {
          const open = opened.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-expanded={open}
              onClick={() => {
                if (open) return;
                setOpened((current) => [...current, i]);
                if (openedCount + 1 === reasons.length) {
                  fire("left", 34);
                  fire("right", 34);
                } else {
                  fire(i % 2 === 0 ? "left" : "right", 20);
                }
              }}
              style={open ? undefined : { animationDelay: "0.2s" }}
              className={`sg-card ${open ? "" : "sg-wiggle"} flex min-h-[72px] w-full items-center justify-center rounded-2xl border-4 px-4 py-3 text-[13px] font-bold leading-5 ${
                open ? "reader-surface reader-flip border-ink" : "border-ink bg-candy text-ink"
              }`}
            >
              {open ? (
                <span className="break-words">{reason}</span>
              ) : (
                <span className="flex flex-col items-center gap-0.5">
                  <span aria-hidden="true" className="font-display text-2xl leading-none">?</span>
                  <span className="font-display uppercase">{t("Balik kartu {n}", { n: i + 1 })}</span>
                </span>
              )}
            </button>
          );
        })}
        <div ref={listEnd} aria-hidden="true" />
      </div>
      <CardCannons shots={shots} />
      <NextButton label={t("Lanjut")} disabled={!done} onClick={onContinue} />
    </div>
  );
}

export function VoiceStep({
  voiceUrl,
  sender,
  onContinue,
}: {
  voiceUrl: string;
  sender: string;
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4 text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        <MusicIcon className="size-12" />
        <h2 className="mt-4 break-words font-display text-2xl uppercase leading-7">
          {t("Dengerin suara {sender}", { sender })}
        </h2>
        <div aria-hidden="true" className="mt-6 flex h-16 items-center gap-1">
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full bg-current ${playing ? "reader-wave" : ""}`}
              style={{ height: `${25 + ((i * 29) % 75)}%`, animationDelay: `${(i % 7) * 0.1}s` }}
            />
          ))}
        </div>
        <audio
          src={voiceUrl}
          controls
          preload="none"
          className="mt-6 h-11 w-full"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <NextButton label={t("Lanjut ke surat")} onClick={onContinue} />
    </div>
  );
}

export function LetterStep({
  letter,
  recipient,
  sender,
  signatureUrl,
  onContinue,
}: {
  letter: string | null;
  recipient: string;
  sender: string;
  signatureUrl?: string | null;
  onContinue: () => void;
}) {
  const { t } = useLanguage();
  const text = letter?.trim()
    ? letter.trim()
    : `${t("{recipient}, terima kasih sudah menjadi bagian dari cerita ini. Semoga setiap langkah berikutnya terasa lebih ringan.", { recipient })}\n\n— ${sender}`;
  return (
    <ChatStep text={text} sender={sender} onContinue={onContinue} letter signatureUrl={signatureUrl} />
  );
}
