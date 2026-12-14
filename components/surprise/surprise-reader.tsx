"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { SiteHeader } from "@/components/site/site-header";
import { PhotoReader } from "@/components/editor/photo-reader";
import { OpeningEnvelope } from "@/components/ui/opening-envelope";
import {
  ArrowRightIcon,
  DownloadIcon,
  PlayIcon,
  SpecialDayIcon,
} from "@/components/ui/icons";
import { buildFlowSteps } from "@/lib/flow";
import { MAX_GAMES, getPlayableGames } from "@/lib/games";
import { saveMemoryCard, type MemoryCardInput } from "@/lib/memory-card";
import { getMoment } from "@/lib/moments";
import {
  stopMusicPreview,
  subscribeMusicPreview,
  toggleMusicPreview,
} from "@/lib/music";
import { getPlan } from "@/lib/plans";
import {
  REASON_TITLES,
  getReaderDateLabel,
  getReaderMode,
  getReaderQuestion,
  getReaderTheme,
  type ReaderMode,
} from "@/lib/reader";
import { getSpecialDay } from "@/lib/special-days";
import { getSpecialDayTheme } from "@/lib/special-day-themes";
import type { SurprisePage } from "@/lib/types";
import { SignaturePad } from "./signature-pad";
import { FlowMusicButton, FlowProgress } from "./flow-progress";
import { MainBerduaPlayer } from "./main-berdua-player";
import { SgIcon } from "@/components/ui/sg-icons";
import { ReaderContact } from "./reader-contact";
import {
  Ambient,
  AnimatedLogo,
  GreetingStep,
  LetterStep,
  ReasonsStep,
  StoryStep,
  VoiceStep,
} from "./reader-steps";
import { useFlowController } from "./use-flow-controller";

type SurpriseReaderProps = {
  page: SurprisePage;
  contactEmail?: string;
  embedded?: boolean;
  /** Diisi kalau mode baca diatur dari luar (tombol di demo beranda). */
  mode?: ReaderMode;
  onModeChange?: (mode: ReaderMode) => void;
  onOpen?: () => void;
  onAnswer?: (negativeAttempts: number) => void;
  onRestart?: () => void;
};

const actionClass =
  "inline-flex h-[59px] w-full max-w-[230px] items-center justify-center gap-2 rounded-2xl border-4 border-ink bg-lime px-4 font-display text-[13px] uppercase leading-5 tracking-[0.01em] text-ink shadow-[6px_6px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-lime active:translate-x-1 active:translate-y-1 active:shadow-none";

