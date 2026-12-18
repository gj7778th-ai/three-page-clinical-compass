import { describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { selectExamPool, dropDuplicateScenarios, type Item } from "@/lib/examStudio";
import { packagedAuditPool, readIndexedBank } from "../../scripts/exam-quality-report";

const item = (id: string, extra: Record<string, unknown> = {}) => ({
  id, sid: id, level: "Moderate", ...extra
}) as Item;
const cases = (n: number) => Array.from({ length: n }, (_, i) => ({
  stem: `Independent vignette ${i + 1}`, answer_index: i % 12
}));
const options = Array.from({ length: 12 }, (_, i) => `Option ${i + 1}`);

describe("full exam-bank inventory", () => {
  it("uses all three banks and keeps original progress IDs and marking details", () => {
    const original = item("o", { sid: "ORIGINAL-o" });
    const twin = item("o", { explanation: "Generated marking detail" });
    const main = item("m");
    const college = item("c");
    const selected = selectExamPool("mcq", [original], [twin, main, college]);
    expect(selected.map(row => row.sid)).toEqual(["ORIGINAL-o", "m", "c"]);
    expect(selected[0].generatedSource).toEqual(twin);
    expect(original.generatedSource).toBeUndefined();
  });
  it("uses valid complete EMQ twins as a whole, with original alias", () => {
    const original = item("o", { sid: "ORIGINAL-o", theme: "Renal disease", vignettes: cases(3), options });
    const twin = item("o", { theme: "Renal disease", vignettes: cases(9), options });
    const college = item("c", { theme: "Hepatic disease", vignettes: cases(8), options });
    const selected = selectExamPool("emq", [original], [twin, college]);
    expect(selected.map(row => row.sid)).toEqual(["ORIGINAL-o", "c"]);
    expect(selected[0].vignettes).toEqual(twin.vignettes);
    expect(selected[0].options).toEqual(twin.options);
    expect(original.vignettes).toHaveLength(3);
  });
  it("only hides matching scenarios, not cases with different tasks", () => {
    const scenario = "A patient has come to a general practice clinic for review of persistent symptoms.";
    const base = item("a", { scenario, lead_in: "What is the next test?", options: ["Test 1", "Test 2"] });
    const duplicate = item("copy", { ...base, id: "copy", sid: "copy" });
    const distinct = item("b", { ...base, id: "b", sid: "b", lead_in: "What is the most likely cause?" });
    expect(dropDuplicateScenarios([base, duplicate, distinct]).map(row => row.sid)).toEqual(["a", "b"]);
  });
  it("rejects stale manifest counts and missing chunks rather than underreporting", () => {
    const dir = mkdtempSync(join(tmpdir(), "exam-index-"));
    try {
      const index = join(dir, "index.json");
      const chunk = join(dir, "mcq-001.json");
      writeFileSync(index, JSON.stringify({ formats: { mcq: { count: 1, cases: 1, chunks: 1 } } }));
      expect(() => readIndexedBank(dir, "mcq")).toThrow();
      writeFileSync(chunk, JSON.stringify({ items: [] }));
      expect(() => readIndexedBank(dir, "mcq")).toThrow(/declared 1, found 0/);
      writeFileSync(chunk, JSON.stringify({ items: [item("sample")] }));
      expect(readIndexedBank(dir, "mcq").map(row => row.sid)).toEqual(["sample"]);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
  it("includes the indexed college MCQ and EMQ banks in the audit scope", () => {
    for (const f of ["mcq", "emq"] as const) {
      const college = readIndexedBank("public/exam-studio/college", f);
      expect(college.length).toBeGreaterThan(0);
      const { pool, sourceCounts } = packagedAuditPool(f);
      expect(sourceCounts.college).toBe(college.length);
      expect(pool.length).toBe(sourceCounts.original + sourceCounts.main + sourceCounts.college - sourceCounts.originalTwinsSuppressed);
      expect(pool.some(row => row.sid === college[0].sid)).toBe(true);
    }
  }, 60_000);
});
