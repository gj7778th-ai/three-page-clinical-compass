import {readFileSync, existsSync} from "node:fs";
import {describe,it,expect} from "vitest";
import {catalogueGroups,part4Placement,chapterFor,procedurePurposes,ILLUSTRATED_SLUGS} from "@/lib/procedureCatalogue";
import {recoveryTopics,RECOVERY_RELATED_TOPICS,ARCHIVE_FAMILIES,matchesRecoveryTopic} from "@/lib/recoveryProcedureLinks";
import {procedureLookupKey,canonicaliseProcedureSheet,PROCEDURE_STORAGE_KEYS,LEGACY_INTERNAL_SLUGS} from "@/lib/procedureStorageKeys";
import {collectProcedurePlates,additionalSourceSections} from "@/lib/procedureSourceCompare";
import type {AtlasEntry,AtlasSheet} from "@/lib/procedureAtlas";
const json=(path:string)=>JSON.parse(readFileSync(path,"utf8"));
const index=json("drafts/hidden-sheets/index.json") as AtlasEntry[];
const recovered=[...json("drafts/hidden-sheets/compendium-index-a.json"),...json("drafts/hidden-sheets/compendium-index-b.json")];
describe("Part 4 refinement",()=>{
 it("resolves every active route to its actual source file including the 18 prefixed files and 10 legacy internal slugs",()=>{
   expect(Object.keys(PROCEDURE_STORAGE_KEYS)).toHaveLength(28);
   expect(Object.keys(LEGACY_INTERNAL_SLUGS)).toHaveLength(10);
   for(const entry of index.filter(e=>!e.aliasOf)){
     const path="drafts/hidden-sheets/"+procedureLookupKey(entry.slug)+".json";
     expect(existsSync(path),entry.slug).toBe(true);
     const raw=json(path), adjusted=canonicaliseProcedureSheet(entry.slug,raw) as AtlasSheet;
     expect(adjusted.slug,entry.slug).toBe(entry.slug);
     expect(adjusted.code,entry.slug).toBe(entry.code);
     expect(Array.isArray(adjusted.sections),entry.slug).toBe(true);
     expect(Array.isArray(adjusted.plates),entry.slug).toBe(true);
     expect(Array.isArray(adjusted.checklist),entry.slug).toBe(true);
   }
 });
 it("keeps the dental source text and review status while adapting legacy body_md",()=>{
   const raw=json("drafts/hidden-sheets/procedure-365-dental-trauma-management.json");
   const d=canonicaliseProcedureSheet("dental-trauma-management",raw) as AtlasSheet;
   expect(d.sections.some(s=>s.md===raw.body_md)).toBe(true);
   expect(d.sections.some(s=>s.md.includes(raw.review))).toBe(true);
 });
 it("accounts for all recovered draft IDs exactly once and uses only current Atlas targets",()=>{
   const groups=catalogueGroups(index);
   const topics=recoveryTopics(recovered,groups);
   expect(topics.flatMap(t=>t.items.map(e=>e.n)).sort((a,b)=>a-b)).toEqual(recovered.map(e=>e.n).sort((a:number,b:number)=>a-b));
   // Counts follow the owner's Part 4 batches 11–15 (22 Dec 2026): the Atlas grew from 398 to 531 entries, so more recovered drafts now join an Atlas sheet.
   expect(recovered).toHaveLength(700);
   expect(index).toHaveLength(531);
   expect(topics.length).toBe(443);
   expect(topics.filter(t=>t.atlasSlug).reduce((n,t)=>n+t.items.length,0)).toBe(560);
   const links=Object.values(RECOVERY_RELATED_TOPICS);
   for(const slug of links)expect(groups.some(g=>g.primary.slug===slug),slug).toBe(true);
   const familyIds=ARCHIVE_FAMILIES.flatMap(x=>x.ids);
   expect(new Set(familyIds).size).toBe(familyIds.length);
   // Since the owner's Part 4 batches 11–15, drafts in a family may link straight to a new Atlas sheet (the Atlas link wins). Only two families are split between a linked and an unlinked draft.
   const split=ARCHIVE_FAMILIES.filter(f=>{const linked=f.ids.filter(n=>RECOVERY_RELATED_TOPICS[n]).length;return linked>0&&linked<f.ids.length;}).map(f=>f.title).sort();
   expect(split).toEqual(["Lingual frenotomy by age and technique","Pulled elbow reduction"]);
   for(const t of topics)expect(chapterFor(t.placement).sub[t.placement.sub],t.title).toBeTruthy();
   const topic=topics.find(t=>t.items.some(e=>e.n===217))!;
   expect(matchesRecoveryTopic(topic,"217")).toBe(true);
 });
 it("classifies technique by purpose without copying the index record",()=>{
   expect(procedurePurposes("Office spirometry")).toContain("diagnostic");
   expect(procedurePurposes("Blood transfusion")).toContain("therapeutic");
   expect(procedurePurposes("Emergency Surgical Cricothyroidotomy")).toEqual(expect.arrayContaining(["surgical","emergency"]));
   expect(part4Placement("Funnel-Web Spider Envenomation")).toEqual({chapter:"emergencies",sub:6});
   expect(part4Placement("Emergency Lower Segment Caesarean Section")).toEqual({chapter:"emergencies",sub:8});
   expect(part4Placement("CPAP setup for sleep apnoea")).toEqual({chapter:"therapeutic",sub:2});
   expect(ILLUSTRATED_SLUGS.size).toBeGreaterThanOrEqual(87);
 });
 it("dedupes exact image URLs without losing captions or sources, and does not suppress conflicting sections",()=>{
   const sheet=(slug:string,code:string,caption:string,md:string):AtlasSheet=>({slug,code,title:code,section:"",sections:[{heading:"Technique",md}],checklist:[],plates:[{url:"https://example.invalid/plate",caption}]});
   const a=sheet("one","A","first","source one");
   const b=sheet("two","B","second","source two");
   const plates=collectProcedurePlates([a,b]);
   expect(plates).toHaveLength(1);
   expect(plates[0]?.captions).toEqual(["first","second"]);
   expect(plates[0]?.sourceCodes).toEqual(["A","B"]);
   expect(additionalSourceSections(a,b)).toHaveLength(1);
   expect(additionalSourceSections(a,a)).toHaveLength(0);
 });
});