export function SurpriseReader({
  page,
  contactEmail,
  embedded = false,
  mode: controlledMode,
  onModeChange,
  onOpen,
  onAnswer,
  onRestart,
}: SurpriseReaderProps) {
  const [ownMode, setOwnMode] = useState<ReaderMode | null>(null);
  const mode = controlledMode ?? ownMode ?? getReaderMode(page);
  const night = mode === "night";
  const [musicOn, setMusicOn] = useState(false);
  const [musicNotice, setMusicNotice] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const setAudioRef = useCallback((audio: HTMLAudioElement | null) => {
    if (!audio) audioRef.current?.pause();
    audioRef.current = audio;
  }, []);
  const moment = getMoment(page.moment);
  const theme = getReaderTheme(page);
  const specialDay = page.specialDay ? getSpecialDay(page.specialDay) : null;
  const specialTheme = page.specialDay ? getSpecialDayTheme(page.specialDay) : null;
  const readerLabel = specialDay?.nama ?? moment.label;
  const specialDayStyle = specialTheme
    ? ({
        "--special-shell": specialTheme.shell,
        "--special-screen": specialTheme.screen,
        "--special-surface": specialTheme.surface,
        "--special-accent": specialTheme.accent,
        "--special-accent-soft": specialTheme.accentSoft,
        "--special-text": specialTheme.text,
        "--special-pattern-line": specialTheme.patternLine,
      } as CSSProperties)
    : undefined;
  const recipient = page.recipientName.trim() || "Kamu";
  const sender = page.senderName?.trim() || "Pembuat halaman";
  const playableGames = useMemo(
    () =>
      getPlayableGames(
        page.games ?? [],
        page.photoUrls.length,
        page.planId ? getPlan(page.planId).gameLimit : MAX_GAMES,
      ),
    [page.games, page.photoUrls.length, page.planId],
  );
  const hasGames = playableGames.length > 0;
  const reasons = (page.reasons ?? []).map((item) => item.trim()).filter(Boolean);
  const steps = buildFlowSteps({
    photo: page.photoUrls.length > 0,
    story: Boolean(page.story?.trim()),
    reasons: reasons.length > 0,
    voice: Boolean(page.voiceUrl),
    games: hasGames,
  });
  const { activeId: activeStep, runId, next, restart } = useFlowController(steps);
  const progress = steps.indexOf(activeStep) + 1;
  const builtInMusic = page.musicMood ?? "tanpa";
  const hasBuiltInMusic = !page.musicUrl && builtInMusic !== "tanpa";
  const hasMusic = Boolean(page.musicUrl) || hasBuiltInMusic;

  useEffect(() => {
    const unsubscribe = subscribeMusicPreview((active) => {
      if (!page.musicUrl) {
        setMusicOn(active === builtInMusic && builtInMusic !== "tanpa");
      }
    });
    return () => {
      unsubscribe();
      stopMusicPreview();
    };
  }, [builtInMusic, page.musicUrl]);

  async function playMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setMusicOn(true);
      setMusicNotice(false);
    } catch {
      setMusicOn(false);
      setMusicNotice(true);
    }
  }

  async function playBuiltInMusic() {
    if (!hasBuiltInMusic) return;
    try {
      const active = await toggleMusicPreview(builtInMusic);
      setMusicOn(active !== null);
      setMusicNotice(false);
    } catch {
      setMusicOn(false);
      setMusicNotice(true);
    }
  }

  function toggleMusic() {
    if (page.musicUrl) {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) void playMusic();
      else {
        audio.pause();
        setMusicOn(false);
      }
      return;
    }
    void playBuiltInMusic();
  }

  function tapEnvelope() {
    if (page.musicUrl) void playMusic();
    else if (hasBuiltInMusic) void playBuiltInMusic();
    onOpen?.();
  }

  function toggleMode() {
    const nextMode = night ? "day" : "night";
    setOwnMode(nextMode);
    onModeChange?.(nextMode);
  }

  function restartReader() {
    restart();
    setMusicOn(false);
    setMusicNotice(false);
    audioRef.current?.pause();
    stopMusicPreview();
    onRestart?.();
  }

  const screenBackground = night
    ? "#111111"
    : (specialTheme?.screen ?? (activeStep === "photo" ? "#FF8FB8" : theme.screen));
  const screenText = night ? "#FFF4E0" : (specialTheme?.text ?? theme.text);
  const patterned = Boolean(specialTheme) && !night;

  const screen = (
    <div
      className={`relative h-[640px] w-[340px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[38px] border-[6px] border-ink bg-ink shadow-[10px_10px_0_0_#111] ${specialTheme ? "special-day-theme" : ""}`}
      data-theme={page.specialDay ?? undefined}
      style={specialDayStyle}
    >
      <div
        data-reader-screen
        data-reader-step={activeStep}
        data-mode={mode}
        className={`relative flex h-full flex-col overflow-hidden rounded-[28px] text-ink transition-colors duration-500 ${patterned ? "special-day-pattern" : ""}`}
        data-pattern={patterned ? specialTheme?.pattern : undefined}
        style={{
          "--reader-screen": screenBackground,
          ...specialDayStyle,
          backgroundColor: screenBackground,
          color: screenText,
        } as CSSProperties}
      >
        {page.musicUrl ? (
          <audio
            ref={setAudioRef}
            src={page.musicUrl}
            loop
            preload="none"
            onPause={() => setMusicOn(false)}
            onPlay={() => setMusicOn(true)}
          />
        ) : null}

        <Ambient />
        <div aria-hidden="true" className="sg-fx">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 53 + 5) % 96}%`,
                animationDelay: `${-(i * 0.7)}s`,
                animationDuration: `${7 + (i % 5)}s`,
              }}
            />
          ))}
        </div>

        <div
          className={`relative flex h-[58px] shrink-0 items-center justify-between gap-3 px-5 ${
            activeStep === "envelope" ? "mt-3" : ""
          }`}
        >
          <FlowProgress progress={progress} total={steps.length} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMode}
              aria-label={night ? "Ganti ke mode siang" : "Ganti ke mode malam"}
              className="grid size-[31px] shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-paper text-[14px] leading-none text-ink shadow-[3px_3px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <SgIcon name={night ? "sun" : "moon"} className="size-5" />
            </button>
            {hasMusic && activeStep !== "envelope" ? (
              <FlowMusicButton musicOn={musicOn} onToggle={toggleMusic} />
            ) : null}
          </div>
        </div>

        <div
          key={`${runId}-${activeStep}`}
          className="sg-stage relative flex min-h-0 flex-1 flex-col px-5 pb-6"
        >
          {activeStep === "envelope" ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <span className="sticker -rotate-2 bg-lime px-3 py-1.5 text-[11px] text-ink">
                {specialTheme?.openingKicker ?? "Ada titipan buat…"}
              </span>
              <h1 className="mt-5 max-w-full break-words font-display text-5xl uppercase leading-[0.95] tracking-[-0.03em]">
                {recipient}
              </h1>
              {specialTheme ? (
                <>
                  <div
                    className="mt-4 flex items-center justify-center gap-3"
                    data-special-day-icons
                    aria-hidden="true"
                  >
                    {specialTheme.icons.map((icon) => (
                      <span
                        key={icon}
                        className="grid size-8 place-items-center rounded-full border-[3px] border-current bg-paper text-ink shadow-[3px_3px_0_0_#111]"
                      >
                        <SpecialDayIcon icon={icon} className="size-4" />
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 max-w-[270px] text-[12px] font-bold leading-[1.45]">
                    {specialTheme.openingCopy}
                  </p>
                </>
              ) : null}
              <OpeningEnvelope
                className={specialTheme ? "mt-5" : "mt-7"}
                captionClassName={`${specialTheme ? "mt-4" : "mt-6"} inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em]`}
                idleCaption="Ketuk amplopnya"
                onTap={tapEnvelope}
                onOpened={next}
              />
            </div>
          ) : null}

          {activeStep === "greeting" ? (
            <GreetingStep
              moment={page.moment}
              recipient={recipient}
              sender={sender}
              label={readerLabel}
              dateLabel={getReaderDateLabel(page)}
              onContinue={next}
            />
          ) : null}

          {activeStep === "photo" ? (
            <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto py-2">
              <PhotoReader
                photos={page.photoUrls.map((url, index) => ({
                  id: `${url}-${index}`,
                  url,
                  caption: page.photoCaptions?.[index] || `Kenangan ${index + 1}`,
                }))}
                onContinue={next}
              />
            </div>
          ) : null}

          {activeStep === "story" ? (
            <StoryStep story={page.story} sender={sender} onContinue={next} />
          ) : null}

          {activeStep === "reasons" ? (
            <ReasonsStep
              title={REASON_TITLES[page.moment]}
              reasons={reasons}
              onContinue={next}
            />
          ) : null}

          {activeStep === "voice" && page.voiceUrl ? (
            <VoiceStep voiceUrl={page.voiceUrl} sender={sender} onContinue={next} />
          ) : null}

          {activeStep === "letter" ? (
            <LetterStep
              letter={page.letter}
              recipient={recipient}
              sender={sender}
              signatureUrl={page.signatureUrl}
              onContinue={next}
            />
          ) : null}

          {activeStep === "games" ? (
            <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto py-2">
              <div className={night ? "rounded-2xl bg-paper p-3 text-ink" : ""}>
                <MainBerduaPlayer
                  games={playableGames}
                  photoUrls={page.photoUrls}
                  recipientName={recipient}
                  senderName={page.senderName}
                  onComplete={next}
                  embedded
                  gameLimit={page.planId ? getPlan(page.planId).gameLimit : undefined}
                />
              </div>
            </div>
          ) : null}

          {activeStep === "question" ? (
            <QuestionStep
              moment={page.moment}
              specialDay={Boolean(specialDay)}
              question={getReaderQuestion(page)}
              dateLabel={getReaderDateLabel(page)}
              onAnswer={(attempts) => {
                onAnswer?.(attempts);
                next();
              }}
            />
          ) : null}

          {activeStep === "closing" ? (
            <ClosingStep
              recipient={recipient}
              sender={sender}
              momentLabel={readerLabel}
              cardColors={{
                background: specialTheme?.screen ?? theme.screen,
                accent: specialTheme?.accent ?? theme.chip,
                accentSoft: specialTheme?.accentSoft ?? theme.dots[1],
                surface: specialTheme?.surface ?? "#FFF4E0",
              }}
              isExample={page.isExample}
              onRestart={restartReader}
              photoUrls={page.photoUrls}
              message={page.letter}
              senderSignatureUrl={page.signatureUrl ?? null}
            />
          ) : null}

          {musicNotice ? (
            <p role="status" className="mt-2 text-center text-[10px] font-bold leading-4">
              Musik belum bisa diputar di browser ini.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (embedded) return screen;

  return (
    <div
      className={`relative min-h-svh overflow-x-hidden text-ink ${specialTheme ? "special-day-shell special-day-pattern" : "bg-lime"}`}
      data-theme={page.specialDay ?? undefined}
      data-pattern={specialTheme?.pattern}
      style={specialDayStyle}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 ${specialTheme ? "special-day-pattern" : "bg-stripes"}`}
        data-pattern={specialTheme?.pattern}
      />
      <div className="relative">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-6xl justify-center px-3 py-5 sm:py-8">
          {screen}
        </main>
        <p
          className="pb-24 text-center text-[10px] font-bold uppercase tracking-[0.12em]"
          style={{ color: specialTheme?.text }}
        >
          {readerLabel} · dibuat dengan SuprizeGo
        </p>
      </div>
      {contactEmail ? <ReaderContact contactEmail={contactEmail} /> : null}
    </div>
  );
}

