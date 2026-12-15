import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { listBoard } from "@/lib/board";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getMoment, isMomentId } from "@/lib/moments";

export const metadata: Metadata = {
  title: "Papan Abadi",
  description: "Kalimat yang dipajang dengan persetujuan pengirim dan penerima.",
};

// Disimpan sementara 10 menit supaya hemat kuota operasi Vercel Blob.
export const revalidate = 600;

const MOMENTS = ["pengakuan", "ulang-tahun", "anniversary", "minta-maaf", "wisuda"] as const;
const COLORS = ["bg-paper", "bg-sun", "bg-candy", "bg-lime"];
const chip = "rounded-full border-[3px] border-ink px-3 py-1.5 text-xs font-bold text-ink";

export default async function BoardPage() {
  const entries = await listBoard();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-sm font-bold">{entries.length} momen diabadikan</p>
        <h1 className="mt-2 font-display text-4xl uppercase leading-none">Papan Abadi</h1>
        <p className="mt-3 max-w-xl font-bold leading-6">
          Dipajang dengan izin pengirim dan penerima. Halaman aslinya tetap pribadi.
        </p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {MOMENTS.map((id) => (
            <li key={id} className={`${chip} bg-paper`}>
              {isMomentId(id) ? getMoment(id).label : id} · {entries.filter((e) => e.moment === id).length}
            </li>
          ))}
        </ul>

        {entries.length === 0 ? (
          <div className="mt-8 rounded-2xl border-4 border-dashed border-ink p-8 text-center">
            <h2 className="font-display text-xl uppercase">Belum ada yang dipajang</h2>
            <p className="mt-2 font-bold">Jadilah yang pertama mengabadikan momenmu di sini.</p>
          </div>
        ) : (
          <div className="mt-8 gap-4 sm:columns-2">
            {entries.map((entry, i) => (
              <figure
                key={`${entry.date}-${i}`}
                className={`mb-4 break-inside-avoid rounded-2xl border-4 border-ink p-5 text-ink shadow-[5px_5px_0_0_#111] ${COLORS[i % COLORS.length]}`}
              >
                <blockquote data-no-translate className="break-words text-lg font-bold leading-7">“{entry.quote}”</blockquote>
                <figcaption className="mt-3 text-xs font-bold">
                  {getMoment(entry.moment).label} ·{" "}
                  {new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(entry.date))}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <section className="mt-10 rounded-2xl border-4 border-ink bg-candy p-6 text-center">
          <h2 className="font-display text-xl uppercase">Mau momenmu ada di sini?</h2>
          <p className="mt-2 font-bold">
            Pilih paket Spesial atau Hemat, isi kutipan di editor, lalu penerima tinggal menyetujui.
          </p>
          <Link href="/buat?paket=abadi" className="mt-4 inline-block rounded-xl border-[3px] border-ink bg-lime px-5 py-3 font-display text-sm uppercase shadow-[4px_4px_0_0_#111]">
            Bikin halaman
          </Link>
          {CONTACT_EMAIL ? (
            <p className="mt-4 text-xs font-bold">Ingin kutipanmu diturunkan? Email {CONTACT_EMAIL}.</p>
          ) : null}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
