import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ConditionSheet } from "./conditionSheets";

const sheet: ConditionSheet = JSON.parse(readFileSync("src/data/cond/0144.json", "utf8"));
const catalogue = JSON.parse(readFileSync("src/data/conditions.json", "utf8")) as { n: number; t: string; sys: string }[];

describe("C144 condition integrity", () => {
  it("preserves the catalogue number and condition identity", () => {
    expect(catalogue.find((entry) => entry.n === sheet.n)).toMatchObject({ n: 144, t: sheet.title, sys: sheet.system });
    expect(sheet.title).toBe("Acute Pericarditis");
  });
  it("includes three valid condition MCQs", () => {
    expect(sheet.questions).toHaveLength(3);
    for (const question of sheet.questions ?? []) {
      expect(question.options).toHaveLength(4);
      expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
      expect(new Set(question.options).size).toBe(4);
    }
  });
  it("retains the short-note definition in the detailed notes", () => {
    expect(sheet.long.definition).toBe(sheet.short.summary);
  });
});