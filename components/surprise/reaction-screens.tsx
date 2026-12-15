"use client";

import { Fragment, useState } from "react";
import { useLanguage } from "@/components/i18n/language-provider";
import { ArrowRightIcon } from "@/components/ui/icons";
import { PartyLogo } from "@/components/ui/party-logo";
import { SgIcon } from "@/components/ui/sg-icons";

const buttonClass =
  "sg-shine mt-6 inline-flex h-[54px] w-full max-w-[230px] items-center justify-center gap-2 self-center rounded-2xl border-4 border-ink bg-lime px-4 font-display text-[13px] uppercase text-ink shadow-[5px_5px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current active:translate-x-1 active:translate-y-1 active:shadow-none";

/** Kata-kata bergelombang satu per satu. */
function WaveText({ text }: { text: string }) {
  return (
    <span aria-label={text} data-no-translate>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 ? " " : null}
          <span aria-hidden="true" className="sg-wave inline-block" style={{ animationDelay: `${i * 0.13}s` }}>
            {word}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

function CornerHeart({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`sg-corner-heart absolute size-7 ${className}`} focusable="false">
      <path
        d="M12 21s-7.4-4.6-9.5-9.2C1 8.4 3 5 6.4 5c2.1 0 3.5 1.1 5.6 3.3C14.1 6.1 15.5 5 17.6 5 21 5 23 8.4 21.5 11.8 19.4 16.4 12 21 12 21Z"
        fill="#FF4D8D"
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReactionScreens({
  positive,
  recipient,
  sender,
  closingNote,
  onBack,
  onDone,
}: {
  positive: boolean;
  recipient: string;
  sender: string;
  closingNote: string | null;
  onBack: () => void;
  onDone: () => void;
}) {
  const { t } = useLanguage();
  const [stage, setStage] = useState<"reaction" | "words">("reaction");

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-2 text-center">
      <div className="my-auto flex w-full flex-col items-center" role="status">
        {stage === "reaction" ? (
          <>
            <div className="flex justify-center pt-12">
              <PartyLogo mode={positive ? "party" : "calm"} size={positive ? 104 : 88} />
            </div>
            <div
              className={`reader-surface relative mt-7 w-full rounded-2xl border-4 border-ink px-4 py-6 shadow-[6px_6px_0_0_#111] ${
                positive ? "sg-jelly" : "animate-pop-in"
              }`}
            >
              {positive ? (
                <>
                  <CornerHeart className="-left-4 -top-4 -rotate-12" />
                  <CornerHeart className="-right-4 -top-4 rotate-12" />
                </>
              ) : null}
              {positive ? (
                <p className="font-display text-xl uppercase leading-7">
                  <WaveText text={t("{sender} pasti senyum-senyum sekarang.", { sender })} />
                </p>
              ) : (
                <>
                  <h2 className="font-display text-2xl uppercase leading-7">{t("Nggak apa-apa")}</h2>
                  <p className="mt-4 text-[14px] font-bold leading-6">
                    {t("Makasih sudah jujur, pilihanmu aku hargai.")}
                  </p>
                  <p className="mt-4 border-t-2 border-dashed border-current pt-3 text-[12px] font-bold leading-5">
                    {t("Makasih sudah mau membacanya sampai sini.")}{" "}
                    <SgIcon name="heart-white" className="size-4 align-[-3px]" />
                  </p>
                </>
              )}
            </div>
            <button type="button" className={buttonClass} onClick={() => setStage("words")}>
              {t("Lanjut")} <ArrowRightIcon className="size-4" />
            </button>
            <button type="button" onClick={onBack} className="mt-4 border-b-2 border-current text-[11px] font-bold uppercase">
              {t("Kembali")}
            </button>
          </>
        ) : (
          <>
            <div className="reader-surface animate-pop-in w-full rounded-2xl border-4 border-ink px-4 py-6 text-left shadow-[6px_6px_0_0_#111]">
              <h2 className="break-words font-display text-lg uppercase leading-6">
                {t("Untuk {recipient}", { recipient })}
              </h2>
              <p
                data-no-translate={closingNote ? true : undefined}
                className="mt-4 whitespace-pre-line break-words text-[13px] font-bold leading-6"
              >
                {closingNote ?? t("Makasih sudah membaca semuanya. Apa pun jawabanmu, cerita ini tetap aku simpan baik-baik.")}
              </p>
              <p className="mt-4 break-words text-right font-display text-[12px] uppercase">— {sender}</p>
            </div>
            <button type="button" className={buttonClass} onClick={onDone}>
              {t("Lanjut")} <ArrowRightIcon className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
