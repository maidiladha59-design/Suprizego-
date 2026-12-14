import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyGreeting } from "@/components/landing/copy-greeting";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ArrowRightIcon, SparkleIcon, SpecialDayIcon } from "@/components/ui/icons";
import { SPECIAL_DAY_GUIDES } from "@/lib/special-day-guides";
import {
  SPECIAL_DAYS,
  SPECIAL_DAY_IDS,
  getSpecialDay,
  getSpecialDayStatus,
  isSpecialDayId,
} from "@/lib/special-days";

export const revalidate = 3600;

type PageProps = { params: Promise<{ hari: string }> };

export function generateStaticParams() {
  return SPECIAL_DAY_IDS.map((hari) => ({ hari }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { hari } = await params;
  if (!isSpecialDayId(hari)) return { title: "Halaman tidak ditemukan", robots: { index: false } };
  const day = getSpecialDay(hari);
  const guide = SPECIAL_DAY_GUIDES[hari];
  return {
    title: `Ucapan ${day.nama}: contoh kata-kata siap kirim`,
    description: guide.intro,
    alternates: { canonical: `/ucapan/${hari}` },
  };
}

function formatLongDate(date: { tahun: number; bulan: number; hari: number }) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(date.tahun, date.bulan - 1, date.hari)));
}

const TIPS = [
  "Masukkan foto lama atau foto yang paling kamu suka bersamanya.",
  "Pilih beberapa permainan, misalnya kuis kenangan atau roda janji, supaya ucapanmu terasa seperti kejutan.",
  "Gambar tanda tanganmu sendiri di surat penutup. Dia bisa menyimpan semuanya jadi kartu kenangan.",
];

export default async function GreetingGuidePage({ params }: PageProps) {
  const { hari } = await params;
  if (!isSpecialDayId(hari)) notFound();

  const day = getSpecialDay(hari);
  const guide = SPECIAL_DAY_GUIDES[hari];
  const occurrence = getSpecialDayStatus(hari);
  const dateText = formatLongDate(occurrence.tanggalHariH);
  const countdown = occurrence.daysUntil <= 0 ? "hari ini" : `${occurrence.daysUntil} hari lagi`;

  const faqs = [
    {
      q: `Kapan ${day.nama}?`,
      a: `${day.nama} berikutnya jatuh pada ${dateText}.`,
    },
    {
      q: "Penerimanya perlu install aplikasi?",
      a: "Tidak. Halamannya dibuka lewat satu link di browser HP atau laptop.",
    },
    {
      q: "Apa bedanya dengan kirim chat biasa?",
      a: "Chat biasa langsung terbaca lalu tenggelam. Halaman SuprizeGo membuka ucapanmu bertahap: amplop, foto, surat, permainan, dan kartu kenangan yang bisa disimpan.",
    },
  ];

  const buttons = (
    <div className="mt-6 space-y-3">
      <Link
        href={`/contoh/${hari}`}
        className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-[3px] border-ink bg-ink px-5 py-3 font-display text-sm uppercase leading-5 text-paper shadow-[6px_6px_0_0_#B6F22E] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span className="flex items-center gap-2">
          <SparkleIcon className="size-5 shrink-0" />
          Lihat contoh amplopnya
        </span>
        <ArrowRightIcon className="size-4 shrink-0" />
      </Link>
      <Link
        href="/buat"
        className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-[3px] border-ink bg-paper px-5 py-3 font-display text-sm uppercase leading-5 text-ink shadow-[6px_6px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span>Bikin versimu sendiri</span>
        <ArrowRightIcon className="size-4 shrink-0" />
      </Link>
    </div>
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8">
        <p className="inline-flex max-w-full -rotate-1 items-center gap-2 rounded-xl border-[3px] border-ink bg-candy px-3 py-2 text-[11px] font-bold uppercase leading-4 shadow-[3px_3px_0_0_#111]">
          <SpecialDayIcon icon={day.ikon} className="size-4 shrink-0" />
          <span>
            {day.nama} · {dateText} · {countdown}
          </span>
        </p>

        <h1 className="mt-5 font-display text-4xl uppercase leading-[1.02] tracking-[-0.03em] sm:text-5xl">
          {guide.judul}
        </h1>
        <p className="mt-5 text-[15px] leading-7">{guide.intro}</p>
        {buttons}

        <section className="mt-14" aria-labelledby="contoh-kata">
          <h2 id="contoh-kata" className="font-display text-3xl uppercase leading-[1.05] tracking-[-0.02em]">
            Contoh kata-kata siap kirim
          </h2>
          <p className="mt-3 text-[15px] leading-7">
            Pakai apa adanya, atau ubah sedikit supaya terasa kamu banget.
          </p>
          <ol className="mt-6 space-y-4">
            {guide.ucapan.map((text, index) => (
              <li
                key={text}
                className="flex gap-4 rounded-2xl border-[3px] border-ink bg-paper p-4 shadow-[5px_5px_0_0_#111]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-white font-display text-sm">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold leading-6">{text}</p>
                  <CopyGreeting text={text} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          className="mt-14 rounded-2xl border-[3px] border-ink bg-sun p-5 shadow-[6px_6px_0_0_#111]"
          aria-labelledby="biar-berkesan"
        >
          <h2 id="biar-berkesan" className="font-display text-2xl uppercase leading-[1.1]">
            Biar lebih berkesan
          </h2>
          <ul className="mt-4 space-y-3">
            {TIPS.map((tip) => (
              <li key={tip} className="flex gap-3 text-[15px] leading-6">
                <SparkleIcon className="mt-1 size-4 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          {buttons}
        </section>

        <section className="mt-14" aria-labelledby="faq-ucapan">
          <h2 id="faq-ucapan" className="font-display text-3xl uppercase leading-[1.05] tracking-[-0.02em]">
            Pertanyaan yang sering ditanya
          </h2>
          <div className="mt-6 space-y-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border-[3px] border-ink bg-paper px-4 py-3 shadow-[4px_4px_0_0_#111]"
              >
                <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 font-display text-base uppercase leading-5 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="transition-transform group-open:rotate-90">
                    ▸
                  </span>
                  {item.q}
                </summary>
                <p className="mt-2 text-[15px] leading-7">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="lihat-juga">
          <h2 id="lihat-juga" className="font-display text-2xl uppercase leading-[1.1]">
            Lihat juga
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SPECIAL_DAYS.filter((item) => item.id !== hari).map((item) => (
              <li key={item.id}>
                <Link
                  href={`/ucapan/${item.id}`}
                  className="inline-flex min-h-10 items-center rounded-full border-[3px] border-ink bg-paper px-4 font-display text-[11px] uppercase shadow-[3px_3px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {item.nama}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
