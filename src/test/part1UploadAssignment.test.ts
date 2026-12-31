import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { SummaryDoc } from "@/components/SheetSummary";

type Op = { at: number; length: number; original: string };
type Change = { rowKey: string; condition: string; medication: string; field: "sideEffects" | "contraindications"; value: string };
const audit = JSON.parse(readFileSync("docs/audits/step11-upload-safety-20261231.json", "utf8")) as { totals: { rows: number; cells: number; sheets: number }; sheets: Record<string, { path: string; preSha256: string; ops: Op[]; changes: Change[] }> };
const assignment = JSON.parse(readFileSync("docs/audits/presentation-summary-assignment-20261231.json", "utf8")) as { assigned: Record<string, { display: number }>; held: Record<string, unknown>; missingSheets: { number: number }[] };
const numbers = JSON.parse(readFileSync("src/data/presentation-numbers.json", "utf8")) as Record<string, number>;
const index = JSON.parse(readFileSync("public/summaries/pres/index.json", "utf8")) as number[];
const sourcePath = (n: number) => ["pres", "cardio"].map(folder => `src/data/${folder}/${String(n).padStart(4, "0")}.json`).find(existsSync)!;

describe("Part 1 upload gap fills and assignments", () => {
  it("adds 44 safety cells to 22 exactly matched rows without changing any prior byte", () => {
    expect(audit.totals).toEqual({ rows: 22, cells: 44, sheets: 10 });
    for (const sheet of Object.values(audit.sheets)) {
      let before = readFileSync(sheet.path, "utf8");
      for (const op of [...sheet.ops].reverse()) {
        expect(op.original).toBe("");
        before = before.slice(0, op.at) + op.original + before.slice(op.at + op.length);
      }
      expect(createHash("sha256").update(before).digest("hex")).toBe(sheet.preSha256);
      const old = JSON.parse(before) as { conditionMgmt: Record<string, string>[] };
      const current = JSON.parse(readFileSync(sheet.path, "utf8")) as { conditionMgmt: Record<string, string>[]; drugs: Record<string, string>[] };
      expect(current.conditionMgmt).toHaveLength(old.conditionMgmt.length);
      for (const change of sheet.changes) {
        const row = current.conditionMgmt.filter(r => r["rowKey"] === change.rowKey);
        expect(row).toHaveLength(1);
        expect(row[0]?.[change.field]).toBe(change.value);
        expect(old.conditionMgmt.find(r => r["rowKey"] === change.rowKey)?.[change.field]).toBe("");
        const medicine = current.drugs.filter(d => d["drug"]?.toLowerCase().trim() === change.medication.toLowerCase().trim());
        expect(medicine).toHaveLength(1);
        expect(medicine[0]?.[change.field]).toBe(change.value);
      }
    }
  });

  it("assigns summaries by persisted catalogue IDs, never by title keywords or a bare P number", () => {
    expect(new Set(index).size).toBe(index.length);
    expect(index.sort((a, b) => a - b)).toEqual(Object.keys(assignment.assigned).map(Number).sort((a, b) => a - b));
    for (const n of index) {
      const summary = JSON.parse(readFileSync(`public/summaries/pres/${n}.json`, "utf8")) as SummaryDoc & { number: number; display: number; provenance: { sourceSha256: string } };
      const source = readFileSync(sourcePath(n), "utf8");
      const sheet = JSON.parse(source) as { presentation: string; triage: { call000: string[] }; safetyNet: string[] };
      expect(summary.number).toBe(n);
      expect(summary.display).toBe(numbers[String(n)]);
      expect(summary.title).toBe(sheet.presentation);
      expect(summary.provenance.sourceSha256).toBe(createHash("sha256").update(source).digest("hex"));
      expect(summary.parts).toHaveLength(3);
      expect(summary.parts.every(p => p.sections.length > 0)).toBe(true);
      const first = summary.parts[0]?.sections.find(s => s.no === "1A");
      if (first) for (const action of sheet.triage.call000) expect(first.blocks.flatMap(b => b.items)).toContain(action);
      const safety = summary.parts[2]?.sections.find(s => s.no === "17");
      if (safety) for (const action of sheet.safetyNet) expect(safety.blocks.flatMap(b => b.items)).toContain(action);
      const text = summary.parts.flatMap(p => p.sections.flatMap(s => s.blocks.flatMap(b => b.items))).join("\n");
      expect(text).not.toMatch(/Editorial source extract|full.source medication tables|companion source/);
    }
    for (const n of Object.keys(assignment.held).map(Number)) expect(index).not.toContain(n);
    for (const { number } of assignment.missingSheets) expect(index).not.toContain(number);
    expect(index.length + Object.keys(assignment.held).length + assignment.missingSheets.length).toBe(2388);
  });
});