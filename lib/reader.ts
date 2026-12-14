import { EDITOR_CONFIG, type EditorDesign } from "./editor";
import type { MomentId } from "./moments";
import type { SurprisePage } from "./types";

const DEFAULT_QUESTIONS: Record<MomentId, string> = {
  pengakuan: "Mau jadi pacarku?",
  "ulang-tahun": "Apa harapanmu tahun ini?",
  anniversary: "Masih mau bareng aku?",
  "minta-maaf": "Maafkan aku, ya?",
  wisuda: "Bangga nggak sama aku?",
};

function chunkText(text: string, maxLength: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export function splitIntoBubbles(text: string | null | undefined, maxLength = 220) {
  if (!text?.trim()) return [];

  return text
    .split(/\n+/)
    .flatMap((paragraph) => paragraph.match(/[^.!?…]+(?:[.!?…]+[”’"']?|$)/g) ?? [paragraph])
    .flatMap((sentence) => {
      const trimmed = sentence.trim();
      return trimmed.length > maxLength ? chunkText(trimmed, maxLength) : [trimmed];
    })
    .filter(Boolean);
}

export function getReaderQuestion(page: SurprisePage) {
  if (page.question?.trim()) return page.question.trim();
  if (page.specialDay) return "Bagian mana dari cerita ini yang paling kamu ingat?";
  return DEFAULT_QUESTIONS[page.moment];
}

export function getReaderTheme(page: SurprisePage): EditorDesign {
  const designs = EDITOR_CONFIG[page.moment].designs;
  const selected = designs.find((design) => design.id === page.designId);
  return selected && selected.text === "#111111" ? selected : designs[0];
}

export function getReaderDateLabel(page: SurprisePage) {
  return page.dateLabel?.trim() || null;
}

export type ReaderMode = "day" | "night";

/** Desain bertulisan terang (Chat Malam, Malam Sunyi) dibuka dalam mode malam. */
export function getReaderMode(page: SurprisePage): ReaderMode {
  const design = EDITOR_CONFIG[page.moment].designs.find((item) => item.id === page.designId);
  return design && design.text !== "#111111" ? "night" : "day";
}

export const REASON_TITLES: Record<MomentId, string> = {
  pengakuan: "Yang aku suka dari kamu",
  "ulang-tahun": "Doaku buat kamu",
  anniversary: "Yang aku syukuri",
  "minta-maaf": "Janjiku ke kamu",
  wisuda: "Yang bikin aku bangga",
};
