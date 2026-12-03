import { describe, it, expect } from "vitest";
import { pointCovered, cbdScore, cbdBand } from "@/lib/cbd";

describe("CBD marking", () => {
  it("counts a point covered when the answer uses its key words", () => {
    expect(pointCovered("Withhold SGLT2 inhibitor and start insulin infusion", "I would withhold the SGLT2 inhibitor and start an insulin infusion")).toBe(true);
    expect(pointCovered("Withhold SGLT2 inhibitor and start insulin infusion", "Reassure and review next week")).toBe(false);
  });
  it("weights checklist 60% and ratings 40%", () => {
    expect(cbdScore(10, 10, [5, 5, 5, 5, 5])).toBe(100);
    expect(cbdScore(5, 10, [1, 1, 1, 1, 1])).toBe(30);
    expect(cbdScore(5, 10, [])).toBe(50);
  });
  it("a critical error fails the case whatever the score", () => {
    expect(cbdBand(95, true).label).toMatch(/critical/);
    expect(cbdBand(85, false).label).toMatch(/Clearly/);
  });
});
