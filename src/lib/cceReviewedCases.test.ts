import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

type CcePatch = {
  brief: string;
  checklist: { criterion: string; marks: number; detail: string }[];
  modelAnswer: string;
  references: string[];
  reviewNote: string;
};

describe("authored CCE overlays", () => {
  const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
  const patches = read("public/exam-studio/cce-original-rewrite.json") as Record<string, CcePatch>;
  const originals = read("public/studio-original/cce.json") as { id: string; checklist: { marks: number }[] }[];
  it("preserves case IDs and available marks with specific criteria", () => {
    const byId = new Map(originals.map(row => [row.id, row]));
    for (const [id, patch] of Object.entries(patches)) {
      const original = byId.get(id);
      expect(original, id).toBeDefined();
      expect(patch.brief.length, id).toBeGreaterThan(40);
      expect(patch.checklist.length, id).toBeGreaterThan(3);
      expect(new Set(patch.checklist.map(item => item.criterion)).size, id).toBe(patch.checklist.length);
      expect(patch.checklist.reduce((n, item) => n + item.marks, 0), id)
        .toBe(original!.checklist.reduce((n, item) => n + item.marks, 0));
      expect(patch.modelAnswer.length, id).toBeGreaterThan(40);
      expect(patch.references.length, id).toBeGreaterThan(0);
      for (const url of patch.references) expect(new URL(url).protocol).toBe("https:");
      expect(patch.reviewNote, id).toContain("physician review pending");
    }
  });
});
