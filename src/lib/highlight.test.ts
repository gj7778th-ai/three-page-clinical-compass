import { describe, expect, it } from "vitest";
import { HL, classify } from "./highlight";
describe("clinical keyword colours", () => {
  it("distinguishes clinical categories without changing wording", () => {
    const text = "Urgent ECG for chest pain; asthma; reassess; 10 mg.";
    const matches = Array.from(text.matchAll(HL)).map(m => [m[0], classify(m)]);
    expect(matches).toEqual([["Urgent","hl-warn"],["ECG","hl-test"],["chest pain","hl-symptom"],["asthma","hl-condition"],["reassess","hl-action"],["10 mg","hl-num"]]);
  });
});