const AFFIRMATIVE: Record<SurprisePage["moment"], string> = {
  pengakuan: "Mau, dong!",
  "ulang-tahun": "Aku doain juga",
  anniversary: "Masih, selalu",
  "minta-maaf": "Aku maafkan",
  wisuda: "Bangga banget!",
};

const SECONDARY: Record<SurprisePage["moment"], string> = {
  pengakuan: "Butuh waktu",
  "ulang-tahun": "Simpan doanya",
  anniversary: "Butuh waktu",
  "minta-maaf": "Butuh waktu",
  wisuda: "Peluk aku",
};

function QuestionStep({
  moment,
  specialDay,
  question,
  dateLabel,
  onAnswer,
}: {
  moment: SurprisePage["moment"];
  specialDay: boolean;
  question: string;
  dateLabel: string | null;
  onAnswer: (negativeAttempts: number) => void;
}) {
  const [declined, setDeclined] = useState(false);
  const negativeMode = moment === "pengakuan" && !specialDay;

  if (declined) {
    return (
      <div className="sg-declined no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
        <div className="my-auto w-full">
          <AnimatedLogo size={88} />
          <div className="reader-surface mt-6 rounded-2xl border-4 border-ink px-4 py-6 shadow-[6px_6px_0_0_#111]" role="status">
            <h2 className="font-display text-2xl uppercase leading-7">Nggak apa-apa</h2>
            <p className="mt-4 text-[14px] font-bold leading-6">
              Aku tahu kamu masih belum menerimanya, tapi aku yakin suatu saat kamu sadar…
            </p>
            <p className="mt-4 border-t-2 border-dashed border-current pt-3 text-[12px] font-bold leading-5">
              Apa pun pilihanmu, itu hakmu dan aku hargai. <SgIcon name="heart-white" className="size-4 align-[-3px]" />
            </p>
          </div>
          <button type="button" onClick={() => setDeclined(false)} className={`${actionClass} mt-6`}>
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
      <span className="sticker -rotate-2 bg-sun px-3 py-1.5 text-[10px] text-ink">
        Satu pertanyaan
      </span>
      {moment === "ulang-tahun" ? (
        <BirthdayCandles />
      ) : (
        <div className="mt-5">
          <AnimatedLogo size={80} />
        </div>
      )}
      <div className="reader-surface mt-4 w-full rounded-2xl border-4 border-ink px-4 py-5 text-center shadow-[6px_6px_0_0_#111]">
        <h2 className="break-words font-display text-[1.7rem] uppercase leading-[1.05] tracking-[-0.02em]">
          {question}
        </h2>
        {dateLabel ? (
          <p className="mt-3 border-t-2 border-dashed border-ink pt-3 text-[11px] font-bold leading-4">
            {dateLabel}
          </p>
        ) : null}
        <div className="mt-5 w-full space-y-3">
          <button
            type="button"
            onClick={() => onAnswer(0)}
            className={`${actionClass} max-w-none`}
          >
            {specialDay ? "Aku ingat" : AFFIRMATIVE[moment]}
          </button>
          <button
            type="button"
            onClick={negativeMode ? () => setDeclined(true) : () => onAnswer(0)}
            className={`flex min-h-11 w-full items-center justify-center rounded-xl border-[3px] border-ink px-4 font-display text-xs uppercase shadow-[3px_3px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${
              negativeMode ? "bg-[#e11d48] text-white" : "bg-paper text-ink"
            }`}
          >
            {specialDay ? "Simpan dulu" : negativeMode ? "Nggak" : SECONDARY[moment]}
          </button>
        </div>
      </div>
    </div>
  );
}

function BirthdayCandles() {
  const [blown, setBlown] = useState(false);

  return (
    <div className="mt-5 text-center">
      <svg aria-hidden="true" viewBox="0 0 180 120" className="mx-auto h-[104px] w-[180px]">
        <path d="M28 85h124v25H28z" fill="#FF8FB8" stroke="#111" strokeWidth="4" />
        <path d="M28 85c14-18 32-18 46 0 18-22 38-22 54 0 10-12 20-12 24 0" fill="#FFF4E0" stroke="#111" strokeWidth="4" />
        <path d="M40 110h100" stroke="#111" strokeWidth="4" strokeLinecap="round" />
        {[62, 90, 118].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="48" width="10" height="35" rx="2" fill="#B6F22E" stroke="#111" strokeWidth="3" />
            {blown ? (
              <path d={`M${x} 43c-9-8 7-11 0-20`} fill="none" stroke="#FFF4E0" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path
                d={`M${x} 46c-10-9 2-17 0-25 9 8 12 15 0 25Z`}
                fill="#FF6A3D"
                stroke="#111"
                strokeWidth="2.5"
                className="animate-float-soft"
              />
            )}
          </g>
        ))}
      </svg>
      <button
        type="button"
        onClick={() => setBlown(true)}
        disabled={blown}
        className="mt-2 min-h-9 rounded-xl border-[3px] border-ink bg-lime px-4 font-display text-[11px] uppercase text-ink shadow-[3px_3px_0_0_#111] disabled:cursor-default disabled:bg-paper"
      >
        {blown ? "Lilin sudah padam" : "Tiup lilin"}
      </button>
      <span className="sr-only" aria-live="polite">
        {blown ? "Lilin berhasil dipadamkan." : ""}
      </span>
    </div>
  );
}

