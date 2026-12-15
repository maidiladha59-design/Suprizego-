import { revalidatePath } from "next/cache";
import { addToBoard, isOnBoard } from "@/lib/board";
import { getSurprisePageState } from "@/lib/surprise-pages";

/** Persetujuan penerima. Pengirim sudah setuju saat mengisi kutipan di editor. */
export async function BoardConsent({ slug, quote }: { slug: string; quote: string }) {
  async function agree() {
    "use server";
    // Diperiksa ulang di server: isi kutipan tidak diambil dari browser.
    const state = await getSurprisePageState(slug);
    if (state.status !== "active" || !state.page.boardQuote) return;
    if (state.page.openAt && Date.parse(state.page.openAt) > Date.now()) return;
    await addToBoard(slug, {
      quote: state.page.boardQuote,
      moment: state.page.moment,
      date: new Date().toISOString(),
    });
    revalidatePath("/papan");
    revalidatePath(`/p/${slug}`);
  }

  const shown = await isOnBoard(slug);

  return (
    <details className="mx-auto max-w-md px-5 py-3 text-ink">
      <summary className="cursor-pointer rounded-2xl border-[3px] border-ink bg-sun px-4 py-3 text-center font-display text-sm uppercase shadow-[4px_4px_0_0_#111]">
        {shown ? "Sudah ada di Papan Abadi" : "Papan Abadi (buka setelah selesai membaca)"}
      </summary>
      <div className="mt-3 rounded-2xl border-[3px] border-ink bg-paper p-4 text-center">
        <blockquote className="break-words font-bold">“{quote}”</blockquote>
        {shown ? (
          <a href="/papan" className="mt-3 inline-block font-bold underline">Lihat papan</a>
        ) : (
          <form action={agree} className="mt-3">
            <label className="flex items-start gap-2 text-left text-sm font-bold">
              <input type="checkbox" required className="mt-1" />
              Aku setuju kalimat ini dipajang publik tanpa nama dan foto.
            </label>
            <button type="submit" className="mt-3 rounded-xl border-[3px] border-ink bg-lime px-5 py-2 font-display text-xs uppercase text-ink shadow-[3px_3px_0_0_#111]">
              Pajang di papan
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
