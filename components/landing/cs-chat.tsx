"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CsAvatar } from "@/components/landing/cs-avatar";
import { ArrowLeftIcon, CloseIcon } from "@/components/ui/icons";
import { CONTACT_EMAIL } from "@/lib/contact";
import { FUN_QUESTIONS, QUICK_QUESTIONS, answer, type CsReply } from "@/lib/cs-bot";

type Message = CsReply & { id: number; from: "user" | "cs" };

const GREETING: Message = {
  id: 0,
  from: "cs",
  text: "Hai! Aku Si Amplop. Pilih pertanyaan di bawah, atau tulis sendiri.",
  suggestions: ["Harga paketnya berapa?", "Kasih jokes dong 😆", "Ide kejutan buat pacar"],
};

const ROUND_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function CsChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const lastIntent = useRef<string | undefined>(undefined);
  const turns = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, typing, open]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function send(question: string) {
    const clean = question.trim();
    if (!clean || typing) return;
    setMessages((list) => [...list, { id: nextId.current++, from: "user", text: clean }]);
    setText("");
    setTyping(true);
    const result = answer(clean, { lastIntent: lastIntent.current, turns: turns.current });
    // jeda mengikuti panjang jawaban supaya terasa seperti obrolan
    const delay = Math.min(450 + result.text.length * 6, 1400);
    timer.current = window.setTimeout(() => {
      lastIntent.current = result.intent;
      turns.current += 1;
      setMessages((list) => [...list, { ...result, id: nextId.current++, from: "cs" }]);
      setTyping(false);
    }, delay);
  }

  function reset() {
    window.clearTimeout(timer.current);
    setTyping(false);
    setMessages([GREETING]);
    lastIntent.current = undefined;
    turns.current = 0;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(text);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka chat bantuan"
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-50 size-16 overflow-hidden rounded-full border-4 border-ink bg-white p-0 text-ink shadow-hard-md transition-transform hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <CsAvatar className="size-full" />
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label="Chat bantuan SuprizeGo"
      className="fixed inset-x-0 bottom-0 z-50 flex h-[80dvh] flex-col overflow-hidden rounded-t-[1.5rem] border-4 border-b-0 border-ink bg-paper text-ink outline-none sm:inset-x-auto sm:right-4 sm:bottom-4 sm:h-[34rem] sm:max-h-[85dvh] sm:w-96 sm:rounded-[1.5rem] sm:border-b-4 sm:shadow-hard-lg"
    >
      <header className="flex items-center gap-3 border-b-4 border-ink px-3 py-3">
        <button type="button" onClick={reset} aria-label="Mulai obrolan baru" className={ROUND_BUTTON}>
          <ArrowLeftIcon className="size-5" />
        </button>
        <CsAvatar className="size-11 shrink-0 rounded-full border-[3px] border-ink" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg uppercase leading-6">CS SuprizeGo</p>
          <p className="text-xs font-bold text-ink-soft">Si Amplop · balasan otomatis</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Tutup chat" className={ROUND_BUTTON}>
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div ref={logRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-3">
        {messages.map((m) => (
          <div key={m.id} className={`flex items-end gap-2 ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            {m.from === "cs" ? <CsAvatar online={false} className="size-7 shrink-0 rounded-full border-2 border-ink" /> : null}
            <div
              className={`max-w-[82%] rounded-2xl border-[3px] border-ink px-3 py-2 text-sm font-bold leading-6 whitespace-pre-line break-words ${m.from === "user" ? "rounded-br-sm bg-lime" : "rounded-bl-sm bg-white"}`}
            >
              {m.text}
              {m.link ? (
                <Link href={m.link.href} onClick={() => setOpen(false)} className="mt-2 block underline underline-offset-4">
                  {m.link.label}
                </Link>
              ) : null}
              {m.contact && CONTACT_EMAIL ? (
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Bantuan SuprizeGo")}`}
                  className="mt-2 block underline underline-offset-4"
                >
                  Kirim email ke kami
                </a>
              ) : null}
              {m.suggestions ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)} className="rounded-full border-2 border-ink bg-sun px-3 py-1 text-left text-xs">
                      {s}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {typing ? <p className="text-xs font-bold text-ink-soft">Sedang mengetik...</p> : null}
      </div>

      <div className="border-t-4 border-ink p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[...QUICK_QUESTIONS, ...FUN_QUESTIONS].map((q) => (
            <button key={q} type="button" onClick={() => send(q)} className="shrink-0 rounded-full border-[3px] border-ink bg-white px-3 py-1.5 text-xs font-bold">
              {q}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={300}
            aria-label="Pertanyaan"
            placeholder="Tulis pertanyaanmu"
            enterKeyHint="send"
            className="min-w-0 flex-1 rounded-btn border-[3px] border-ink bg-white px-3 py-2 text-base outline-none focus:shadow-[4px_4px_0_0_#b6f22e]"
          />
          <button type="submit" disabled={!text.trim() || typing} className="rounded-btn border-[3px] border-ink bg-lime px-4 font-display text-sm uppercase shadow-hard-sm disabled:opacity-50">
            Kirim
          </button>
        </form>
        <p className="mt-2 text-[11px] leading-4 text-ink-soft">
          Jawaban diambil dari daftar yang sudah disiapkan. Jangan kirim password, OTP, atau data kartu.
        </p>
      </div>
    </div>
  );
}
