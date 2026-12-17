import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { EditForm } from "@/components/editor/edit-form";
import { EDIT_MESSAGES, loadEditablePage } from "@/lib/page-edit";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit kejutan",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ k?: string | string[] }>;
};

export default async function EditPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const raw = (await searchParams).k;
  const token = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const state = await loadEditablePage(slug, token);

  return (
    <main className="min-h-svh bg-paper bg-dots-soft px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <Brand size="lg" />
        <section className="mt-8 rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-8">
          {state.status === "ok" ? (
            <>
              <p className="text-[11px] font-bold uppercase leading-4 tracking-[0.12em]">Paket {state.page.plan.name}</p>
              <h1 className="mt-2 font-display text-4xl uppercase leading-10">Edit kejutan</h1>
              <p className="mt-3 text-sm font-bold leading-6">
                Ubah isinya di sini. Tautan kejutan tetap sama, jadi tidak perlu kirim ulang ke penerima. Simpan tautan edit ini dan jangan
                dibagikan ke penerima.
              </p>
              <EditForm page={state.page} token={token} />
            </>
          ) : (
            <>
              <h1 className="font-display text-3xl uppercase leading-9">
                {state.status === "locked" ? "Sudah dibuka penerima" : "Belum bisa diedit"}
              </h1>
              <p className="mt-3 text-sm font-bold leading-6">{EDIT_MESSAGES[state.status]}</p>
              <Link
                href="/bantuan"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl border-4 border-ink bg-lime px-5 font-display text-xs uppercase shadow-[4px_4px_0_0_#111]"
              >
                Tanya CS
              </Link>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
