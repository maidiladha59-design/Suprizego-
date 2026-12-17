"use client";

import { useState } from "react";
import Image from "next/image";
import { VoiceNoteEditor, type VoiceNote } from "@/components/editor/voice-note-editor";
import { compressPhoto } from "@/lib/compress-photo";
import type { EditablePage } from "@/lib/page-edit";
import { PHOTO_ACCEPT, isHeicPhoto, isSupportedPhoto } from "@/lib/photo-rules";
import { getPlan, type PlanId } from "@/lib/plans";

const smallButton =
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border-[3px] border-ink bg-white px-3 text-[11px] font-bold uppercase text-ink shadow-[3px_3px_0_0_#111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none";

type Props = {
  page: EditablePage;
  token: string;
  captions: string[];
  onCaptions: (change: (list: string[]) => string[]) => void;
  onCaption: (index: number, value: string) => void;
  busy: boolean;
  onBusy: (busy: boolean) => void;
};

type Reply = { error?: string; photo?: { id: string; url: string | null }; voiceUrl?: string | null };

export function EditMedia({ page, token, captions, onCaptions, onCaption, busy, onBusy }: Props) {
  const plan = getPlan(page.plan.id as PlanId);
  const [photos, setPhotos] = useState(page.photos);
  const [voice, setVoice] = useState<VoiceNote | null>(
    page.voice ? { url: page.voice.url, blob: new Blob(), duration: page.voice.duration, name: "Pesan suara saat ini" } : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function send(action: string, extra: { file?: Blob; name?: string; photoId?: string; duration?: number }) {
    setError(null);
    setNotice(null);
    onBusy(true);
    try {
      const form = new FormData();
      form.append("slug", page.slug);
      form.append("token", token);
      form.append("action", action);
      if (extra.file) form.append("file", extra.file, extra.name ?? "berkas");
      if (extra.photoId) form.append("photoId", extra.photoId);
      if (extra.duration) form.append("duration", String(extra.duration));
      const response = await fetch("/api/edit/media", { method: "POST", body: form });
      const body = (await response.json().catch(() => ({}))) as Reply;
      if (!response.ok) throw new Error(body.error ?? "Perubahan belum tersimpan. Coba lagi sebentar lagi, ya.");
      setNotice("Perubahan tersimpan.");
      return body;
    } catch (failure) {
      setError(failure instanceof Error && !(failure instanceof TypeError) ? failure.message : "Koneksi terputus. Periksa internetmu lalu coba lagi.");
      return null;
    } finally {
      onBusy(false);
    }
  }

  async function pickPhoto(input: HTMLInputElement, replaceId?: string) {
    const file = input.files?.[0];
    input.value = "";
    if (!file || busy) return;
    if (!isSupportedPhoto(file)) return setError("Foto harus berupa JPG, PNG, atau WebP.");
    onBusy(true);
    let blob: Blob;
    try {
      blob = await compressPhoto(file);
    } catch {
      onBusy(false);
      return setError(isHeicPhoto(file) ? "HEIC belum bisa dibuka di browser ini. Coba JPG/PNG/WebP, ya." : "Foto ini nggak bisa dibaca. Coba file lain, ya.");
    }
    const body = await send(replaceId ? "photo-replace" : "photo-add", { file: blob, photoId: replaceId });
    const next = body?.photo;
    if (!next) return;
    if (replaceId) setPhotos((list) => list.map((item) => (item.id === replaceId ? next : item)));
    else {
      setPhotos((list) => [...list, next]);
      onCaptions((list) => [...list, ""]);
    }
  }

  async function removePhoto(id: string, index: number) {
    const body = await send("photo-remove", { photoId: id });
    if (!body) return;
    setPhotos((list) => list.filter((item) => item.id !== id));
    onCaptions((list) => list.filter((_, i) => i !== index));
  }

  return (
    <section className="mt-8 border-t-[3px] border-ink pt-6" aria-labelledby="edit-foto">
      <h2 id="edit-foto" className="font-display text-xl uppercase leading-6">Foto dan voice note</h2>
      <p className="mt-2 text-xs font-bold leading-5">
        Ganti, tambah, atau hapus foto dan voice note langsung tersimpan. Keterangan foto disimpan lewat tombol Simpan perubahan.
      </p>

      {photos.map((photo, index) => (
        <div key={photo.id} className="mt-4 flex items-start gap-3">
          {photo.url ? (
            <Image src={photo.url} alt={`Foto ${index + 1}`} width={64} height={64} unoptimized className="size-16 shrink-0 rounded-lg border-[3px] border-ink object-cover" />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-lg border-[3px] border-ink bg-paper text-xs font-bold">{index + 1}</span>
          )}
          <div className="min-w-0 flex-1">
            <input
              aria-label={`Keterangan foto ${index + 1}`}
              placeholder="Keterangan foto"
              className="w-full rounded-xl border-[3px] border-ink bg-white px-3 py-2 text-sm font-bold text-ink"
              value={captions[index] ?? ""}
              maxLength={60}
              onChange={(event) => onCaption(index, event.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${smallButton} ${busy ? "pointer-events-none opacity-50" : ""}`}>
                Ganti foto
                <input type="file" accept={PHOTO_ACCEPT} className="sr-only" disabled={busy} onChange={(event) => void pickPhoto(event.currentTarget, photo.id)} />
              </label>
              <button type="button" className={smallButton} disabled={busy} onClick={() => void removePhoto(photo.id, index)}>
                Hapus foto
              </button>
            </div>
          </div>
        </div>
      ))}

      {photos.length < plan.photoLimit ? (
        <label className={`${smallButton} mt-4 ${busy ? "pointer-events-none opacity-50" : ""}`}>
          + Tambah foto
          <input type="file" accept={PHOTO_ACCEPT} className="sr-only" disabled={busy} onChange={(event) => void pickPhoto(event.currentTarget)} />
        </label>
      ) : null}

      {plan.voiceNote ? (
        <div className={`mt-6 ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <VoiceNoteEditor
            value={voice}
            plan={plan}
            onSave={async (blob, duration, name) => {
              const body = await send("voice-set", { file: blob, name, duration });
              if (!body?.voiceUrl) throw new Error("voice-not-saved");
              setVoice({ url: body.voiceUrl, blob, duration, name });
            }}
            onRemove={async () => {
              if (!(await send("voice-remove", {}))) throw new Error("voice-not-removed");
              setVoice(null);
            }}
          />
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-4 rounded-xl border-[3px] border-ink bg-tangerine p-3 text-sm font-bold leading-6">{error}</p>
      ) : null}
      {notice ? (
        <p role="status" className="mt-4 rounded-xl border-[3px] border-ink bg-lime p-3 text-sm font-bold leading-6">{notice}</p>
      ) : null}
    </section>
  );
}
