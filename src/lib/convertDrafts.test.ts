import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { convertAll, convertPresentation, MISSING } from "../../scripts/convert-chat-drafts.mjs";

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });
const draft = (head: string) => `#### 1. ${head}\n* **Clinical Focus:** Assess the patient.\n* **Examination:**\n  * **Abdomen:** Tenderness in RIF.\n* **Safety-netting:** Return within 24 hours if worse.\n`;
function fixture(head: string) {
  const root = mkdtempSync(join(tmpdir(), "cv-")); dirs.push(root);
  for (const f of ["src/data", "drafts/chat-extracts/pres"]) mkdirSync(join(root, f), { recursive: true });
  writeFileSync(join(root, "src/data/catalogue.json"), JSON.stringify([{ n: 50, t: "I have belly pain." }]));
  writeFileSync(join(root, "src/data/presentation-numbers.json"), JSON.stringify({ "50": 7 }));
  writeFileSync(join(root, "src/data/conditions.json"), "[]");
  writeFileSync(join(root, "drafts/chat-extracts/pres/0050.md"), draft(head));
  return root;
}

describe("chat draft conversion", () => {
  it("maps draft headings to sheet sections using the draft's own words", () => {
    const { sheet } = convertPresentation(draft("P7 (#50) — Belly pain"), { number: 50, title: "I have belly pain." });
    expect(sheet.examination).toEqual([{ area: "Abdomen", detail: "Tenderness in RIF." }]);
    expect(sheet.safetyNet).toEqual(["Return within 24 hours if worse."]);
    expect(sheet.objectives).toEqual(["Assess the patient."]);
  });
  it("marks missing sections instead of filling them", () => {
    const { sheet, missing } = convertPresentation(draft("P7 (#50) — Belly pain"), { number: 50, title: "I have belly pain." });
    expect(missing).toContain("references");
    expect(sheet.references).toEqual([MISSING]);
  });
  it("flags a heading whose P number disagrees with the catalogue", () => {
    const r = convertAll(fixture("P8 (#50) — Belly pain"));
    expect(r.converted).toHaveLength(0);
    expect(r.needsEdit[0]?.reason).toMatch(/P8.*P7/);
  });
  it("never overwrites an existing converted sheet", () => {
    const root = fixture("P7 (#50) — Belly pain");
    mkdirSync(join(root, "drafts/chat-extracts/converted/pres"), { recursive: true });
    writeFileSync(join(root, "drafts/chat-extracts/converted/pres/0050.json"), "{\"kept\":true}");
    const r = convertAll(root, { write: true });
    expect(r.skipped).toHaveLength(1);
    expect(readFileSync(join(root, "drafts/chat-extracts/converted/pres/0050.json"), "utf8")).toBe("{\"kept\":true}");
  });
});
