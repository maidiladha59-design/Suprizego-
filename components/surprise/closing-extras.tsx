"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/i18n/language-provider";
import { pickPearl } from "@/lib/pearl-words";

/** Rangkuman catatan yang sudah dibaca, tampil seperti chat: gelembung muncul satu per satu. */
export function ChatRecap({ sender, notes }: { sender: string; notes: string[] }) {
  const { t } = useLanguage();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= notes.length) return;
    const timer = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 400 : 1100);
    return () => window.clearTimeout(timer);
  }, [shown, notes.length]);

  if (notes.length === 0) return null;
  const typing = shown < notes.length;

  return (
    <section className="relative z-10 mt-4 w-full max-w-[290px] rounded-2xl bg-white/10 p-3 text-left ring-1 ring-white/20 backdrop-blur-sm" aria-label={t("Pesan dari pengirim")}>
      <p className="mb-2 flex items-center gap-2 text-[11px] font-bold">
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-[#FF8FB8] text-[11px] text-ink">
          {sender.trim().charAt(0).toUpperCase() || "S"}
        </span>
        {sender}
      </p>
      <ul className="space-y-1.5">
        {notes.slice(0, shown).map((line, i) => (
          <li key={i} className="max-w-[92%] rounded-2xl rounded-tl-sm bg-[#FFF4E0] px-3 py-2 text-[12px] font-semibold leading-5 text-ink">
            {line}
          </li>
        ))}
        {typing ? (
          <li aria-hidden="true" className="inline-flex gap-1 rounded-2xl rounded-tl-sm bg-[#FFF4E0]/80 px-3 py-2.5">
            {[0, 1, 2].map((d) => (
              <span key={d} className="animate-float-soft block size-1.5 rounded-full bg-ink/60" style={{ animationDelay: `${d * 0.15}s` }} />
            ))}
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** Kata mutiara penutup. */
export function PearlCard({ moment, seed }: { moment: string | null | undefined; seed: string }) {
  const { t } = useLanguage();
  const line = pickPearl(moment, seed);
  return (
    <figure className="relative z-10 mt-4 w-full max-w-[290px] rounded-2xl bg-gradient-to-br from-[#FFE3A3] to-[#FFC2D9] px-4 py-4 text-center text-ink shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/60">{t("Kata mutiara")}</p>
      <blockquote className="mt-1.5 text-[13px] font-bold leading-5">{t(line)}</blockquote>
    </figure>
  );
}
