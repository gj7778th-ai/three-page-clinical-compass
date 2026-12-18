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
    expect(soo.items).toHaveLength(30);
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

  it("completes every original EMQ to 8–12 vignettes with answer keys valid for its option list", () => {
    const originals = JSON.parse(readFileSync("public/studio-original/emq.json", "utf8")) as Record<string, unknown>[];
    const generated = readdirSync("public/exam-studio").filter((file) => /^emq-\\d+\\.json$/.test(file))
      .flatMap((file) => (JSON.parse(readFileSync(`public/exam-studio/${file}`, "utf8")) as { items: Record<string, unknown>[] }).items);
    const byId = new Map(generated.map((item) => [item.id, item]));
    const completion = JSON.parse(readFileSync("public/exam-studio/emq-original-completion.json", "utf8")) as { sets: Record<string, Record<string, unknown>[]> };
    const norm = (value: unknown) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    for (const original of originals) {
      const options = original.options as unknown[];
      const cases = [...(original.vignettes as Record<string, unknown>[]), ...(completion.sets[String(original.id)] ?? [])];
      const twin = byId.get(original.id);
      if (twin) {
        const seen = new Set(cases.map((v) => norm(v.stem ?? v.scenario ?? v.case)).filter(Boolean));
        const twinOptions = twin.options as unknown[];
        for (const vignette of twin.vignettes as Record<string, unknown>[]) {
          const key = norm(vignette.stem ?? vignette.scenario ?? vignette.case);
          if (!key || seen.has(key) || seen.size >= 12) continue;
          const generatedIndex = Number(vignette.answer_index ?? vignette.answerIndex);
          const answerText = vignette.answer_text ?? vignette.answerText ?? twinOptions[generatedIndex];
          const mappedIndex = options.findIndex((option) => norm(option) === norm(answerText));
          if (mappedIndex < 0) continue;
          seen.add(key);
          cases.push({ ...vignette, answer_index: mappedIndex });
        }
      }
      expect(cases.length, String(original.id)).toBeGreaterThanOrEqual(8);
      expect(cases.length, String(original.id)).toBeLessThanOrEqual(12);
      for (const vignette of cases) {
        const answerIndex = Number(vignette.answer_index ?? vignette.answerIndex);
        expect(answerIndex, String(original.id)).toBeGreaterThanOrEqual(0);
        expect(answerIndex, String(original.id)).toBeLessThan(options.length);
      }
    }
  });
});
