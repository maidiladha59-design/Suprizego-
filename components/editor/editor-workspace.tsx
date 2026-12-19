"use client";

import { normalizeOpener } from "@/lib/openers";
import { GamePicker } from "@/components/editor/game-picker";
import { DEFAULT_VAULT_CODE, normalizeVaultCode, randomVaultCode } from "@/lib/vault-code";
import { MOTIFS, autoMotif, normalizeMotif } from "@/lib/motifs";
import { ENVELOPE_COLORS, normalizeEnvelopeColor } from "@/lib/envelope-colors";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LetterSection, MAX_LETTER_LENGTH } from "@/components/editor/letter-section";
import { MainBerduaSection } from "@/components/editor/main-berdua-section";
import { MusicSection } from "@/components/editor/music-section";
import { PhotoSection, type EditorPhoto } from "@/components/editor/photo-section";
import { PlanSection } from "@/components/editor/plan-section";
import { SpecialDaySection } from "@/components/editor/special-day-section";
import type { PreviewPhoto } from "@/components/editor/photo-reader";
import { REASON_TITLES } from "@/lib/reader";
import { ReasonsSection } from "@/components/editor/reasons-section";
import { SceneFlowCard } from "@/components/editor/scene-flow-card";
import { getSceneStory, isSceneKind, storyNotesFor } from "@/lib/scene-story";
import { WORDS_PER_GAME, sceneEditorLabels } from "@/lib/scene-editor-labels";
import { SurpriseReader } from "@/components/surprise/surprise-reader";
import { SenderSignature } from "@/components/editor/sender-signature";
import { VoiceNoteEditor, type VoiceNote } from "@/components/editor/voice-note-editor";
import { Logo } from "@/components/Logo";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { audioStore } from "@/lib/audio-store";
import type { CheckoutPayload, CheckoutResponse, FreeCheckoutResponse } from "@/lib/checkout";
import { readStoredRef } from "@/lib/ref-client";
import { compressPhoto } from "@/lib/compress-photo";
import { cleanSlugInput } from "@/lib/custom-slug";
import { EDITOR_CONFIG, MAX_REASONS, REASON_EXAMPLES } from "@/lib/editor";
import { normalizeGames, type Game } from "@/lib/games";
import type { Moment } from "@/lib/moments";
import { openSnap } from "@/lib/midtrans/snap-client";
import type { SurprisePage } from "@/lib/types";
import { PIXEL_KINDS } from "@/components/surprise/pixel-game";
import { buildFlowSteps, type FlowStepId } from "@/lib/flow";
import { MUSIC_OPTIONS, normalizeMusicMood, stopMusicPreview, type MusicMood } from "@/lib/music";
import { MAX_PHOTO_BYTES, isHeicPhoto, isSupportedPhoto } from "@/lib/photo-rules";
import { photoStore } from "@/lib/photo-store";
import { formatRupiah, getPlan, isPlanId, planAllowsCustomSlug, type PlanId } from "@/lib/plans";
import {
  isSpecialDayId,
  type SpecialDayId,
  type SpecialDayOccurrence,
} from "@/lib/special-days";

type Draft = {
  design: string;
  motif?: string;
  envelopeColor?: string;
  opener?: string;
  specialDay: SpecialDayId | null;
  sn: string;
  em: string;
  rn: string;
  dt: string;
  q: string;
  note: string;
  /** Kode brankas 3 angka (hanya untuk game Brankas Surat). */
  vc?: string;
  /** Kirim anonim: nama tersembunyi sampai penerima menebak atau menjawab. */
  anon?: boolean;
  openAt?: string;
  slug: string;
  story: string[];
  reasons: string[];
  song: MusicMood;
  sp: string;
  letter: string;
  board?: string;
  planId: PlanId;
  games: Game[];
};

const STORY_MIN = 3;
const STORY_MAX = 5;
const STORY_START = 4;

function emptyStory(count = STORY_START) {
  return Array.from({ length: count }, () => "");
}

function normalizeStory(value: unknown) {
  const list = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").slice(0, STORY_MAX)
    : emptyStory();
  while (list.length < STORY_MIN) list.push("");
  return list;
}

const inputClass =
  "mt-1.5 h-14 w-full rounded-[14px] border-4 border-ink bg-white px-4 text-base font-normal leading-6 text-ink placeholder:text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";

const labelClass =
  "block text-[0.85rem] font-bold uppercase leading-5 tracking-[0.01em] text-ink";

function PreviewPhone({
  moment,
  designId,
  motif,
  envelopeColor,
  opener,
  vaultCode,
  anonymous,
  specialDay,
  recipient,
  sender,
  stories,
  reasons,
  photos,
  letter,
  question,
  closingNote,
  dateLabel,
  games,
  voice,
  signature,
  musicMood,
  planId,
  resetKey,
  full = false,
  initialStep,
}: {
  moment: Moment;
  designId: string;
  motif: string;
  envelopeColor?: string;
  opener?: string;
  vaultCode?: string | null;
  anonymous?: boolean;
  specialDay: SpecialDayId | null;
  recipient: string;
  sender: string;
  stories: string[];
  reasons: string[];
  photos: PreviewPhoto[];
  letter: string;
  question: string;
  closingNote: string;
  dateLabel: string;
  games: Game[];
  voice: VoiceNote | null;
  signature: string | null;
  musicMood: MusicMood;
  planId: PlanId;
  resetKey: number;
  full?: boolean;
  initialStep?: FlowStepId;
}) {
  const plan = getPlan(planId);
  const story = stories.map((item) => item.trim()).filter(Boolean).join("\n\n");
  const page: SurprisePage = {
    slug: "preview",
    moment: moment.id,
    recipientName: recipient.trim() || "Nama penerima",
    senderName: sender.trim() || null,
    story: story || null,
    reasons: reasons.map((item) => item.trim()).filter(Boolean),
    letter: letter.trim() || null,
    photoUrls: photos.slice(0, plan.photoLimit).map((photo) => photo.url),
    photoCaptions: photos.slice(0, plan.photoLimit).map((photo) => photo.caption),
    games,
    musicUrl: null,
    musicMood,
    question: question.trim() || null,
    closingNote: closingNote.trim() || null,
    dateLabel: dateLabel.trim() || null,
    designId,
    motif,
    envelopeColor,
    opener,
    vaultCode: normalizeVaultCode(vaultCode),
    anonymous: anonymous === true,
    guessLeft: 3,
    specialDay,
    voiceUrl: voice?.url ?? null,
    signatureUrl: signature,
    planId,
    activeUntil: null,
    isExample: false,
  };

  if (full) return <SurpriseReader key={resetKey} page={page} initialStep={initialStep} />;

  return (
    <div className="sg-preview-phone mx-auto w-[340px] max-w-full" aria-label="Pratinjau halaman kejutan">
      <SurpriseReader key={resetKey} page={page} embedded />
    </div>
  );
}

