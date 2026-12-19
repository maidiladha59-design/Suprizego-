"use client";

import { useState } from "react";
import { EditMedia } from "@/components/editor/edit-media";
import { ENVELOPE_COLORS } from "@/lib/envelope-colors";
import { EDITOR_CONFIG, MAX_REASONS, MAX_REASON_LENGTH } from "@/lib/editor";
import { MOTIFS } from "@/lib/motifs";
import { MUSIC_OPTIONS, type MusicMood } from "@/lib/music";
import type { EditablePage, EditValues } from "@/lib/page-edit";

const inputClass =
  "mt-1 w-full rounded-xl border-[3px] border-ink bg-white px-3 py-2 text-sm font-bold leading-6 text-ink placeholder:font-normal placeholder:text-ink/50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";
const labelClass = "block text-xs font-bold uppercase leading-4 tracking-[0.04em]";
const sectionClass = "mt-8 border-t-[3px] border-ink pt-6";
const chipButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border-[3px] border-ink bg-white px-3 text-xs font-bold uppercase text-ink shadow-[3px_3px_0_0_#111] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50";

function tomorrow(offsetDays = 1) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className="mt-1 block text-right text-[11px] font-bold leading-4" aria-hidden="true">
      {value.length}/{max}
    </span>
  );
}

