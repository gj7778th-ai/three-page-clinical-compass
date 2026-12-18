import { describe, expect, it } from "vitest";
import { HISTORY_BATCH_001,batchHistoryFor } from "../lib/historyBatch001";
import { HISTORY_BATCH_002 } from "../lib/historyBatch002";
import { HISTORY_BATCH_003 } from "../lib/historyBatch003";
import { HISTORY_BATCH_004,batch004OfficeAssessment } from "../lib/historyBatch004";
import { ecgContext,placeOfTest } from "../lib/investigationSplit";
import numbers from "../data/presentation-numbers.json";
import back from "../data/pres/2004.json";
import weight from "../data/pres/1852.json";
import flashes from "../data/pres/0259.json";
import curtain from "../data/pres/0261.json";
import suddenVisualLoss from "../data/pres/0252.json";
describe("P302–P401 batch",()=>{
 it("adds 100 unique exact catalogue mappings",()=>{
  expect(HISTORY_BATCH_004.map(e=>e.display)).toEqual(Array.from({length:100},(_,i)=>i+302));
  expect(new Set([...HISTORY_BATCH_001,...HISTORY_BATCH_002,...HISTORY_BATCH_003,...HISTORY_BATCH_004].map(x=>x.number)).size).toBe(400);
  expect(HISTORY_BATCH_004.reduce((s,e)=>s+e.sourceQuestions,0)).toBe(1433);
  for(const e of HISTORY_BATCH_004){expect((numbers as Record<string,number>)[String(e.number)]).toBe(e.display);expect(batchHistoryFor(e.number)).toEqual(e);}
 });
 it("separates immediate bladder scanning from emergency MRI, and retains BMI and waist cut-offs in Step 8",()=>{
  expect(placeOfTest(back.investigations[0].test)).toBe("further");
  expect(placeOfTest(back.investigations[1].test)).toBe("office");
  expect(weight.investigations.every(x=>placeOfTest(x.test)==="office")).toBe(true);
 });
 it("does not treat office eye assessment as excluding dangerous retinal pathology",()=>{
  expect(placeOfTest(flashes.investigations[0].test)).toBe("further");
  expect(flashes.investigations[0].detail).toMatch(/cannot exclude peripheral tears/);
  expect(curtain.investigations[0].detail).toMatch(/must not delay referral/);
  expect(batch004OfficeAssessment(261)).toMatch(/does not exclude retinal detachment/);
  expect(placeOfTest(suddenVisualLoss.investigations[0].test)).toBe("office");
  expect(suddenVisualLoss.investigations[0].detail).toMatch(/without delaying emergency/);
 });
 it.each(["exertional chest pain","faint during sport","unusually breathless during exercise","muscle cramps during exercise","unwell while exercising in hot weather","thyroid is overactive","poisoning"])("includes conditional ECG for %s",t=>expect(ecgContext(t)).toBeTruthy());
 it.each(["SCAT6 / Child SCAT6","SCAT6 / CRT6","Ottawa Ankle/Knee Rules","Ottawa Knee Rule","Bladder scan (post-void residual)","Retinal Photography","Tonometry (GP/Optom)"])("classifies %s as an office assessment",t=>expect(placeOfTest(t)).toBe("office"));
 it.each(["Formal Spirometry with Bronchial Provocation","Urgent specialist dilated peripheral retinal examination","Rhythm Monitoring","Provocative Testing","Urgent MRI spine"])("classifies %s as further assessment",t=>expect(placeOfTest(t)).toBe("further"));
});