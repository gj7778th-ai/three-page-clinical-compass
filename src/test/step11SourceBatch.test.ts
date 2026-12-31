import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { redesignFor } from "@/lib/masterTemplate";
import { buildRows } from "@/components/Step11Matrix";
import { splitDdx } from "@/lib/ddxTiers";
import { completeDiagnosticRows, finishDiagnosticRows, mergeManagement } from "@/lib/mergedManagement";
import { emptyDiagnosticColumns } from "@/lib/managementCoverage";
import type { Presentation } from "@/lib/presentations";

describe("small sourced Step 11 batch, 30 December", () => {
  const text = readFileSync("src/data/pres/3053.json", "utf8");
  const p = { ...JSON.parse(text), number: 3053 } as Presentation;
  const audit = JSON.parse(readFileSync("docs/audits/step11-source-batch-20261230.json", "utf8"));
  it("preserves every original byte through reversible append operations", () => {
    // Later batches appended after this one: undo them first, newest first, checking each recorded starting hash.
    const later = JSON.parse(readFileSync("docs/audits/step11-source-batch-20261231.json", "utf8"));
    let original = text;
    for (const op of [...later.preservation.ops].reverse()) original = original.slice(0, op.at) + op.original + original.slice(op.at + op.length);
    expect(createHash("sha256").update(original).digest("hex")).toBe(later.preservation.preSha256);
    for (const op of [...audit.preservation.ops].reverse()) original = original.slice(0, op.at) + op.original + original.slice(op.at + op.length);
    expect(createHash("sha256").update(original).digest("hex")).toBe(audit.preservation.preSha256);
  });
  const r = redesignFor(p)!;
  const rows = mergeManagement(finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] }, splitDdx)), p), r.treatment).rows;
  for (const condition of ["Fabry disease", "Pompe disease"]) {
    it(`fills only the four verified gaps on the independent ${condition} row`, () => {
      const row = rows.find(x => x.condition === condition)!;
      expect(emptyDiagnosticColumns(row)).not.toEqual(expect.arrayContaining(["discriminator", "tests", "expected", "management"]));
      expect(row.discriminator?.length).toBeGreaterThan(30);
      expect(row.tests?.length).toBeGreaterThan(30);
      expect(row.expected?.length).toBeGreaterThan(30);
      expect(row.treatments?.some(t => t.note?.includes("specialist"))).toBe(true);
      expect(row.treatments?.flatMap(t => t.rows).some(x => x.drug || x.dose)).toBe(false);
      const change = audit.changes.find((x: { condition: string }) => x.condition === condition);
      expect(change.sources).toHaveLength(3);
      expect(change.sources.every((s: { accessed: string; url: string }) => s.accessed === "2026-12-30" && s.url.startsWith("https://"))).toBe(true);
    });
  }
  it("fills the cardiac amyloidosis row by its own row identity, 31 December", () => {
    const row = rows.find(x => x.rowKey === "cardiac amyloidosis or treatable storage disease#1")!;
    expect(emptyDiagnosticColumns(row)).toEqual([]);
    expect(row.discriminator).toContain("carpal tunnel");
    expect(row.expected).toContain("bone scintigraphy");
    expect(row.treatments?.some(t => t.note?.includes("urgent haematology review"))).toBe(true);
    expect(row.treatments?.flatMap(t => t.rows).some(x => x.drug || x.dose)).toBe(false);
  });
  it("does not turn specialist-directed treatment into no medicine indicated", () => {
    expect(p.conditionMgmt?.filter(x => x.condition === "Fabry disease" || x.condition === "Pompe disease").every(x => !x.medication && !x.medicines)).toBe(true);
  });
});