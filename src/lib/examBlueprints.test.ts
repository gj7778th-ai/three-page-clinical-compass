import {describe,it,expect} from "vitest";
import {EXAM_BLUEPRINTS,validateBlueprint,getVerifiedBlueprint} from "./examBlueprints";
describe("official exam blueprint registry",()=>{
 it("has valid evidence metadata and percentages",()=>{for(const b of EXAM_BLUEPRINTS)expect(validateBlueprint(b)).toEqual([])});
 it("keeps unreported specialty percentages unspecified",()=>{for(const b of EXAM_BLUEPRINTS)expect(b.specialtyWeights).toBeNull()});
 it("recognises the RACGP KFP multiple-selection format",()=>{const b=getVerifiedBlueprint("RACGP","KFP");expect(b?.questions).toBe(70);expect(b?.itemTypes[0]).toContain("multiple selection")});
 it("does not treat partial or unknown formats as verified",()=>{expect(getVerifiedBlueprint("RACGP","AKT")).toBeNull();expect(getVerifiedBlueprint("AMC","MCQ")).toBeNull()});
 it("rejects invalid published weight totals",()=>{expect(validateBlueprint({...EXAM_BLUEPRINTS[0],officialDomainWeights:{clinical:80,other:15}})).toContain("domain weights must sum to 100%")});
});
