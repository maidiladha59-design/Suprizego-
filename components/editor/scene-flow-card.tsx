import { WORDS_PER_GAME, sceneEditorLabels } from "@/lib/scene-editor-labels";
import { getSceneStory, isSceneKind } from "@/lib/scene-story";

/** Alur bikin khusus game: menunjukkan urutan yang akan dialami penerima, beda dari versi amplop dan beda tiap tema. */
export function SceneFlowCard({ opener, reasons, moment }: { opener: string; reasons: readonly string[]; moment: string }) {
  if (!isSceneKind(opener)) return null;
  const story = getSceneStory(opener, moment);
  const own = reasons.some((item) => item.trim());
  const labels = sceneEditorLabels(opener, WORDS_PER_GAME);
  const slots = labels.labels.join(" → ");
  const steps = [
    ["Pembuka game", `Layar judul ${story.title.join(" ")}, lalu penerima menyelesaikan pembuka khas game.`],
    ["Main game + 3 kata", `${story.hint} ${slots}: tiap langkah memunculkan satu kata. ${own ? "Isinya dari kolom di langkah 3." : "Sementara memakai kalimat bawaan; isi di langkah 3 untuk menggantinya."}`],
    ["Foto kenangan", "Fotomu muncul dan bisa digeser penerima satu per satu."],
    ["Akhir bahagia", "Ritual penutup khas game, kamera mundur, perayaan, lalu pesan dari pengirim (suratmu)."],
    ["Kartu kenangan", "Terakhir muncul kartu kenangan yang bisa disimpan dan dibagikan, seperti kejutan amplop."],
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
