import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXAM_MODULES } from "@/lib/examModules";
import type { SummaryDoc } from "@/components/SheetSummary";

const index = JSON.parse(readFileSync("public/summaries/exam/index.json", "utf8")) as string[];
const audit = JSON.parse(readFileSync("docs/audits/exam-summaries-20261231.json", "utf8")) as { skipped: Record<string, string> };
const text = (d: SummaryDoc) => d.parts.flatMap(p => p.sections.flatMap(s => s.blocks.flatMap(b => [b.h ?? "", ...b.items]))).join("\n");

describe("examination chapter summaries", () => {
  it("covers every examination chapter except the two recorded exceptions", () => {
    const missing = EXAM_MODULES.map(m => m.slug).filter(s => !index.includes(s));
    expect(missing.sort()).toEqual(Object.keys(audit.skipped).sort());
    expect(index).toHaveLength(64);
  });
  it("gives each summary three parts with numbered sections and no leftovers from the uploaded pages", () => {
    for (const slug of index) {
      expect(existsSync(`public/summaries/exam/${slug}.json`)).toBe(true);
      const d = JSON.parse(readFileSync(`public/summaries/exam/${slug}.json`, "utf8")) as SummaryDoc;
      expect(d.parts, slug).toHaveLength(3);
      expect(d.parts.every(p => p.sections.length > 0 && p.title.length > 3), slug).toBe(true);
      const t = text(d);
      expect(t, slug).not.toMatch(/&amp;|Book \d+$|CC BY|No reliably matched|companion source|\(cont\.\)|Source export/m);
      expect(t, slug).not.toMatch(/\b(Panadol|Nurofen|Ventolin|Voltaren|Endone|Lyrica)\b/);
    }
  });
});
