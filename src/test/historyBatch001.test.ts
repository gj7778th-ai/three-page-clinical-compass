import { describe, expect, it } from "vitest";
import { HISTORY_BATCH_001, batchHistoryFor, orderedDetailedHistory, chronologyDetail } from "../lib/historyBatch001";
import { ecgContext } from "../lib/investigationSplit";

describe("P2–P101 presentation history batch",()=>{
 it("contains exactly 100 unique catalogue records in display order",()=>{
   expect(HISTORY_BATCH_001.map(x=>x.display)).toEqual(Array.from({length:100},(_,i)=>i+2));
   expect(new Set(HISTORY_BATCH_001.map(x=>x.number)).size).toBe(100);
   expect(HISTORY_BATCH_001.reduce((s,x)=>s+x.sourceQuestions,0)).toBe(1441);
   expect(batchHistoryFor(26)).toBeUndefined(); // P1 has its own master sheet.
 });
 it("uses source questions, deduplicates and places emergency priorities before ordinary chronology",()=>{
   const e={number:1,display:1,complaint:"I have pain.",framework:"SOCRATES",priority:["Emergency"],sourceQuestions:3};
   const qs=[{area:"Onset",q:"When did it start?",why:"Chronology"},{area:"Emergency",q:"Did you collapse?",why:"Urgent"},{q:"Did you collapse?"}];
   const out=orderedDetailedHistory(qs,e);
   expect(out.map(x=>x.q)).toEqual(["Did you collapse?","When did it start?"]);
   expect(out[0].why).toBe("Urgent");
   expect(chronologyDetail(out,e)).toBeUndefined();
 });
});
describe("Step 8 ECG context",()=>{
 it.each(["Poisoning","Paracetamol overdose","Cardiac arrest","Hyperkalaemia","Hypomagnesaemia","Dizziness","Syncope","Collapse","Shortness of breath","Chest pain"])("includes ECG guidance for %s",t=>expect(ecgContext(t)).toBeTruthy());
 it("does not delay resuscitation, and specifies ECG after ROSC",()=>{
  expect(ecgContext("Cardiac arrest")).toMatch(/without delaying CPR/);
  expect(ecgContext("Cardiac arrest")).toMatch(/after return of spontaneous circulation/);
 });
 it("includes conditional ECG in peripheral vascular presentations without routine testing",()=>{
   expect(ecgContext("Varicose veins","Cardiovascular System")).toMatch(/only when indicated/);
 });
 it("does not require ECG for uncomplicated food poisoning or unrelated gut symptoms",()=>{
   expect(ecgContext("Food poisoning")).toMatch(/not routinely/);
   expect(ecgContext("Excessive wind","Gastrointestinal System")).toBeUndefined();
 });
});
