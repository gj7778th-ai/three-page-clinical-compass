import { describe, it, expect } from "vitest";
import { dropDuplicateScenarios } from "@/lib/examStudio";

describe("duplicate scenarios", () => {
  const s = "A 52-year-old courier with three weeks of low back pain now reports saddle numbness and difficulty passing urine since this morning.";
  it("shows an identical item only once, keeping the first", () => {
    const out = dropDuplicateScenarios([{ id: "orig", scenario: s }, { id: "copy", scenario: s.toUpperCase() + "!" }, { id: "other", scenario: "A 30-year-old teacher has had a red painful eye since yesterday morning." }] as never);
    expect(out.map((x) => x["id"])).toEqual(["orig", "other"]);
  });
  it("keeps items that share a stem but ask a different task or offer different choices", () => {
    const out = dropDuplicateScenarios([
      { id: "dx", scenario: s, lead_in: "What is the most likely diagnosis?", options: ["a", "b"] },
      { id: "mx", scenario: s, lead_in: "What is the next step in management?", options: ["a", "b"] },
      { id: "opts", scenario: s, lead_in: "What is the most likely diagnosis?", options: ["c", "d"] },
      { id: "long", scenario: s + " He also has a fever and uses intravenous drugs.", lead_in: "What is the most likely diagnosis?", options: ["a", "b"] },
    ] as never);
    expect(out.map((x) => x["id"])).toEqual(["dx", "mx", "opts", "long"]);
  });
});
