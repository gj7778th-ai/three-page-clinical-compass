import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { clinicalMeaning, emptyColumns, effectiveChestHistory } from "./chestPainFormatting";
import { genericName, missingFromReference } from "./masterTemplate";
import { classifyClinical } from "./clinicalHighlight";

describe("chest pain reference rules", () => {
  it("removes If yes without removing the diagnostic meaning", () => {
    expect(clinicalMeaning("If yes → Acute coronary syndrome; urgent assessment")).toBe("Acute coronary syndrome; urgent assessment");
    expect(clinicalMeaning("Yes - pleuritic pain, tachypnoea, DVT risk factors")).toBe("pleuritic pain, tachypnoea, DVT risk factors");
  });
  it("retains clinical conditional statements inside the explanation", () => {
    expect(clinicalMeaning("Assess hypotension; if yes, withhold nitrate")).toBe("Assess hypotension; if yes, withhold nitrate");
  });
  it("hides only columns empty across every data row", () => {
    expect(emptyColumns([["Finding", "", "0"], ["Other finding", " ", "15"]], 3)).toEqual([1]);
    expect(emptyColumns([["Finding", ""], ["Other finding", "Diagnostic significance"]], 2)).toEqual([]);
    expect(emptyColumns([], 3)).toEqual([]);
  });
  it("shows saved canonical edits and supports older full-sheet overrides", () => {
    expect(effectiveChestHistory({ template: { historyQuestions: [{area:"Onset",q:"Owner's onset question",why:"Owner's meaning"}] } })[0]).toMatchObject({question:"Owner's onset question",meaning:"Owner's meaning"});
    const item = {area:"Onset",question:"Open rewrite",sourceQuestion:"Original",meaning:"Prior",limitations:"Limit",alternatives:"Clues",original:[],discriminators:[],links:[]};
    expect(effectiveChestHistory({chestPainHistory:[item],template:{historyQuestions:[{area:"Onset",q:"Corrected",why:"Corrected meaning"}]}})[0]).toMatchObject({question:"Corrected",meaning:"Corrected meaning"});
    expect(effectiveChestHistory({chestPainHistory:[item],template:{historyQuestions:[{area:"Onset",q:"Original",why:"Current meaning"}]}})[0]).toMatchObject({question:"Open rewrite",meaning:"Current meaning"});
  });
  it("uses the current care plan item numbers (965 prepare, 967 review), not 721/723/732", () => {
    const plan: string[] = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8")).gpDomains.carePlan;
    expect(plan.some((x) => x.startsWith("MBS 965"))).toBe(true);
    expect(plan.some((x) => x.startsWith("MBS 967"))).toBe(true);
    expect(plan.some((x) => /^MBS 7(21|23|32)/.test(x))).toBe(false);
  });
  it("preserves chest pain data baseline after approved Step 8–9 investigation and reference correction", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    delete p.chestPainHistory;
    delete p.redesign;
    expect(createHash("sha256").update(JSON.stringify(p)).digest("hex")).toBe("b617af9e19876b18d8db455715cea84b4d6b3fe0fb082db74e5c75733fc282d8");
  });
  it("retains all fifteen topic areas and all source discriminator and link sets", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    const history = p.chestPainHistory as { area: string; original: number[]; discriminators: number[]; links: number[]; question: string; meaning: string; limitations: string; alternatives: string }[];
    expect(history.map(h => h.area)).toEqual(p.template.historyQuestions.map((h: {area:string}) => h.area));
    expect(history).toHaveLength(15);
    expect(new Set(history.flatMap(h => h.original))).toEqual(new Set([0,1,2,3,4]));
    expect(new Set(history.flatMap(h => h.discriminators))).toEqual(new Set([0,1,2,3,4]));
    expect(new Set(history.flatMap(h => h.links))).toEqual(new Set([0,1,2,3,4]));
    for (const h of history) for (const field of [h.question,h.meaning,h.limitations,h.alternatives]) expect(field.trim().length).toBeGreaterThan(0);
  });
  it("master template: every history area is asked once, two opening questions, patient reply", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    const used = p.redesign.history.flatMap((g: { items: { area?: string }[] }) => g.items.map(i => i.area)).filter(Boolean);
    expect([...used].sort()).toEqual(p.chestPainHistory.map((h: { area: string }) => h.area).sort());
    expect(p.redesign.patientReply).toBe("Doctor, I have been experiencing chest pain.");
    expect(p.redesign.history.map((g: { group: string }) => g.group.slice(0, 1)).join("").slice(0, 8)).toBe("SOCRATES");
  });
  it("master template: every Step 12 medicine is in the Step 14 reference and carries no brand names", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    const reference = [...p.drugs.map((d: { drug: string }) => genericName(d.drug)), ...p.redesign.drugRef.map((d: { drug: string }) => d.drug)];
    expect(missingFromReference(p.redesign.treatment, reference)).toEqual([]);
    expect(JSON.stringify(p.redesign)).not.toMatch(/Aspro|Solprin|Iscover|Minax|Brufen|Indocid|Isoptin|Brilinta|Nitrolingual/);
    for (const t of p.redesign.treatment) for (const r of t.rows) for (const f of [r.drug, r.dose, r.se, r.caution]) expect(f.trim().length).toBeGreaterThan(0);
  });
  it("master template: keyword colours follow the owner palette", () => {
    expect(classifyClinical("tearing")).toBe("hl-desc");
    expect(classifyClinical("aspirin", { drugs: ["aspirin"] })).toBe("hl-drug");
    expect(classifyClinical("pulmonary embolism")).toBe("hl-condition");
    expect(classifyClinical("chest radiograph")).toBe("hl-imaging");
    expect(classifyClinical("ST-elevation")).toBe("hl-abn");
    expect(classifyClinical("the")).toBeNull();
  });
});
