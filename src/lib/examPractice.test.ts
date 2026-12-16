import { describe, it, expect } from "vitest";
import { drawPaper, scoreMcq, scoreEmq, topicStats } from "./examPractice";
import { scoreKfpPick } from "./examStudio";
const bank = ["Moderate", "Difficult", "Very difficult"].flatMap((level) => Array.from({ length: 100 }, (_, i) => ({ sid: `${level}-${i}`, level, topic: `T${i % 7}` })));
describe("mock exam rules", () => {
  it("MCQ scores 1 only for the single key", () => { expect(scoreMcq(2, 2)).toBe(1); expect(scoreMcq(1, 2)).toBe(0); expect(scoreMcq(undefined, 2)).toBe(0); });
  it("KFP gives partial marks and zero when over-selected", () => {
    expect(scoreKfpPick([1, 3], [1, 3, 5])).toBeCloseTo(2 / 3);
    expect(scoreKfpPick([1, 3, 5, 7], [1, 3, 5])).toBe(0);
  });
  it("EMQ scores one mark per case", () => { expect(scoreEmq([0, 2, undefined, 4], [0, 1, 3, 4])).toBe(0.5); });
  it("draws papers 40/40/20 by difficulty, without repeats, reproducibly", () => {
    const p = drawPaper(bank, 150, 7);
    expect(p.length).toBe(150); expect(new Set(p.map((i) => i.sid)).size).toBe(150);
    const c = (l: string) => p.filter((i) => i.level === l).length;
    expect([c("Moderate"), c("Difficult"), c("Very difficult")]).toEqual([60, 60, 30]);
    expect(drawPaper(bank, 150, 7).map((i) => i.sid)).toEqual(p.map((i) => i.sid));
  });
  it("lists weakest topics first", () => {
    const s = topicStats([{ sid: "a", format: "mcq", topic: "A", level: "", score: 1, at: 0 }, { sid: "b", format: "mcq", topic: "B", level: "", score: 0, at: 0 }]);
    expect(s[0]!.topic).toBe("B");
  });
});
