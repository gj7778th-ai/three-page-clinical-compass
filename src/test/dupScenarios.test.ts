import { describe, it, expect } from "vitest";
import { dropDuplicateScenarios } from "@/lib/examStudio";

describe("duplicate scenarios", () => {
  it("shows an item with the same scenario wording only once, keeping the first", () => {
    const s = "A 52-year-old courier with three weeks of low back pain now reports saddle numbness.";
    const out = dropDuplicateScenarios([{ id: "orig", scenario: s }, { id: "copy", scenario: s.toUpperCase() + "!" }, { id: "other", scenario: "A 30-year-old teacher has had a red painful eye since yesterday morning." }] as never);
    expect(out.map((x) => x["id"])).toEqual(["orig", "other"]);
  });
});
