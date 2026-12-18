import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { splitInvestigations, placeOfTest, isUnrecognisedTest, STEP8_TITLE, STEP9_TITLE, misplacedCardiacTool } from "./investigationSplit";
describe("Steps 8 and 9", () => {
 it("has the exact ordered titles", () => { expect(STEP8_TITLE).toBe("Immediate and Office Investigations"); expect(STEP9_TITLE).toBe("Further Investigations and Risk Stratification"); });
 it("moves all chest pain rows without duplication and keeps ECG in office and troponin in further", () => {
 const p = JSON.parse(readFileSync("src/data/pres/0026.json","utf8"));
 const {office,further} = splitInvestigations(p.investigations);
 expect(office.map(r => r.test)).toEqual(["Vital signs (BP, pulse, respiratory rate)","Pulse oximetry","12-lead ECG"]);
 expect(further).toHaveLength(7);
 expect(office.length+further.length).toEqual(p.investigations.length);
 expect(p.riskTool.name).toContain("hospital clinical decision pathway");
 });
 it("separates common office and hospital investigations", () => {
 for (const name of ["Capillary blood glucose","Urine dipstick","Pulse oximetry","12-lead ECG","Spirometry","Bladder scan"]) expect(placeOfTest(name)).toBe("office");
 for (const name of ["CXR","Holter ECG","CTPA","Serum troponin","MRI","Urine culture"]) expect(placeOfTest(name)).toBe("further");
 expect(isUnrecognisedTest("Targeted tests")).toBe(true);
 expect(misplacedCardiacTool("HEART score","Skin rash")).toBe(true);
 });
});
