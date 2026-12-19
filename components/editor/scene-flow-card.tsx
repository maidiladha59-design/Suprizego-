import { sceneEditorLabels } from "@/lib/scene-editor-labels";
import { getSceneStory, isSceneKind, storyNotesFor } from "@/lib/scene-story";

/** Alur bikin khusus game: menunjukkan urutan yang akan dialami penerima, beda dari versi amplop dan beda tiap tema. */
export function SceneFlowCard({ opener, reasons, moment }: { opener: string; reasons: readonly string[]; moment: string }) {
  if (!isSceneKind(opener)) return null;
  const story = getSceneStory(opener, moment);
  const count = storyNotesFor(story, "", reasons).length;
  const own = reasons.some((item) => item.trim());
  const slots = sceneEditorLabels(opener, count).labels.join(" → ");
  const steps = [
    ["Pembuka game", `Layar judul ${story.title.join(" ")} muncul, penerima menyelesaikan pembuka khas game.`],
    ["Main game", story.hint],
    [sceneEditorLabels(opener, count).heading, `${slots}. ${own ? "Isinya dari kolom yang kamu tulis di langkah 3." : "Sementara memakai kalimat bawaan; isi di langkah 3 untuk menggantinya."}`],
    ["Foto kenangan", "Game selesai, fotomu muncul dan bisa digeser penerima satu per satu."],
    ["Penutup game", "Ritual kecil khas game, kamera mundur ke ruangan, lalu perayaan."],
    ["Pesan dan kartu kenangan", "Isi suratmu muncul, lalu kartu kenangan di akhir seperti kejutan amplop."],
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
