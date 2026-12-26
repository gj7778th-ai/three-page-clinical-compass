import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = "public/downloads/";
const list = JSON.parse(readFileSync(dir + "templates.json", "utf8")) as { file: string; example?: string }[];
const blanks = JSON.parse(readFileSync("drafts/template-examples/blank-sha256.json", "utf8")) as Record<string, string>;
const MARK = "\n\n---\n\n## Worked example — ";

describe("downloadable templates carry a worked example", () => {
  it("names an example case for all 37 downloads", () => {
    expect(list).toHaveLength(37);
    for (const d of list) expect(d.example, d.file).toBeTruthy();
  });
  it("keeps every blank template unchanged above its example and leaves no gap unfilled in the example", () => {
    for (const d of list.filter((x) => !x.file.endsWith(".docx"))) {
      const [blank = "", example = "", ...rest] = readFileSync(dir + d.file, "utf8").split(MARK);
      expect(rest, d.file).toHaveLength(0);
      expect(createHash("sha256").update(blank).digest("hex"), d.file).toBe(blanks[d.file]);
      expect(example, d.file).toContain("Fictional example for teaching");
      expect(example.replace(/^- \[ \] /gm, "").match(/\[(?!x\])[^\]\n]*\]|_{3,}/g), d.file).toBeNull();
    }
  });
});
