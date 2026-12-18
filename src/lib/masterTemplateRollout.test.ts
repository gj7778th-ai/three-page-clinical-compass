import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/data/sheet-manifest.json";
import type { Presentation } from "./presentations";
import { MASTER_TEMPLATE_SHEETS, eligibleForMasterTemplate } from "./masterTemplate";
import { KEEP_ORIGINAL } from "./keepOriginal";
import { classifyClinical } from "./clinicalHighlight";

describe("P1 source-preserving rollout batch 001", () => {
  it("selects exactly P1 plus 200 additional existing clinical sheets", () => {
    expect(MASTER_TEMPLATE_SHEETS.size).toBe(201);
    expect(MASTER_TEMPLATE_SHEETS.has(26)).toBe(true);
    for (const id of MASTER_TEMPLATE_SHEETS) {
      const url = (manifest.presentations as Record<string, string>)[String(id)];
      expect(url, String(id)).toBeTruthy();
      const p: Presentation = JSON.parse(readFileSync("src" + url.split("?")[0], "utf8"));
      expect(p.number).toBe(id);
      expect(eligibleForMasterTemplate(p), "catalogue " + id).toBe(true);
    }
  });
  it("retains keep-original and non-clinical formats, including owner overrides", () => {
    for (const number of KEEP_ORIGINAL) {
      expect(eligibleForMasterTemplate({number,presentation:"I have a cough."} as Presentation)).toBe(false);
    }
    expect(eligibleForMasterTemplate({number:27,presentation:"I want a medical certificate.",presentationCategory:"C"} as Presentation)).toBe(false);
    expect(eligibleForMasterTemplate({number:27,presentation:"I have chest tightness.",presentationCategory:"B"} as Presentation)).toBe(false);
    expect(eligibleForMasterTemplate({number:27,presentation:"I have a cough.",mentalHealthAssessment:{}} as Presentation)).toBe(false);
    expect(eligibleForMasterTemplate({number:99999,presentation:"I have a cough."} as Presentation)).toBe(false);
  });
  it("highlights authored symptoms and signs without copying P1 terminology", () => {
    expect(classifyClinical("ankle clonus", {signs:["ankle clonus"]})).toBe("hl-abn");
    expect(classifyClinical("burning feet", {symptoms:["burning feet"]})).toBe("hl-desc");
  });
});
