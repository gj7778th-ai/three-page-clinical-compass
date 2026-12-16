import { describe, it, expect } from "vitest";
// @ts-expect-error plain JS module
import { mergeAgeSex } from "../../scripts/age-sex-variants.mjs";
const old = [{ variant: "Irregular", ddx: "AF", clue: "ECG" }];
describe("patient-group variant rows", () => {
  it("keeps existing rows and appends new ones", () => {
    const r = mergeAgeSex(old, [{ variant: "Older adult 65+", ddx: "AF", clue: "Check thyroid" }], false);
    expect(r[0]).toEqual(old[0]); expect(r).toHaveLength(2); expect(r[1].kind).toBe("age-sex");
  });
  it("adds nothing to non-clinical sheets", () => {
    expect(mergeAgeSex(old, [{ variant: "Child", ddx: "x", clue: "y" }], true)).toBe(old);
  });
  it("skips duplicates and incomplete rows", () => {
    expect(mergeAgeSex(old, [{ variant: "irregular", ddx: "x", clue: "y" }, { variant: "Child", ddx: "", clue: "y" }], false)).toBe(old);
  });
});
