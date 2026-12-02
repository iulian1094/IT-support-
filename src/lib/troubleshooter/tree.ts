import type {
  PlaybookStep,
  TroubleshootingLogEntry,
  TroubleshootingLogPayload,
} from "@/types/playbook";

export interface DecisionTreeState {
  currentStepId: string;
  stepStack: string[];
  history: TroubleshootingLogEntry[];
}

export function createInitialTreeState(steps: PlaybookStep[]): DecisionTreeState {
  const firstId = steps[0]?.id ?? "";
  return {
    currentStepId: firstId,
    stepStack: firstId ? [firstId] : [],
    history: [],
  };
}

export function advanceDecisionTree(
  steps: PlaybookStep[],
  state: DecisionTreeState,
  answer: "YES" | "NO",
  timestamp: string = new Date().toISOString()
): DecisionTreeState {
  const stepMap = new Map(steps.map((s) => [s.id, s]));
  const current = stepMap.get(state.currentStepId);
  if (!current) return state;

  const nextId =
    answer === "YES" ? current.yesNextStepId : current.noNextStepId;
  if (!nextId || !stepMap.has(nextId)) return state;

  return {
    currentStepId: nextId,
    stepStack: [...state.stepStack, nextId],
    history: [
      ...state.history,
      {
        stepId: current.id,
        stepTitleRo: current.title.ro,
        stepTitleEn: current.title.en,
        answer,
        timestamp,
      },
    ],
  };
}

export function stepBackDecisionTree(
  state: DecisionTreeState
): DecisionTreeState {
  if (state.stepStack.length <= 1) return state;
  const nextStack = state.stepStack.slice(0, -1);
  return {
    currentStepId: nextStack[nextStack.length - 1],
    stepStack: nextStack,
    history: state.history.slice(0, -1),
  };
}

export function buildEscalationPayload(params: {
  playbookSlug: string;
  playbookTitleRo: string;
  playbookTitleEn: string;
  category: string;
  startedAt: string;
  currentStep: PlaybookStep | undefined;
  history: TroubleshootingLogEntry[];
  escalatedAt?: string;
}): TroubleshootingLogPayload {
  const escalatedAt = params.escalatedAt ?? new Date().toISOString();
  const steps: TroubleshootingLogEntry[] = [
    ...params.history,
    ...(params.currentStep
      ? [
          {
            stepId: params.currentStep.id,
            stepTitleRo: params.currentStep.title.ro,
            stepTitleEn: params.currentStep.title.en,
            answer: "COMPLETED" as const,
            timestamp: escalatedAt,
          },
        ]
      : []),
  ];

  return {
    playbookSlug: params.playbookSlug,
    playbookTitleRo: params.playbookTitleRo,
    playbookTitleEn: params.playbookTitleEn,
    category: params.category,
    startedAt: params.startedAt,
    escalatedAt,
    steps,
  };
}
