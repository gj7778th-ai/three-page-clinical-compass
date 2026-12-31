import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { SummaryDoc } from "@/components/SheetSummary";

const audit = JSON.parse(readFileSync("docs/audits/teleconsultation-revisions-20261231.json", "utf8")) as { assignments: { number: number; display: number; title: string; sourceSha256: string; rules: string[] }[] };
const index = JSON.parse(readFileSync("public/summaries/teleconsult/index.json", "utf8")) as number[];
const numbers = JSON.parse(readFileSync("src/data/presentation-numbers.json", "utf8")) as Record<string, number>;

describe("Revised teleconsultation professional-practice additions", () => {
  it("matches the 26 upload catalogue identities without replacing an original sheet", () => {
    expect(index).toHaveLength(26);
    expect(index).toEqual([...Array.from({ length: 25 }, (_, i) => 2613 + i), 3121]);
    for (const entry of audit.assignments) {
      const source = readFileSync(`src/data/pres/${entry.number}.json`, "utf8");
      const p = JSON.parse(source) as { presentation: string };
      expect(createHash("sha256").update(source).digest("hex")).toBe(entry.sourceSha256);
      expect(entry.display).toBe(numbers[String(entry.number)]);
      expect(entry.title).toBe(p.presentation);
      const doc = JSON.parse(readFileSync(`public/summaries/teleconsult/${entry.number}.json`, "utf8")) as SummaryDoc & { number: number };
      expect(doc.number).toBe(entry.number);
      expect(doc.parts).toHaveLength(3);
      expect(doc.sources?.[0]?.url).toBe("https://www.medicalboard.gov.au/Codes-Guidelines-Policies/Telehealth-consultations-with-patients");
      expect(doc.parts.every(part => part.sections.every(section => section.blocks.some(block => block.items.length > 0)))).toBe(true);
    }
  });
  it("preserves the limited prescribing exception and does not invent billing dates or medication doses", () => {
    const doc = JSON.parse(readFileSync("public/summaries/teleconsult/2616.json", "utf8")) as SummaryDoc;
    const text = doc.parts.flatMap(part => part.sections.flatMap(section => section.blocks.flatMap(block => block.items))).join("\n");
    expect(text).toContain("never had a real-time direct consultation");
    expect(text).toContain("limited circumstances for the usual practitioner");
    expect(text).toContain("jurisdictions of both practitioner and patient");
    expect(text).not.toMatch(/30 June 2027|30 June 2029|80\/20|30\/20|\d+\s*(?:mg|micrograms)/);
    const billing = JSON.parse(readFileSync("public/summaries/teleconsult/2617.json", "utf8")) as SummaryDoc;
    expect(JSON.stringify(billing)).toContain("do not establish item eligibility, current exemptions or rebate amounts");
  });
});