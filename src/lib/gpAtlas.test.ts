import { describe, it, expect } from "vitest";
import catalogue from "@/data/catalogue.json";
import { gpDomainRows, familyPattern, adminWorkbook } from "./gpAtlas";

describe("GP Atlas templates", () => {
  it("chest pain presentation gets 18 rows with focused cardiovascular rows", () => {
    const cp = (catalogue as { n: number; t: string }[]).find((c) => /chest pain/i.test(c.t))!;
    const rows = gpDomainRows(cp.n);
    expect(rows).toHaveLength(18);
    expect(rows.find((r) => r.domain === "Medication safety")?.ask).toMatch(/anticoagulants/i);
    expect(familyPattern(cp.t)?.name).toBe("Chest pain");
  });
  it("certificate request gets the certificates workbook with 7 steps", () => {
    const w = adminWorkbook("I need a medical certificate for work");
    expect(w.group).toBe("Certificates and documentation");
    expect(w.steps).toHaveLength(7);
  });
});
