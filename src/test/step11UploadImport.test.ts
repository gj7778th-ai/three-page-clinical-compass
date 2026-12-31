import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decide, doseCore, pairs, parseCsv } from "../../scripts/import-step11-upload";
import type { Presentation } from "@/lib/presentations";

const audit = JSON.parse(readFileSync("docs/audits/step11-upload-import-20261231.json", "utf8")) as { totals: { rowsFilled: number; cellsFilled: number }; sheets: Record<string, { path: string; preSha256: string; ops: { at: number; length: number; original: string }[]; added: { condition: string; rowKey: string; medication: string; dose: string }[] }> };
const safetyAudit = JSON.parse(readFileSync("docs/audits/step11-upload-safety-20261231.json", "utf8")) as { sheets: Record<string, { ops: { at: number; length: number; original: string }[] }> };
const beforeSafety = (n: string, text: string) => {
  for (const op of [...(safetyAudit.sheets[n]?.ops ?? [])].reverse()) text = text.slice(0, op.at) + op.original + text.slice(op.at + op.length);
  return text;
};

describe("Step 11 upload import, 31 December", () => {
  it("reads quoted cells with commas", () => {
    const rows = parseCsv('\uFEFFSource number,Row,Condition,Column,Added text,Provenance\n0505,1,A,Adult dose,"1 g, maximum 4 g/day",x\n');
    expect(pairs(rows)[0]).toMatchObject({ number: 505, dose: "1 g, maximum 4 g/day" });
    expect(doseCore("1 g orally every 4–6 hours, maximum 4 g/day in adults")).toBe("1 g orally every 4-6 hours, maximum 4 g/day");
  });
  it("keeps every original byte: each sheet reverses to its recorded starting hash", () => {
    for (const [n, s] of Object.entries(audit.sheets)) {
      let text = beforeSafety(n, readFileSync(s.path, "utf8"));
      for (const op of [...s.ops].reverse()) text = text.slice(0, op.at) + op.original + text.slice(op.at + op.length);
      expect(createHash("sha256").update(text).digest("hex")).toBe(s.preSha256);
    }
  });
  it("adds one medicine entry per exact row and nothing to a row that is already filled", () => {
    let rows = 0;
    for (const [n, s] of Object.entries(audit.sheets)) {
      const p = { ...JSON.parse(readFileSync(s.path, "utf8")), number: Number(n) } as Presentation;
      for (const a of s.added) {
        rows++;
        const mine = (p.conditionMgmt ?? []).filter(c => c.rowKey === a.rowKey);
        expect(mine).toHaveLength(1);
        expect(mine[0]).toMatchObject({ medication: a.medication, medicines: a.dose });
        // A second run must refuse the same row: its medicine cells are no longer empty.
        expect(decide(p, { number: Number(n), condition: a.condition, medication: a.medication, dose: a.dose })).toHaveProperty("skip");
      }
    }
    expect(rows).toBe(audit.totals.rowsFilled);
    expect(audit.totals.cellsFilled).toBe(rows * 2);
  });
  it("refuses a dose that is not in the row's own management wording", () => {
    const [n, s] = Object.entries(audit.sheets)[0]!;
    let text = beforeSafety(n, readFileSync(s.path, "utf8"));
    for (const op of [...s.ops].reverse()) text = text.slice(0, op.at) + op.original + text.slice(op.at + op.length);
    const p = { ...JSON.parse(text), number: Number(n) } as Presentation, a = s.added[0]!;
    expect(decide(p, { number: Number(n), condition: a.condition, medication: a.medication, dose: a.dose })).toEqual({ rowKey: a.rowKey });
    expect(decide(p, { number: Number(n), condition: a.condition, medication: a.medication, dose: "2 g orally every hour" })).toEqual({ skip: "medicine and dose not found word for word in this row's own management" });
  });
});
