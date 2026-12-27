import { describe, expect, it } from "vitest";
import { consolidateVariants } from "./consolidateVariants";

describe("Step 11 variant consolidation", () => {
  it("merges exact diagnoses without altering clinical content", () => {
    const row = { condition: "Iron deficiency (with or without anaemia)", management: "Existing management", tests: "FBC and ferritin" };
    const variant = { variant: "Adult woman", ddx: "Iron deficiency with or without anaemia", clue: "Ask about heavy bleeding.", kind: "age-sex" as const };
    const result = consolidateVariants([row], [variant, variant]);
    expect(result.rows[0]).toMatchObject(row);
    expect(result.rows[0]?.variantContexts).toEqual([{ variant: variant.variant, ddx: variant.ddx, clue: variant.clue, kind: variant.kind }]);
    expect(result.remaining).toEqual([]);
    expect(row).not.toHaveProperty("variantContexts");
  });
  it("retains multi-diagnosis and unclassified variants exactly", () => {
    const variants = [{ variant: "Acute", ddx: "Common: viral infection; medication effect · Less common: anaemia", clue: "Must not miss: sepsis" }, { variant: "Pregnancy", ddx: "Anaemia, bleeding", clue: "Assess urgency." }];
    const result = consolidateVariants([{ condition: "Anaemia" }], variants);
    expect(result.remaining).toEqual(variants);
    expect(result.rows[0]?.variantContexts).toEqual([]);
  });
  it("does not attach an ambiguous diagnosis to multiple rows", () => {
    const variant = { variant: "Older adult", ddx: "Anaemia", clue: "Consider bleeding." };
    expect(consolidateVariants([{ condition: "Anaemia" }, { condition: "anaemia" }], [variant]).remaining).toEqual([variant]);
  });
  it("preserves variants even when no matrix rows exist", () => {
    const variant = { variant: "Child", ddx: "Other cause", clue: "Review" };
    expect(consolidateVariants([], [variant]).remaining).toEqual([variant]);
  });
});
