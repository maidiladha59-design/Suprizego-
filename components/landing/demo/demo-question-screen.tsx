"use client";

import { Logo } from "@/components/Logo";
import { PartyLogo } from "@/components/ui/party-logo";
import { ResetIcon } from "@/components/ui/icons";
import {
  getNegativeLabel,
  getNegativeResponse,
  type DemoTheme,
} from "@/lib/demo-flow";
import { DemoButton } from "./demo-controls";
import { DemoConfetti } from "./demo-confetti";

export function DemoQuestionScreen({
  attempts,
  onAvoid,
  onYes,
  theme,
}: {
  attempts: number;
  onAvoid: () => void;
  onYes: () => void;
  theme: DemoTheme;
}) {
  const response = getNegativeResponse(attempts);

  return (
    <div
      data-demo-screen="question"
      className="demo-rise flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6 text-center text-current"
    >
      <div className="pt-6">
        <PartyLogo mode="love" size={120} />
      </div>
      <div className="mt-4 w-full max-w-[296px] rounded-[20px] border-4 border-ink bg-paper p-5 text-center text-ink shadow-[5px_5px_0_0_#111]">
        <h2 className="font-display text-3xl leading-tight">Mau jadi pacarku?</h2>
        <div className="mt-5 flex w-full flex-col gap-3">
          <DemoButton tone="lime" size="lg" onClick={onYes} className="w-full text-lg">
            Mau
          </DemoButton>
          <DemoButton
            tone={theme === "pink" ? "coral" : "pink"}
            size="lg"
            onClick={onAvoid}
            className="w-full text-lg"
          >
            {getNegativeLabel(attempts)}
          </DemoButton>
          <div className="min-h-[56px]" role="status" aria-live="polite">
            {response ? (
              <p
                key={attempts}
                className="demo-pop rounded-xl border-[3px] border-dashed border-ink bg-paper px-3 py-2 text-[12px] font-bold leading-[1.45]"
              >
                {response}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoHeartMascot() {
  return <Logo size={160} animated={false} love />;
}

export function DemoAnswerScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div
      data-demo-screen="closing"
      className="demo-rise relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6 text-center text-current"
    >
      <DemoConfetti />
      <div className="pt-8">
        <PartyLogo mode="party" size={160}>
          <DemoHeartMascot />
        </PartyLogo>
      </div>
      <div className="relative mt-4 w-full max-w-[296px] rounded-[20px] border-4 border-ink bg-paper p-5 text-center text-ink shadow-[5px_5px_0_0_#111]">
        <h2 className="font-display text-3xl leading-tight">Jawaban Sekar masuk</h2>
        <p className="demo-pop mt-4 font-bold">
          Bima bisa melihatnya di panel pengirim.
        </p>
      </div>
      <DemoButton tone="ink" size="lg" onClick={onRestart} className="demo-pop mt-6 w-[154px]">
        <ResetIcon className="size-4" /> Ulang
      </DemoButton>
    </div>
  );
}
