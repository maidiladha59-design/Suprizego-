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
import { EnvelopePage } from "@/components/ui/envelope-page";
import { PIXEL_KINDS, PixelGame, type PixelKind } from "@/components/surprise/pixel-game";
import { OpenerGame } from "@/components/surprise/opener-game";
import { normalizeOpener } from "@/lib/openers";
import { SceneFinale, hasFinale } from "@/components/surprise/scene-finale";
import { getSceneStory, isSceneKind, storyNotesFor, type Pet, type SceneKind } from "@/lib/scene-story";
import { ScenePhotos } from "@/components/surprise/scene-photos";
import { SceneQuestion } from "@/components/surprise/scene-question";
import { GuessSender } from "@/components/surprise/guess-sender";
import { getEnvelopeColor } from "@/lib/envelope-colors";
import { PartyLogo } from "@/components/ui/party-logo";
import {
  ArrowRightIcon,
  DownloadIcon,
  PlayIcon,
  SpecialDayIcon,
} from "@/components/ui/icons";
import { buildFlowSteps, getStepMode, type FlowStepId } from "@/lib/flow";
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
import {
  Ambient,
  GreetingStep,
  LetterStep,
  ReasonsStep,
  StoryStep,
  VoiceStep,
} from "./reader-steps";
import { useFlowController } from "./use-flow-controller";
import { ReactionScreens } from "./reaction-screens";
import { useLanguage } from "@/components/i18n/language-provider";
import { ChatRecap, PearlCard } from "@/components/surprise/closing-extras";
import { playSfx } from "@/lib/sfx";

