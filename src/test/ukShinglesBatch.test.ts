import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { run, TARGET } from "../../scripts/apply-uk-shingles-batch";

describe("Single sourced UK/Australian shingles option", () => {
  it("fills only the target's medicine detail without changing any pre-existing bytes", () => {
    const audit = JSON.parse(readFileSync("docs/audits/uk-shingles-batch-20261228.json", "utf8"));
    const change = audit.changes[0];
    const text = readFileSync(change.path, "utf8");
    const restored = text.slice(0, change.insertionAt) + text.slice(change.insertionAt + change.insertionLength);
    expect(createHash("sha256").update(restored).digest("hex")).toBe(change.originalSha256);
    const sheet = JSON.parse(text), original = JSON.parse(restored);
    expect(sheet.template).toEqual(original.template);
    expect(sheet.drugs).toEqual(original.drugs);
    expect(sheet.conditionMgmt.slice(0, -1)).toEqual(original.conditionMgmt);
    expect(sheet.conditionMgmt.at(-1)).toMatchObject({ condition: TARGET, initialManagement: "" });
    expect(sheet.conditionMgmt.at(-1).medicines).toContain("UK product-information regimen");
    expect(sheet.conditionMgmt.at(-1).medicines).toContain("1 g orally three times daily for 7 days");
    expect(sheet.conditionMgmt.at(-1).managementSource).toContain("2026-09-15");
    expect(audit.beforeRowsNeeding - audit.afterRowsNeeding).toBe(1);
  });
  it("is idempotent after the target medicine fields have been filled", () => {
    expect(run()).toMatchObject({ changed: false, mode: "dry-run" });
  });
});