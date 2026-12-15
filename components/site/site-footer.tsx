"use client";

import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { CsAvatar } from "@/components/landing/cs-avatar";
import { useLanguage } from "@/components/i18n/language-provider";
import { CHROME_COPY } from "@/lib/i18n";
import { MOMENTS } from "@/lib/moments";
import { CONTACT_EMAIL, CONTACT_NAME } from "@/lib/contact";

export function SiteFooter() {
  const { lang, setLang } = useLanguage();
  const copy = CHROME_COPY[lang];
  const [rights, made] = copy.copyright.split(" · ");
  const [adminOpen, setAdminOpen] = useState(false);
  const adminWords = (
    lang === "en"
      ? "Got a question, a payment issue, or a suggestion? Send me an email, I'm happy to help!"
      : "Ada pertanyaan, kendala pembayaran, atau saran? Kirim email aja ya, aku siap bantu!"
  ).split(" ");

  return (
    <footer className="mt-24 border-t-4 border-ink bg-ink text-cream">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex">
            <Brand tone="cream" size="lg" />
          </div>
          <p className="mt-4 max-w-xs text-sm leading-5 text-cream">{copy.tagline}</p>
        </div>

        <nav aria-label={copy.momentsNavLabel}>
          <h2 className="font-display text-lg uppercase text-lime">{copy.momentsHeading}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {MOMENTS.map((moment) => (
              <li key={moment.id}>
                <Link
                  href={`/contoh/${moment.id}`}
                  className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
                >
                  {copy.momentLabels[moment.id]}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/#hari-spesial"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.specialDays}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={copy.brandNavLabel}>
          <h2 className="font-display text-lg uppercase text-lime">{copy.brandHeading}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/buat"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.buildPage}
              </Link>
            </li>
            <li>
              <Link
                href="/#harga"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.pricing}
              </Link>
            </li>
            <li>
              <Link
                href="/#cara-kerja"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.howItWorks}
              </Link>
            </li>
            <li>
              <Link
                href="/#fitur"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.features}
              </Link>
            </li>
            <li>
              <Link
                href="/#faq"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.faq}
              </Link>
            </li>
            <li>
              <Link
                href="/#hari-spesial"
                className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none"
              >
                {copy.specialDays}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={copy.legalNavLabel}>
          <h2 className="font-display text-lg uppercase text-lime">{copy.legalHeading}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/papan" className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none">
                {copy.board}
              </Link>
            </li>
            <li>
              <Link href="/syarat" className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none">
                {copy.terms}
              </Link>
            </li>
            <li>
              <Link href="/privasi" className="transition-colors hover:text-lime focus-visible:text-lime focus-visible:outline-none">
                {copy.privacy}
              </Link>
            </li>
            {CONTACT_EMAIL ? (
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => setAdminOpen((open) => !open)}
                  aria-expanded={adminOpen}
                  aria-controls="kontak-admin"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border-2 border-lime bg-lime px-4 py-2 text-sm font-extrabold text-ink shadow-[3px_3px_0_0_#fff4e0] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
                >
                  {lang === "en" ? "Contact Admin" : "Kontak Admin"}
                  <span aria-hidden="true" className={`transition-transform ${adminOpen ? "rotate-180" : ""}`}>▾</span>
                </button>

                {adminOpen ? (
                  <div
                    id="kontak-admin"
                    className="sg-admin-card relative mt-3 overflow-hidden rounded-2xl border-[3px] border-cream bg-ink p-4 text-cream shadow-[5px_5px_0_0_#b6f22e]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="sg-admin-mascot relative inline-block size-16 shrink-0">
                        <CsAvatar className="size-16 rounded-full border-[3px] border-cream" />
                        <span aria-hidden="true" className="sg-admin-heart left-1 text-base">♥</span>
                        <span aria-hidden="true" className="sg-admin-heart right-1 text-sm" style={{ animationDelay: "0.9s" }}>♥</span>
                        <span aria-hidden="true" className="sg-admin-heart left-6 text-xs" style={{ animationDelay: "1.7s" }}>✦</span>
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-lime">{lang === "en" ? "Manager" : "Pengelola"}</p>
                        <p className="break-words text-sm font-bold leading-5">{CONTACT_NAME}</p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-bold leading-6" aria-label={adminWords.join(" ")}>
                      {adminWords.map((word, index) => (
                        <span
                          key={index}
                          aria-hidden="true"
                          className="sg-admin-word mr-1 inline-block"
                          style={{ animationDelay: `${index * 0.12}s` }}
                        >
                          {word}
                        </span>
                      ))}
                    </p>

                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="mt-3 block break-all rounded-xl border-2 border-cream/60 px-3 py-2 text-sm underline-offset-2 transition-colors hover:border-lime hover:text-lime hover:underline focus-visible:border-lime focus-visible:text-lime focus-visible:outline-none"
                    >
                      ✉ {CONTACT_EMAIL}
                    </a>
                  </div>
                ) : null}
              </li>
            ) : null}
          </ul>
        </nav>
      </div>

      <div className="border-t-2 border-cream/20">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 pb-24 pt-6 text-center md:flex-row md:justify-between md:pb-6 md:text-left">
          <p className="flex flex-col items-center gap-1 text-xs leading-5 md:items-start">
            <span className="font-bold">{rights}</span>
            {made ? (
              <span className="inline-flex items-center gap-1.5 text-cream/80">
                {made}
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0" focusable="false">
                  <path
                    d="M12 21s-7.4-4.6-9.5-9.2C1 8.4 3 5 6.4 5c2.1 0 3.5 1.1 5.6 3.3C14.1 6.1 15.5 5 17.6 5 21 5 23 8.4 21.5 11.8 19.4 16.4 12 21 12 21Z"
                    fill="#FF4D8D"
                  />
                </svg>
              </span>
            ) : null}
          </p>

          <div
            role="group"
            aria-label={copy.languageLabel}
            className="grid w-full max-w-[17rem] grid-cols-2 overflow-hidden rounded-xl border-2 border-cream text-center md:w-auto md:max-w-none"
          >
            <button
              type="button"
              onClick={() => setLang("id")}
              aria-pressed={lang === "id"}
              className={`min-h-9 px-4 text-xs font-bold transition-colors ${
                lang === "id" ? "bg-cream text-ink" : "text-cream hover:text-lime"
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`min-h-9 px-4 text-xs font-bold transition-colors ${
                lang === "en" ? "bg-cream text-ink" : "text-cream hover:text-lime"
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
