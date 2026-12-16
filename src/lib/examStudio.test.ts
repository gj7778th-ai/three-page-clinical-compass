import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { scoreKfpPick, scoreKfpGroups, hasConflictingKfpFeedback, asNums } from "./examStudio";

describe("Exam Studio", () => {
  it("flags contradictory KFP option feedback", () => {
    expect(hasConflictingKfpFeedback(["Correct: urgent", "Incorrect: delay"], [0])).toBe(false);
    expect(hasConflictingKfpFeedback(["Incorrect: delay", "Correct: urgent"], [0])).toBe(true);
    expect(hasConflictingKfpFeedback(undefined, [0])).toBe(false);
  });
  it("scores staged KFP selection limits independently", () => {
    const groups = [{ options: [0, 1, 2], max: 2 }, { options: [3, 4, 5], max: 2 }];
    expect(scoreKfpGroups([0, 1, 3, 4], [0, 1, 3, 4], groups)).toBe(1);
    expect(scoreKfpGroups([0, 1, 2, 3, 4], [0, 1, 3, 4], groups)).toBe(0.5);
    expect(scoreKfpGroups([0, 3], [0, 1, 3, 4], groups)).toBe(0.5);
  });
  it("KFP scores zero when more options are picked than keyed", () => {
    expect(scoreKfpPick([0, 1, 2], [0, 1])).toBe(0);
    expect(scoreKfpPick([0], [0, 1])).toBe(0.5);
  });
  it("parses older list-string keys", () => expect(asNums("[0, 3]")).toEqual([0, 3]));
  it("each format is approximately balanced 40/40/20 by level", () => {
    const idx = JSON.parse(readFileSync("public/exam-studio/index.json", "utf8"));
    for (const f of Object.values(idx.formats) as { count: number; levels: Record<string, number> }[]) {
      expect(Object.values(f.levels).reduce((a, b) => a + b, 0)).toBe(f.count);
      expect(Math.abs((f.levels["Moderate"] ?? 0) - f.count * 0.4)).toBeLessThanOrEqual(Math.max(1, f.count * 0.005));
      expect(Math.abs((f.levels["Difficult"] ?? 0) - f.count * 0.4)).toBeLessThanOrEqual(Math.max(1, f.count * 0.005));
      expect(Math.abs((f.levels["Very difficult"] ?? 0) - f.count * 0.2)).toBeLessThanOrEqual(Math.max(2, f.count * 0.005));
    }
  });
  it("counts every packaged KFP, including the completed writing batches", () => {
    const idx = JSON.parse(readFileSync("public/exam-studio/index.json", "utf8"));
    const rows = readdirSync("public/exam-studio")
      .filter((file) => /^kfp-\d+\.json$/.test(file))
      .flatMap((file) => JSON.parse(readFileSync(`public/exam-studio/${file}`, "utf8")).items);
    expect(rows.length).toBeGreaterThanOrEqual(1157);
    expect(idx.formats.kfp.count).toBe(rows.length);
    expect(new Set(rows.map((row) => row.sid)).size).toBe(rows.length);
    const original = JSON.parse(readFileSync("public/studio-original/kfp.json", "utf8")) as { id: unknown }[];
    const originalIndex = JSON.parse(readFileSync("public/studio-original/index.json", "utf8"));
    const originalIds = new Set(original.map((row) => row.id));
    const combined = original.length + rows.filter((row) => !originalIds.has(row.id)).length;
    expect(idx.formats.kfp.count + originalIndex.kfp.count).toBe(combined);
    for (const row of rows) {
      expect(row.correct_indices.length).toBeGreaterThan(0);
      for (const index of row.correct_indices) {
        expect(index).toBeGreaterThanOrEqual(0);
        expect(index).toBeLessThan(row.options.length);
      }
    }
  });
});
