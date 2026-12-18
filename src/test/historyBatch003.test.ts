import { describe, expect, it } from "vitest";
import { HISTORY_BATCH_001,batchHistoryFor,orderedDetailedHistory } from "../lib/historyBatch001";
import { HISTORY_BATCH_002 } from "../lib/historyBatch002";
import { HISTORY_BATCH_003,batch003OfficeAssessment } from "../lib/historyBatch003";
import { ecgContext,placeOfTest } from "../lib/investigationSplit";
import numbers from "../data/presentation-numbers.json";
import fracture from "../data/pres/2762.json";
import paraphimosis from "../data/pres/2764.json";

describe("P202–P301 presentation batch",()=>{
 it("contains 100 new unique exact display mappings",()=>{
  expect(HISTORY_BATCH_003.map(e=>e.display)).toEqual(Array.from({length:100},(_,i)=>i+202));
  expect(new Set([...HISTORY_BATCH_001,...HISTORY_BATCH_002,...HISTORY_BATCH_003].map(x=>x.number)).size).toBe(300);
  expect(HISTORY_BATCH_003.reduce((s,e)=>s+e.sourceQuestions,0)).toBe(1413);
  for(const e of HISTORY_BATCH_003){expect((numbers as Record<string,number>)[String(e.number)]).toBe(e.display);expect(batchHistoryFor(e.number)).toEqual(e);}
 });
 it("restores the existing emergency histories rather than rendering an empty step",()=>{
  for(const p of [fracture,paraphimosis]){
   const e=batchHistoryFor(p.number)!;
   expect(p.template.historyQuestions.map(x=>x.q)).toEqual(p.history.items.map(x=>x.question));
   expect(orderedDetailedHistory(p.template.historyQuestions,e)[0].area).toBe("Discriminating features");
   expect(batch003OfficeAssessment(p.number)).toMatch(/urgent|emergency/i);
   expect(p.investigations.some(x=>placeOfTest(x.test)==="office")).toBe(true);
  }
 });
 it.each(["My sodium is low and I feel unwell","Kidneys are not working properly","Muscle cramps","Poisoning","Cardiac arrest","Dizziness"])("includes clinically conditional ECG guidance for %s",t=>expect(ecgContext(t)).toBeTruthy());
 it.each(["Point-of-Care BGL and Blood Ketones","Vaginal pH","Voiding Diary","Elbow Extension Test","Ottawa Knee Rules"])("places bedside assessment %s in Step 8",t=>expect(placeOfTest(t)).toBe("office"));
});
