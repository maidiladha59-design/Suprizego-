export const FLOW_STEP_IDS = [
  "envelope",
  "greeting",
  "photo",
  "story",
  "reasons",
  "voice",
  "letter",
  "games",
  "question",
  "closing",
] as const;

export type FlowStepId = (typeof FLOW_STEP_IDS)[number];

/** Layar yang isinya kosong dilewati, jadi jumlah titik ikut menyesuaikan. */
export function buildFlowSteps(content: {
  photo: boolean;
  story: boolean;
  reasons: boolean;
  voice: boolean;
  games: boolean;
}): FlowStepId[] {
  const optional: Partial<Record<FlowStepId, boolean>> = content;
  return FLOW_STEP_IDS.filter((id) => optional[id] ?? true);
}

/**
 * Amplop selalu tampil siang, halaman lain mengikuti mode pilihan.
 * Tidak ada lagi halaman Chat Malam yang diselipkan di desain siang.
 */
const STEP_MODE: Partial<Record<FlowStepId, "day" | "night">> = {
  envelope: "day",
};

export function getStepMode(step: FlowStepId, base: "day" | "night"): "day" | "night" {
  return STEP_MODE[step] ?? base;
}
