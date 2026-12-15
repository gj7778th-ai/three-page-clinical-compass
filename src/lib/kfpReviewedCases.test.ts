import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

type Patch = {
  options: string[];
  correctIndices: number[];
  option_by_option_v4: string[];
  scenario: string;
  references: string[];
};

describe("reviewed original KFP overlays", () => {
  const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
  const patches = read("public/exam-studio/kfp-original-rewrite.json") as Record<string, Patch>;
  const originals = read("public/studio-original/kfp.json") as { id: string }[];
  it("preserves source IDs and supplies complete, consistent feedback", () => {
    const ids = new Set(originals.map(row => row.id));
    for (const [id, patch] of Object.entries(patches)) {
      expect(ids.has(id), id).toBe(true);
      expect(patch.scenario.length).toBeGreaterThan(40);
      expect(patch.references.length).toBeGreaterThan(0);
      expect(patch.option_by_option_v4).toHaveLength(patch.options.length);
      expect(new Set(patch.correctIndices).size).toBe(patch.correctIndices.length);
      for (const i of patch.correctIndices) {
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(patch.options.length);
      }
    }
  });
});
