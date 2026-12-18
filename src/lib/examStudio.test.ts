import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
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
      expect(Math.abs((f.levels["Moderate"] ?? 0) - f.count * 0.4)).toBeLessThanOrEqual(1);
      expect(Math.abs((f.levels["Difficult"] ?? 0) - f.count * 0.4)).toBeLessThanOrEqual(1);
      expect(Math.abs((f.levels["Very difficult"] ?? 0) - f.count * 0.2)).toBeLessThanOrEqual(2);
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

  it("packages 25 CCFP SOO stations and 25 short-answer SAMP cases as draft-only content", () => {
    const soo = JSON.parse(readFileSync("public/exam-studio/ccfp-soo-001.json", "utf8")) as { items: Record<string, unknown>[] };
    const samp = JSON.parse(readFileSync("public/exam-studio/ccfp-samp-001.json", "utf8")) as { items: Record<string, unknown>[] };
    expect(soo.items).toHaveLength(25);
    expect(samp.items).toHaveLength(25);
    for (const item of soo.items) {
      expect(item.exams).toContain("ccfp");
      expect(item.mode).toBe("discussion");
      expect(item.candidate_tasks).toBeTruthy();
      expect(item.review).toBe("AI-drafted, unreviewed");
    }
    for (const item of samp.items) {
      expect(item.exams).toContain("ccfp");
      expect(item.question_type).toBe("samp");
      expect(Array.isArray(item.expected_answers)).toBe(true);
      expect((item.expected_answers as unknown[]).length).toBeGreaterThan(0);
      expect(item.options).toBeUndefined();
      expect(item.review).toBe("AI-drafted, unreviewed");
    }
  });
});
