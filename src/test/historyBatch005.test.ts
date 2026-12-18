import { describe, expect, it } from "vitest";
import { HISTORY_BATCH_001,batchHistoryFor,orderedDetailedHistory } from "../lib/historyBatch001";
import { HISTORY_BATCH_002 } from "../lib/historyBatch002";
import { HISTORY_BATCH_003 } from "../lib/historyBatch003";
import { HISTORY_BATCH_004 } from "../lib/historyBatch004";
import { HISTORY_BATCH_005,batch005OfficeAssessment } from "../lib/historyBatch005";
import { ecgContext,placeOfTest } from "../lib/investigationSplit";
import numbers from "../data/presentation-numbers.json";
import xerostomia from "../data/pres/1810.json";
import mouthBleeding from "../data/pres/1824.json";
import epistaxis from "../data/pres/2799.json";
import drugRash from "../data/pres/0841.json";
import diabeticFoot from "../data/pres/0860.json";
describe("P402–P501 batch",()=>{
 it("adds 100 unique exact catalogue mappings",()=>{
  expect(HISTORY_BATCH_005.map(e=>e.display)).toEqual(Array.from({length:100},(_,i)=>i+402));
  expect(new Set([...HISTORY_BATCH_001,...HISTORY_BATCH_002,...HISTORY_BATCH_003,...HISTORY_BATCH_004,...HISTORY_BATCH_005].map(x=>x.number)).size).toBe(500);
  expect(HISTORY_BATCH_005.reduce((s,e)=>s+e.sourceQuestions,0)).toBe(1422);
  for(const e of HISTORY_BATCH_005){expect((numbers as Record<string,number>)[String(e.number)]).toBe(e.display);expect(batchHistoryFor(e.number)).toEqual(e);}
 });
 it("keeps medication and haemostasis instructions outside investigation tables",()=>{
  expect(xerostomia.investigations.some(x=>x.test==="Pilocarpine")).toBe(false);
  expect(xerostomia.drugs.some(x=>x.drug==="Pilocarpine")).toBe(true);
  expect(mouthBleeding.investigations.some(x=>x.test==="Local haemostasis")).toBe(false);
  expect(mouthBleeding.pathway.some(x=>x.includes("Firm direct compression"))).toBe(true);
  expect(epistaxis.investigations.some(x=>["Topical antifibrinolytic","Post-arrest care"].includes(x.test))).toBe(false);
  expect(epistaxis.drugs.some(x=>x.drug==="Tranexamic acid")).toBe(true);
  expect(placeOfTest(epistaxis.investigations[0].test)).toBe("office");
 });
 it("prioritises severe drug reactions and diabetic foot infection",()=>{
  expect(orderedDetailedHistory(drugRash.template.historyQuestions,batchHistoryFor(drugRash.number)!)[0].area).toBe("Anaphylaxis");
  expect(drugRash.investigations[0].detail).toMatch(/never delay emergency assessment/);
  expect(diabeticFoot.investigations[0].detail).toMatch(/without delaying for tests/);
  expect(placeOfTest(diabeticFoot.investigations[0].test)).toBe("office");
  expect(batch005OfficeAssessment(1810)).toMatch(/oral dryness/);
 });
 it.each(["jaw pain","facial flushing","excessive sweating","poisoning","cardiac arrest","dizziness"])("includes conditional ECG for %s",t=>expect(ecgContext(t)).toBeTruthy());
 it.each(["Blood pressure and observations","Wood's Light Examination","Minor Starch-Iodine Test","Bedside Ultrasound","Clinical examination and review","Usually clinical"])("classifies %s as office",t=>expect(placeOfTest(t)).toBe("office"));
 it.each(["Skin Biopsy","Throat Swab Culture","Nasendoscopy","Urgent upper GI endoscopy"])("classifies %s as further investigation",t=>expect(placeOfTest(t)).toBe("further"));
});