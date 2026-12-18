import { SCENE_STORY, isSceneKind, storyNotes } from "@/lib/scene-story";

/** Alur bikin khusus game: menunjukkan urutan yang akan dialami penerima, beda dari versi amplop. */
export function SceneFlowCard({ opener, reasons }: { opener: string; reasons: readonly string[] }) {
  if (!isSceneKind(opener)) return null;
  const story = SCENE_STORY[opener];
  const count = storyNotes(opener, "", reasons).length;
  const own = reasons.some((item) => item.trim());
  const steps = [
    ["Tarik amplop", `Layar judul ${story.title.join(" ")} muncul, penerima menarik amplopnya.`],
    ["Main game", story.hint],
    [`Baca ${count} ${story.noteLabel.toLowerCase()}`, own ? "Isinya diambil dari kolom Alasan yang kamu tulis." : "Sementara memakai kalimat bawaan. Tulis kolom Alasan untuk menggantinya."],
    ["Gunting amplop rahasia", "Penerima menggeser gunting di sepanjang lipatan."],
    ["Surat, foto, dan pertanyaan", "Lanjut ke isi suratmu seperti biasa."],
  ] as const;
  return (
    <div className="mt-4 rounded-2xl border-[3px] border-ink bg-ink p-3 text-paper">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sun">Alur game ini</p>
      <ol className="mt-2 grid gap-2">
        {steps.map(([title, body], i) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-paper bg-lime font-display text-sm text-ink">{i + 1}</span>
            <span>
              <span className="block text-sm font-bold uppercase">{title}</span>
              <span className="block text-xs">{body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
