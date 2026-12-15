import { notFound, redirect } from "next/navigation";
import { getSurprisePageState } from "@/lib/surprise-pages";
import { addWish } from "@/lib/wishes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tulis ucapan", robots: { index: false, follow: false } };

const field = "mt-2 w-full rounded-xl border-[3px] border-ink bg-white p-3 text-base text-ink";

export default async function WritePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ hasil?: string }>;
}) {
  const { slug } = await params;
  const { hasil } = await searchParams;
  const state = await getSurprisePageState(slug);
  if (state.status !== "active") notFound();

  async function send(form: FormData) {
    "use server";
    const current = await getSurprisePageState(slug);
    const ok =
      current.status === "active" &&
      (await addWish(
        slug,
        current.page.planId ?? "dasar",
        String(form.get("name") ?? "").trim().slice(0, 40),
        String(form.get("message") ?? "").trim().slice(0, 300),
      ));
    redirect(`/p/${slug}/tulis?hasil=${ok ? "terkirim" : "gagal"}`);
  }

  return (
    <main className="mx-auto max-w-md p-5 text-ink">
      <h1 className="font-display text-2xl uppercase">Ucapan untuk {state.page.recipientName}</h1>
      {hasil ? (
        <p role="status" className="mt-4 rounded-xl border-[3px] border-ink bg-lime p-3 font-bold">
          {hasil === "terkirim" ? "Ucapanmu sudah terkirim. Makasih!" : "Ucapan belum bisa dikirim. Kuotanya mungkin sudah penuh."}
        </p>
      ) : null}
      <form action={send}>
        <label className="mt-4 block font-bold">
          Namamu
          <input name="name" required maxLength={40} className={field} />
        </label>
        <label className="mt-4 block font-bold">
          Ucapanmu
          <textarea name="message" required maxLength={300} rows={4} className={field} />
        </label>
        <button className="mt-4 h-14 w-full rounded-2xl border-[3px] border-ink bg-lime font-display uppercase shadow-[4px_4px_0_0_#111]">
          Kirim ucapan
        </button>
      </form>
    </main>
  );
}
