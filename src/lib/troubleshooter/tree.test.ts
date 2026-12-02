import { describe, expect, it } from "vitest";
import {
  advanceDecisionTree,
  buildEscalationPayload,
  createInitialTreeState,
  stepBackDecisionTree,
} from "@/lib/troubleshooter/tree";
import { datecsPrintersPlaybook } from "../../../prisma/seeds/playbooks/04-datecs-printers";

describe("Guided Troubleshooter Decision-Tree Engine", () => {
  const steps = datecsPrintersPlaybook.steps;

  it("starts at the first step with empty history", () => {
    const state = createInitialTreeState(steps);
    expect(state.currentStepId).toBe("step-1");
    expect(state.stepStack).toEqual(["step-1"]);
    expect(state.history).toHaveLength(0);
  });

  it("traverses YES/NO branches and records bilingual history", () => {
    let state = createInitialTreeState(steps);
    state = advanceDecisionTree(steps, state, "YES", "2026-12-02T10:00:00.000Z");
    expect(state.currentStepId).toBe("step-2-com-port");
    expect(state.history).toHaveLength(1);
    expect(state.history[0].answer).toBe("YES");

    state = advanceDecisionTree(steps, state, "NO", "2026-12-02T10:01:00.000Z");
    expect(state.currentStepId).toBe("step-3-usb-cable");
    expect(state.history).toHaveLength(2);
    expect(state.history[1].answer).toBe("NO");
  });

  it("supports stepping back cleanly without corrupting stack", () => {
    let state = createInitialTreeState(steps);
    state = advanceDecisionTree(steps, state, "YES");
    state = stepBackDecisionTree(state);
    expect(state.currentStepId).toBe("step-1");
    expect(state.history).toHaveLength(0);
  });

  it("generates a complete escalation payload with attempted steps", () => {
    let state = createInitialTreeState(steps);
    state = advanceDecisionTree(steps, state, "YES");
    state = advanceDecisionTree(steps, state, "YES");
    state = advanceDecisionTree(steps, state, "NO"); // lands on step-escalate

    const currentStep = steps.find((s) => s.id === state.currentStepId);
    const payload = buildEscalationPayload({
      playbookSlug: datecsPrintersPlaybook.slug,
      playbookTitleRo: datecsPrintersPlaybook.titleRo,
      playbookTitleEn: datecsPrintersPlaybook.titleEn,
      category: datecsPrintersPlaybook.category,
      startedAt: "2026-12-02T10:00:00.000Z",
      currentStep,
      history: state.history,
    });

    expect(payload.playbookSlug).toBe("datecs-dude-com-port");
    expect(payload.category).toBe("DATECS_PRINTERS");
    expect(payload.steps).toHaveLength(4);
    expect(payload.steps[3].answer).toBe("COMPLETED");
  });
});
