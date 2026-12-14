export const FLOW_STEP_IDS = [
  "envelope",
  "photo",
  "letter",
  "question",
  "closing",
] as const;

export type FlowStepId = (typeof FLOW_STEP_IDS)[number];

export const FLOW_TOTAL_STEPS = FLOW_STEP_IDS.length;

export const FLOW_PROGRESS: Record<FlowStepId, number> = {
  envelope: 1,
  photo: 2,
  letter: 3,
  question: 4,
  closing: 5,
};

export const HERO_FLOW_STEPS: readonly FlowStepId[] = FLOW_STEP_IDS;