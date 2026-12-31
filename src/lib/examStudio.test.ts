import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { scoreKfpPick, asNums } from "./examStudio";

describe("Exam Studio", () => {
  it("KFP scores zero when more options are picked than keyed", () => {
    expect(scoreKfpPick([0, 1, 2], [0, 1])).toBe(0);
    expect(scoreKfpPick([0], [0, 1])).toBe(0.5);
  });
  it("parses older list-string keys", () => expect(asNums("[0, 3]")).toEqual([0, 3]));
  it("reports actual packaged levels without relabelling items to an authoring target", () => {
    const idx = JSON.parse(readFileSync("exam-bank/exam-studio/index.json", "utf8")) as { formats: Record<string, { count: number; levels: Record<string, number> }> };
    for (const [format, metadata] of Object.entries(idx.formats)) {
      const rows = readdirSync("exam-bank/exam-studio").filter(file => new RegExp(`^${format}-\\d+\\.json$`).test(file))
        .flatMap(file => (JSON.parse(readFileSync(`exam-bank/exam-studio/${file}`, "utf8")) as { items: { level: string }[] }).items);
      const actual: Record<string, number> = {};
      for (const row of rows) actual[row.level] = (actual[row.level] ?? 0) + 1;
      expect(metadata.count).toBe(rows.length);
      expect(metadata.levels).toEqual(actual);
    }
  });
  it("counts every packaged KFP, including the completed writing batches", () => {
    const idx = JSON.parse(readFileSync("exam-bank/exam-studio/index.json", "utf8"));
    const rows = readdirSync("exam-bank/exam-studio")
      .filter((file) => /^kfp-\d+\.json$/.test(file))
      .flatMap((file) => JSON.parse(readFileSync(`exam-bank/exam-studio/${file}`, "utf8")).items);
    expect(rows.length).toBeGreaterThanOrEqual(1157);
    expect(idx.formats.kfp.count).toBe(rows.length);
    expect(new Set(rows.map((row) => row.sid)).size).toBe(rows.length);
    const original = JSON.parse(readFileSync("exam-bank/studio-original/kfp.json", "utf8")) as { id: unknown }[];
    const originalIndex = JSON.parse(readFileSync("exam-bank/studio-original/index.json", "utf8"));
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
