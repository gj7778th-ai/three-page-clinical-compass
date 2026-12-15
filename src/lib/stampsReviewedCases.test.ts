import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

type StampsPatch = {
  tasks: string[];
  marking?: { criterion: string; detail: string; marks: number; group: string }[];
  references?: string[];
};

describe("rural StAMPS marking drafts", () => {
  const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
  const patches = read("public/exam-studio/stamps-original-rewrite.json") as Record<string, StampsPatch>;
  const originals = read("public/studio-original/stamps.json") as { id: string }[];
  it("links authored rubrics to original cases and covers each task", () => {
    const ids = new Set(originals.map(row => row.id));
    for (const id of ["STAMPS-001", "STAMPS-003", "STAMPS-005", "STAMPS-007", "STAMPS-009"]) {
      const patch = patches[id];
      expect(ids.has(id), id).toBe(true);
      expect(patch.tasks, id).toHaveLength(3);
      expect(patch.references?.length, id).toBeGreaterThan(0);
      for (let n = 1; n <= 3; n++) {
        const items = patch.marking?.filter(item => item.group === `Task ${n}`) ?? [];
        expect(items.length, id).toBeGreaterThan(0);
        for (const item of items) {
          expect(item.criterion.length).toBeGreaterThan(5);
          expect(item.detail.length).toBeGreaterThan(15);
          expect(item.marks).toBeGreaterThan(0);
        }
      }
    }
  });
});