export function EditForm({ page, token }: { page: EditablePage; token: string }) {
  const [values, setValues] = useState<EditValues>(page.values);
  const [busy, setBusy] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const config = EDITOR_CONFIG[page.moment];

  function set<K extends keyof EditValues>(key: K, value: EditValues[K]) {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: value }));
  }

  function setListItem(key: "story" | "reasons" | "photoCaptions", index: number, value: string) {
    setSaved(false);
    setValues((current) => {
      const list = [...current[key]];
      list[index] = value;
      return { ...current, [key]: list };
    });
  }

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: page.slug, token, values }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? "Perubahan belum tersimpan. Coba lagi sebentar lagi, ya.");
        return;
      }
      setSaved(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Koneksi terputus. Periksa internetmu lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p role="status" aria-live="polite" className={saved ? "mt-6 rounded-xl border-[3px] border-ink bg-lime p-3 text-sm font-bold leading-6" : "sr-only"}>
        {saved ? "Perubahan tersimpan. Tautan kejutan yang sama sekarang menampilkan isi terbaru." : ""}
      </p>

      <div className="mt-6 rounded-xl border-[3px] border-ink bg-sun p-3 text-xs font-bold leading-5">
        Edit hanya bisa selama penerima belum membuka halaman. Begitu amplopnya diketuk penerima, halaman terkunci. Tanda tangan, link
        custom, dan paket tidak bisa diganti lewat edit.
      </div>

      <section className={sectionClass} aria-labelledby="edit-nama">
        <h2 id="edit-nama" className="font-display text-xl uppercase leading-6">Nama</h2>
        <label className="mt-3 block">
          <span className={labelClass}>Nama penerima</span>
          <input className={inputClass} value={values.recipientName} maxLength={40} onChange={(e) => set("recipientName", e.target.value)} />
        </label>
        <label className="mt-3 block">
          <span className={labelClass}>Namamu</span>
          <input className={inputClass} value={values.senderName} maxLength={40} onChange={(e) => set("senderName", e.target.value)} />
        </label>
        {values.opener === "kunci" || values.opener === "ijazah" ? (
          <label className="mt-3 block">
            <span className={labelClass}>Kode brankas (3 angka, kosong = 143)</span>
            <input className={inputClass} inputMode="numeric" maxLength={3} value={values.vaultCode} onChange={(e) => set("vaultCode", e.target.value.replace(/\D/g, "").slice(0, 3))} />
          </label>
        ) : null}
        <label className="mt-3 flex items-start gap-3 rounded-xl border-[3px] border-ink bg-pink p-3">
          <input type="checkbox" className="mt-1 size-5 accent-ink" checked={values.anonymous} onChange={(e) => set("anonymous", e.target.checked)} />
          <span className="text-xs font-bold leading-5">Kirim sebagai anonim (Si Pemalu): namamu tersembunyi sampai penerima menebak benar (3 kesempatan) atau menjawab.</span>
        </label>
        <label className="mt-3 block">
          <span className={labelClass}>{config.dateLabel}</span>
          <input type="date" className={inputClass} value={values.dateLabel} onChange={(e) => set("dateLabel", e.target.value)} />
        </label>
        <label className="mt-3 block">
          <span className={labelClass}>Pertanyaan besar</span>
          <input className={inputClass} value={values.question} maxLength={80} placeholder={config.questionPlaceholder} onChange={(e) => set("question", e.target.value)} />
          <Counter value={values.question} max={80} />
        </label>
      </section>

      <section className={sectionClass} aria-labelledby="edit-cerita">
        <h2 id="edit-cerita" className="font-display text-xl uppercase leading-6">Kartu cerita</h2>
        {values.story.map((card, index) => (
          <label key={index} className="mt-3 block">
            <span className={labelClass}>Kartu {index + 1}</span>
            <textarea className={inputClass} rows={3} value={card} maxLength={180} onChange={(e) => setListItem("story", index, e.target.value)} />
            <Counter value={card} max={180} />
          </label>
        ))}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={chipButton} disabled={values.story.length >= 5} onClick={() => set("story", [...values.story, ""])}>
            + Tambah kartu
          </button>
          <button type="button" className={chipButton} disabled={values.story.length <= 3} onClick={() => set("story", values.story.slice(0, -1))}>
            Kurangi kartu
          </button>
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="edit-alasan">
        <h2 id="edit-alasan" className="font-display text-xl uppercase leading-6">Kartu kejutan</h2>
        {values.reasons.map((reason, index) => (
          <label key={index} className="mt-3 block">
            <span className={labelClass}>Kartu kejutan {index + 1}</span>
            <input className={inputClass} value={reason} maxLength={MAX_REASON_LENGTH} onChange={(e) => setListItem("reasons", index, e.target.value)} />
          </label>
        ))}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={chipButton} disabled={values.reasons.length >= MAX_REASONS} onClick={() => set("reasons", [...values.reasons, ""])}>
            + Tambah kartu
          </button>
          <button type="button" className={chipButton} disabled={values.reasons.length === 0} onClick={() => set("reasons", values.reasons.slice(0, -1))}>
            Kurangi kartu
          </button>
        </div>
      </section>

      <EditMedia
        page={page}
        token={token}
        captions={values.photoCaptions}
        onCaptions={(change) => setValues((current) => ({ ...current, photoCaptions: change(current.photoCaptions) }))}
        onCaption={(index, value) => setListItem("photoCaptions", index, value)}
        busy={mediaBusy || busy}
        onBusy={setMediaBusy}
      />

      <section className={sectionClass} aria-labelledby="edit-surat">
        <h2 id="edit-surat" className="font-display text-xl uppercase leading-6">Surat dan penutup</h2>
        <label className="mt-3 block">
          <span className={labelClass}>Surat penutup</span>
          <textarea className={inputClass} rows={6} value={values.letter} maxLength={1500} onChange={(e) => set("letter", e.target.value)} />
          <Counter value={values.letter} max={1500} />
        </label>
        <label className="mt-3 block">
          <span className={labelClass}>Kata terakhir (muncul setelah penerima menjawab)</span>
          <textarea className={inputClass} rows={3} value={values.closingNote} maxLength={500} onChange={(e) => set("closingNote", e.target.value)} />
          <Counter value={values.closingNote} max={500} />
        </label>
        {page.plan.boardQuote ? (
          <label className="mt-3 block">
            <span className={labelClass}>Kutipan Papan Abadi</span>
            <input className={inputClass} value={values.boardQuote} maxLength={160} onChange={(e) => set("boardQuote", e.target.value)} />
            <Counter value={values.boardQuote} max={160} />
          </label>
        ) : null}
      </section>

      <section className={sectionClass} aria-labelledby="edit-tampilan">
        <h2 id="edit-tampilan" className="font-display text-xl uppercase leading-6">Tampilan</h2>

        <p className={`${labelClass} mt-3`}>Desain</p>
        <div role="group" aria-label="Desain" className="mt-2 grid gap-2">
          {config.designs.map((design) => (
            <button
              key={design.id}
              type="button"
              aria-pressed={values.designId === design.id}
              onClick={() => set("designId", design.id)}
              className={`rounded-xl border-[3px] border-ink bg-white p-3 text-left text-sm font-bold leading-5 ${values.designId === design.id ? "-translate-y-0.5 bg-lime shadow-[4px_4px_0_0_#111]" : ""}`}
            >
              {design.name}
              <span className="block text-xs font-normal">{design.tagline}</span>
            </button>
          ))}
        </div>

        <p className={`${labelClass} mt-5`}>Pola latar</p>
        <div role="group" aria-label="Pola latar" className="mt-2 flex flex-wrap gap-2">
          {MOTIFS.map((motif) => (
            <button
              key={motif.id || "auto"}
              type="button"
              aria-pressed={values.motif === motif.id}
              onClick={() => set("motif", motif.id)}
              className={`${chipButton} ${values.motif === motif.id ? "bg-lime" : ""}`}
            >
              {motif.name}
            </button>
          ))}
        </div>

        <p className={`${labelClass} mt-5`}>Warna amplop</p>
        <div role="group" aria-label="Warna amplop" className="mt-2 grid grid-cols-4 gap-2 p-1.5">
          {ENVELOPE_COLORS.map((color) => {
            const selected = (values.envelopeColor || "") === color.id;
            return (
              <button
                key={color.id || "auto"}
                type="button"
                aria-pressed={selected}
                aria-label={`Warna amplop ${color.name}`}
                onClick={() => set("envelopeColor", color.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border-[3px] border-ink bg-white p-1.5 text-[10px] font-bold leading-tight ${selected ? "-translate-y-0.5 shadow-[4px_4px_0_0_#111]" : ""}`}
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
      </section>

      <section className={sectionClass} aria-labelledby="edit-musik">
        <h2 id="edit-musik" className="font-display text-xl uppercase leading-6">Musik dan waktu buka</h2>
        <div role="group" aria-label="Musik" className="mt-3 grid gap-2">
          {MUSIC_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={values.musicMood === option.id}
              onClick={() => set("musicMood", option.id as MusicMood)}
              className={`rounded-xl border-[3px] border-ink bg-white p-3 text-left text-sm font-bold leading-5 ${values.musicMood === option.id ? "-translate-y-0.5 bg-lime shadow-[4px_4px_0_0_#111]" : ""}`}
            >
              {option.name}
              <span className="block text-xs font-normal">{option.tagline}</span>
            </button>
          ))}
        </div>
        {page.plan.spotify ? (
          <label className="mt-3 block">
            <span className={labelClass}>Tautan lagu Spotify (opsional)</span>
            <input className={inputClass} inputMode="url" placeholder="https://open.spotify.com/track/..." value={values.spotifyUrl} maxLength={200} onChange={(e) => set("spotifyUrl", e.target.value)} />
          </label>
        ) : null}
        <label className="mt-3 block">
          <span className={labelClass}>Kapsul waktu: baru bisa dibuka pada (opsional)</span>
          <input type="date" className={inputClass} value={values.openAt} min={tomorrow(1)} max={tomorrow(page.plan.capsuleDays)} onChange={(e) => set("openAt", e.target.value)} />
          <span className="mt-1 block text-[11px] font-bold leading-4">Kosongkan kalau halaman boleh dibuka kapan saja. Paket {page.plan.name}: maksimal {page.plan.capsuleDays} hari dari sekarang.</span>
        </label>
      </section>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl border-[3px] border-ink bg-tangerine p-3 text-sm font-bold leading-6">
          {error}
        </p>
      ) : null}

      <div className="mt-8 grid gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || mediaBusy}
          className="inline-flex h-14 items-center justify-center rounded-2xl border-4 border-ink bg-lime px-4 font-display text-sm uppercase text-ink shadow-[6px_6px_0_0_#111] transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-60"
        >
          {busy ? "Menyimpan..." : "Simpan perubahan"}
        </button>
        <a
          href={`/p/${page.slug}?lihat=1`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center rounded-2xl border-4 border-ink bg-white px-4 font-display text-xs uppercase text-ink shadow-[4px_4px_0_0_#111]"
        >
          Lihat halaman (tidak mengunci)
        </a>
      </div>
    </div>
  );
}
