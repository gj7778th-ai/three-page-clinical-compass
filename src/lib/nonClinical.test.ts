import { describe, it, expect } from "vitest";
import { isNonClinical } from "./nonClinical";

describe("isNonClinical", () => {
  it("hides triage for a fitness-for-work certificate", () => {
    expect(isNonClinical(1406, "I need a fitness-for-work certificate after illness.")).toBe(true);
  });
  it("hides triage for an insurance report", () => {
    expect(isNonClinical(1412, "I need a medical report for a motor vehicle accident claim.")).toBe(true);
  });
  it("hides triage for an employer confidentiality dilemma", () => {
    expect(isNonClinical(1358, "An employer requests a patient's diagnosis without the patient's consent.")).toBe(true);
  });
  it("keeps triage for a workplace hand injury", () => {
    expect(isNonClinical(504, "I injured my hand while using workplace equipment.")).toBe(false);
  });
  it("keeps triage for chest pain", () => {
    expect(isNonClinical(26, "I have chest pain.")).toBe(false);
  });
});
