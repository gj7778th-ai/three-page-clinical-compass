import { describe, expect, it } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const catalogue: { n: number; t: string; sys: string }[] = read("src/data/conditions.json");
const byN = new Map(catalogue.map((c) => [c.n, c]));
const reconcile: { title: string; action: string; n?: number; record?: string; into?: string }[] = read("scripts/specialty-conditions/reconcile.json");
const numbers: Record<string, number> = read("scripts/specialty-conditions/numbers.json");
const sheetPath = (n: number) => `src/data/cond/${String(n).padStart(4, "0")}.json`;
const specialty = readdirSync("src/data/cond").map((f) => read(`src/data/cond/${f}`)).filter((s) => s.specialtyBatch);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

describe("Part 5 specialty monographs", () => {
  it("accounts for all 268 source topics exactly once", () => {
    expect(reconcile).toHaveLength(268);
    expect(new Set(reconcile.map((r) => r.title)).size).toBe(268);
    const count = (a: string) => reconcile.filter((r) => r.action === a).length;
    expect({ link: count("link"), done: count("done"), merge: count("merge"), fill: count("fill"), new: count("new") })
      .toEqual({ link: 81, done: 20, merge: 3, fill: 15, new: 149 });
  });
  it("every topic resolves to a monograph that can be opened", () => {
    const resolve = (r: (typeof reconcile)[number]): number | undefined => {
      if (r.action === "link" || r.action === "fill") return r.n;
      if (r.action === "new") return numbers[r.title];
      if (r.action === "done") return /^C\d+$/.test(r.record!) ? Number(r.record!.slice(1)) : numbers[r.record!];
      return resolve(reconcile.find((x) => x.title === r.into)!);
    };
    for (const r of reconcile) {
      const n = resolve(r);
      expect(n, r.title).toBeTypeOf("number");
      expect(byN.has(n!), `${r.title} -> C${n} in catalogue`).toBe(true);
      expect(existsSync(sheetPath(n!)), `${r.title} -> C${n} sheet`).toBe(true);
    }
  });
  it("keeps every sheet in the catalogue and retires C4753 without reuse", () => {
    for (const f of readdirSync("src/data/cond")) expect(byN.has(Number(f.slice(0, -5))), f).toBe(true);
    expect(byN.has(4753)).toBe(false);
    expect(existsSync(sheetPath(4753))).toBe(false);
    expect(new Set(catalogue.map((c) => c.n)).size).toBe(catalogue.length);
  });
  it("has no duplicate title within a specialty chapter", () => {
    const seen = new Set<string>();
    for (const c of catalogue.filter((c) => c.n > 4658)) {
      const k = `${c.sys}|${norm(c.t)}`;
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
    }
  });
  it("specialty sheets are complete, flagged for review and free of filler", () => {
    expect(specialty.length).toBeGreaterThanOrEqual(185);
    const filler = /Condition-specific treatment review|Agent-specific\.|Interpret in (?:clinical )?context|Review routine and relevant risk-based immunisation|\bTODO\b|\bTBD\b/;
    for (const s of specialty) {
      const text = JSON.stringify(s);
      expect(filler.test(text), `C${s.n} filler`).toBe(false);
      expect(s.review).toBe("AI-drafted, unreviewed");
      expect(s.sourceCheck).toMatch(/Not clinician approved/);
      expect(s.title).toBe(byN.get(s.n)!.t);
      expect(s.long.references.length).toBeGreaterThanOrEqual(2);
      expect(s.long.differentials.length).toBeGreaterThanOrEqual(4);
      expect(s.questions.length).toBeGreaterThanOrEqual(1);
      for (const q of s.questions) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(40);
      }
    }
  });
  it("states a medicine dose only where a read source is named", () => {
    const dose = /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|micrograms?|g\/kg|mg\/kg|mL|ml|units?|IU)\b/;
    for (const s of specialty) for (const d of s.long.drugs) {
      if (dose.test(d.dose)) expect(d.dose, `C${s.n} ${d.drug}`).toMatch(/as stated by: /);
    }
  });
  it("new-standard sheets carry opening questions, five-option case questions and GP domains", () => {
    const strict = specialty.filter((s) => s.openingQuestions);
    expect(strict.length).toBeGreaterThanOrEqual(164);
    for (const s of strict) {
      expect(s.openingQuestions.length).toBeGreaterThanOrEqual(3);
      expect(s.questions).toHaveLength(2);
      for (const q of s.questions) expect(q.options).toHaveLength(5);
      expect(s.long.gpDomains.populationHealth.length).toBeGreaterThanOrEqual(1);
    }
  });
  it("keeps condition text out of anything the browser bundles", () => {
    const manifest = read("src/data/sheet-manifest.json").conditions as Record<string, string>;
    for (const s of specialty) expect(manifest[String(s.n)], `C${s.n}`).toMatch(/^hidden:/);
    expect(existsSync("public/data/cond")).toBe(false);
  });
});
