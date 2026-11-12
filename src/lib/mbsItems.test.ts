import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const html = readFileSync("src/data/refs/care-plans.html", "utf8");
describe("Medicare items in care plan guide", () => {
  it("lists current GPCCMP items 965/967 and video 92029/92030", () => {
    for (const n of ["965", "967", "92029", "92030"]) expect(html).toContain(n);
  });
  it("only mentions retired items 721, 723, 732, 2712, 2713 next to 'Retired'", () => {
    for (const n of ["721", "723", "732", "2712", "2713"]) {
      const re = new RegExp(`\\b${n}\\b`, "g");
      let m;
      while ((m = re.exec(html))) {
        const ctx = html.slice(Math.max(0, m.index - 250), m.index + 20);
        expect(/retired/i.test(ctx), `${n} not flagged retired`).toBe(true);
      }
    }
  });
});
