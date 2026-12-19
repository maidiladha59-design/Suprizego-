import type { Metadata } from "next";
import Link from "next/link";
import { DesignArt } from "@/components/landing/design-art";
import { MomentArt } from "@/components/landing/moment-art";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ArrowRightIcon, SparkleIcon } from "@/components/ui/icons";
import { GALLERY, GALLERY_CATEGORIES } from "@/lib/gallery";
import { MOMENTS, type MomentId } from "@/lib/moments";
import { formatRupiah, getPlan, isPlanId } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pilih momen kejutan",
  description:
    "Mulai halaman kejutan SuprizeGo dari momen yang paling dekat: pengakuan, ulang tahun, anniversary, minta maaf, atau wisuda.",
};

const CARD_THEMES: Record<
  MomentId,
  { art: string; footer: string; line: string; teaser: string }
> = {
  pengakuan: {
    art: "bg-paper bg-dots-soft",
    footer: "bg-candy",
    line: "Bilang perasaan tanpa gemetar di depan orangnya.",
    teaser: "3 pertanyaan, 1 keberanian",
  },
  "ulang-tahun": {
    art: "bg-lime bg-stripes",
    footer: "bg-white",
    line: "Cerita, foto, dan doa buat orang yang bertambah usia.",
    teaser: "kue, lagu, dan doa",
  },
  anniversary: {
    art: "bg-paper bg-grid-paper",
    footer: "bg-tangerine",
    line: "Rekap perjalanan kalian, dari hari pertama sampai sekarang.",
    teaser: "hitung hari jadiannya",
  },
  "minta-maaf": {
    art: "bg-white bg-dots-soft",
    footer: "bg-lime",
    line: "Maaf yang disusun rapi, biar nggak salah kata lagi.",
    teaser: "ada tombol maafkan",
  },
  wisuda: {
    art: "bg-candy",
    footer: "bg-paper bg-grid-paper",
    line: "Rayakan perjuangan yang akhirnya sampai di titik ini.",
    teaser: "toga bisa dilempar",
  },
};

type PageProps = {
  searchParams: Promise<{ paket?: string | string[]; jenis?: string | string[] }>;
};

