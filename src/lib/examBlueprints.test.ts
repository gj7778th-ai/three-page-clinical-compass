import {describe,it,expect} from "vitest";
import {BLUEPRINT_VERSION,EXAM_BLUEPRINTS,validateBlueprint,getVerifiedBlueprint,canGenerateExamQuestions,GENERATION_ENABLED} from "./examBlueprints";
describe("single-source official exam blueprint registry",()=>{
 it("maintains 13 distinct sourced configurations",()=>{
  expect(EXAM_BLUEPRINTS).toHaveLength(13);
  expect(new Set(EXAM_BLUEPRINTS.map(b=>b.id)).size).toBe(13);
  for(const b of EXAM_BLUEPRINTS)expect(validateBlueprint(b)).toEqual([]);
  expect(BLUEPRINT_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}\.\d+$/);
 });
 it("preserves unknown college specialty weights as null",()=>{
  for(const b of EXAM_BLUEPRINTS)expect(b.specialtyPercentages).toBeNull();
 });
 it("retains RCGP AKT official 160 and 80/10/10",()=>{
  const b=getVerifiedBlueprint("RCGP","rcgp-akt");
  expect(b?.items).toBe(160);expect(b?.durationMinutes).toBe(160);
  expect(b?.domains.map(d=>d.percent)).toEqual([80,10,10]);
 });
 it("recognises RACGP KFP multiple-selection, not free text",()=>{
  const b=getVerifiedBlueprint("RACGP","racgp-kfp");
  expect(b?.items).toBe(70);expect(b?.format).toBe("multiple-selection");
 });
 it("uses AMC V8 patient-group weights without fabricating other specialty weights",()=>{
  const b=getVerifiedBlueprint("AMC","amc-mcq");
  expect(b?.specialtyPercentages).toBeNull();
  expect(b?.patientGroupPercentages).toEqual({
   "Adult health—medicine":30,"Adult health—surgery":20,"Women's health":12.5,
   "Child health":12.5,"Mental health":12.5,"Population health":12.5
  });
 });
 it("distinguishes AMC clinical assessed, pilot and scored stations",()=>{
  const b=getVerifiedBlueprint("AMC","amc-clinical");
  expect(b?.items).toBe(16);expect(b?.scoredStations).toBe(14);expect(b?.pilotStations).toBe(2);expect(b?.restStations).toBe(4);
 });
 it("keeps RNZCGP question counts and timings unspecified",()=>{
  const b=EXAM_BLUEPRINTS.find(x=>x.id==="rnzcgp-gpep");
  expect(b?.items).toBeNull();expect(b?.durationMinutes).toBeNull();
 });
 it("does not generate questions even for verified-core exams",()=>{
  expect(GENERATION_ENABLED).toBe(false);
  for(const b of EXAM_BLUEPRINTS)expect(canGenerateExamQuestions(b.id)).toBe(false);
 });
 it("rejects fabricated or inconsistent weights",()=>{
  const b=EXAM_BLUEPRINTS.find(x=>x.id==="amc-mcq")!;
  expect(validateBlueprint({...b,patientGroupPercentages:{medicine:80,surgery:15}})).toContain("patient-group published weights must sum to 100%");
 });
});
