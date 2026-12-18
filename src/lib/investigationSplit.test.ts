import { describe, expect, it } from "vitest";
import { isUnrecognisedTest, placeOfTest, splitInvestigations, STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE } from "./investigationSplit";

describe("shared Steps 5–9 investigation architecture", () => {
  it("publishes the agreed sequence and headings", () => {
    expect([STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE]).toEqual([
      "Immediate & Bedside Office Tests",
      "Clinical Risk Stratification & Scoring Tools",
      "Further Investigations & Outpatient Workup",
      "Pathology – Positive Results & Diagnostic Cut-offs",
      "Imaging – Positive Signs & Radiological Findings",
    ]);
  });

  it("keeps immediate office tests separate from formal pathology and imaging orders", () => {
    expect(placeOfTest("12-lead ECG")).toBe("office");
    expect(placeOfTest("Pulse oximetry")).toBe("office");
    expect(placeOfTest("Capillary BGL and ketones")).toBe("office");
    expect(placeOfTest("Urine dipstick and bedside pregnancy test")).toBe("office");
    expect(placeOfTest("Bedside POCUS / FAST scan")).toBe("office");
    expect(placeOfTest("CT pulmonary angiogram")).toBe("further");
    expect(placeOfTest("Formal echocardiogram")).toBe("further");
    expect(placeOfTest("Full blood count and CRP")).toBe("further");
    expect(placeOfTest("12-lead ECG and troponin")).toBe("further");
  });

  it("moves each order once and preserves the source row unchanged", () => {
    const rows = [
      { test: "12-lead ECG", detail: "Chest pain", positive: "ST elevation" },
      { test: "Point-of-care BGL", detail: "Altered mental state" },
      { test: "Troponin", detail: "Possible ACS" },
      { test: "Chest X-ray", detail: "Dyspnoea" },
    ];
    const before = JSON.stringify(rows);
    const result = splitInvestigations(rows);
    expect(result.office.map((r) => r.test)).toEqual(["12-lead ECG", "Point-of-care BGL"]);
    expect(result.further.map((r) => r.test)).toEqual(["Troponin", "Chest X-ray"]);
    expect(result.office.length + result.further.length).toBe(rows.length);
    expect(JSON.stringify(rows)).toBe(before);
  });

  it("flags names not recognised by the classifier for human review", () => {
    expect(isUnrecognisedTest("Mystery modality Z")).toBe(true);
    expect(isUnrecognisedTest("12-lead ECG")).toBe(false);
    expect(isUnrecognisedTest("CT abdomen")).toBe(false);
  });
});
