import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const p = JSON.parse(readFileSync("src/data/pres/0027.json", "utf8"));

describe("P2 chest tightness: acute-care safety wording", () => {
  it("retains the original presentation identifier and current Australian guideline", () => {
    expect(p.number).toBe(27);
    expect(p.id).toBe("p-27");
    expect(p.references[0]).toContain("acute coronary syndromes 2025");
  });
  it("does not make ECG, troponin or HEART a GP discharge gate", () => {
    expect(p.investigations[0].detail).toMatch(/do not delay ambulance transfer/i);
    expect(p.investigations[1].detail).toMatch(/never delay transfer/i);
    expect(p.pathway[0]).toMatch(/call 000 immediately/i);
    expect(p.riskTool.name).toContain("not a GP rule-out");
    expect(p.riskTool.actions[0].action).toContain("does not exclude ACS");
  });
  it("distinguishes acute myocardial injury, acute MI and appropriate oxygen targets", () => {
    expect(p.investigations[1].positive).toContain("evidence of acute ischaemia");
    expect(p.positiveFindings.bloods[0].suggests).toContain("evidence of acute ischaemia");
    expect(p.pathway[1]).toContain("90–96%");
    expect(p.pathway[1]).toContain("88–92%");
    expect(p.pathway[1]).not.toContain("<93%");
  });
  it("does not exclude time-critical differentials on absent classic signs", () => {
    expect(p.notToBeMissed[1].ruleOut).toContain("does not exclude acute aortic syndrome");
    expect(p.notToBeMissed[3].ruleOut).toMatch(/^Do not use/);
    expect(p.notToBeMissed[4].ruleOut).toContain("does not exclude oesophageal perforation");
  });
  it("uses current GP chronic condition management plan preparation and review items", () => {
    expect(p.gpDomains.carePlan[0]).toMatch(/^MBS 965/);
    expect(p.gpDomains.carePlan[2]).toMatch(/^MBS 967/);
    expect(JSON.stringify(p.gpDomains.carePlan)).not.toMatch(/MBS 7(21|23|32)/);
  });
});
