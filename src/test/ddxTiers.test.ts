import { describe, it, expect } from "vitest";
import { splitDdx } from "@/lib/ddxTiers";
describe("splitDdx", () => {
  it("flags life-threatening causes as must not miss and keeps others", () => {
    const r = splitDdx(["Renal Colic", "Aortic Dissection", "Musculoskeletal Back Pain", "Mesenteric Ischaemia"]);
    expect(r.mustNotMiss).toEqual(["Aortic Dissection", "Mesenteric Ischaemia"]);
    expect(r.other).toEqual(["Renal Colic", "Musculoskeletal Back Pain"]);
  });
});
