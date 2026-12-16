import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { splitAll, validateItem } from "../../scripts/split-exam-drafts.mjs";
import { setReview, loadApproved } from "../../scripts/review-queue.mjs";

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });
const reply = "Content:\n### MCQ-REV-001 | Renal (Test)\nA man has K 6.1.\n**Best?**\n- A. Wait\n- B. Same-day ECG\n\n**Answer: B.** Hyperkalaemia needs an ECG.\n";
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "sx-")); dirs.push(root);
  for (const f of ["src/data/cond", "src/data/pres", "drafts/chat-extracts/exam/kfp", "public/exam"]) mkdirSync(join(root, f), { recursive: true });
  for (const f of ["conditions.json", "catalogue.json"]) writeFileSync(join(root, "src/data", f), "[]");
  writeFileSync(join(root, "src/data/presentation-numbers.json"), "{}");
  writeFileSync(join(root, "public/exam/index.json"), JSON.stringify({ units: [{ id: "chest-pain", topic: "x", source: "y" }] }));
  writeFileSync(join(root, "public/exam/chest-pain.json"), "{\"keep\":1}");
  writeFileSync(join(root, "drafts/chat-extracts/exam/kfp/msg-1.md"), reply);
  return root;
}

describe("exam draft split", () => {
  it("splits a reply into a single MCQ with the reply's answer", () => {
    const r = splitAll(fixture());
    expect(r.items).toHaveLength(1);
    expect(r.items[0]?.problems).toEqual([]);
  });
  it("flags an answer that points to no option", () => {
    expect(validateItem("mcq", { stem: "s", options: ["a", "b"], answer: 4, why: "w" })).toContain("Answer does not point to a listed option.");
  });
  it("loads only approved items and leaves other units unchanged", () => {
    const root = fixture();
    splitAll(root, { write: true });
    expect(loadApproved(root, { write: true }).written).toBe(0);
    setReview(root, "exam-REC-1-MCQ-REV-001", "approved");
    expect(loadApproved(root, { write: true }).written).toBe(1);
    const unit = JSON.parse(readFileSync(join(root, "public/exam/recovered.json"), "utf8"));
    expect(unit.mcq[0].answer).toBe(1);
    expect(readFileSync(join(root, "public/exam/chest-pain.json"), "utf8")).toBe("{\"keep\":1}");
  });
});
