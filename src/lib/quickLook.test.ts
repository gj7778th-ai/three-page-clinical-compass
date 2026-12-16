import { describe, it, expect } from "vitest";
import { clinicalQuickLook, isMentalHealth, mentalHealthQuickLook, stepwiseQuickLook } from "./quickLook";

describe("quick look", () => {
  it("clinical card lists common and rarer causes, questions and tests", () => {
    const rows = clinicalQuickLook({
      differentials: { common: ["A"], lessCommon: ["B"], rare: ["C"] },
      discriminators: [{ question: "Fever?" }],
      investigations: [{ test: "FBC", detail: "anaemia" }],
    });
    expect(rows.map((r) => r.title)).toEqual(["Key questions to ask", "Common causes", "Rarer causes", "Must-do investigations"]);
    expect(rows.find((r) => r.title === "Rarer causes")?.items).toEqual(["B", "C"]);
  });
  it("non-clinical card gives numbered steps", () => {
    expect(stepwiseQuickLook("certificate").steps.length).toBeGreaterThan(2);
  });
  it("includes focused examination findings from the sheet", () => {
    expect(clinicalQuickLook({ examination: [{ area: "Otoscopy", detail: "Vesicles in the ear canal" }] }).find((r) => r.title === "Focused physical examination")?.items).toEqual(["Otoscopy: Vesicles in the ear canal"]);
  });
  it("mental-health card gives questions, risk indicators and assessments", () => {
    expect(isMentalHealth(99999, "Low mood")).toBe(true);
    expect(isMentalHealth(99999, "Knee pain")).toBe(false);
    expect(mentalHealthQuickLook({}).map((r) => r.title)).toEqual(["Key questions to ask", "Risk indicators", "Must-do assessments"]);
  });
});
