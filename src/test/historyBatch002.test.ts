import { describe, expect, it } from "vitest";
import { HISTORY_BATCH_001, batchHistoryFor, orderedDetailedHistory } from "../lib/historyBatch001";
import { HISTORY_BATCH_002, batch002OfficeAssessment } from "../lib/historyBatch002";
import { placeOfTest, ecgContext } from "../lib/investigationSplit";
import numbers from "../data/presentation-numbers.json";
describe("P102–P201 history and immediate assessment",()=>{
 it("uses exact catalogue-to-display mapping for 100 distinct new records",()=>{
  expect(HISTORY_BATCH_002.map(x=>x.display)).toEqual(Array.from({length:100},(_,i)=>i+102));
  expect(new Set([...HISTORY_BATCH_001,...HISTORY_BATCH_002].map(x=>x.number)).size).toBe(200);
  expect(HISTORY_BATCH_002.reduce((n,x)=>n+x.sourceQuestions,0)).toBe(1458);
  for(const e of HISTORY_BATCH_002){
   expect((numbers as Record<string,number>)[String(e.number)]).toBe(e.display);
   expect(batchHistoryFor(e.number)).toEqual(e);
   expect(e.officeAssessment.length).toBeGreaterThan(10);
  }
 });
 it("makes urinary retention and dysphagia immediately visible",()=>{
  expect(batch002OfficeAssessment(226)).toMatch(/bladder scan/i);
  const e=batchHistoryFor(102)!;
  const q=orderedDetailedHistory([{area:"Onset and course",q:"When?"},{area:"Immediate safety",q:"Can you swallow saliva?"}],e);
  expect(q[0].area).toBe("Immediate safety");
 });
 it.each(["I have lost consciousness without explanation.","I have dizziness or vertigo.","I have experienced a seizure.","I have had a suspected stroke or TIA.","I have a fit"])("includes ECG for %s",t=>expect(ecgContext(t)).toBeTruthy());
 it.each(["Urine beta-hCG","Bladder Diary","Post-Void Residual (PVR)","Blood Glucose Log","Headache Diary","COVID-19 RAT","ABI / TBI"])("places office measurement %s in Step 8",t=>expect(placeOfTest(t)).toBe("office"));
 it("keeps urgent brain imaging and ambulatory monitoring in Step 9",()=>{
  expect(placeOfTest("Urgent Brain Imaging")).toBe("further");
  expect(placeOfTest("Ambulatory Monitoring")).toBe("further");
 });
});
