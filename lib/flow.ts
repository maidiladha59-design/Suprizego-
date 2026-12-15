export const FLOW_STEP_IDS = [
  "envelope",
  "greeting",
  "chatmalam",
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
  chatmalam?: boolean;
}): FlowStepId[] {
  const optional: Partial<Record<FlowStepId, boolean>> = content;
  return FLOW_STEP_IDS.filter((id) => optional[id] ?? true);
}

/**
 * Pergantian halaman bergilir: amplop selalu siang, Chat Malam selalu gelap,
 * halaman lain mengikuti mode pilihan. Amplop tidak lagi ikut mode malam.
 */
const STEP_MODE: Partial<Record<FlowStepId, "day" | "night">> = {
  envelope: "day",
  chatmalam: "night",
};

export function getStepMode(step: FlowStepId, base: "day" | "night"): "day" | "night" {
  return STEP_MODE[step] ?? base;
}
