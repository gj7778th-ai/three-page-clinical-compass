import { describe, expect, it } from "vitest";
import { classifyPresentation, presentationModules, substantive } from "./presentationClassification";

describe("mandatory presentation categories", () => {
  it("classifies symptoms requiring diagnosis and treatment as Type A", () => {
    expect(classifyPresentation({ number: 26, presentation: "I have chest pain." })).toBe("A");
  });
  it("classifies preventive health-check blood tests as Type B", () => {
    expect(classifyPresentation({ number: 2029, title: "Doctor, I need a blood test for a health check." })).toBe("B");
  });
  it("classifies functional certification as Type B", () => {
    expect(classifyPresentation({ number: 1406, presentation: "I need a fitness-for-work certificate after illness." })).toBe("B");
  });
  it("classifies confidentiality as Type C", () => {
    expect(classifyPresentation({ number: 1358, presentation: "An employer requests a patient's diagnosis without consent." })).toBe("C");
  });
  it("keeps psychological conditions clinical, not paperwork", () => {
    expect(classifyPresentation({ number: 0, presentation: "I have depression." })).toBe("A");
  });
  it("does not automatically apply ABCDE to routine mental health", () => {
    expect(presentationModules({ number: 0, presentation: "I have depression." })).not.toContain("triage");
  });
  it("does not automatically activate disease sections on Type B", () => {
    const modules = presentationModules({ number: 2029, title: "Doctor, I need a blood test for a health check." });
    for (const module of ["triage", "history", "examination", "investigations", "differentials", "medicines"]) expect(modules).not.toContain(module);
  });
  it("does not automatically activate disease sections on Type C", () => {
    expect(presentationModules({ number: 0, presentation: "I need advice about confidentiality." })).toEqual(["ethical", "legal"]);
  });
  it("allows explicit hybrid modules without automatic medicines", () => {
    expect(presentationModules({ number: 0, presentationCategory: "B", activatedModules: ["functional", "examination", "certification"] })).toEqual(["functional", "examination", "certification"]);
  });
  it("prioritises clinical assessment for an explicitly identified emergency regardless of category", () => {
    expect(presentationModules({ number: 0, presentationCategory: "C", clinicalEmergency: true })).toEqual(expect.arrayContaining(["clinical", "triage", "history", "examination", "investigations"]));
  });
  it("respects an individual author's classification over title rules", () => {
    expect(classifyPresentation({ number: 2029, title: "Health check", presentationCategory: "C" })).toBe("C");
  });
  it("hides empty and not-applicable section data", () => {
    expect(substantive(["", "Not applicable", "N/A", "Discuss confidentiality limits."])).toEqual(["Discuss confidentiality limits."]);
  });
});