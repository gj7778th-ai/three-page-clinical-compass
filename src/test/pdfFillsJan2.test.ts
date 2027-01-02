import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { applyPdfFills, type PdfFills, type Presentation } from "@/lib/presentations";

const raw = (n: number) => ({ ...JSON.parse(readFileSync(`src/data/pres/${String(n).padStart(4, "0")}.json`, "utf8")), number: n }) as Presentation;
describe("Part 1 PDF fills, 2 Jan 2027", () => {
  it("fills exactly 25 empty medicine cells on 15 sheets with the extracted wording", () => {
    const index = JSON.parse(readFileSync("public/data/presentation-fills/index.json", "utf8")) as number[];
    expect(index).toHaveLength(15);
    let cells = 0;
    for (const n of index) {
      const o = JSON.parse(readFileSync(`public/data/presentation-fills/${n}.json`, "utf8")) as PdfFills;
      const p = raw(n), filled = applyPdfFills(p, o);
      for (const r of o.drugFills) {
        const before = p.drugs?.[r.index] as unknown as Record<string, unknown>;
        const after = filled.drugs?.[r.index] as unknown as Record<string, unknown>;
        expect(before["drug"]).toBe(r.drug);
        for (const [field, text] of Object.entries(r.fields)) {
          expect(before[field] ?? "").toMatch(/^(?:\s*|—|-|n\/?a|not applicable|none|nil)$/i);
          expect(after[field]).toBe(text); cells += 1;
        }
        expect(after["dose"]).toBe(before["dose"]);
      }
      expect(filled.template).toEqual(p.template);
    }
    expect(cells).toBe(25);
  });
  it("never overwrites a filled cell or a different medicine row", () => {
    const n = 866, o = JSON.parse(readFileSync(`public/data/presentation-fills/${n}.json`, "utf8")) as PdfFills;
    const p = raw(n); const r = o.drugFills[0]!;
    p.drugs![r.index]!.monitoring = "Owner's current monitoring advice";
    expect(applyPdfFills(p, o).drugs![r.index]!.monitoring).toBe("Owner's current monitoring advice");
    p.drugs![r.index]!.drug = "A different medicine";
    p.drugs![r.index]!.monitoring = "";
    expect(applyPdfFills(p, o).drugs![r.index]!.monitoring).toBe("");
    expect(applyPdfFills({ ...p, number: 1 }, o).drugs![r.index]!.monitoring).toBe("");
  });
  it("holds medicines the three-page edition names without doses, instead of inventing them", () => {
    const audit = JSON.parse(readFileSync("docs/audits/part1-pdf-fills-20270102.json", "utf8")) as { sourceLimitations: string; held: { reason: string }[] };
    expect(audit.sourceLimitations).toContain("refer to full-source medication tables for doses");
    expect(audit.held.length).toBeGreaterThan(0);
    expect(audit.held.some((x) => x.reason.includes("no dose/indication"))).toBe(true);
  });
  it("has 303 matching Type B/C topic articles with 1334 additional action and follow-up paragraphs", () => {
    const ids = JSON.parse(readFileSync("public/data/pdf-articles/index.json", "utf8")) as number[];
    const numbers = JSON.parse(readFileSync("src/data/presentation-numbers.json", "utf8")) as Record<string, number>;
    expect(ids).toHaveLength(303);
    let paragraphs = 0;
    for (const n of ids) {
      const d = JSON.parse(readFileSync(`public/data/pdf-articles/${n}.json`, "utf8")) as { number: number; display: number; sections: { items: string[] }[] };
      expect(d.number).toBe(n); expect(d.display).toBe(numbers[String(n)]);
      paragraphs += d.sections.reduce((sum, x) => sum + x.items.length, 0);
    }
    expect(paragraphs).toBe(1334);
  });
});
