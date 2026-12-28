import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildRows } from "@/components/Step11Matrix";
import { splitDdx } from "@/lib/ddxTiers";

const sheet = JSON.parse(readFileSync("src/data/pres/0845.json", "utf8"));
type Row = Record<string, string>;
const byCondition = (rows: Row[], condition: string): Row => {
  const row = rows.find((r) => r["condition"] === condition);
  if (!row) throw new Error(`Row not found: ${condition}`);
  return row;
};

describe("Step 11 source-checked shingles batch", () => {
  it("retains the AI-drafted, unreviewed status", () => {
    expect(sheet.review).toBe("AI-drafted, unreviewed");
    expect(sheet.aiDrafted).toContain("template");
    expect(sheet.aiDrafted).toContain("conditionMgmt");
  });

  it("completes the HZO red-flag diagnostic row", () => {
    const row = byCondition(sheet.template.ddxRows, "Herpes Zoster Ophthalmicus");
    expect(row).toBeDefined();
    for (const field of ["features", "discriminator", "tests", "expected", "management", "disposition"]) {
      expect(row[field], field).toBeTruthy();
    }
    expect(row["management"]).toContain("1 g orally every 8 hours for 7 days");
    expect(row["disposition"]).toContain("Same-day");
  });

  it("keeps Coxsackievirus as an explicitly labelled alias without removing the original row", () => {
    const row = byCondition(sheet.template.ddxRows, "Coxsackievirus");
    expect(row).toBeDefined();
    expect(row["aliasOf"]).toBe("Hand, foot and mouth disease");
    expect(byCondition(sheet.template.ddxRows, "Hand, foot and mouth disease")).toBeDefined();
    for (const field of ["features", "discriminator", "tests", "expected", "management", "disposition"]) {
      expect(row[field], field).toBeTruthy();
    }
    expect(row["management"]).toContain("Do not give aspirin");
    expect(row["management"]).toContain("no specific antiviral");
  });

  it("adds sourced structured treatment details for both entries", () => {
    for (const condition of ["Herpes Zoster Ophthalmicus", "Coxsackievirus"]) {
      const row = byCondition(sheet.conditionMgmt, condition);
      expect(row).toBeDefined();
      for (const field of ["initialManagement", "medication", "medicines", "sideEffects", "contraindications", "monitoring", "managementSource"]) {
        expect(row[field], `${condition}: ${field}`).toBeTruthy();
      }
      expect(row["managementSource"]).toContain("https://");
      expect(row["managementSource"]).toContain("clinician review required");
    }
  });

  it("does not add an unsupported numeric paediatric analgesic dose", () => {
    const row = byCondition(sheet.conditionMgmt, "Coxsackievirus");
    expect(row["medicines"]).toContain("No numeric paediatric dose");
  });

  it("maps monitoring notes into the Step 11 treatment detail and displays alias labels", () => {
    const master = readFileSync("src/lib/masterTemplate.ts", "utf8");
    const matrix = readFileSync("src/components/Step11Matrix.tsx", "utf8");
    expect(master).toContain("c.monitoring");
    expect(matrix).toContain("Contextual alias in this differential");
  });
});
