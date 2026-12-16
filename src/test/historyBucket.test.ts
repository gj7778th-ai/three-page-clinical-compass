import { describe, it, expect } from "vitest";
import { historyBucket } from "@/lib/discriminatingQuestions";
describe("historyBucket", () => {
  it("sends medication and allergy questions to their own heading", () => {
    expect(historyBucket("Are you taking any anticoagulants?")).toBe("meds");
    expect(historyBucket("Any allergies?")).toBe("meds");
  });
  it("sends past history questions to past medical history", () => {
    expect(historyBucket("Have you ever had surgery on your abdomen?")).toBe("pmh");
  });
  it("keeps symptom probes as discriminating questions", () => {
    expect(historyBucket("Does the pain move to the right lower abdomen?")).toBe("discriminator");
  });
});
