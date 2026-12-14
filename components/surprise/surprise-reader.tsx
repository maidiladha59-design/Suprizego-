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
import {
  downloadMemoryCard,
  renderMemoryCard,
  shareMemoryCard,
  type MemoryCardInput,
} from "@/lib/memory-card";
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
import { useToast } from "@/components/ui/toast";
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
  "sg-cta sg-shine";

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
  const [answer, setAnswer] = useState<Choice | null>(null);
  const [farewell, setFarewell] = useState(false);
  const [resultChips, setResultChips] = useState<string[]>([]);
  const reportResult = useCallback(
    (label: string) =>
      setResultChips((current) => (current.includes(label) ? current : [...current, label].slice(0, 2))),
    [],
  );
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
    setAnswer(null);
    setFarewell(false);
    setResultChips([]);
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
                  onReport={reportResult}
                  embedded
                  gameLimit={page.planId ? getPlan(page.planId).gameLimit : undefined}
                />
              </div>
            </div>
          ) : null}

          {activeStep === "question" && farewell && answer ? (
            <LastWords
              recipient={recipient}
              sender={sender}
              choice={answer}
              signatureUrl={page.signatureUrl ?? null}
              onContinue={() => {
                setFarewell(false);
                next();
              }}
            />
          ) : null}

          {activeStep === "question" && !farewell ? (
            <QuestionStep
              moment={page.moment}
              specialDay={Boolean(specialDay)}
              question={getReaderQuestion(page)}
              dateLabel={getReaderDateLabel(page)}
              onAnswer={(attempts, choice) => {
                setAnswer(choice);
                onAnswer?.(attempts);
                setFarewell(true);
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
              answerLabel={answer ? getAnswerLabel(page.moment, Boolean(specialDay), answer) : null}
              chips={resultChips}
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

const ANSWER_YES: Record<SurprisePage["moment"], string> = {
  pengakuan: "Mau",
  "ulang-tahun": "Amin",
  anniversary: "Masih, selalu",
  "minta-maaf": "Dimaafkan",
  wisuda: "Bangga banget",
};

function getAnswerLabel(
  moment: SurprisePage["moment"],
  specialDay: boolean,
  choice: Choice,
) {
  if (choice === "no") return "Nggak";
  if (choice === "yes") return specialDay ? "Aku ingat" : ANSWER_YES[moment];
  return specialDay ? "Simpan dulu" : SECONDARY[moment];
}

type Choice = "yes" | "later" | "no";

function LastWords({
  recipient,
  sender,
  choice,
  signatureUrl,
  onContinue,
}: {
  recipient: string;
  sender: string;
  choice: Choice;
  signatureUrl: string | null;
  onContinue: () => void;
}) {
  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2">
      <div className="my-auto w-full -rotate-1 rounded-2xl border-4 border-ink bg-paper px-5 py-6 text-ink shadow-[7px_7px_0_0_#111]">
        <h2 className="break-words font-display text-2xl uppercase leading-7">Untuk {recipient},</h2>
        <p className="mt-4 text-sm font-bold leading-7">
          {choice === "yes"
            ? "Makasih sudah jawab. Kamu bikin hariku jauh lebih hangat, dan ini bakal aku jaga baik-baik."
            : "Nggak apa-apa, jawabanmu aku hargai sepenuhnya. Makasih sudah baca sampai sini, itu sudah berarti banget."}
        </p>
        <p className="mt-4 break-words text-right font-display text-lg">— {sender}</p>
        {signatureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL bertanda tangan
          <img src={signatureUrl} alt="" className="ml-auto h-14 w-auto max-w-[60%] object-contain" />
        ) : null}
      </div>
      <button type="button" onClick={onContinue} className="sg-cta sg-shine mt-6">
        Lanjut
      </button>
    </div>
  );
}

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
  onAnswer: (negativeAttempts: number, choice: Choice) => void;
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
          <div className="mt-6 flex flex-col items-center gap-3">
            <button type="button" onClick={() => onAnswer(1, "no")} className={actionClass}>
              Lanjut
            </button>
            <button type="button" onClick={() => setDeclined(false)} className="sg-cta sg-cta--alt">
              Kembali
            </button>
          </div>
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
            onClick={() => onAnswer(0, "yes")}
            className={`${actionClass} max-w-none`}
          >
            {specialDay ? "Aku ingat" : AFFIRMATIVE[moment]}
          </button>
          <button
            type="button"
            onClick={negativeMode ? () => setDeclined(true) : () => onAnswer(0, "later")}
            className={`sg-cta ${negativeMode ? "sg-cta--no" : "sg-cta--alt"}`}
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
  answerLabel,
  chips,
}: {
  photoUrls: string[];
  message: string | null;
  senderSignatureUrl: string | null;
  answerLabel: string | null;
  chips: string[];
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
  const { push: pushToast } = useToast();
  const [signature, setSignature] = useState<string | null>(null);
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [cardError, setCardError] = useState(false);
  const [busy, setBusy] = useState<"idle" | "share" | "save">("idle");

  const { background, accent, accentSoft, surface } = cardColors;

  // Kartu digambar sekali di sini; gambar yang sama dipakai untuk pratinjau, simpan, dan bagikan.
  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    const timer = window.setTimeout(
      async () => {
        try {
          const blob = await renderMemoryCard({
            recipientName: recipient,
            senderName: sender,
            momentLabel,
            pageUrl: window.location.href,
            background,
            accent,
            accentSoft,
            surface,
            photoUrls,
            signature,
            senderSignature: senderSignatureUrl,
            answerLabel,
            chips,
            message: message?.split(/\n+/).slice(1, 3).join(" "),
          });
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          setCard({ blob, url });
          setCardError(false);
        } catch {
          if (!cancelled) setCardError(true);
        }
      },
      signature ? 350 : 0,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (url) {
        const old = url;
        window.setTimeout(() => URL.revokeObjectURL(old), 1500);
      }
    };
  }, [
    recipient,
    sender,
    momentLabel,
    background,
    accent,
    accentSoft,
    surface,
    photoUrls,
    signature,
    senderSignatureUrl,
    answerLabel,
    chips,
    message,
  ]);

  async function shareCard() {
    if (!card || busy !== "idle") return;
    setBusy("share");
    try {
      const result = await shareMemoryCard(card.blob, recipient, `Kartu kenangan untuk ${recipient}`);
      if (result === "downloaded") {
        pushToast({
          icon: "frame",
          title: "Gambar tersimpan",
          text: "Buka Galeri, lalu unggah ke Story-mu.",
          duration: 6000,
        });
      }
    } catch {
      pushToast({ icon: "heart-broken", title: "Belum bisa dibagikan", text: "Coba simpan jadi gambar dulu.", duration: 5000 });
    } finally {
      setBusy("idle");
    }
  }

  function saveCard() {
    if (!card || busy !== "idle") return;
    setBusy("save");
    try {
      downloadMemoryCard(card.blob, recipient);
      pushToast({ icon: "check", title: "Kartu disimpan", text: "Cek folder Unduhan atau Galeri.", duration: 4500 });
    } finally {
      setBusy("idle");
    }
  }

  const ready = card !== null;
  const buttonBase =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-[3px] border-ink px-4 font-display text-[12px] uppercase transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0";

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.22em]">Kartu kenangan kalian</h2>
      <div className="mt-3 w-full max-w-[250px]">
        {card ? (
          // eslint-disable-next-line @next/next/no-img-element -- Blob lokal hasil canvas
          <img
            src={card.url}
            alt={`Kartu kenangan untuk ${recipient}`}
            draggable={false}
            className="aspect-[9/16] w-full rounded-lg border-4 border-ink shadow-[6px_6px_0_0_#111]"
          />
        ) : (
          <div
            role="status"
            aria-busy={!cardError}
            className="grid aspect-[9/16] w-full place-items-center rounded-lg border-4 border-ink bg-paper/70 p-4 text-[11px] font-bold shadow-[6px_6px_0_0_#111]"
          >
            {cardError ? "Kartu belum bisa dibuat. Coba browser terbaru, ya." : "Menyiapkan kartu…"}
          </div>
        )}
      </div>

      <div className="mt-5 w-full max-w-[250px] space-y-3">
        <button
          type="button"
          onClick={() => void shareCard()}
          disabled={!ready || busy !== "idle"}
          aria-busy={busy === "share"}
          className={`${buttonBase} bg-ink text-paper shadow-[5px_5px_0_0_#B6F22E]`}
        >
          <SgIcon name="party" className="size-5" />
          {busy === "share" ? "Membuka..." : "Bagikan ke story"}
        </button>
        <button
          type="button"
          onClick={saveCard}
          disabled={!ready || busy !== "idle"}
          className={`${buttonBase} bg-paper text-ink shadow-[4px_4px_0_0_#111]`}
        >
          <DownloadIcon className="size-4" />
          Simpan jadi gambar
        </button>
        <Link href={isExample ? "/buat" : "/"} className={`${actionClass} max-w-none`}>
          {isExample ? "Bikin versimu" : "Bikin juga buat dia"}
          <ArrowRightIcon className="size-4" />
        </Link>
        <SignaturePad onChange={setSignature} />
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
