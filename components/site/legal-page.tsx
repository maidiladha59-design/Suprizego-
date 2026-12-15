import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

const RELATED = [
  { href: "/syarat", label: "Syarat & Ketentuan" },
  { href: "/privasi", label: "Kebijakan Privasi" },
  { href: "/papan", label: "Papan Abadi" },
];

export function LegalPage({
  title,
  updated,
  intro,
  sections,
  current,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  current?: string;
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.08em]">Berlaku sejak {updated}</p>
        <h1 className="mt-3 font-display text-4xl uppercase leading-none tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 text-base leading-7">{intro}</p>

        <nav aria-label="Daftar isi" className="mt-8 rounded-2xl border-4 border-ink bg-paper p-5 shadow-hard-md">
          <h2 className="font-display text-sm uppercase">Daftar isi</h2>
          <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm font-bold sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.heading}>
                <a href={`#bagian-${index + 1}`} className="underline-offset-2 hover:underline">
                  {index + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-9">
          {sections.map((section, index) => (
            <section key={section.heading} id={`bagian-${index + 1}`} className="scroll-mt-24">
              <h2 className="font-display text-xl uppercase leading-tight">
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="mt-3 text-[15px] leading-7">
                  {text}
                </p>
              ))}
              {section.items ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <aside className="mt-12 border-t-4 border-ink pt-6">
          <p className="font-display text-sm uppercase">Dokumen terkait</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {RELATED.filter((item) => item.href !== current).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-block rounded-full border-[3px] border-ink bg-paper px-4 py-1.5 text-xs font-bold hover:bg-lime"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </>
  );
}
