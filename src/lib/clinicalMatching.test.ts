import { describe, expect, it } from "vitest";
import { clinicalIdentity, matchingTest, namesCondition } from "./clinicalMatching";
import { buildRows } from "@/components/Step11Matrix";
import { splitDdx } from "./ddxTiers";
describe("conservative clinical table matching", () => {
  it("keeps condition subtype words rather than truncating to two words", () => {
    expect(clinicalIdentity("Acute coronary syndrome")).not.toBe(clinicalIdentity("Acute coronary dissection"));
    const rows = buildRows({differentials:{common:["Acute coronary syndrome", "Acute coronary dissection"]},conditionMgmt:[{condition:"Acute coronary syndrome",medicines:"Source ACS treatment"}]},splitDdx);
    expect(rows.find(r=>r.condition==="Acute coronary syndrome")?.management).toBe("Source ACS treatment");
    expect(rows.find(r=>r.condition==="Acute coronary dissection")?.management).toBeUndefined();
  });
  it("does not give one condition another condition's drug from a shared word", () => {
    expect(namesCondition("For pulmonary embolism", "Pulmonary hypertension")).toBe(false);
    expect(namesCondition("For acute pulmonary embolism after hospital assessment", "Pulmonary embolism")).toBe(true);
    expect(namesCondition("Acute coronary dissection", "Acute coronary syndrome")).toBe(false);
  });
  it("prefers exact test identity over an earlier partial match", () => {
    const rows = [{name:"Urine",result:"Broad"},{name:"Urine culture",result:"Culture"}];
    expect(matchingTest("Urine culture",rows,r=>r.name)?.result).toBe("Culture");
    expect(matchingTest("Serum lipase",[{name:"Serum amylase"}],r=>r.name)).toBeUndefined();
  });
  it("withholds ambiguous result and management associations, preserving source tables", () => {
    expect(matchingTest("Glucose",[{name:"Fasting glucose"},{name:"Random glucose"}],r=>r.name)).toBeUndefined();
    const rows=buildRows({differentials:{common:["Condition A"]},conditionMgmt:[{condition:"Condition A",medicines:"First"},{condition:"Condition A",medicines:"Second"}]},splitDdx);
    expect(rows[0]?.management).toBeUndefined();
  });
});
