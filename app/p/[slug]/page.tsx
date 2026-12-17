import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SurpriseUnavailable } from "@/components/surprise/surprise-unavailable";
import { SurpriseView } from "@/components/surprise/surprise-view";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getSurprisePageState } from "@/lib/surprise-pages";
import { listWishes } from "@/lib/wishes";
import { BoardConsent } from "@/components/surprise/board-consent";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const state = await getSurprisePageState(slug);

  if (state.status !== "active") {
    return {
      title: "Kejutan tidak tersedia",
      robots: { index: false, follow: false },
    };
  }

  const title = `Kejutan untuk ${state.page.recipientName}`;

  return {
    title,
    description:
      "🎁 Ada kejutan buat kamu! Tautan resmi SuprizeGo, aman dibuka (bukan phishing). Buka untuk membaca cerita, melihat kenangan, dan suratnya.",
    robots: { index: false, follow: false, nocache: true },
    referrer: "no-referrer",
    openGraph: {
      title,
      description:
        "🎁 Ada kejutan buat kamu! Tautan resmi SuprizeGo, aman dibuka (bukan phishing). Buka untuk membaca cerita, melihat kenangan, dan suratnya.",
      type: "website",
      locale: "id_ID",
    },
    twitter: { card: "summary_large_image", title, description: "Ada kejutan buat kamu! Tautan resmi SuprizeGo, aman dibuka." },
  };
}

export default async function PublicSurprisePage({ params }: PageProps) {
  const { slug } = await params;
  const state = await getSurprisePageState(slug);

  if (state.status === "not-found") notFound();
  if (state.status !== "active") return <SurpriseUnavailable status={state.status} />;

  const { openAt, planId } = state.page;
  if (openAt && Date.parse(openAt) > Date.now()) {
    const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(openAt));
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center text-ink">
        <div className="rounded-card border-4 border-ink bg-paper p-8 shadow-hard-lg">
          <h1 className="font-display text-2xl uppercase">Kapsul waktu</h1>
          <p className="mt-3 font-bold">Kejutan ini baru bisa dibuka pada {date}.</p>
        </div>
      </main>
    );
  }

  const wishes = await listWishes(slug);
  const special = planId === "abadi" || planId === "hemat";

  return (
    <div className={special ? "bg-[linear-gradient(160deg,#FFE9A8,#FFF4E0_40%,#F5C542)]" : undefined}>
      {special ? (
        <p className="pt-4 text-center">
          <span className="sticker inline-block bg-sun px-4 py-1.5 text-xs uppercase text-ink">★ Edisi Spesial ★</span>
        </p>
      ) : null}
      <SurpriseView page={state.page} contactEmail={CONTACT_EMAIL} />
      {state.page.boardQuote ? <BoardConsent slug={slug} quote={state.page.boardQuote} /> : null}
      {wishes.length > 0 ? (
        <section className="mx-auto max-w-md p-5 text-ink">
          <h2 className="font-display text-xl uppercase">Ucapan dari teman</h2>
          {wishes.map((wish) => (
            <figure key={wish.id} className="mt-3 rounded-2xl border-[3px] border-ink bg-paper p-4 shadow-[4px_4px_0_0_#111]">
              <blockquote className="break-words">{wish.message}</blockquote>
              <figcaption className="mt-2 text-sm font-bold">— {wish.name}</figcaption>
            </figure>
          ))}
        </section>
      ) : null}
    </div>
  );
}
