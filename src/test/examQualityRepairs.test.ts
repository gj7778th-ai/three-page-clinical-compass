import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { withEmqStems, type EmqStems } from "@/lib/originalStudio";
import { stampsAsViva } from "@/components/studio/OriginalStation";
import { FORMATS, dropDuplicateScenarios } from "@/lib/examStudio";
import { auditItem } from "@/lib/examReviewFlags";
import { packagedPool } from "../../scripts/exam-quality-report";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
type Row = Record<string, unknown>;

describe("Exam Studio structural repairs (15 Dec 2026)", () => {
  it("lays repaired EMQ case wording over the original row without touching keys", () => {
    const row = { id: "X", vignettes: [{ stem: "Case.", answerIndex: 2 }, { stem: "Case.", answerIndex: 5 }] };
    const out = withEmqStems(row, { stems: { "1": "Case. Later stage." } })["vignettes"] as Row[];
    expect(out[0]).toEqual({ stem: "Case.", answerIndex: 2 });
    expect(out[1]).toEqual({ stem: "Case. Later stage.", original_stem: "Case.", answerIndex: 5 });
    expect(withEmqStems(row)).toBe(row);
  });
  it("gives every original EMQ set distinct cases that keep the original wording", () => {
    const stems: EmqStems = read("exam-bank/exam-studio/emq-original-rewrite.json");
    const rows: Row[] = read("exam-bank/studio-original/emq.json");
    expect(Object.keys(stems).length).toBe(10);
    for (const row of rows) {
      const before = row["vignettes"] as Row[]; const after = withEmqStems(row, stems[String(row["id"])])["vignettes"] as Row[];
      expect(new Set(after.map((v) => v["stem"])).size).toBe(after.length);
      after.forEach((v, i) => { expect(String(v["stem"]).startsWith(String(before[i]!["stem"]))).toBe(true); expect(v["answerIndex"]).toBe(before[i]!["answerIndex"]); });
    }
  });
  it("asks every original multiple-choice StAMPS row as three authored viva questions", () => {
    const rw: Record<string, { scenario: string; tasks: string[] }> = read("exam-bank/exam-studio/stamps-original-rewrite.json");
    for (const row of read("exam-bank/studio-original/stamps.json") as Row[]) {
      if (!Array.isArray(row["parts"]) || !row["parts"].length) continue;
      const o = rw[String(row["id"])];
      expect(o, String(row["id"])).toBeDefined();
      expect(o!.scenario.startsWith("You are a rural GP")).toBe(true);
      const viva = stampsAsViva({ ...row, rewriteTasks: o!.tasks });
      expect(viva?.authored).toBe(true); expect(viva?.tasks).toHaveLength(3);
      expect(viva?.checklist).toHaveLength((row["parts"] as unknown[]).length);
    }
  });
  it("stores only questions as StAMPS tasks and no reading-time sentence in the case", () => {
    for (const f of readdirSync("exam-bank/exam-studio").filter((x) => /^stamps-\d+\.json$/.test(x))) for (const it of read(`exam-bank/exam-studio/${f}`).items as Row[]) {
      const tasks = (it["tasks"] as string[] | undefined) ?? [];
      if (tasks.some((t) => /^\s*Q[1-3][.:]\s/.test(t))) expect(tasks, String(it["sid"])).toHaveLength(3);
      expect(/minutes to read|reading time/i.test(String(it["scenario"])), String(it["sid"])).toBe(false);
    }
  });
  it("leaves no packaged item structurally broken", () => {
    const broken: string[] = [];
    for (const { id: f } of FORMATS) for (const it of dropDuplicateScenarios(packagedPool(f))) {
      const s = auditItem(f, it).filter((x) => x.severity === "structural");
      if (s.length) broken.push(`${it.sid}: ${s.map((x) => x.code).join(",")}`);
    }
    expect(broken).toEqual([]);
  }, 60_000);
});
