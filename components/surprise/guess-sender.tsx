"use client";

import { useState } from "react";
import { MAX_GUESSES, guessMatches } from "@/lib/anon-match";

type Props = {
  slug: string;
  /** Nama asli bila sudah ada di browser (pratinjau/contoh). Halaman asli tidak punya: dicek ke server. */
  localName: string | null;
  initialLeft: number;
  t: (text: string) => string;
  onRevealed: (name: string) => void;
  onClose: () => void;
};

/** Kotak tebak nama pengirim anonim. 3 kesempatan; nama terbuka kalau tebakan benar. */
export function GuessSender({ slug, localName, initialLeft, t, onRevealed, onClose }: Props) {
  const [guess, setGuess] = useState("");
  const [left, setLeft] = useState(Math.max(0, Math.min(MAX_GUESSES, initialLeft)));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    const text = guess.trim();
    if (!text || busy || left <= 0) return;
    setBusy(true);
    setMessage(null);
    try {
      if (localName) {
        if (guessMatches(text, localName)) {
          onRevealed(localName);
          return;
        }
        setLeft((value) => Math.max(0, value - 1));
        setMessage(t("Belum tepat. Coba lagi, ya."));
        return;
      }
      const response = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, mode: "guess", guess: text }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; name?: string; left?: number };
      if (body.ok && body.name) {
        onRevealed(body.name);
        return;
      }
      setLeft(typeof body.left === "number" ? body.left : Math.max(0, left - 1));
      setMessage(t("Belum tepat. Coba lagi, ya."));
    } catch {
      setMessage(t("Koneksi terputus. Coba lagi sebentar lagi."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={t("Tebak pengirim")} className="absolute inset-0 z-40 flex items-end justify-center bg-ink/70 p-3 sm:items-center">
      <div className="w-full max-w-[300px] rounded-2xl border-4 border-ink bg-paper p-4 text-center text-ink shadow-[5px_5px_0_#111]">
        <p className="font-display text-xl uppercase leading-6">{t("Tebak siapa aku")}</p>
        <p className="mt-1 text-xs font-bold leading-5">
          {left > 0
            ? `${t("Ketik namaku. Kesempatan tersisa")}: ${left}/${MAX_GUESSES}`
            : t("Kesempatan habis. Namaku terbuka kalau kamu menjawab pertanyaannya.")}
        </p>
        {left > 0 ? (
          <>
            <input
              type="text"
              value={guess}
              maxLength={40}
              autoFocus
              onChange={(event) => setGuess(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void submit();
              }}
              aria-label={t("Tebakan nama pengirim")}
              placeholder={t("Namanya…")}
              className="mt-3 h-12 w-full rounded-xl border-4 border-ink bg-white px-3 text-center text-base font-bold text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
            <button
              type="button"
              onClick={() => void submit()}
              disabled={busy || !guess.trim()}
              className="mt-3 h-12 w-full rounded-xl border-4 border-ink bg-lime font-display uppercase text-ink shadow-[3px_3px_0_#111] disabled:opacity-50"
            >
              {t("Tebak")}
            </button>
          </>
        ) : null}
        {message ? (
          <p role="status" className="mt-2 text-xs font-bold text-ink">
            {message}
          </p>
        ) : null}
        <button type="button" onClick={onClose} className="mt-3 text-xs font-bold underline">
          {t("Tutup")}
        </button>
      </div>
    </div>
  );
}
