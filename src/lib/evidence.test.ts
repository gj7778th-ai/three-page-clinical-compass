import { describe, it, expect } from "vitest";
import { evidenceFor } from "./evidence";
describe("evidenceFor", () => {
  it("grades AF anticoagulation", () => expect(evidenceFor("Atrial fibrillation – apixaban")).toContain("NHFA/CSANZ AF"));
  it("falls back to consensus", () => expect(evidenceFor("Rare xyz syndrome")).toBe("Guideline consensus (TG/AMH)"));
});
