import { describe, expect, it } from "vitest";
import { buildChecklist, markStation, parseLiteral, stagedPrompt } from "@/lib/stationScoring";

const station = {
  examiner_checklist: "[{'domain': 'Risk recognition', 'marks': 5, 'expected_evidence': \"Withhold lithium and measure serum lithium level\"}]",
  critical_errors: "['Delays or omits: urgent renal function and electrolytes']",
};

describe("station marking", () => {
  it("parses python-style lists with apostrophes", () => {
    expect(parseLiteral("['patient\\'s view', None]")).toEqual(["patient's view", null]);
  });
  it("awards marks only for covered checklist items", () => {
    const r = markStation(buildChecklist(station), "I would withhold lithium and check a serum lithium level.");
    expect(r.score).toBe(5);
    expect(r.criticalMissed).toHaveLength(1);
  });
  it("prompts the candidate when a vital step is missed, and not when all are met", () => {
    const items = buildChecklist(station);
    expect(stagedPrompt(markStation(items, "withhold lithium"))).toMatch(/Examiner/);
    expect(stagedPrompt(markStation(items, "withhold lithium, serum lithium level, urgent renal function and electrolytes"))).toBeNull();
  });
});
