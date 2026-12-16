import { describe, expect, it } from "vitest";
import { atlasCoverage, buildCoverage, conditionCoverage, filterCoverage, type CoverageRow } from "@/lib/atlasCoverage";
import conditionsList from "@/data/conditions.json";

const records: Omit<CoverageRow, "available">[] = [
  { id: 1339, label: "P1339", title: "Living and deceased donation", chapter: "Organ donation", kind: "presentations" },
  { id: 2864, label: "P135", title: "Lost weight and appetite", chapter: "Digestive System", kind: "presentations" },
];
const rows = buildCoverage(records, { presentations: { "2864": "/data/pres/2864.json" }, conditions: {} });

describe("deterministic atlas coverage", () => {
  it("counts only packaged catalogue sheets as available", () => {
    expect(rows.map((row) => row.available)).toEqual([false, true]);
  });
  it("preserves display numbers separately from catalogue IDs", () => {
    expect(filterCoverage(rows, "P135", "all", "all").map((row) => row.id)).toEqual([2864]);
    expect(filterCoverage(rows, "2864", "all", "all").map((row) => row.label)).toEqual(["P135"]);
    const extended = [...rows, { ...rows[0], id: 700, label: "P1350", title: "Other", chapter: "Other", kind: "presentations" as const, available: true }];
    expect(filterCoverage(extended, "P135", "all", "all").map((row) => row.id)).toEqual([2864]);
  });
  it("combines title, chapter and missing status without duplicating records", () => {
    expect(filterCoverage(rows, "  DONATION ", "Organ donation", "missing").map((row) => row.id)).toEqual([1339]);
    expect(filterCoverage(rows, "donation", "Digestive System", "all")).toEqual([]);
  });
  it("has unique canonical records within each catalogue", () => {
    const keys = [...atlasCoverage, ...conditionCoverage(conditionsList)].map((row) => `${row.kind}:${row.id}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});