import {readFileSync} from "node:fs";
import {describe,it,expect} from "vitest";
const index=JSON.parse(readFileSync("drafts/hidden-sheets/index.json","utf8"));
const sheet=(code:string)=>JSON.parse(readFileSync("drafts/hidden-sheets/"+index.find((s:{code:string})=>s.code===code).slug+".json","utf8"));
const md=(code:string)=>sheet(code).sections.map((x:{md:string})=>x.md).join("\n");
describe("Part 4 evidence corrections",()=>{
  it("removes the mismatched kangaroo-care checklist and avoids duplicating UVC technique",()=>{
    const newborn=sheet("Procedure 008");
    expect(newborn.checklist.join(" ")).not.toMatch(/breastmilk|wrap\/binder|caregiver alertness/);
    expect(newborn.checklist.join(" ")).toMatch(/ventilation/i);
    expect(md("Procedure 008")).toContain("Procedure 009");
    expect(md("Procedure 009")).toContain("Radiography need not precede");
  });
  it("removes contradicted chest decompression steps and fixed drain size",()=>{
    expect(md("DET 016")).not.toContain("cut tip of a glove");
    expect(md("DET 016")).toContain("third rib");
    expect(md("DET 015")).not.toContain("sweep through 360");
    expect(md("DET 015")).toContain("Avoid routine clamping");
  });
  it("removes hazardous transfusion instructions and preserves reaction-specific response",()=>{
    expect(md("DET 023")).not.toContain("5 mL/min");
    expect(md("DET 023")).toContain("15 minutes of EACH pack");
    expect(md("DET 030")).toContain("Do NOT flush");
    expect(md("DET 030")).not.toContain("Slow or stop");
    expect(md("DET 031")).toContain("v2.0");
  });
  it("includes references, checklists and current evidence status in each audited canonical sheet",()=>{
    for(const code of ["DET 015","DET 016","DET 023","DET 030","DET 031","Procedure 005","Procedure 008","Procedure 009","Procedure 224"]){
      const s=sheet(code);
      expect(s.audit_status).toMatch(/Evidence cross-checked/);
      expect(s.sections.some((x:{heading:string;md:string})=>/references/i.test(x.heading)&&x.md.includes("https://"))).toBe(true);
      expect(s.checklist.length).toBeGreaterThan(4);
    }
  });
  it("preserves source records but archives duplicated legacy protocols",()=>{
    for(const code of ["FPM 007","FPM 015","FPM 016","FPM 080","FPM 081","FPM 087"]){
      expect(sheet(code).sections[0].heading).toBe("Consolidated procedure");
      expect(sheet(code).checklist).toEqual([]);
    }
  });
  it("corrects transfusion teaching diagram text consistently with the updated sheets",()=>{
    const diagram=(n:string)=>readFileSync("public/procedure-atlas/diagrams/"+n+".svg","utf8");
    expect(diagram("set8-1")).not.toContain("5 mL/min");
    expect(diagram("set8-4")).toContain("Do not flush implicated line");
    expect(diagram("set8-5")).not.toContain("more than 10 units");
  });
});
