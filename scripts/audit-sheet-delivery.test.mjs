import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { auditSheetDelivery } from "./audit-sheet-delivery.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "atlas-delivery-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(rel, data) {
    const p = join(root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, JSON.stringify(data));
    return createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 16);
  }
  for (const dir of ["src/data/cardio", "src/data/pres", "src/data/cond", "public/data/cardio", "public/data/pres"]) {
    mkdirSync(join(root, dir), { recursive: true });
  }
  const p = { title: "presentation" }, c = { title: "condition" };
  const hash = write("src/data/pres/0001.json", p);
  write("public/data/pres/0001.json", p);
  write("src/data/cardio/0001.json", { title: "legacy" });
  write("public/data/cardio/0001.json", { title: "legacy" });
  const hiddenHash = write("src/data/cond/0002.json", c);
  const manifest = { presentations: { 1: `/data/pres/0001.json?v=${hash}` }, conditions: { 2: `hidden:${hiddenHash}` } };
  write("src/data/sheet-manifest.json", manifest);
  write("src/data/catalogue.json", [{ n: 1 }, { n: 3 }]);
  write("src/data/conditions.json", [{ n: 2 }]);
  write("bundle.json", { 2: c });
  return { root, write, manifest };
}

test("reports unfinished catalogue entries and preserves pres precedence", (t) => {
  const { root } = fixture(t);
  const report = auditSheetDelivery(root, "bundle.json");
  assert.deepEqual(report.counts.presentations, { catalogue: 2, built: 1, missing: 1, unlisted: 0 });
  assert.deepEqual(report.counts.conditions, { catalogue: 1, built: 1, missing: 0, unlisted: 0 });
  assert.equal(report.shadowed, 1);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
});
test("detects a missing manifest entry, stale public asset and obsolete mapped ID", (t) => {
  const { root, write, manifest } = fixture(t);
  delete manifest.presentations[1];
  manifest.presentations[9] = "/data/pres/0009.json?v=invalid";
  write("src/data/sheet-manifest.json", manifest);
  write("public/data/pres/0001.json", { title: "wrong content" });
  const { errors } = auditSheetDelivery(root);
  assert(errors.includes("Missing or stale manifest: presentations/1"));
  assert(errors.includes("Public asset differs from source: pres/0001.json"));
  assert(errors.includes("Manifest points to nonexistent source: presentations/9"));
});
test("detects public stale files and refuses all numeric public condition sheets", (t) => {
  const { root, write } = fixture(t);
  write("public/data/pres/9999.json", {});
  write("public/data/cond/0002.json", {});
  const { errors } = auditSheetDelivery(root);
  assert(errors.includes("Public asset has no current source: pres/9999.json"));
  assert(errors.includes("Private condition exposed as static asset: cond/0002.json"));
});
test("detects source ID collisions and missing catalogue registrations", (t) => {
  const { root, write } = fixture(t);
  write("src/data/pres/1.json", {});
  write("src/data/catalogue.json", [{ n: 3 }, { n: 3 }]);
  const { errors } = auditSheetDelivery(root);
  assert(errors.includes("Duplicate or invalid canonical ID: pres/1.json"));
  assert(errors.includes("Duplicate or invalid catalogue ID: presentations/3"));
  assert(errors.includes("Built presentations missing catalogue IDs: 1"));
});
test("keeps private upload status separate and compares a supplied local bundle", (t) => {
  const { root, write } = fixture(t);
  const unchecked = auditSheetDelivery(root);
  assert.equal(unchecked.errors.length, 0);
  assert.match(unchecked.warnings[0], /not checked/);
  write("bundle.json", { 9: {} });
  const { errors } = auditSheetDelivery(root, "bundle.json");
  assert(errors.includes("Missing or stale private condition bundle record: 2"));
  assert(errors.includes("Private condition bundle record has no source: 9"));
});
test("rejects malformed source data and stale manifest hashes", (t) => {
  const { root, write, manifest } = fixture(t);
  writeFileSync(join(root, "src/data/pres/0002.json"), "{bad");
  manifest.conditions[2] = "hidden:wrong";
  write("src/data/sheet-manifest.json", manifest);
  const { errors } = auditSheetDelivery(root);
  assert(errors.includes("Cannot read valid source JSON: pres/0002.json"));
  assert(errors.includes("Missing or stale manifest: conditions/2"));
});
