import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { catalogueGroups, part4Placement, PART4_CHAPTERS, matchesGroup, SOURCE_GROUPS, ILLUSTRATED_SLUGS } from "@/lib/procedureCatalogue";
import type { AtlasEntry } from "@/lib/procedureAtlas";

const index = JSON.parse(readFileSync("drafts/hidden-sheets/index.json","utf8")) as AtlasEntry[];
describe("Part 4 canonical catalogue and subchapters", () => {
  it("retains every active source exactly once, including alternate versions", () => {
    const groups = catalogueGroups(index);
    const active = index.filter(e => !e.aliasOf).map(e=>e.slug).sort();
    const grouped = groups.flatMap(g=>[g.primary,...g.versions]).map(e=>e.slug).sort();
    expect(grouped).toEqual(active);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(groups.length).toBeLessThan(active.length);
  });
  it("only has explicit, non-overlapping groups", () => {
    const members=SOURCE_GROUPS.flat();
    expect(new Set(members).size).toBe(members.length);
    for(const slug of members) expect(index.some(e=>e.slug===slug&&!e.aliasOf),slug).toBe(true);
  });
  it("retains all registered illustrated source slugs, preferring an illustrated primary", () => {
    const groups=catalogueGroups(index);
    const sources=groups.flatMap(g=>[g.primary,...g.versions]);
    for(const slug of ILLUSTRATED_SLUGS) expect(sources.some(e=>e.slug===slug),slug).toBe(true);
    for(const g of groups.filter(g=>g.illustrated)) expect(ILLUSTRATED_SLUGS.has(g.primary.slug),g.primary.slug).toBe(true);
  });
  it("groups known duplicates across sources and searches former titles and codes", () => {
    const groups=catalogueGroups(index);
    const ear=groups.find(g=>g.primary.code==="DET 001")!;
    expect(ear.versions.map(e=>e.code)).toContain("FPM 037");
    expect(matchesGroup(ear,"fpm 037")).toBe(true);
    const lumbar=groups.filter(g=>/lumbar puncture/i.test(g.primary.title));
    expect(lumbar).toHaveLength(2);
  });
  it("consolidates additional duplicate procedure and older source records into one topic", () => {
    const groups=catalogueGroups(index);
    for(const [primary, alternate] of [["Procedure 004","FPM 006"],["Procedure 005","FPM 007"],["Companion 001","Chapter 097"],["Procedure 035","Sheet 006"],["Procedure 035","Sheet 007"],["Procedure 150","Procedure 204"],["Procedure 149","Procedure 197"],["Procedure 046","FPM 118"]]){
      const group=groups.find(g=>g.primary.code===primary);
      expect(group?.versions.some(v=>v.code===alternate),alternate).toBe(true);
      expect(groups.some(g=>g.primary.code===alternate),alternate).toBe(false);
    }
    expect(part4Placement("Umbilical venous catheterisation")).toEqual({chapter:"emergencies",sub:8});
    expect(part4Placement("Local anaesthetic systemic toxicity emergency management")).toEqual({chapter:"emergencies",sub:5});
  });
  it("does not conflate distinct flaps, and assigns every primary to a real subchapter", () => {
    const groups=catalogueGroups(index);
    expect(groups.some(g=>g.primary.code==="Sheet 013")).toBe(true);
    expect(groups.some(g=>g.primary.code==="Sheet 014")).toBe(true);
    for(const g of groups) {
      const p=part4Placement(g.primary.title,g.primary.section);
      expect(PART4_CHAPTERS.find(c=>c.id===p.chapter)?.sub[p.sub],g.primary.title).toBeTruthy();
    }
    expect(part4Placement("Office spirometry").chapter).toBe("diagnostic");
    expect(part4Placement("Blood transfusion").chapter).toBe("therapeutic");
    expect(part4Placement("Emergency Cricothyroidotomy").chapter).toBe("emergencies");
    expect(part4Placement("Suturing techniques").chapter).toBe("minor-surgery");
  });
});