function ClosingStep({
  recipient,
  sender,
  momentLabel,
  cardColors,
  isExample,
  onRestart,
  photoUrls,
  message,
  senderSignatureUrl,
}: {
  photoUrls: string[];
  message: string | null;
  senderSignatureUrl: string | null;
  recipient: string;
  sender: string;
  momentLabel: string;
  cardColors: Pick<
    MemoryCardInput,
    "background" | "accent" | "accentSoft" | "surface"
  >;
  isExample: boolean;
  onRestart: () => void;
}) {
  const [cardState, setCardState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const [signature, setSignature] = useState<string | null>(null);

  async function saveCard() {
    if (cardState === "saving") return;
    setCardState("saving");
    try {
      await saveMemoryCard({
        recipientName: recipient,
        senderName: sender,
        momentLabel,
        pageUrl: window.location.href,
        ...cardColors,
        photoUrls,
        signature,
        senderSignature: senderSignatureUrl,
        message: message?.split(/\n+/).slice(1, 3).join(" "),
      });
      setCardState("saved");
    } catch {
      setCardState("error");
    }
  }

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
      <AnimatedLogo size={80} />
      <h2 className="mt-6 break-words font-display text-[1.8rem] uppercase leading-[0.98] tracking-[-0.03em]">
        Sampai jumpa, {recipient}!
      </h2>
      <p className="mt-4 max-w-[240px] text-[13px] font-bold leading-5">
        Terima kasih sudah baca sampai sini. Ada banyak hal baik yang masih menunggu kalian.
      </p>
      {senderSignatureUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- tanda tangan PNG kecil dari storage privat
        <img
          src={senderSignatureUrl}
          alt={`Tanda tangan ${sender}`}
          draggable={false}
          className="sg-signature mt-4 h-12 w-auto max-w-[200px] -rotate-2 select-none"
        />
      ) : null}
      <p className={`${senderSignatureUrl ? "mt-1" : "mt-4"} font-display text-sm uppercase`}>— {sender}</p>
      <div className="mt-4 w-full max-w-[230px] space-y-3">
        <SignaturePad onChange={setSignature} />
        <Link
          href={isExample ? "/buat" : "/"}
          className={`${actionClass} max-w-none`}
        >
          {isExample ? "Bikin versimu" : "Bikin kejutanmu"}
          <ArrowRightIcon className="size-4" />
        </Link>
        <button
          type="button"
          onClick={() => void saveCard()}
          disabled={cardState === "saving"}
          aria-busy={cardState === "saving"}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-[3px] border-ink bg-paper px-4 font-display text-[11px] uppercase text-ink shadow-[3px_3px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-wait disabled:translate-y-0 disabled:shadow-none"
        >
          <DownloadIcon className="size-4" />
          {cardState === "saving"
            ? "Menyiapkan kartu"
            : cardState === "saved"
              ? "Simpan kartu lagi"
              : "Simpan jadi gambar"}
        </button>
        {cardState === "error" ? (
          <p role="alert" className="text-[11px] font-bold leading-4">
            Kartu belum bisa disimpan. Coba browser terbaru, ya.
          </p>
        ) : null}
        <span role="status" className="sr-only">
          {cardState === "saved" ? "Kartu PNG berhasil disiapkan untuk diunduh." : ""}
        </span>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-9 items-center gap-1.5 border-b-2 border-current text-[11px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <PlayIcon className="size-3" /> Ulangi dari awal
        </button>
      </div>
    </div>
  );
}
