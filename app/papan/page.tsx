import type { Metadata } from "next";
import Link from "next/link";
import { BoardWall, type WallEntry } from "@/components/site/board-wall";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { listBoard } from "@/lib/board";
import { CONTACT_EMAIL } from "@/lib/contact";
import { MOMENTS } from "@/lib/moments";

export const metadata: Metadata = {
  title: "Papan Abadi",
  description:
    "Kutipan yang dipajang dengan persetujuan pengirim dan penerima. Halaman aslinya tetap pribadi.",
};

// Disimpan sementara 10 menit supaya hemat kuota operasi Vercel Blob.
export const revalidate = 600;

const STEPS = [
  { title: "Pilih Spesial atau Hemat", text: "Papan Abadi tersedia untuk dua paket ini." },
  { title: "Tulis satu kalimat", text: "Isi kolom kutipan di editor. Maksimal 160 karakter, tanpa nama lengkap atau nomor HP." },
  { title: "Penerima menyetujui", text: "Setelah membaca, penerima membuka bagian Papan Abadi dan menekan setuju." },
];

const RULES = [
  "Kutipan hanya tampil bila pengirim dan penerima sama-sama setuju.",
  "Yang dipajang hanya kutipan, jenis momen, dan tanggal. Tanpa nama, foto, dan tautan halaman.",
  "Kutipan tetap ada setelah masa aktif halaman habis, sampai diminta diturunkan.",
  "Kutipan yang melanggar Syarat & Ketentuan akan kami turunkan.",
];

const FAQ = [
  { q: "Apakah halaman asli saya ikut tampil?", a: "Tidak. Halaman asli tetap pribadi dan hanya bisa dibuka lewat tautannya selama masa aktif." },
  { q: "Bagaimana kalau saya berubah pikiran?", a: "Kirim email ke kontak kami dengan menyebut kutipannya, dan kami akan menurunkannya." },
  { q: "Kenapa kutipan saya belum muncul?", a: "Kutipan baru tampil setelah penerima menyetujui. Papan juga diperbarui tiap beberapa menit." },
];

export default async function BoardPage() {
  const rows = await listBoard();
  const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
  const entries: WallEntry[] = rows.map((row) => ({
    quote: row.quote,
    moment: row.moment,
    label: MOMENTS.find((item) => item.id === row.moment)?.label ?? row.moment,
    date: fmt.format(new Date(row.date)),
  }));
  const filters = MOMENTS.map((item) => ({ id: item.id as string, label: item.label }));

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-sm font-bold">{entries.length} momen diabadikan</p>
        <h1 className="mt-2 font-display text-4xl uppercase leading-none sm:text-5xl">Papan Abadi</h1>
        <p className="mt-3 max-w-xl font-bold leading-6">
          Momen yang dipilih untuk dikenang selamanya, dipajang dengan izin pengirim dan penerima. Halaman aslinya tetap pribadi.
        </p>

        <BoardWall entries={entries} filters={filters} />

        <section className="mt-14" aria-labelledby="cara-papan">
          <h2 id="cara-papan" className="font-display text-2xl uppercase">Cara masuk ke papan</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-2xl border-4 border-ink bg-paper p-5 shadow-[4px_4px_0_0_#111]">
                <span className="grid size-8 place-items-center rounded-full border-[3px] border-ink bg-lime font-display text-sm">{i + 1}</span>
                <h3 className="mt-3 font-display text-base uppercase leading-tight">{step.title}</h3>
                <p className="mt-2 text-sm font-bold leading-6">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 rounded-2xl border-4 border-ink bg-sun p-6 shadow-[5px_5px_0_0_#111]" aria-labelledby="aturan-papan">
          <h2 id="aturan-papan" className="font-display text-xl uppercase">Aturan papan</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm font-bold leading-6">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-bold">
            Selengkapnya di{" "}
            <Link href="/syarat" className="underline">Syarat & Ketentuan</Link> dan{" "}
            <Link href="/privasi" className="underline">Kebijakan Privasi</Link>.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="faq-papan">
          <h2 id="faq-papan" className="font-display text-2xl uppercase">Pertanyaan umum</h2>
          <div className="mt-4 space-y-3">
            {FAQ.map((item) => (
              <details key={item.q} className="rounded-2xl border-[3px] border-ink bg-paper px-4 py-3">
                <summary className="cursor-pointer font-bold">{item.q}</summary>
                <p className="mt-2 text-sm leading-6">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-2xl border-4 border-ink bg-candy p-6 text-center">
          <h2 className="font-display text-xl uppercase">Mau momenmu ada di sini?</h2>
          <p className="mt-2 font-bold">Pilih paket Spesial atau Hemat, isi kutipan di editor, lalu penerima tinggal menyetujui.</p>
          <Link
            href="/buat?paket=abadi"
            className="mt-4 inline-block rounded-xl border-[3px] border-ink bg-lime px-5 py-3 font-display text-sm uppercase shadow-[4px_4px_0_0_#111]"
          >
            Bikin halaman
          </Link>
          {CONTACT_EMAIL ? <p className="mt-4 text-xs font-bold">Ingin kutipanmu diturunkan? Email {CONTACT_EMAIL}.</p> : null}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
