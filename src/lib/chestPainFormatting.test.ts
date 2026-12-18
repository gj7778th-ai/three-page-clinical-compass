import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { clinicalMeaning, emptyColumns, effectiveChestHistory } from "./chestPainFormatting";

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
  it("preserves every original chest pain data field unchanged", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    delete p.chestPainHistory;
    expect(createHash("sha256").update(JSON.stringify(p)).digest("hex")).toBe("9dbe6a37ea08cef59e770e8a00af926bcc65481a8493060a687349f97809ffe4");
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
});
