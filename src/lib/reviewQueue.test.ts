import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildQueue, setReview, loadApproved } from "../../scripts/review-queue.mjs";

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "rq-"));
  dirs.push(root);
  for (const f of ["src/data/cond", "src/data/pres", "drafts/chat-extracts/cond"]) mkdirSync(join(root, f), { recursive: true });
  writeFileSync(join(root, "src/data/conditions.json"), JSON.stringify([{ n: 2215, t: "Endometriosis", sys: "Gynaecology & Breast" }]));
  writeFileSync(join(root, "src/data/catalogue.json"), "[]");
  writeFileSync(join(root, "src/data/presentation-numbers.json"), "{}");
  const sheet = JSON.parse(readFileSync("src/data/cond/0001.json", "utf8"));
  sheet.n = 2215; sheet.title = "Endometriosis";
  writeFileSync(join(root, "drafts/chat-extracts/cond/2215.json"), JSON.stringify(sheet));
  return root;
}

describe("review queue loading", () => {
  it("does not load a valid draft until the owner approves it", () => {
    const root = fixture();
    expect(buildQueue(root)[0]?.ready).toBe(true);
    expect(loadApproved(root, { write: false }).loadable).toEqual([]);
  });
  it("loads an approved draft without changing its number", () => {
    const root = fixture();
    setReview(root, "cond-2215.json", "approved");
    const before = readFileSync(join(root, "drafts/chat-extracts/cond/2215.json"));
    const dryRun = loadApproved(root, { write: false });
    expect(dryRun.loadable).toEqual(["C2215"]);
    expect(existsSync(join(root, "src/data/cond/2215.json"))).toBe(false);
    cpSync(join(root, "drafts/chat-extracts/cond/2215.json"), join(root, "src/data/cond/2215.json"));
    expect(readFileSync(join(root, "src/data/cond/2215.json"))).toEqual(before);
  });
  it("blocks an approved draft when a sheet with that number already exists", () => {
    const root = fixture();
    writeFileSync(join(root, "src/data/cond/2215.json"), "{}");
    setReview(root, "cond-2215.json", "approved");
    const r = loadApproved(root, { write: false });
    expect(r.loadable).toEqual([]);
    expect(r.blocked[0]?.problems[0]).toMatch(/already exists/);
  });
});
