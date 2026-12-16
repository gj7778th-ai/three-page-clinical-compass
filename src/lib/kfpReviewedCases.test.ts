import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { hasConflictingKfpFeedback } from "./examStudio";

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
      if (!patch.options) continue; // Scenario-only overlays retain the original answer key.
      expect(patch.references.length).toBeGreaterThan(0);
      expect(patch.option_by_option_v4).toHaveLength(patch.options.length);
      expect(new Set(patch.correctIndices).size).toBe(patch.correctIndices.length);
      expect(hasConflictingKfpFeedback(patch.option_by_option_v4, patch.correctIndices), id).toBe(false);
      for (const i of patch.correctIndices) {
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(patch.options.length);
      }
    }
  });
  it("keeps reviewed generated KFP feedback aligned with the key", () => {
    const rows = read("public/exam-studio/kfp-001.json").items as {
      sid: string; options: string[]; correct_indices: number[]; option_by_option_v4: string[];
    }[];
    const reviewed = ["KFP-00014", "KFP-00020", "KFP-00029", "KFP-00054", "KFP-00057",
      "KFP-00064", "KFP-00079", "KFP-00084", "KFP-00092", "KFP-00095",
      "KFP-00096", "KFP-00105", "KFP-00111", "KFP-00119", "KFP-00123"];
    for (const id of reviewed) {
      const row = rows.find(item => item.sid === id);
      expect(row, id).toBeDefined();
      expect(row!.option_by_option_v4, id).toHaveLength(row!.options.length);
      expect(hasConflictingKfpFeedback(row!.option_by_option_v4, row!.correct_indices), id).toBe(false);
    }
  });
});
