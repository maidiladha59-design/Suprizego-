import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.08em]">
          Diperbarui {updated}
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase leading-none tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 text-base leading-7">{intro}</p>

        <div className="mt-10 space-y-8">
          {sections.map((section, index) => (
            <section key={section.heading}>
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
      </main>
      <SiteFooter />
    </>
  );
}