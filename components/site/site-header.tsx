"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { useLanguage } from "@/components/i18n/language-provider";
import { CHROME_COPY } from "@/lib/i18n";

const linkClass =
  "rounded-btn px-3 py-2 font-display text-[0.8rem] uppercase tracking-[0.02em] text-ink transition-colors hover:bg-lime focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function SiteHeader() {
  const { lang } = useLanguage();
  const copy = CHROME_COPY[lang];
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/#momen", label: copy.navMoments },
    { href: "/#cara-kerja", label: copy.navHow },
    { href: "/#harga", label: copy.navPricing },
    { href: "/papan", label: copy.navBoard },
    { href: "/#faq", label: copy.navFaq },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-4 border-ink bg-paper/95 backdrop-blur-[8px]">
      <div className="mx-auto flex min-h-[4.25rem] w-full max-w-6xl items-center justify-between gap-3 px-gutter py-3">
        <Brand />

        <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/buat"
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-btn border-[3px] border-ink bg-lime px-3.5 py-2 font-display text-[0.8rem] uppercase leading-[1.4] text-ink shadow-hard-sm transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink sm:px-5 sm:text-[0.95rem] sm:shadow-hard-md"
          >
            <span className="sm:hidden">{copy.ctaShort}</span>
            <span className="hidden sm:inline">{copy.cta}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-seluler"
            aria-label={copy.menu}
            className="grid size-11 shrink-0 place-items-center rounded-btn border-[3px] border-ink bg-paper text-ink shadow-hard-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <nav id="menu-seluler" aria-label="Menu utama" className="border-t-4 border-ink bg-paper px-gutter pb-4 pt-2 lg:hidden">
          <ul className="mx-auto max-w-6xl divide-y-2 divide-ink/15">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-3.5 font-display text-base uppercase tracking-[0.02em] text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
