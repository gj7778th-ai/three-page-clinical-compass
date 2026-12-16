import { describe, it, expect } from "vitest";
import { pointCovered, cbdScore, cbdBand, pointCategory, suggestRatings } from "@/lib/cbd";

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
    expect(cbdBand(95, true).label).toBe("Practice safety concern");
    expect(cbdBand(95, true).note).toMatch(/critical safety error/i);
    expect(cbdBand(85, false).label).toBe("High practice checklist coverage");
  });
  it("maps marking points to examiner categories", () => {
    expect(pointCategory("Call RFDS retrieval early")).toBe(2);
    expect(pointCategory("Withhold metformin, dose insulin 0.1 units/kg")).toBe(1);
  });
  it("suggests ratings from category coverage", () => {
    const tasks = [{ q: "", points: ["Call RFDS retrieval", "Arrange telehealth review with remote specialist"] }];
    expect(suggestRatings(tasks, { "0-0": true, "0-1": true })[2]).toBe(5);
    expect(suggestRatings(tasks, {})[2]).toBe(1);
    expect(suggestRatings(tasks, {})[0]).toBe(0);
  });
});
