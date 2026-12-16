import { describe, it, expect } from "vitest";
import { adaptiveLevel, adaptiveOrder } from "@/lib/examPractice";
const a = (level: string, score: number, at: number) => ({ level, score, at });
describe("adaptive exam practice", () => {
  it("starts easy", () => expect(adaptiveLevel([])).toBe("Moderate"));
  it("steps up after five right in a row", () => {
    expect(adaptiveLevel([1, 2, 3, 4, 5].map((t) => a("Moderate", 1, t)))).toBe("Difficult");
    expect(adaptiveLevel([1, 2, 3, 4].map((t) => a("Moderate", 1, t)))).toBe("Moderate");
  });
  it("steps down after three wrong in a row", () => {
    const up = [1, 2, 3, 4, 5].map((t) => a("Moderate", 1, t));
    expect(adaptiveLevel([...up, a("Difficult", 0, 6), a("Difficult", 0, 7), a("Difficult", 0, 8)])).toBe("Moderate");
  });
  it("puts unanswered items at the current level first", () => {
    const items = [{ sid: "h", level: "Very difficult" }, { sid: "d", level: "Difficult" }, { sid: "m", level: "Moderate" }];
    expect(adaptiveOrder(items, "Moderate", () => false).map((i) => i.sid)).toEqual(["m", "d", "h"]);
    expect(adaptiveOrder(items, "Difficult", () => false)[0]?.sid).toBe("d");
  });
});
