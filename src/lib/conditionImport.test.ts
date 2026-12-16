import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectConditionImport, applyConditionImport } from "../../scripts/import-conditions.mjs";

const directories: string[] = [];
afterEach(() => { for (const d of directories.splice(0)) rmSync(d, { recursive: true, force: true }); });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "atlas-cond-"));
  directories.push(root);
  for (const folder of ["src/data/cond", "incoming"]) mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, "src/data/conditions.json"), JSON.stringify([{ n: 2215, t: "Endometriosis", sys: "Gynaecology & Breast" }]));
  // Existing sheet reused only as a temporary format fixture.
  const sheet = JSON.parse(readFileSync("src/data/cond/0001.json", "utf8"));
  sheet.n = 2215; sheet.title = "Endometriosis";
  const directory = join(root, "incoming");
  return { root, directory, sheet, file: join(directory, "2215.json"), target: join(root, "src/data/cond/2215.json") };
}

describe("external condition import safety", () => {
  it("dry-run writes nothing; apply preserves bytes", () => {
    const f = fixture();
    const bytes = JSON.stringify(f.sheet, null, 2) + "\n";
    writeFileSync(f.file, bytes);
    const report = inspectConditionImport(f.root, f.directory);
    expect(report.errors).toEqual([]);
    expect(existsSync(f.target)).toBe(false);
    expect(applyConditionImport(f.root, report)).toBe(1);
    expect(readFileSync(f.target, "utf8")).toBe(bytes);
  });
  it("refuses to overwrite an existing sheet", () => {
    const f = fixture();
    writeFileSync(f.target, '{"original":true}');
    writeFileSync(f.file, JSON.stringify(f.sheet));
    const report = inspectConditionImport(f.root, f.directory);
    expect(report.skipped.map((s) => s.id)).toEqual([2215]);
    expect(applyConditionImport(f.root, report)).toBe(0);
    expect(readFileSync(f.target, "utf8")).toBe('{"original":true}');
  });
  it("rejects unknown numbers", () => {
    const f = fixture(); f.sheet.n = 9999;
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectConditionImport(f.root, f.directory).errors[0]?.error).toContain("catalogue number");
  });
  it("rejects title mismatch", () => {
    const f = fixture(); f.sheet.title = "Adenomyosis";
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectConditionImport(f.root, f.directory).errors[0]?.error).toContain("Endometriosis");
  });
  it("rejects missing sections and blocks the whole batch", () => {
    const f = fixture(); delete f.sheet.long.references;
    writeFileSync(f.file, JSON.stringify(f.sheet));
    const report = inspectConditionImport(f.root, f.directory);
    expect(report.errors[0]?.error).toContain("long.references");
    expect(() => applyConditionImport(f.root, report)).toThrow("Import blocked");
  });
  it("rejects placeholder text", () => {
    const f = fixture(); f.sheet.short.summary = "TODO write this";
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectConditionImport(f.root, f.directory).errors[0]?.error).toContain("placeholder");
  });
  it("accepts every already-packaged sheet shape (sample)", () => {
    for (const id of ["0001", "0050", "0100"]) {
      const f = fixture();
      const s = JSON.parse(readFileSync(`src/data/cond/${id}.json`, "utf8"));
      if (!s.long?.references?.length) continue;
      s.n = 2215; s.title = "Endometriosis";
      writeFileSync(f.file, JSON.stringify(s));
      expect(inspectConditionImport(f.root, f.directory).errors).toEqual([]);
    }
  });
});
