import { describe, it, expect } from "vitest";
import { evidenceFor } from "./evidence";
describe("evidenceFor", () => {
  it("grades AF anticoagulation", () => expect(evidenceFor("Atrial fibrillation – apixaban")).toContain("NHFA/CSANZ AF"));
  it("flags unknown evidence", () => expect(evidenceFor("Rare xyz syndrome")).toBe("Reference not verified — clinical review required"));
  it("flags legacy keyword evidence as unverified", () => expect(evidenceFor("Atrial fibrillation – apixaban")).toContain("Unverified"));
  it("links pronator syndrome evidence", () => expect(evidenceFor("Pronator Syndrome")).toContain("PMC11764074"));
});
