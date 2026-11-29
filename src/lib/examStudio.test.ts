import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { scoreKfpPick, asNums } from "./examStudio";

describe("Exam Studio", () => {
  it("KFP scores zero when more options are picked than keyed", () => {
    expect(scoreKfpPick([0, 1, 2], [0, 1])).toBe(0);
    expect(scoreKfpPick([0], [0, 1])).toBe(0.5);
  });
  it("parses older list-string keys", () => expect(asNums("[0, 3]")).toEqual([0, 3]));
  it("each format is balanced 40/40/20 by level", () => {
    const idx = JSON.parse(readFileSync("public/exam-studio/index.json", "utf8"));
    for (const f of Object.values(idx.formats) as { count: number; levels: Record<string, number> }[]) {
      expect(Math.abs(f.levels["Moderate"]! - f.count * 0.4)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.levels["Difficult"]! - f.count * 0.4)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.levels["Very difficult"]! - f.count * 0.2)).toBeLessThanOrEqual(2);
    }
  });
});
