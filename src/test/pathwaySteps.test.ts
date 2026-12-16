import { describe, it, expect } from "vitest";
import { stepGroups } from "@/lib/pathwaySteps";
describe("pathway step numbers", () => {
  it("entry is Step 1, well/unwell are 2A/2B, next is Step 3, references unnumbered", () => {
    const g = stepGroups(["<h2>Entry criteria</h2>", "<h2>Step 1A – Patient looks well (history first)</h2>", "<h2>Step 1B – Patient looks unwell (ABCDE first)</h2>", "<h2>Decision chart</h2>", "<h2>References</h2>"]);
    expect(g.map((x) => x.map((b) => b.label))).toEqual([["Step 1"], ["Step 2A", "Step 2B"], ["Step 3"], [""]]);
    expect(g[1]![0]!.html).toBe("<h2>Patient looks well (history first)</h2>");
  });
});
