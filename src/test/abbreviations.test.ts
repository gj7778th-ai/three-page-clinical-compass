import { describe, it, expect } from "vitest";
import { expandText } from "@/lib/abbreviations";
describe("abbreviations in full", () => {
  it("expands the first use only", () => {
    const s = new Set<string>();
    expect(expandText("Order an ECG now. Repeat ECG later.", s)).toBe("Order an ECG (electrocardiogram) now. Repeat ECG later.");
  });
  it("leaves an already explained abbreviation alone", () => {
    expect(expandText("ACS (acute coronary syndrome) is likely", new Set())).toBe("ACS (acute coronary syndrome) is likely");
  });
});

describe("radiology abbreviations", () => {
  it("expands FLAIR, DWI and T2*", () => {
    expect(expandText("FLAIR and DWI changes; T2* blooming", new Set())).toBe("FLAIR (fluid-attenuated inversion recovery) and DWI (diffusion-weighted imaging) changes; T2* (T2-star gradient echo) blooming");
  });
  it("expands T1 only in scan context, not vertebra", () => {
    expect(expandText("T1 weighted image", new Set())).toBe("T1 (T1-weighted magnetic resonance image) weighted image");
    expect(expandText("pain at T1 dermatome", new Set())).toBe("pain at T1 dermatome");
  });
  it("expands V/Q and PET-CT", () => {
    expect(expandText("V/Q scan or PET-CT", new Set())).toBe("V/Q (ventilation–perfusion scan) scan or PET-CT (positron emission tomography–computed tomography)");
  });
});
