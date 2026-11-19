import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { scoreKfp } from "./examBank";

describe("KFP scoring", () => {
  const q = { max: 5, answers: [1, 3, 5, 7] };
  it("full marks when all correct chosen within limit", () => expect(scoreKfp([1, 3, 5, 7], q)).toBe(1));
  it("partial credit", () => expect(scoreKfp([1, 3, 2], q)).toBe(0.5));
  it("over-selection beyond limit scores zero", () => expect(scoreKfp([1, 3, 5, 7, 2, 4], q)).toBe(0));
});

describe("exam units meet per-unit targets", () => {
  const idx = JSON.parse(readFileSync("public/exam/index.json", "utf8"));
  for (const u of idx.units) {
    it(u.id, () => {
      const d = JSON.parse(readFileSync(`public/exam/${u.id}.json`, "utf8"));
      expect(d.kfp.length).toBeGreaterThanOrEqual(4);
      expect(d.mcq.length).toBe(10);
      expect(d.cce.length).toBe(3);
      for (const k of d.kfp) for (const q of k.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(10);
        expect(q.answers.length).toBeLessThanOrEqual(q.max);
      }
    });
  }
  it("every file is indexed", () => {
    const files = readdirSync("public/exam").filter((f) => f !== "index.json");
    expect(files.length).toBe(idx.units.length);
  });
});