export function EditorWorkspace({
  moment,
  initialPlanId,
  specialDays,
  initialOpener = null,
  initialSpecialDay = null,
}: {
  moment: Moment;
  initialPlanId: PlanId | null;
  specialDays: SpecialDayOccurrence[];
  initialOpener?: string | null;
  initialSpecialDay?: string | null;
}) {
  const router = useRouter();
  const config = EDITOR_CONFIG[moment.id];
  const baseDraft: Draft = {
    design: config.designs[0].id,
    specialDay: null,
    sn: "",
    em: "",
    rn: "",
    dt: "",
    q: "",
    note: "",
    slug: "",
    story: emptyStory(),
    reasons: ["", "", ""],
    song: "manis",
    sp: "",
    letter: "",
    planId: initialPlanId ?? "plus",
    games: [],
  };

  const [draft, setDraft] = useState<Draft>(baseDraft);
  const [photos, setPhotos] = useState<EditorPhoto[]>([]);
  const [voice, setVoice] = useState<VoiceNote | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [previewResetKey, setPreviewResetKey] = useState(0);
  const [wizStep, setWizStep] = useState(1);
  const [fullOpen, setFullOpen] = useState(false);
  const [fullKey, setFullKey] = useState(0);
  const [fullStart, setFullStart] = useState<FlowStepId | "">("");
  const { push: pushToast } = useToast();
  const [notices, setNotices] = useState<string[]>([]);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [hasRef, setHasRef] = useState(false);
  const lastCheckout = useRef<{ key: string; result: CheckoutResponse } | null>(null);
  const photosLoaded = useRef(false);
  const hydrated = useRef(false);
  const storageKey = `suprizego:draft:${moment.id}`;

  useEffect(() => {
    setHasRef(readStoredRef() !== null);
  }, []);
  const activeSpecialDay = specialDays.find((item) => item.status === "musim") ?? null;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const stored = JSON.parse(raw) as Partial<Draft>;
          const storedPlanId = isPlanId(stored.planId) ? stored.planId : baseDraft.planId;
          const planId = initialPlanId ?? storedPlanId;
          setDraft({
            design: config.designs.some((design) => design.id === stored.design)
              ? String(stored.design)
              : baseDraft.design,
            motif: normalizeMotif(stored.motif),
            envelopeColor: normalizeEnvelopeColor(stored.envelopeColor),
            opener: normalizeOpener(stored.opener),
            specialDay:
              isSpecialDayId(stored.specialDay) && stored.specialDay === activeSpecialDay?.day.id
                ? stored.specialDay
                : null,
            sn: typeof stored.sn === "string" ? stored.sn : "",
            em: typeof stored.em === "string" ? stored.em : "",
            rn: typeof stored.rn === "string" ? stored.rn : "",
            dt: typeof stored.dt === "string" ? stored.dt : "",
            q: typeof stored.q === "string" ? stored.q : "",
            vc: typeof stored.vc === "string" ? stored.vc.replace(/\D/g, "").slice(0, 3) : "",
            anon: stored.anon === true,
            note: typeof stored.note === "string" ? stored.note.slice(0, 500) : "", board: typeof stored.board === "string" ? stored.board.slice(0, 160) : "", openAt: typeof stored.openAt === "string" ? stored.openAt : "",
            slug: typeof stored.slug === "string" ? cleanSlugInput(stored.slug) : "",
            story: normalizeStory(stored.story),
            reasons: Array.isArray(stored.reasons)
              ? stored.reasons
                  .filter((item): item is string => typeof item === "string")
                  .slice(0, MAX_REASONS)
              : baseDraft.reasons,
            song: normalizeMusicMood(stored.song),
            sp: typeof stored.sp === "string" ? stored.sp.slice(0, 200) : "",
            letter:
              typeof stored.letter === "string"
                ? stored.letter.slice(0, MAX_LETTER_LENGTH)
                : "",
            planId,
            games: normalizeGames(stored.games, getPlan(planId).gameLimit),
          });
        }
      } catch {
        // localStorage bisa diblokir; editor tetap jalan tanpa draf tersimpan.
      }
      // Desain dari galeri beranda menimpa draf tersimpan.
      if (initialOpener) {
        const chosen = normalizeOpener(initialOpener);
        setDraft((current) => ({ ...current, opener: chosen }));
      }
      if (isSpecialDayId(initialSpecialDay) && specialDays.some((item) => item.status === "musim" && item.day.id === initialSpecialDay)) {
        setDraft((current) => ({ ...current, specialDay: initialSpecialDay }));
      }
      hydrated.current = true;
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated.current) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(draft));
      } catch {
        // Diamkan: penyimpanan lokal tidak tersedia.
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [draft, storageKey]);

  useEffect(() => {
    let cancelled = false;
    void audioStore
      .get(moment.id)
      .then((record) => {
        if (cancelled || !record) return;
        setVoice({
          url: audioStore.getUrl(record),
          blob: record.blob,
          duration: record.duration,
          name: record.name,
        });
      })
      .catch(() => {
        // Audio sementara tidak tersedia; blok tetap bisa dipakai.
      });
    return () => {
      cancelled = true;
    };
  }, [moment.id]);

  useEffect(() => {
    photosLoaded.current = false;
    let cancelled = false;
    void photoStore
      .list(moment.id)
      .then((records) => {
        if (cancelled) return;
        setPhotos(
          records.map((record) => ({
            id: record.id,
            caption: record.caption,
            url: photoStore.getUrl(record),
            blob: record.blob,
            status: "ready" as const,
          })),
        );
        photosLoaded.current = true;
      })
      .catch(() => {
        photosLoaded.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, [moment.id]);

  useEffect(() => {
    if (!photosLoaded.current) return;
    const timer = window.setTimeout(() => {
      for (const photo of photos) {
        if (photo.status === "ready" && photo.blob) {
          void photoStore.updateCaption(moment.id, photo.id, photo.caption);
        }
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [photos, moment.id]);

  const design =
    config.designs.find((item) => item.id === draft.design) ?? config.designs[0];
  const plan = getPlan(draft.planId);

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function selectPlan(planId: PlanId) {
    if (planId === draft.planId) return;
    const nextPlan = getPlan(planId);
    const removedGames = Math.max(0, draft.games.length - nextPlan.gameLimit);
    const removedPhotos = photos.slice(nextPlan.photoLimit);
    const messages: string[] = [];

    if (
      removedPhotos.length > 0 &&
      !window.confirm(
        `Paket ${nextPlan.name} maksimal ${nextPlan.photoLimit} foto. ${removedPhotos.length} foto terakhir akan dilepas. Lanjut ganti paket?`,
      )
    ) {
      return;
    }

    setDraft((current) => ({
      ...current,
      planId,
      games: current.games.slice(0, nextPlan.gameLimit),
    }));

    if (removedPhotos.length > 0) {
      setPhotos(photos.slice(0, nextPlan.photoLimit));
      for (const photo of removedPhotos) {
        void photoStore.remove(moment.id, photo.id);
      }
      messages.push(
        `${removedPhotos.length} foto dilepas karena paket ${nextPlan.name} maksimal ${nextPlan.photoLimit} foto.`,
      );
    }
    if (removedGames > 0) {
      messages.push(
        `${removedGames} permainan dilepas karena paket ${nextPlan.name} maksimal ${nextPlan.gameLimit} permainan.`,
      );
    }
    if (messages.length > 0) addNotices(...messages);
  }

  function updateStory(index: number, value: string) {
    setDraft((current) => ({
      ...current,
      story: current.story.map((story, i) => (i === index ? value : story)),
    }));
  }

  function addStory() {
    setDraft((current) =>
      current.story.length >= STORY_MAX
        ? current
        : { ...current, story: [...current.story, ""] },
    );
  }

  function removeStory(index: number) {
    setDraft((current) =>
      current.story.length <= STORY_MIN
        ? current
        : {
            ...current,
            story: current.story.filter((_, i) => i !== index),
          },
    );
  }

  function fillExample() {
    setDraft((current) => {
      let cursor = 0;
      const story = current.story.map((item) =>
        item.trim() ? item : (config.stories[cursor++] ?? ""),
      );
      return { ...current, story };
    });
  }

  function addNotices(...messages: string[]) {
    setNotices((current) => [...current, ...messages]);
    pushToast({ icon: "bulb", title: "Pemberitahuan", text: messages[0], duration: 6500 });
  }

  function startCompressing(file: File) {
    const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setPhotos((current) =>
      current.length >= plan.photoLimit
        ? current
        : [
            ...current,
            {
              id,
              caption: "",
              url: null,
              blob: null,
              status: "loading",
              name: file.name,
            },
          ],
    );

    void (async () => {
      try {
        const blob = await compressPhoto(file);
        const record = {
          id,
          momentId: moment.id,
          caption: "",
          blob,
          order: Date.now(),
          createdAt: Date.now(),
        };
        const url = photoStore.getUrl(record);
        setPhotos((current) =>
          current.map((photo) =>
            photo.id === id ? { ...photo, blob, url, status: "ready" } : photo,
          ),
        );
        await photoStore.add(moment.id, record);
      } catch {
        const message = isHeicPhoto(file)
          ? "HEIC belum bisa dibuka di browser ini. Coba JPG/PNG/WebP, ya."
          : "Foto ini nggak bisa dibaca. Coba file lain, ya.";
        setPhotos((current) =>
          current.map((photo) =>
            photo.id === id ? { ...photo, status: "error", error: message } : photo,
          ),
        );
      }
    })();
  }

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const slots = plan.photoLimit - photos.length;
    if (slots <= 0) {
      addNotices(`Maksimal ${plan.photoLimit} foto. Hapus satu dulu buat ganti, ya.`);
      return;
    }

    const files = Array.from(list);
    const considered = files.slice(0, slots);
    const messages: string[] = [];
    if (files.length > slots) {
      messages.push(`Maksimal ${plan.photoLimit} foto. ${files.length - slots} file nggak ikut.`);
    }

    const accepted: File[] = [];
    for (const file of considered) {
      if (!isSupportedPhoto(file)) {
        messages.push(`"${file.name}" bukan JPG/PNG/WebP/HEIC.`);
      } else if (file.size > MAX_PHOTO_BYTES) {
        messages.push(`"${file.name}" lebih dari 10 MB.`);
      } else {
        accepted.push(file);
      }
    }

    if (messages.length > 0) addNotices(...messages);
    for (const file of accepted) startCompressing(file);
  }

  function updatePhotoCaption(id: string, caption: string) {
    setPhotos((current) =>
      current.map((photo) => (photo.id === id ? { ...photo, caption } : photo)),
    );
  }

  function removePhoto(id: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
    void photoStore.remove(moment.id, id);
  }

  function movePhoto(id: string, direction: -1 | 1) {
    const index = photos.findIndex((photo) => photo.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= photos.length) return;
    const next = [...photos];
    const current = next[index];
    const other = next[target];
    if (!current || !other) return;
    next[index] = other;
    next[target] = current;
    setPhotos(next);
    void photoStore.reorder(
      moment.id,
      next.filter((photo) => photo.status === "ready").map((photo) => photo.id),
    );
  }

  async function saveVoice(blob: Blob, duration: number, name: string) {
    if (!plan.voiceNote) return;
    const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const record = {
      id,
      momentId: moment.id,
      blob,
      mime: blob.type,
      duration,
      name,
      createdAt: Date.now(),
    };
    await audioStore.add(moment.id, record);
    setVoice({ url: audioStore.getUrl(record), blob, duration, name });
  }

  async function removeVoice() {
    await audioStore.remove(moment.id);
    setVoice(null);
  }

  async function checkout() {
    if (checkoutBusy) return;
    setCheckoutError(null);
    if (!draft.rn.trim() || !draft.sn.trim()) {
      setCheckoutError("Isi nama penerima dan namamu dulu, ya.");
      return;
    }
    if (draft.story.every((item) => !item.trim())) {
      setCheckoutError("Tulis minimal satu kartu cerita sebelum membayar.");
      return;
    }
    if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(draft.em.trim())) {
      setCheckoutError(
        draft.em.trim()
          ? "Format email belum benar."
          : "Email wajib diisi, supaya tautan kejutannya bisa dikirim ke kamu.",
      );
      return;
    }
    if (photos.some((photo) => photo.status !== "ready" || !photo.blob)) {
      setCheckoutError("Tunggu semua foto selesai diolah atau hapus foto yang gagal.");
      return;
    }

    setCheckoutBusy(true);
    try {
      const readyPhotos = photos.slice(0, plan.photoLimit);
      const payload: CheckoutPayload = {
        moment: moment.id,
        recipientName: draft.rn.trim(),
        senderName: draft.sn.trim(),
        senderEmail: draft.em.trim() || null,
        dateLabel: draft.dt || null,
        question: draft.q.trim() || null,
        closingNote: draft.note.trim() || null,
        boardQuote: plan.id === "abadi" || plan.id === "hemat" ? draft.board?.trim() || null : null,
        openAt: plan.capsuleDays === 0 ? null : draft.openAt || null,
        customSlug: planAllowsCustomSlug(plan.id) ? draft.slug || null : null,
        refCode: readStoredRef(),
        story: draft.story,
        reasons: draft.reasons.map((item) => item.trim()).filter(Boolean),
        designId: design.id,
        motif: normalizeMotif(draft.motif),
        envelopeColor: normalizeEnvelopeColor(draft.envelopeColor),
        opener: normalizeOpener(draft.opener),
        vaultCode: normalizeOpener(draft.opener) === "kunci" || normalizeOpener(draft.opener) === "ijazah" ? normalizeVaultCode(draft.vc) : null,
        anonymous: draft.anon === true,
        specialDay: draft.specialDay,
        planId: plan.id,
        musicMood: draft.song,
        spotifyUrl: plan.spotify ? draft.sp.trim() || null : null,
        letter: draft.letter.trim() || null,
        games: draft.games,
        photoCaptions: readyPhotos.map((photo) => photo.caption),
        voiceDuration: plan.voiceNote ? voice?.duration ?? null : null,
      };
      const destinationFor = (orderId: string) => `/selesai?order=${encodeURIComponent(orderId)}`;
      // Isian sama persis dengan percobaan sebelumnya: buka lagi pembayaran yang sama,
      // supaya link custom tidak dianggap "sudah dipakai" oleh pesananmu sendiri.
      const attemptKey = JSON.stringify([
        payload,
        readyPhotos.map((photo) => photo.id),
        voice?.name ?? null,
        signature,
      ]);
      const form = new FormData();
      form.set("payload", JSON.stringify(payload));
      for (const photo of readyPhotos) {
        if (!photo.blob) continue;
        const extension =
          photo.blob.type === "image/png" ? "png" : photo.blob.type === "image/jpeg" ? "jpg" : "webp";
        form.append("photos", photo.blob, `${photo.id}.${extension}`);
      }
      if (plan.voiceNote && voice) {
        form.append("voice", voice.blob, voice.name);
      }
      if (signature) {
        const signatureBlob = await (await fetch(signature)).blob();
        form.append("signature", signatureBlob, "signature.png");
      }

      let checkoutResult = lastCheckout.current?.key === attemptKey ? lastCheckout.current.result : null;
      if (!checkoutResult) {
        const response = await fetch("/api/checkout", { method: "POST", body: form });
        const result: unknown = await response.json();
        if (response.ok && result && typeof result === "object" && "free" in result && result.free === true) {
          const freeResult = result as FreeCheckoutResponse;
          if (typeof freeResult.orderId !== "string") throw new Error("Data halaman tidak lengkap. Coba lagi, ya.");
          router.push(destinationFor(freeResult.orderId));
          return;
        }
        if (!response.ok) {
          const message =
            result && typeof result === "object" && "error" in result && typeof result.error === "string"
              ? result.error
              : "Checkout belum berhasil. Coba lagi, ya.";
          throw new Error(message);
        }
        checkoutResult = result as CheckoutResponse;
        if (
          typeof checkoutResult.snapToken !== "string" ||
          typeof checkoutResult.clientKey !== "string" ||
          typeof checkoutResult.snapUrl !== "string" ||
          typeof checkoutResult.orderId !== "string"
        ) {
          throw new Error("Data pembayaran tidak lengkap. Coba lagi, ya.");
        }
        lastCheckout.current = { key: attemptKey, result: checkoutResult };
      }

      const destination = destinationFor(checkoutResult.orderId);
      await openSnap(checkoutResult.snapUrl, checkoutResult.clientKey, checkoutResult.snapToken, {
        onSuccess: () => router.push(destination),
        onPending: () => router.push(destination),
        onError: () => {
          lastCheckout.current = null;
          setCheckoutBusy(false);
          setCheckoutError("Pembayaran belum selesai. Kamu bisa mencoba lagi.");
        },
        onClose: () => {
          setCheckoutBusy(false);
          setCheckoutError("Jendela pembayaran ditutup. Klik Bayar & kirim untuk melanjutkan.");
        },
      });
    } catch (error) {
      setCheckoutBusy(false);
      setCheckoutError(error instanceof Error ? error.message : "Checkout belum berhasil. Coba lagi, ya.");
    }
  }

  async function resetDraft() {
    if (!window.confirm("Hapus isian ini dan mulai dari awal?")) return;
    stopMusicPreview();
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // abaikan
    }
    await photoStore.clear(moment.id);
    await audioStore.clear(moment.id);
    setPhotos([]);
    setVoice(null);
    setNotices([]);
    setDraft(baseDraft);
    setPreviewResetKey((value) => value + 1);
  }

  const resetButton = (
    <button
      type="button"
      onClick={() => void resetDraft()}
      className="mx-auto mt-4 flex h-[42px] items-center justify-center rounded-xl border-[3px] border-ink bg-paper px-4 font-display text-[0.85rem] uppercase tracking-[0.01em] text-ink shadow-[4px_4px_0_0_#111] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      Ulangi dari awal
    </button>
  );

  const wizard = isSceneKind(normalizeOpener(draft.opener));
  /** Alur bikin game piksel (7 langkah) mengikuti urutan yang dialami penerima di dalam game. Amplop tetap satu halaman. */
  const openerNow = normalizeOpener(draft.opener);
  const sceneNow = isSceneKind(openerNow) ? openerNow : null;
  const storyNow = sceneNow ? getSceneStory(sceneNow, moment.id, draft.specialDay) : null;
  const gameLabels = sceneNow && storyNow ? sceneEditorLabels(sceneNow, WORDS_PER_GAME) : null;
  const wizTitles = ["Untuk siapa", "Cerita & surat", "Tambahan", "Pratinjau & bayar"];
  const wizHints = [
    "Pilih game, isi siapa pengirim dan penerimanya, plus pengaturan khusus game (mis. kode brankas).",
    gameLabels ? gameLabels.hint : "Kata dari kamu yang muncul di tiap langkah permainan, lalu surat penutupnya.",
    "Ketuk yang mau kamu tambah. Mau cepat? Bisa langsung lanjut tanpa isi bagian ini.",
    "Cek pratinjau dan ringkasan, pilih paket, lalu kirim. Penerima mendapat kartu kenangan di akhir.",
  ];
  /** Mode game: tiap blok tampil hanya di langkahnya. Mode amplop: semua blok tampil (satu halaman). */
  /** 4 langkah tampilan memakai nomor blok lama: 1=pilih game, 2=untuk siapa, 3=kata game, 4=foto, 5=surat, 6=tampilan/tambahan, 7=paket. */
  const NEW_TO_OLD: Record<number, number[]> = { 1: [1, 2], 2: [3, 5], 3: [4, 6], 4: [7] };
  const only = (...steps: number[]) => (wizard && !steps.some((n) => (NEW_TO_OLD[wizStep] ?? []).includes(n)) ? " hidden" : "");
  /** Urutan tampil per langkah (blok yang DOM-nya lebih awal dipindah ke bawah lewat CSS order). */
  const late = wizard && (wizStep === 2 || wizStep === 3) ? { order: 5 } : undefined;
  const first = wizard && wizStep === 4 ? { order: -1 } : undefined;
  const previewPhotos: PreviewPhoto[] = photos.flatMap((photo) =>
    photo.status === "ready" && photo.url
      ? [{ id: photo.id, url: photo.url, caption: photo.caption }]
      : [],
  );

  const previewSteps = buildFlowSteps({
    photo: previewPhotos.length > 0,
    story: draft.story.some((item) => item.trim()),
    reasons: draft.reasons.some((item) => item.trim()),
    voice: Boolean(plan.voiceNote && voice),
    games: draft.games.length > 0,
  }).filter((id) => !(sceneNow && id === "greeting"));
  function openPreview() {
    if (PIXEL_KINDS.includes(openerNow)) {
      setFullStart("");
      setFullKey((key) => key + 1);
      setFullOpen(true);
      return;
    }
    const el = document.getElementById("sg-preview") as HTMLDetailsElement | null;
    if (!el || el.offsetParent === null) return;
    el.open = true;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function goStep(n: number) {
    setWizStep(Math.max(1, Math.min(4, n)));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-7 px-4 pt-8 pb-10 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        <div className="px-6 sm:px-7">
          <div className="flex items-start gap-6">
            <Logo size="lg" mark />
            <div className="min-w-0">
              <h1 className="font-display text-3xl uppercase leading-9 sm:text-4xl sm:leading-10">
                Halaman {moment.label}
              </h1>
              <p className="text-sm font-bold leading-5">
                Isi pelan-pelan. Pratinjau dan draf otomatis tersimpan.
              </p>
            </div>
          </div>
          <p
            data-plan-summary={plan.id}
            aria-live="polite"
            className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-xl border-[3px] border-ink bg-lime px-3 py-2 text-xs font-bold leading-4"
          >
            Paket {plan.name} · {plan.price === 0 ? "Gratis" : formatRupiah(plan.price)} · {plan.activeLabel}
          </p>
        </div>

        {wizard ? (
          <div className="mt-6 px-6 sm:px-7">
            <p className="text-sm font-bold">
              Langkah {wizStep} dari 4 · <span className="font-display uppercase">{wizTitles[wizStep - 1]}</span>
            </p>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-[3px] border-ink bg-paper">
              <div className="h-full bg-lime transition-all" style={{ width: `${(wizStep / 4) * 100}%` }} />
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {wizTitles.map((title, i) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => goStep(i + 1)}
                  aria-current={wizStep === i + 1}
                  className={`shrink-0 rounded-full border-[3px] border-ink px-3 py-1.5 text-xs font-bold ${wizStep === i + 1 ? "bg-ink text-paper" : wizStep > i + 1 ? "bg-lime text-ink" : "bg-paper text-ink"}`}
                >
                  {wizStep > i + 1 ? "✓" : `${i + 1}.`} {title}
                </button>
              ))}
            </div>
            <p className="mt-3 rounded-xl border-[3px] border-ink bg-pink px-3 py-2 text-xs font-bold">{wizHints[wizStep - 1]}</p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-6 sm:mt-9">
          <section style={wizStep === 3 ? late : undefined} className={`rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-7${only(1, 6)}`}>
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-lime font-display text-lg">
                1
              </span>
              <h2 className="font-display text-2xl uppercase leading-8">
                {wizard && wizStep === 3 ? "Tampilan" : "Pilih desain"}
              </h2>
            </div>

            <div className={`mt-5${only(1)}`}>
              <GamePicker moment={moment.id} value={normalizeOpener(draft.opener)} onChange={(id) => update("opener", id)} />
            </div>

            <div className={only(6).trim()}>
            <div
              role="group"
              aria-label="Pilih desain"
              className="mt-5 grid gap-4 sm:grid-cols-2"
            >
              {config.designs.map((option) => {
                const selected = option.id === design.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update("design", option.id)}
                    data-motif={normalizeMotif(draft.motif) || autoMotif(option.screen)}
                    className={`sg-motif min-h-[120px] rounded-2xl border-4 border-ink p-4 text-left transition ${
                      selected
                        ? "-translate-y-1 shadow-[6px_6px_0_0_#111]"
                        : "hover:-translate-y-0.5"
                    } focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink`}
                    style={{
                      backgroundColor: option.screen,
                      color: option.text,
                      // Desain gelap diberi garis putih supaya tepinya terlihat.
                      ...(option.screen === "#111111"
                        ? { boxShadow: `inset 0 0 0 3px #fff${selected ? ", 6px 6px 0 0 #111" : ""}` }
                        : null),
                    }}
                  >
                    <span className="block font-display text-xl uppercase leading-6">
                      {option.name}
                    </span>
                    <span className="mt-1 block text-xs font-bold leading-4">
                      {option.tagline}
                    </span>
                    <span className="mt-3 flex gap-1.5">
                      {option.dots.map((color) => (
                        <span
                          key={color}
                          className="size-4 rounded-full border-2 border-ink"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs font-bold uppercase">Pola latar ({MOTIFS.length} pilihan, geser ke bawah)</p>
            <div role="group" aria-label="Pola latar" className="mt-2 grid max-h-[22rem] grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-1.5">
              {MOTIFS.map((motif) => {
                const selected = motif.id === normalizeMotif(draft.motif);
                return (
                  <button
                    key={motif.id || "auto"}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update("motif", motif.id)}
                    data-motif={motif.id || autoMotif(design.screen)}
                    className={`sg-motif min-h-16 rounded-xl border-[3px] border-ink p-1 text-[11px] font-bold ${selected ? "-translate-y-0.5 shadow-[4px_4px_0_0_#111]" : ""}`}
                    style={{ backgroundColor: design.screen, color: design.text }}
                  >
                    <span className="inline-block rounded-lg bg-paper px-1.5 py-0.5 leading-tight text-ink">{motif.name}</span>
                  </button>
                );
              })}
            </div>
            {draft.specialDay ? (
              <p className="mt-2 text-xs font-bold">Saat Hari Spesial dipilih, pola mengikuti tema hari itu.</p>
            ) : null}
            </div>

            <div className={only(1).trim()}>
              <SceneFlowCard opener={normalizeOpener(draft.opener)} reasons={draft.reasons} moment={moment.id} />
            </div>

            <div className={wizard ? "hidden" : ""}>
            <p className="mt-6 text-xs font-bold uppercase">Warna amplop ({ENVELOPE_COLORS.length} pilihan)</p>
            <div role="group" aria-label="Warna amplop" className="mt-2 grid grid-cols-4 gap-2 p-1.5">
              {ENVELOPE_COLORS.map((color) => {
                const selected = color.id === normalizeEnvelopeColor(draft.envelopeColor);
                return (
                  <button
                    key={color.id || "auto"}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Warna amplop ${color.name}`}
                    onClick={() => update("envelopeColor", color.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border-[3px] border-ink bg-paper p-1.5 text-[10px] font-bold leading-tight transition ${selected ? "-translate-y-0.5 shadow-[4px_4px_0_0_#111]" : ""}`}
                  >
                    <svg viewBox="0 0 56 40" aria-hidden="true" className="h-8 w-full">
                      <rect x="3" y="5" width="50" height="32" rx="5" fill={color.accent} stroke="#111" strokeWidth="3" />
                      <path d="M4.5 6.5 28 24 51.5 6.5Z" fill={color.soft} stroke="#111" strokeWidth="3" strokeLinejoin="round" />
                      <circle cx="28" cy="24" r="4.5" fill={color.surface} stroke="#111" strokeWidth="2.5" />
                    </svg>
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs font-bold">Warna ini dipakai pada amplop yang diketuk penerima. Hari Spesial memakai warna temanya sendiri.</p>
            </div>
          </section>

          <div style={late} className={only(6).trim()}>
            <SpecialDaySection
              occurrences={specialDays}
              value={draft.specialDay}
              onChange={(specialDay) => update("specialDay", specialDay)}
            />
          </div>

          <section style={late} className={`rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-7${only(2, 5, 6, 7)}`}>
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-lime font-display text-lg">
                2
              </span>
              <h2 className="font-display text-2xl uppercase leading-8">
                {wizard ? ({ 1: "Untuk siapa", 2: "Pesan penutup", 3: "Pengaturan lanjutan", 4: "Kontak & link" } as Record<number, string>)[wizStep] ?? "" : "Siapa ke siapa"}
              </h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={`${labelClass}${only(2)}`}>
                Namamu
                <input
                  type="text"
                  maxLength={40}
                  value={draft.sn}
                  onChange={(event) => update("sn", event.target.value)}
                  autoComplete="name"
                  className={inputClass}
                />
              </label>
              <label className={`${labelClass}${only(2)}`}>
                Nama penerima
                <input
                  type="text"
                  maxLength={40}
                  value={draft.rn}
                  onChange={(event) => update("rn", event.target.value)}
                  className={inputClass}
                />
              </label>
              <div className={`sm:col-span-2${only(7)}`}>
              <label className={`${labelClass} sm:col-span-2`}>
                Email kamu (wajib)
                <input
                  type="email"
                  inputMode="email"
                  maxLength={120}
                  required
                  value={draft.em}
                  onChange={(event) => update("em", event.target.value)}
                  autoComplete="email"
                  placeholder="nama@email.com"
                  className={inputClass}
                />
                <span className="mt-1 block text-[11px] font-bold normal-case leading-4 tracking-normal text-ink-soft">
                  Tautan halaman dikirim ke sini setelah pembayaran lunas, plus kabar saat penerima membukanya. Tidak ditampilkan ke penerima.
                </span>
              </label>

              <label className={`${labelClass} mt-4 block`}>
                Link custom (opsional)
                <input
                  type="text"
                  maxLength={30}
                  value={draft.slug}
                  onChange={(event) => update("slug", cleanSlugInput(event.target.value))}
                  disabled={!planAllowsCustomSlug(draft.planId)}
                  autoCapitalize="none"
                  placeholder={!planAllowsCustomSlug(draft.planId) ? "Khusus paket Plus, Spesial, dan Hemat" : "untuk-sekar"}
                  className={inputClass}
                />
                <span className="mt-1 block text-[11px] font-bold normal-case leading-4 tracking-normal text-ink-soft">
                  4-30 karakter: huruf kecil, angka, tanda hubung. Kosongkan untuk link acak. Link yang mudah ditebak lebih mudah dibuka orang lain.
                </span>
              </label>
              </div>
            </div>

            {normalizeOpener(draft.opener) === "kunci" || normalizeOpener(draft.opener) === "ijazah" ? (
              <div className={`${labelClass} mt-4 block${only(2)}`}>
                Kode brankas (opsional)
                <div className="mt-1 flex items-center gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={draft.vc ?? ""}
                    onChange={(event) => update("vc", event.target.value.replace(/\D/g, "").slice(0, 3))}
                    placeholder={DEFAULT_VAULT_CODE}
                    aria-label="Kode brankas 3 angka"
                    className={`${inputClass} !mt-0 w-24 text-center font-display text-2xl tracking-[0.2em]`}
                  />
                  <button type="button" onClick={() => update("vc", randomVaultCode())} className="h-12 rounded-xl border-[3px] border-ink bg-sun px-3 text-xs font-bold uppercase text-ink shadow-[3px_3px_0_#111]">
                    Acak
                  </button>
                </div>
                <span className="mt-1 block text-[11px] font-bold normal-case leading-4 tracking-normal text-ink-soft">
                  Pilih 3 angka atau pakai {DEFAULT_VAULT_CODE}. Kodenya terlihat di kertas petunjuk pada brankas, jadi penerima tinggal memutar roda sesuai kertas.
                </span>
              </div>
            ) : null}

            <label className={`${labelClass} mt-4 block${only(2)}`}>
              {config.dateLabel}
              <input
                type="date"
                value={draft.dt}
                onChange={(event) => update("dt", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className={`${labelClass} mt-4 block${only(2)}`}>
              Pertanyaan besar
              <input
                type="text"
                maxLength={80}
                value={draft.q}
                onChange={(event) => update("q", event.target.value)}
                placeholder={config.questionPlaceholder}
                className={inputClass}
              />
            </label>

            <label className={`mt-4 flex items-start gap-3 rounded-2xl border-[3px] border-ink bg-pink p-3 text-ink${only(2)}`}>
              <input
                type="checkbox"
                checked={draft.anon === true}
                onChange={(event) => update("anon", event.target.checked)}
                className="mt-1 size-5 shrink-0 accent-ink"
              />
              <span>
                <span className="block text-sm font-bold">Kirim sebagai anonim (Si Pemalu)</span>
                <span className="mt-0.5 block text-xs font-bold leading-4">
                  Namamu tersembunyi sampai penerima menebak benar (3 kesempatan) atau menjawab pertanyaannya. Namamu tetap wajib diisi supaya bisa dibuka.
                </span>
              </span>
            </label>

            <label className={`${labelClass} mt-4 block${only(5)}`}>
              Kata terakhir (opsional)
              <textarea
                rows={3}
                maxLength={500}
                value={draft.note}
                onChange={(event) => update("note", event.target.value)}
                placeholder="Tampil setelah dia menjawab."
                className={`${inputClass} h-28 py-3`}
              />
            </label>

            {draft.planId === "abadi" || draft.planId === "hemat" ? (
              <label className={`${labelClass} mt-4 block${only(6)}`}>
                Kutipan untuk Papan Abadi (opsional)
                <textarea
                  rows={2}
                  maxLength={160}
                  value={draft.board ?? ""}
                  onChange={(event) => update("board", event.target.value)}
                  placeholder="Satu kalimat yang boleh dibaca semua orang."
                  className={`${inputClass} h-20 py-3`}
                />
                <span className="mt-1 block text-[11px] font-bold normal-case leading-4 tracking-normal text-ink-soft">
                  Dengan mengisi, kamu setuju kalimat ini tampil publik. Baru dipajang setelah penerima juga setuju. Jangan tulis nama lengkap atau nomor HP.
                </span>
              </label>
            ) : null}

            <label className={`${labelClass} mt-4 block${only(6)}`}>
              Kapsul waktu: baru bisa dibuka tanggal (opsional)
              <input
                type="date"
                value={draft.openAt ?? ""}
                onChange={(event) => update("openAt", event.target.value)}
                disabled={plan.capsuleDays === 0}
                className={inputClass}
              />
            </label>
          </section>

          <section className={`rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-7${only(5)}`}>
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-lime font-display text-lg">
                3
              </span>
              <h2 className="font-display text-2xl uppercase leading-8">
                Ceritamu
              </h2>
            </div>
            <p className="mt-1 text-sm font-bold leading-5">
              3 sampai 5 kartu pendek. Nanti muncul satu per satu, kayak chat.
            </p>

            <div className="mt-5 space-y-4">
              {draft.story.map((story, index) => (
                <div key={index} className="flex items-start gap-2">
                  <textarea
                    value={story}
                    onChange={(event) => updateStory(index, event.target.value)}
                    maxLength={180}
                    rows={2}
                    aria-label={`Kartu cerita ${index + 1}`}
                    placeholder={`Kartu ${index + 1}: tulis satu kalimat...`}
                    className="h-20 w-full rounded-[14px] border-4 border-ink bg-white px-4 py-3 text-base font-normal leading-6 text-ink placeholder:text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  />
                  <button
                    type="button"
                    onClick={() => removeStory(index)}
                    disabled={draft.story.length <= STORY_MIN}
                    aria-label={`Hapus kartu ${index + 1}`}
                    className="grid size-12 shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-tangerine text-xl leading-none text-ink shadow-[4px_4px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none disabled:hover:translate-y-0"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={addStory}
                disabled={draft.story.length >= STORY_MAX}
                className="h-[42px] rounded-xl border-[3px] border-ink bg-lime px-4 font-display text-[0.85rem] uppercase tracking-[0.01em] text-ink shadow-[4px_4px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
              >
                + Tambah kartu
              </button>
              <button
                type="button"
                onClick={fillExample}
                disabled={draft.story.every((item) => item.trim().length > 0)}
                className="h-[42px] rounded-xl border-[3px] border-ink bg-paper px-4 font-display text-[0.85rem] uppercase tracking-[0.01em] text-ink shadow-[4px_4px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
              >
                Pakai contoh isi
              </button>
            </div>
          </section>

          <div className={only(3).trim()}>
          <ReasonsSection
            title={gameLabels ? gameLabels.heading : REASON_TITLES[moment.id]}
            subtitle={gameLabels ? "Boleh dikosongkan; kolom kosong memakai kalimat bawaan game ini." : undefined}
            labels={gameLabels?.labels}
            values={gameLabels ? gameLabels.labels.map((_, i) => draft.reasons[i] ?? "") : draft.reasons}
            examples={storyNow ? storyNotesFor(storyNow, draft.rn.trim() || "kamu") : REASON_EXAMPLES[moment.id]}
            onChange={(reasons) => update("reasons", reasons)}
          />
          </div>


          <div className={only(4).trim()}>
          <Collapse enabled={wizard} icon="📸" tint="bg-lime" title="Foto kenangan" summary={`${previewPhotos.length ? `${previewPhotos.length} foto` : "Belum ada"} · maks ${plan.photoLimit} foto`}>
          <PhotoSection
            photos={photos}
            maxPhotos={plan.photoLimit}
            notices={notices}
            onFiles={handleFiles}
            onCaption={updatePhotoCaption}
            onRemove={removePhoto}
            onMove={movePhoto}
            onDismissNotices={() => setNotices([])}
          />
          </Collapse>
          </div>


          <div className={only(6).trim()}>
          <Collapse enabled={wizard} icon="🎮" tint="bg-pink" title="Main berdua" summary="Pilih permainan: kuis, kartu foto, roda hadiah, tebak kata…">
          <MainBerduaSection
            games={draft.games}
            plan={plan}
            photos={previewPhotos}
            onChange={(games) => update("games", games)}
          />
          </Collapse>
          </div>


          <div className={only(6).trim()}>
          <Collapse enabled={wizard} icon="🎵" tint="bg-sun" title="Musik & Spotify" summary={`${MUSIC_OPTIONS.find((o) => o.id === draft.song)?.name ?? "Tanpa Musik"} · diputar saat game mulai`}>
          <MusicSection
            mood={draft.song}
            spotify={plan.spotify ? draft.sp : ""}
            plan={plan}
            onMoodChange={(song) => update("song", song)}
            onSpotifyChange={(sp) => {
              if (plan.spotify) update("sp", sp);
            }}
          />
          </Collapse>
          </div>

          {wizard ? (
            <div className={only(6).trim()}>
              <Collapse enabled icon="🎙️" tint="bg-pink" title="Pesan suara" summary={voice && plan.voiceNote ? "Sudah ada rekaman · diputar sebelum surat" : plan.voiceNote ? "Rekam atau unggah maks 1 menit · diputar sebelum surat" : "Tersedia di paket Plus"}>
                <VoiceNoteEditor key={plan.id} value={plan.voiceNote ? voice : null} plan={plan} onSave={saveVoice} onRemove={removeVoice} />
              </Collapse>
            </div>
          ) : null}


          <div className={only(5).trim()}>
          <LetterSection
            value={draft.letter}
            onChange={(letter) => update("letter", letter)}
          >
            {wizard ? null : (
              <VoiceNoteEditor
                key={plan.id}
                value={plan.voiceNote ? voice : null}
                plan={plan}
                onSave={saveVoice}
                onRemove={removeVoice}
              />
            )}
            <SenderSignature onChange={setSignature} />
          </LetterSection>
          </div>


          {wizard && wizStep === 4 ? (
            <div style={first} className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-card border-4 border-ink bg-pink p-4 shadow-hard-lg">
                <div className="min-w-0">
                  <p className="font-display text-lg uppercase leading-6">👁 Lihat pratinjau penuh</p>
                  <p className="text-xs font-bold leading-5">Coba mainkan persis seperti yang nanti dia terima.</p>
                </div>
                <button type="button" onClick={openPreview} className="shrink-0 rounded-xl border-[3px] border-ink bg-lime px-4 py-2 font-display uppercase shadow-[3px_3px_0_#111] lg:hidden">Buka</button>
              </div>
              <div className="rounded-card border-4 border-ink bg-white p-4 text-sm font-bold leading-6 shadow-hard-lg">
                {([
                  [`Untuk: ${draft.rn.trim() || "-"} · Dari: ${draft.sn.trim() || "-"}`, 1],
                  [`Cerita: ${draft.reasons.filter((r) => r.trim()).length} catatan · Surat: ${draft.letter.trim().length} huruf`, 2],
                  [`Foto: ${previewPhotos.length} · Tambahan opsional`, 3],
                ] as [string, number][]).map(([text, step]) => (
                  <div key={step} className="flex items-start justify-between gap-3 border-b-2 border-ink/20 py-2 last:border-b-0">
                    <span>{text}</span>
                    <button type="button" onClick={() => goStep(step)} className="shrink-0 underline">Ubah</button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className={only(7).trim()}>
          <PlanSection
            plan={plan}
            onSelect={selectPlan}
            hasRef={hasRef}
            onCheckout={() => void checkout()}
            checkoutBusy={checkoutBusy}
            checkoutError={checkoutError}
          />
          </div>

          {wizard ? (
            <div style={{ order: 10 }} className="sticky bottom-0 z-30 -mx-4 flex gap-3 border-t-4 border-ink bg-paper px-4 py-3">
              {wizStep > 1 ? (
                <button type="button" aria-label="Kembali" onClick={() => goStep(wizStep - 1)} className="rounded-2xl border-4 border-ink bg-paper px-4 py-3 font-display uppercase text-ink shadow-[4px_4px_0_#111]">
                  ←
                </button>
              ) : null}
              <button type="button" aria-label="Lihat pratinjau" onClick={openPreview} className="rounded-2xl border-4 border-ink bg-paper px-4 py-3 shadow-[4px_4px_0_#111] lg:hidden">
                👁
              </button>
              {wizStep < 4 ? (
                <button type="button" onClick={() => goStep(wizStep + 1)} className="flex-1 rounded-2xl border-4 border-ink bg-ink px-5 py-3 font-display uppercase text-paper shadow-[4px_4px_0_#b6f22e]">
                  Lanjut →
                </button>
              ) : (
                <button type="button" disabled={checkoutBusy} onClick={() => void checkout()} className="flex-1 rounded-2xl border-4 border-ink bg-ink px-5 py-3 font-display uppercase text-paper shadow-[4px_4px_0_#b6f22e] disabled:opacity-60">
                  {checkoutBusy ? "Memproses…" : `Kirim ke ${draft.rn.trim() || "dia"} ${plan.price === 0 ? "Gratis" : formatRupiah(plan.price)}`}
                </button>
              )}
            </div>
          ) : null}
        </div>

        <details id="sg-preview" className="mt-8 px-6 sm:px-7 lg:hidden">
          <summary className="flex h-[46px] cursor-pointer list-none items-center justify-center gap-2 rounded-xl border-[3px] border-ink bg-paper px-4 font-display text-sm uppercase tracking-[0.01em] text-ink shadow-[4px_4px_0_0_#111] [&::-webkit-details-marker]:hidden">
            Lihat pratinjau
            <ArrowRightIcon className="size-4" />
          </summary>
          <div className="mt-6">
            <PreviewPhone
              moment={moment}
              designId={design.id}
              motif={normalizeMotif(draft.motif)}
              envelopeColor={normalizeEnvelopeColor(draft.envelopeColor)}
              opener={normalizeOpener(draft.opener)}
              vaultCode={draft.vc}
              anonymous={draft.anon}
              specialDay={draft.specialDay}
              recipient={draft.rn}
              sender={draft.sn}
              stories={draft.story}
              reasons={draft.reasons}
              photos={previewPhotos}
              letter={draft.letter}
              question={draft.q}
              closingNote={draft.note}
              dateLabel={draft.dt}
              games={draft.games}
              voice={plan.voiceNote ? voice : null}
              signature={signature}
              musicMood={draft.song}
              planId={plan.id}
              resetKey={previewResetKey}
            />
            {resetButton}
          </div>
        </details>
      </div>

      {fullOpen ? (
        <div className="fixed inset-0 z-[100] flex flex-col bg-ink" role="dialog" aria-modal="true" aria-label="Pratinjau penuh">
          <div className="flex shrink-0 items-center gap-3 border-b-4 border-ink bg-paper px-4 py-3">
            <button type="button" onClick={() => setFullOpen(false)} className="shrink-0 rounded-2xl border-4 border-ink bg-pink px-5 py-2.5 font-display uppercase text-ink shadow-[4px_4px_0_#111]">
              Tutup ×
            </button>
            <select
              aria-label="Lompat ke"
              value={fullStart}
              onChange={(event) => {
                setFullStart(event.target.value as FlowStepId | "");
                setFullKey((key) => key + 1);
              }}
              className="h-12 min-w-0 flex-1 rounded-xl border-4 border-ink bg-white px-3 font-mono text-sm text-ink"
            >
              <option value="">Lompat ke…</option>
              {previewSteps.map((id) => (
                <option key={id} value={id}>{STEP_LABEL[id]}</option>
              ))}
            </select>
            <button type="button" aria-label="Ulangi dari awal" onClick={() => { setFullStart(""); setFullKey((key) => key + 1); }} className="grid size-12 shrink-0 place-items-center rounded-2xl border-4 border-ink bg-paper text-xl text-ink shadow-[4px_4px_0_#111]">
              ↺
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto" style={{ "--sg-h": "100%" } as CSSProperties}>
            <PreviewPhone
              full
              initialStep={fullStart || undefined}
              moment={moment}
              designId={design.id}
              motif={normalizeMotif(draft.motif)}
              envelopeColor={normalizeEnvelopeColor(draft.envelopeColor)}
              opener={normalizeOpener(draft.opener)}
              vaultCode={draft.vc}
              anonymous={draft.anon}
              specialDay={draft.specialDay}
              recipient={draft.rn}
              sender={draft.sn}
              stories={draft.story}
              reasons={draft.reasons}
              photos={previewPhotos}
              letter={draft.letter}
              question={draft.q}
              closingNote={draft.note}
              dateLabel={draft.dt}
              games={draft.games}
              voice={plan.voiceNote ? voice : null}
              signature={signature}
              musicMood={draft.song}
              planId={plan.id}
              resetKey={previewResetKey * 1000 + fullKey}
            />
          </div>
        </div>
      ) : null}

      <aside className="hidden lg:block" aria-label="Pratinjau langsung">
        <div className="sg-preview-dock sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto overscroll-contain pr-1 pb-3">
          <p className="text-center font-display text-sm uppercase tracking-[0.06em]">
            Pratinjau langsung
          </p>
          <div className="mt-4">
            <PreviewPhone
              moment={moment}
              designId={design.id}
              motif={normalizeMotif(draft.motif)}
              envelopeColor={normalizeEnvelopeColor(draft.envelopeColor)}
              opener={normalizeOpener(draft.opener)}
              vaultCode={draft.vc}
              anonymous={draft.anon}
              specialDay={draft.specialDay}
              recipient={draft.rn}
              sender={draft.sn}
              stories={draft.story}
              reasons={draft.reasons}
              photos={previewPhotos}
              letter={draft.letter}
              question={draft.q}
              closingNote={draft.note}
              dateLabel={draft.dt}
              games={draft.games}
              voice={plan.voiceNote ? voice : null}
              signature={signature}
              musicMood={draft.song}
              planId={plan.id}
              resetKey={previewResetKey}
            />
          </div>
          {resetButton}
        </div>
      </aside>
    </div>
  );
}

const STEP_LABEL: Record<FlowStepId, string> = {
  envelope: "Pembuka game",
  greeting: "Sapaan",
  photo: "Foto kenangan",
  story: "Cerita",
  reasons: "Catatan",
  voice: "Pesan suara",
  letter: "Surat",
  games: "Main berdua",
  question: "Pertanyaan",
  closing: "Penutup",
};

/** Kartu tambahan yang bisa dibuka-tutup (mode game); isi tetap dirender agar isian tidak hilang. */
function Collapse({ enabled, icon, tint, title, summary, children }: { enabled: boolean; icon: string; tint: string; title: string; summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!enabled) return <>{children}</>;
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-4 rounded-card border-4 border-ink bg-white p-4 text-left shadow-hard-lg">
        <span className={`grid size-14 shrink-0 place-items-center rounded-2xl border-[3px] border-ink text-2xl ${tint}`}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg uppercase leading-6">{title}</span>
          <span className="block text-xs font-bold leading-5">{summary}</span>
        </span>
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>
      <div className={open ? "mt-4" : "hidden"}>{children}</div>
    </div>
  );
}
