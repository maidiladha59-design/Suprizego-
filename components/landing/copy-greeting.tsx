"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";

export function CopyGreeting({ text }: { text: string }) {
  const { push } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      push({ icon: "check", title: "Kata-kata tersalin", text: "Tempel di surat atau chat-mu.", duration: 2800 });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      push({ icon: "heart-broken", title: "Belum bisa menyalin", text: "Tahan teks lalu pilih Salin.", duration: 4000 });
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="mt-3 inline-flex min-h-8 items-center rounded-lg border-2 border-ink bg-white px-3 font-display text-[10px] uppercase shadow-[2px_2px_0_0_#111] transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {copied ? "Tersalin" : "Salin"}
    </button>
  );
}