type SurpriseReaderProps = {
  page: SurprisePage;
  contactEmail?: string;
  embedded?: boolean;
  /** Pratinjau penuh: mulai dari layar tertentu. */
  initialStep?: FlowStepId;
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
  embedded = false,
  initialStep,
  mode: controlledMode,
  onModeChange,
  onOpen,
  onAnswer,
  onRestart,
}: SurpriseReaderProps) {
  const { t } = useLanguage();
  const [ownMode, setOwnMode] = useState<ReaderMode | null>(null);
  const mode = controlledMode ?? ownMode ?? getReaderMode(page);
  const night = mode === "night";
  const [musicOn, setMusicOn] = useState(false);
  const [musicNotice, setMusicNotice] = useState(false);
  const [answer, setAnswer] = useState<"yes" | "later" | "no" | null>(null);
  const [resultChips, setResultChips] = useState<string[]>([]);
  /** Pengirim anonim: nama terbuka setelah ditebak benar atau setelah penerima menjawab. */
  const [revealedName, setRevealedName] = useState<string | null>(null);
  const [guessOpen, setGuessOpen] = useState(false);
  /** Penerima mengetuk amplop: halaman dikunci dari edit. Pratinjau, contoh, dan tautan ?lihat=1 tidak mengunci. */
  const markOpened = useCallback(() => {
    if (embedded || page.isExample || page.slug === "preview") return;
    if (new URLSearchParams(window.location.search).has("lihat")) return;
    try {
      void fetch("/api/opened", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: page.slug }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      /* tidak boleh mengganggu penerima */
    }
  }, [embedded, page.isExample, page.slug]);
  const reportResult = useCallback((label: string) => {
    playSfx("win");
    setResultChips((current) => (current.includes(label) ? current : [...current, label].slice(0, 2)));
  }, []);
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
  // Halaman non-hari-spesial: amplop dan kolom chat awal mengikuti warna desain yang dipilih.
  const regularChip = night && theme.chip === "#111111" ? "#B6F22E" : theme.chip;
  const regularFlap =
    theme.dots.find((color) => color !== regularChip && color !== (night ? "#111111" : theme.screen)) ??
    "#FFF4E0";
  const regularStyle = specialTheme
    ? undefined
    : ({
        "--special-accent": regularChip,
        "--special-accent-soft": regularFlap,
        "--day-bubble": regularChip,
        "--day-bubble-text": regularChip === theme.chip ? theme.chipText : "#111111",
      } as CSSProperties);
  const recipient = page.recipientName.trim() || "Kamu";
  const anonymous = Boolean(page.anonymous) && !revealedName;
  const sender = anonymous ? t("Si Pemalu") : revealedName ?? (page.senderName?.trim() || "Pembuat halaman");
  const revealByAnswer = useCallback(async () => {
    if (!page.anonymous || revealedName) return;
    if (page.senderName?.trim()) {
      setRevealedName(page.senderName.trim());
      return;
    }
    try {
      const response = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: page.slug, mode: "answer" }),
      });
      const body = (await response.json().catch(() => ({}))) as { name?: string };
      if (body.name) setRevealedName(body.name);
    } catch {
      /* nama tetap tersembunyi; tidak boleh mengganggu penerima */
    }
  }, [page.anonymous, page.senderName, page.slug, revealedName]);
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
  // Game adegan: setelah mendarat/menang langsung ke foto kenangan (tanpa halaman sapaan di antaranya).
  const [landed, setLanded] = useState(false);
  const sceneOpener = isSceneKind(normalizeOpener(page.opener));
  /** Game piksel di tautan/pratinjau penuh: layar penuh tanpa bingkai ponsel, header situs, dan latar garis. */
  const immersive = !embedded && PIXEL_KINDS.includes(normalizeOpener(page.opener));
  const steps = buildFlowSteps({
    photo: page.photoUrls.length > 0,
    story: Boolean(page.story?.trim()),
    reasons: reasons.length > 0,
    voice: Boolean(page.voiceUrl),
    games: hasGames,
  }).filter((id) => !(sceneOpener && id === "greeting"));
  const { activeId: activeStep, runId, next, restart } = useFlowController(steps, initialStep);
  const progress = steps.indexOf(activeStep) + 1;
  // Mode tiap halaman: amplop selalu siang, sisanya mengikuti pilihan.
  const stepMode = getStepMode(activeStep, mode);
  const stepNight = stepMode === "night";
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
    setResultChips([]);
    setRevealedName(null);
    setGuessOpen(false);
    audioRef.current?.pause();
    stopMusicPreview();
    onRestart?.();
  }

  const screenBackground = stepNight
    ? "#111111"
    : (specialTheme?.screen ?? (activeStep === "photo" ? "#FF8FB8" : theme.screen));
  const screenText = stepNight ? "#FFF4E0" : (specialTheme?.text ?? theme.text);
  const patterned = Boolean(specialTheme) && !stepNight;

  const screen = (
    <div
      className={`relative flex flex-col overflow-hidden ${immersive ? "" : "rounded-[38px] border-[6px] shadow-[10px_10px_0_0_#111]"} ${embedded ? "mx-auto min-h-[640px] w-[340px] max-w-[calc(100vw-2.75rem)]" : immersive ? "min-h-[var(--sg-h,100svh)] w-full flex-1" : "min-h-[max(600px,calc(100svh-11rem))] w-full max-w-[440px]"} border-ink bg-ink ${specialTheme ? "special-day-theme" : ""}`}
      data-theme={page.specialDay ?? undefined}
      data-reader-frame={embedded ? "embedded" : "full"}
      style={specialDayStyle}
      onClickCapture={(event) => {
        if ((event.target as Element).closest("button:not([data-answer])")) playSfx("tap");
      }}
    >
      <div
        data-reader-screen
        data-grow="true"
        data-embedded={embedded ? "true" : undefined}
        data-reader-step={activeStep}
        data-mode={stepMode}
        className={`relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] text-ink transition-colors duration-300 ${patterned ? "special-day-pattern" : ""}`}
        data-pattern={patterned ? specialTheme?.pattern : undefined}
        data-colored={specialTheme ? undefined : "true"}
        data-motif={specialTheme ? undefined : page.motif || undefined}
        data-night={screenBackground === "#111111" ? "true" : undefined}
        style={{
          "--reader-screen": screenBackground,
          ...specialDayStyle,
          ...regularStyle,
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
        {guessOpen && anonymous ? (
          <GuessSender
            slug={page.slug}
            localName={page.senderName?.trim() || null}
            initialLeft={page.guessLeft ?? 3}
            t={t}
            onRevealed={(name) => {
              setRevealedName(name);
              setGuessOpen(false);
              playSfx("win");
            }}
            onClose={() => setGuessOpen(false)}
          />
        ) : null}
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
            {activeStep !== "envelope" ? (
            <button
              type="button"
              onClick={toggleMode}
              aria-label={night ? t("Ganti ke mode siang") : t("Ganti ke mode malam")}
              className="grid size-[31px] shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-paper text-[14px] leading-none text-ink shadow-[3px_3px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <SgIcon name={night ? "sun" : "moon"} className="size-5" />
            </button>
            ) : null}
            {anonymous && activeStep !== "envelope" ? (
              <button
                type="button"
                onClick={() => setGuessOpen(true)}
                className="h-[31px] shrink-0 rounded-xl border-[3px] border-ink bg-sun px-2 text-[11px] font-bold uppercase leading-none text-ink shadow-[3px_3px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t("Tebak pengirim")}
              </button>
            ) : null}
            {hasMusic && (activeStep !== "envelope" || PIXEL_KINDS.includes(normalizeOpener(page.opener))) ? (
              <FlowMusicButton musicOn={musicOn} onToggle={toggleMusic} />
            ) : null}
          </div>
        </div>

        <div
          key={`${runId}-${activeStep}`}
          className={`sg-stage relative flex min-h-0 flex-1 flex-col ${activeStep === "envelope" && isSceneKind(normalizeOpener(page.opener)) ? "" : "px-5 pb-6"}`}
        >
          {activeStep === "envelope" && PIXEL_KINDS.includes(normalizeOpener(page.opener)) ? (
            <PixelGame
              key={normalizeOpener(page.opener)}
              kind={normalizeOpener(page.opener) as PixelKind}
              moment={page.moment}
              specialDay={page.specialDay}
              recipient={recipient}
              notes={reasons}
              vaultCode={page.vaultCode}
              t={t}
              onTap={tapEnvelope}
              onDone={() => {
                markOpened();
                next();
              }}
            />
          ) : activeStep === "envelope" && normalizeOpener(page.opener) !== "amplop" ? (
            <OpenerGame
              key={normalizeOpener(page.opener)}
              kind={normalizeOpener(page.opener) === "balon" ? "balon" : "bintang"}
              recipient={recipient}
              t={t}
              onTap={tapEnvelope}
              onDone={() => {
                markOpened();
                next();
              }}
            />
          ) : activeStep === "envelope" ? (
            <EnvelopePage
              kicker={specialTheme?.openingKicker ?? t("Ada titipan buat…")}
              recipient={recipient}
              seed={`${recipient}|${page.moment}|${page.specialDay ?? ""}`}
              screenColor={screenBackground}
              themed={Boolean(specialTheme)}
              palette={specialTheme ? undefined : getEnvelopeColor(page.envelopeColor)}
              idleCaption={t("Ketuk amplopnya")}
              onTap={tapEnvelope}
              onOpened={() => {
                markOpened();
                next();
              }}
              extra={
                specialTheme ? (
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
                ) : null
              }
            />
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

          {activeStep === "photo" && isSceneKind(normalizeOpener(page.opener)) ? (
            <ScenePhotos
              photos={page.photoUrls.map((url, index) => ({
                id: `${url}-${index}`,
                url,
                caption: page.photoCaptions?.[index] || t("Kenangan {n}", { n: index + 1 }),
              }))}
              label={t("Foto")}
              hint={t("geser")}
              next={t("Lanjut")}
              onContinue={next}
            />
          ) : null}

          {activeStep === "photo" && !isSceneKind(normalizeOpener(page.opener)) ? (
            <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto py-2">
              <PhotoReader
                photos={page.photoUrls.map((url, index) => ({
                  id: `${url}-${index}`,
                  url,
                  caption: page.photoCaptions?.[index] || t("Kenangan {n}", { n: index + 1 }),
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

          {activeStep === "letter" && hasFinale(normalizeOpener(page.opener)) && !landed ? (
            <SceneFinale kind={normalizeOpener(page.opener)} t={t} onDone={() => setLanded(true)} />
          ) : null}

          {activeStep === "letter" && !(hasFinale(normalizeOpener(page.opener)) && !landed) ? (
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
              <div className={stepNight ? "rounded-2xl bg-paper p-3 text-ink" : ""}>
                <MainBerduaPlayer
                  games={playableGames}
                  photoUrls={page.photoUrls}
                  recipientName={recipient}
                  senderName={anonymous ? null : sender}
                  onComplete={next}
                  onReport={reportResult}
                  embedded
                  gameLimit={page.planId ? getPlan(page.planId).gameLimit : undefined}
                />
              </div>
            </div>
          ) : null}

          {activeStep === "question" && answer ? (
            <ReactionScreens
              positive={answer === "yes"}
              recipient={recipient}
              sender={sender}
              closingNote={page.closingNote?.trim() || null}
              onBack={() => setAnswer(null)}
              onDone={next}
            />
          ) : null}

          {activeStep === "question" && !answer && isSceneKind(normalizeOpener(page.opener)) ? (
            <SceneQuestion
              recipient={recipient}
              question={t(getReaderQuestion(page))}
              dateLabel={getReaderDateLabel(page)}
              yesLabel={t(specialDay ? "Aku ingat" : AFFIRMATIVE[page.moment])}
              noLabel={t(specialDay ? "Simpan dulu" : page.moment === "pengakuan" ? "Nggak" : SECONDARY[page.moment])}
              hint={t("Geser hatinya ke jawabanmu.")}
              onAnswer={(side) => {
                const negativeMode = page.moment === "pengakuan" && !specialDay;
                const choice = side === "yes" ? "yes" : negativeMode ? "no" : "later";
                playSfx(choice === "yes" ? "yes" : "no");
                setAnswer(choice);
                if (choice === "yes") void revealByAnswer();
                if (choice !== "no") onAnswer?.(0);
              }}
            />
          ) : null}

          {activeStep === "question" && !answer && !isSceneKind(normalizeOpener(page.opener)) ? (
            <QuestionStep
              moment={page.moment}
              specialDay={Boolean(specialDay)}
              question={getReaderQuestion(page)}
              dateLabel={getReaderDateLabel(page)}
              onAnswer={(attempts, choice) => {
                playSfx(choice === "yes" ? "yes" : "no");
                setAnswer(choice);
                if (choice === "yes") void revealByAnswer();
                if (choice !== "no") onAnswer?.(attempts);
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
              refCode={page.refCode ?? null}
              onRestart={restartReader}
              photoUrls={page.photoUrls}
              message={page.letter}
              senderSignatureUrl={page.signatureUrl ?? null}
              answerLabel={answer && answer !== "no" ? getAnswerLabel(page.moment, Boolean(specialDay), answer) : null}
              chips={resultChips}
              scenePet={isSceneKind(normalizeOpener(page.opener)) ? getSceneStory(normalizeOpener(page.opener) as SceneKind, page.moment, page.specialDay).pet : null}
              moment={page.moment}
              chatNotes={isSceneKind(normalizeOpener(page.opener)) ? storyNotesFor(getSceneStory(normalizeOpener(page.opener) as SceneKind, page.moment, page.specialDay), recipient, reasons) : []}
            />
          ) : null}

          {musicNotice ? (
            <p role="status" className="mt-2 text-center text-[10px] font-bold leading-4">
              {t("Musik belum bisa diputar di browser ini.")}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (embedded) return screen;

  if (immersive) {
    return (
      <div className="relative flex min-h-[var(--sg-h,100svh)] flex-col bg-ink" data-theme={page.specialDay ?? undefined}>
        {screen}
        {page.planId === "coba" && !page.isExample ? (
          <Link
            href={page.refCode ? `/buat?ref=${page.refCode}` : "/buat"}
            data-free-mark
            className="flex min-h-11 items-center justify-between gap-3 bg-sun px-4 py-2 text-left text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span className="min-w-0 text-[12px] font-bold leading-4">
              <span className="block font-display uppercase">{t("Dibuat dengan SuprizeGo")}</span>
              <span className="block">{t("Bikin juga buat dia, amplop pertamamu gratis")}</span>
            </span>
            <ArrowRightIcon className="size-5 shrink-0" />
          </Link>
        ) : null}
      </div>
    );
  }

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
        {page.planId === "coba" && !page.isExample ? (
          <div className="mx-auto mb-4 w-full max-w-[22rem] px-3">
            <Link
              href={page.refCode ? `/buat?ref=${page.refCode}` : "/buat"}
              data-free-mark
              className="flex min-h-12 items-center justify-between gap-3 rounded-xl border-[3px] border-ink bg-sun px-4 py-2 text-left text-ink shadow-[4px_4px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <span className="min-w-0 text-[12px] font-bold leading-4">
                <span className="block font-display uppercase">{t("Dibuat dengan SuprizeGo")}</span>
                <span className="block">{t("Bikin juga buat dia, amplop pertamamu gratis")}</span>
              </span>
              <ArrowRightIcon className="size-5 shrink-0" />
            </Link>
          </div>
        ) : null}
        <p
          className="pb-24 text-center text-[10px] font-bold uppercase tracking-[0.12em]"
          style={{ color: specialTheme?.text }}
        >
          {t(readerLabel)} · {t("dibuat dengan SuprizeGo")}
        </p>
      </div>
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
  choice: "yes" | "later",
) {
  if (choice === "yes") return specialDay ? "Aku ingat" : ANSWER_YES[moment];
  return specialDay ? "Simpan dulu" : SECONDARY[moment];
}

const answerBase =
  "inline-flex h-[59px] w-full items-center justify-center rounded-2xl border-4 border-ink px-4 font-display text-[13px] uppercase leading-5 tracking-[0.01em] shadow-[6px_6px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none";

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
  onAnswer: (negativeAttempts: number, choice: "yes" | "later" | "no") => void;
}) {
  const { t } = useLanguage();
  const negativeMode = moment === "pengakuan" && !specialDay;

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
      <span className="sticker -rotate-2 bg-sun px-3 py-1.5 text-[10px] text-ink">
        {t("Satu pertanyaan")}
      </span>
      {moment === "ulang-tahun" ? (
        <BirthdayCandles />
      ) : (
        <div className="mt-7">
          <PartyLogo mode="love" size={84} />
        </div>
      )}
      <div className="reader-surface mt-4 w-full rounded-2xl border-4 border-ink px-4 py-5 text-center shadow-[6px_6px_0_0_#111]">
        <h2 className="break-words font-display text-[1.7rem] uppercase leading-[1.05] tracking-[-0.02em]">
          {t(question)}
        </h2>
        {dateLabel ? (
          <p className="mt-3 border-t-2 border-dashed border-current pt-3 text-[11px] font-bold leading-4">
            {dateLabel}
          </p>
        ) : null}
        <div className="mt-5 w-full space-y-4">
          <button
            type="button"
            data-answer
            onClick={() => onAnswer(0, "yes")}
            className={`${answerBase} bg-lime text-ink`}
          >
            {t(specialDay ? "Aku ingat" : AFFIRMATIVE[moment])}
          </button>
          <button
            type="button"
            data-answer
            onClick={() => onAnswer(0, negativeMode ? "no" : "later")}
            className={`${answerBase} ${negativeMode ? "bg-[#e11d48] text-white" : "bg-paper text-ink"}`}
          >
            {t(specialDay ? "Simpan dulu" : negativeMode ? "Nggak" : SECONDARY[moment])}
          </button>
        </div>
      </div>
    </div>
  );
}

function BirthdayCandles() {
  const { t } = useLanguage();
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
        {blown ? t("Lilin sudah padam") : t("Tiup lilin")}
      </button>
      <span className="sr-only" aria-live="polite">
        {blown ? t("Lilin berhasil dipadamkan.") : ""}
      </span>
    </div>
  );
}

export function ClosingStep({
  recipient,
  sender,
  momentLabel,
  cardColors,
  isExample,
  refCode,
  onRestart,
  photoUrls,
  message,
  senderSignatureUrl,
  answerLabel,
  chips,
  scenePet = null,
  moment = null,
  chatNotes = [],
}: {
  scenePet?: Pet | null;
  moment?: string | null;
  chatNotes?: string[];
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
  refCode?: string | null;
  onRestart: () => void;
}) {
  const { push: pushToast } = useToast();
  const { t } = useLanguage();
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
      const site = window.location.origin;
      // Disalin supaya bisa ditempel di stiker tautan Instagram (tidak ditunggu agar menu bagikan tetap terbuka).
      void navigator.clipboard?.writeText(site).catch(() => {});
      const result = await shareMemoryCard(
        card.blob,
        recipient,
        `Aku baru dapat kejutan seru! Mau bikin juga buat orang tersayang? Cerita, foto, musik, dan surat dalam satu link. Coba di ${site}`,
      );
      if (result === "downloaded") {
        pushToast({
          icon: "frame",
          title: t("Gambar tersimpan"),
          text: t("Buka Galeri, lalu unggah ke Story-mu."),
          duration: 6000,
        });
      }
    } catch {
      pushToast({ icon: "heart-broken", title: t("Belum bisa dibagikan"), text: t("Coba simpan jadi gambar dulu."), duration: 5000 });
    } finally {
      setBusy("idle");
    }
  }

  function saveCard() {
    if (!card || busy !== "idle") return;
    setBusy("save");
    try {
      downloadMemoryCard(card.blob, recipient);
      pushToast({ icon: "check", title: t("Kartu disimpan"), text: t("Cek folder Unduhan atau Galeri."), duration: 4500 });
    } finally {
      setBusy("idle");
    }
  }

  const ready = card !== null;
  const buttonBase =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-[3px] border-ink px-4 font-display text-[12px] uppercase transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0";

  return (
    <div
      className={`no-scrollbar relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center ${scenePet ? "-mx-5 -mb-6 px-5 pb-6 text-paper" : ""}`}
      style={scenePet ? { background: "linear-gradient(#2b1a3f,#170f22)" } : undefined}
    >
      {scenePet ? (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
            {Array.from({ length: 14 }, (_, i) => (
              <span
                key={i}
                className="animate-float-soft absolute block size-2"
                style={{ left: `${(i * 37) % 96}%`, top: `${(i * 53) % 92}%`, animationDelay: `${(i % 5) * 0.5}s`, backgroundColor: ["#FF8FB8", "#FFC857", "#B6F22E", "#8FD6FF"][i % 4] }}
              />
            ))}
          </div>
          <h2 className="relative z-10 mt-2 inline-block rounded-full bg-gradient-to-r from-[#FFC857] to-[#FF8FB8] px-4 py-1.5 font-display text-sm uppercase tracking-[0.06em] text-ink shadow-[0_4px_16px_rgba(255,143,184,0.45)]">
            {t("Kartu kenangan kalian")}
          </h2>
        </>
      ) : (
        <h2 className="text-[11px] font-bold uppercase tracking-[0.22em]">{t("Kartu kenangan kalian")}</h2>
      )}
      {scenePet ? (
        <>
          <ChatRecap sender={sender} notes={chatNotes} />
          <PearlCard moment={moment} seed={recipient + sender} />
        </>
      ) : null}
      <div className={`relative z-10 mt-4 w-full max-w-[250px] ${scenePet ? "rounded-3xl bg-white/10 p-2 ring-1 ring-white/25 shadow-[0_12px_40px_rgba(0,0,0,0.45)]" : ""}`}>
        {card ? (
          // eslint-disable-next-line @next/next/no-img-element -- Blob lokal hasil canvas
          <img
            src={card.url}
            alt={t("Kartu kenangan untuk {recipient}", { recipient })}
            draggable={false}
            className={`sg-memory-card aspect-[9/16] w-full ${scenePet ? "rounded-2xl" : "rounded-lg border-4 border-ink shadow-[6px_6px_0_0_#111]"}`}
          />
        ) : (
          <div
            role="status"
            aria-busy={!cardError}
            className="sg-memory-card grid aspect-[9/16] w-full place-items-center rounded-lg border-4 border-ink bg-paper/70 p-4 text-[11px] font-bold shadow-[6px_6px_0_0_#111]"
          >
            {cardError ? t("Kartu belum bisa dibuat. Coba browser terbaru, ya.") : t("Menyiapkan kartu…")}
          </div>
        )}
      </div>

      <div className="relative z-10 mt-5 w-full max-w-[250px] space-y-3">
        <button
          type="button"
          onClick={() => void shareCard()}
          disabled={!ready || busy !== "idle"}
          aria-busy={busy === "share"}
          className={`${buttonBase} bg-ink text-paper shadow-[5px_5px_0_0_#B6F22E]`}
        >
          <SgIcon name="party" className="size-5" />
          {busy === "share" ? t("Membuka...") : t("Bagikan ke story")}
        </button>
        <button
          type="button"
          onClick={saveCard}
          disabled={!ready || busy !== "idle"}
          className={`${buttonBase} bg-paper text-ink shadow-[4px_4px_0_0_#111]`}
        >
          <DownloadIcon className="size-4" />
          {t("Simpan jadi gambar")}
        </button>
        <Link href={isExample ? "/buat" : refCode ? `/buat?ref=${refCode}` : "/"} className={`${actionClass} sg-night-outline max-w-none`}>
          {isExample ? t("Bikin versimu") : t("Bikin juga buat dia")}
          <ArrowRightIcon className="size-4" />
        </Link>
        <SignaturePad onChange={setSignature} />
        <button
          type="button"
          onClick={onRestart}
          className="sg-link-btn inline-flex min-h-9 items-center gap-1.5 border-b-2 border-current text-[11px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <PlayIcon className="size-3" /> {t("Ulangi dari awal")}
        </button>
      </div>
    </div>
  );
}
