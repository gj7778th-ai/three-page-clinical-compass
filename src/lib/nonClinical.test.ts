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

import { adminKind } from "./nonClinical";
describe("adminKind", () => {
  it("Centrelink certificate uses the forms format", () => {
    expect(adminKind(0, "I need a Centrelink medical certificate for disability support.")).toBe("forms");
  });
  it("backdating a certificate is an ethical dilemma", () => {
    expect(adminKind(0, "A patient asks the GP to backdate a certificate.")).toBe("ethical");
  });
  it("demanding antibiotics is a difficult encounter", () => {
    expect(adminKind(1351, "A patient demands antibiotics despite having an illness that appears viral.")).toBe("complaint");
  });
  it("grief after miscarriage stays clinical", () => {
    expect(adminKind(0, "I am experiencing grief after a miscarriage.")).toBeNull();
  });
  it("chest pain stays clinical", () => {
    expect(adminKind(26, "I have chest pain.")).toBeNull();
  });
});

describe("safeguarding format", () => {
  it("routes DV without police to safeguarding, not clinical", () => {
    expect(adminKind(1665, "A patient reports domestic violence but does not want police involvement.")).toBe("safeguarding");
  });
  it("keeps the abusive-patient topic as a complaint", () => {
    expect(adminKind(0, "An abusive patient threatens staff.")).toBe("complaint");
  });
  it("does not treat grief-related neglect of treatment as safeguarding", () => {
    expect(adminKind(0, "I have neglected chronic disease treatment because of grief.")).not.toBe("safeguarding");
  });
});