export default async function CreatePage({ searchParams }: PageProps) {
  const planParam = (await searchParams).paket;
  const requestedPlan = Array.isArray(planParam) ? planParam[0] : planParam;
  const selectedPlan = isPlanId(requestedPlan) ? getPlan(requestedPlan) : null;
  const planQuery = selectedPlan ? `?paket=${selectedPlan.id}` : "";
  const jenisParam = (await searchParams).jenis;
  const jenisRaw = Array.isArray(jenisParam) ? jenisParam[0] : jenisParam;
  const jenis = jenisRaw === "amplop" || jenisRaw === "game" ? jenisRaw : null;
  const paketPart = selectedPlan ? `&paket=${selectedPlan.id}` : "";
  const cardClass =
    "group relative block h-full rounded-card focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink";
  const articleClass =
    "flex h-full flex-col overflow-hidden rounded-card border-4 border-ink shadow-hard-lg transition-[transform,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:shadow-[10px_10px_0_0_#111]";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-14">
        <h1 className="font-display text-4xl font-normal uppercase leading-10 tracking-[-0.02em] sm:text-5xl sm:leading-[3rem]">
          {jenis === "game" ? "Pilih game pikselnya" : jenis === "amplop" ? "Momen apa kali ini?" : "Mau bikin yang mana?"}
        </h1>
        <p className="mt-3 max-w-2xl text-base font-bold leading-6">
          {jenis === "game"
            ? "Tiap game punya alur main dan isian sendiri. Pratinjau gratis, tanpa akun."
            : jenis === "amplop"
              ? "Pilih momennya dulu. Pratinjau gratis, tanpa akun."
              : "Pilih jenis kejutannya dulu. Pratinjau gratis, tanpa akun."}
        </p>
        {jenis ? (
          <Link href={`/buat${planQuery}`} className="mt-3 inline-block text-sm font-bold underline">
            ← Ganti jenis
          </Link>
        ) : null}
        {selectedPlan ? (
          <p
            data-selected-plan={selectedPlan.id}
            className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-xl border-[3px] border-ink bg-lime px-3 py-2 text-xs font-bold leading-4"
          >
            Paket {selectedPlan.name} · {selectedPlan.price === 0 ? "Gratis" : formatRupiah(selectedPlan.price)} ·{" "}
            {selectedPlan.activeLabel}
          </p>
        ) : null}

        {jenis === null ? (
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {[
              { id: "amplop", title: "Amplop", line: "Satu halaman isian. Penerima mengetuk amplop, surat terbuka.", teaser: "5 momen", footer: "bg-candy" },
              { id: "game", title: "Game Pixel", line: "Penerima main game piksel; tiap langkah memunculkan katamu, lalu foto dan surat.", teaser: "alur 7 langkah", footer: "bg-lime" },
            ].map((item) => (
              <Link key={item.id} href={`/buat?jenis=${item.id}${paketPart}`} className={cardClass}>
                <article className={`${articleClass} ${item.footer}`}>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-3xl uppercase leading-9 text-ink">{item.title}</h2>
                      <ArrowRightIcon className="mt-1 size-6 shrink-0 text-ink transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2 text-sm font-bold leading-5 text-ink">{item.line}</p>
                    <div className="mt-auto pt-4">
                      <span className="inline-block rounded-full border-[3px] border-ink bg-white px-3 py-1 text-xs font-bold leading-4 text-ink">
                        <SparkleIcon className="mr-1 inline size-3 align-[-1px]" />
                        {item.teaser}
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : null}

        {jenis === "game" ? (
          <div className="mt-10 space-y-10">
            {GALLERY_CATEGORIES.map((cat) => {
              const items = GALLERY.filter((item) => item.category === cat.id);
              if (items.length === 0) return null;
              return (
                <section key={cat.id}>
                  <h2 className="font-display text-2xl uppercase leading-8 text-ink">{cat.label}</h2>
                  <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                    {items.map((item) => {
                      const query = new URLSearchParams({ desain: item.opener });
                      if (item.themeDay) query.set("hari", item.themeDay);
                      if (selectedPlan) query.set("paket", selectedPlan.id);
                      return (
                        <Link key={item.id} href={`/buat/${item.moment}?${query.toString()}`} className={cardClass}>
                          <article className={`${articleClass} bg-paper`}>
                            <span className="block aspect-square w-full overflow-hidden border-b-4 border-ink">
                              <DesignArt id={item.id} />
                            </span>
                            <span className="block p-3 font-display text-sm uppercase leading-4 text-ink">{item.name}</span>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}

        <div className={jenis === "amplop" ? "mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" : "hidden"}>
          {MOMENTS.map((moment) => {
            const theme = CARD_THEMES[moment.id];

            return (
              <Link
                key={moment.id}
                href={`/buat/${moment.id}?desain=amplop${paketPart}`}
                className="group relative block h-full rounded-card focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                {moment.id === "pengakuan" && (
                  <span className="sticker absolute -right-2 -top-3 z-10 rotate-3 bg-lime px-3 py-1 text-[15px]">
                    Paling dipilih
                  </span>
                )}
                <article
                  className={`flex h-full flex-col overflow-hidden rounded-card border-4 border-ink shadow-hard-lg transition-[transform,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:shadow-[10px_10px_0_0_#111] ${theme.footer}`}
                >
                  <div
                    className={`grid h-[209px] place-items-center border-b-4 border-ink p-5 ${theme.art}`}
                  >
                    <MomentArt
                      moment={moment.id}
                      className="h-40 w-auto max-w-full transition-transform duration-300 group-hover:rotate-[-3deg]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-2xl uppercase leading-8 text-ink">
                        {moment.label}
                      </h2>
                      <ArrowRightIcon className="mt-1 size-6 shrink-0 text-ink transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                    <p className="mt-1 text-sm font-bold leading-5 text-ink">{theme.line}</p>
                    <div className="mt-auto pt-4">
                      <span className="inline-block rounded-full border-[3px] border-ink bg-white px-3 py-1 text-xs font-bold leading-4 text-ink">
                        <SparkleIcon className="mr-1 inline size-3 align-[-1px]" />
                        {theme.teaser}
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
