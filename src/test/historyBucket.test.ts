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

describe("combined symptom questions retain their leading purpose", () => {
 it("does not move onset to past history because a later question asks about recurrence", () => {
  expect(historyBucket("When exactly did it start? Was it at its worst straight away? Have you had this before?")).toBe("discriminator");
 });
 it("keeps symptom response to medication in focused history", () => {
  expect(historyBucket("Does the pain improve with aspirin?")).toBe("discriminator");
 });
});

describe("source symptom trigger rows stay in focused history", () => {
 it.each(["Are symptoms worse with exercise, cold air, allergens, or viral infections?", "Are your symptoms worse with exercise, cold air, or allergens?", "What triggers your symptoms, including infections, smoke, vaping, allergens, exercise or aspirin and other anti-inflammatories?"])("keeps %s in Step 2A", q => expect(historyBucket(q)).toBe("discriminator"));
 it.each(["What medicines do you take?", "Are you taking aspirin?", "Any allergies?", "Have you ever had surgery?"])("keeps genuine background question %s out of discriminators", q => expect(historyBucket(q)).not.toBe("discriminator"));
});
