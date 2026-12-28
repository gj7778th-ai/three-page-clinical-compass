import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectImport, applyImport } from "../../scripts/import-presentations.mjs";

const directories: string[] = [];
afterEach(() => { for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true }); });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "atlas-import-"));
  directories.push(root);
  for (const folder of ["src/data/pres", "src/data/cardio", "incoming"]) mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, "src/data/catalogue.json"), JSON.stringify([{ n: 1293, t: "I am considering elective single-embryo transfer." }]));
  writeFileSync(join(root, "src/data/presentation-numbers.json"), JSON.stringify({ "1293": 700 }));
  // Reuse existing content solely as a temporary format fixture, never as a new clinical sheet.
  const sheet = JSON.parse(readFileSync("src/data/pres/2864.json", "utf8"));
  // The source sheet also carries in-project management rows with no medicine cell; an external import never does.
  sheet.conditionMgmt = (sheet.conditionMgmt ?? []).filter((row: { medicines?: string; sideEffects?: string; contraindications?: string; monitoring?: string }) => row.medicines && row.sideEffects && row.contraindications && row.monitoring);
  sheet.id = "p-1293"; sheet.number = 1293; sheet.presentation = "I am considering elective single-embryo transfer.";
  const directory = join(root, "incoming");
  return { root, directory, sheet, file: join(directory, "1293.json"), target: join(root, "src/data/pres/1293.json") };
}

describe("external presentation import safety", () => {
  it("defaults to inspection without writing and preserves external bytes when applied", () => {
    const f = fixture();
    const bytes = JSON.stringify(f.sheet, null, 2) + "\n";
    writeFileSync(f.file, bytes);
    const report = inspectImport(f.root, f.directory);
    expect(report.errors).toEqual([]);
    expect(report.accepted.map((item) => item.id)).toEqual([1293]);
    expect(existsSync(f.target)).toBe(false);
    expect(applyImport(f.root, report)).toBe(1);
    expect(readFileSync(f.target, "utf8")).toBe(bytes);
  });
  it.each(["pres", "cardio"])("does not overwrite existing %s content", (folder) => {
    const f = fixture();
    const existing = join(f.root, `src/data/${folder}/1293.json`);
    writeFileSync(existing, '{"original":true}');
    writeFileSync(f.file, JSON.stringify(f.sheet));
    const report = inspectImport(f.root, f.directory);
    expect(report.skipped.map((item) => item.id)).toEqual([1293]);
    expect(applyImport(f.root, report)).toBe(0);
    expect(readFileSync(existing, "utf8")).toBe('{"original":true}');
  });
  it("blocks a whole batch with duplicate catalogue identifiers", () => {
    const f = fixture();
    writeFileSync(f.file, JSON.stringify(f.sheet));
    writeFileSync(join(f.directory, "duplicate.json"), JSON.stringify(f.sheet));
    const report = inspectImport(f.root, f.directory);
    expect(report.errors.some((error) => error.error.includes("Duplicate catalogue ID 1293"))).toBe(true);
    expect(() => applyImport(f.root, report)).toThrow("Import blocked");
    expect(existsSync(f.target)).toBe(false);
  });
  it("rejects display P numbers used as catalogue IDs", () => {
    const f = fixture(); f.sheet.number = 700;
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectImport(f.root, f.directory).errors.some((error) => error.error.includes("catalogue ID"))).toBe(true);
  });
  it("rejects mismatched presentation titles", () => {
    const f = fixture(); f.sheet.presentation = "A different consultation";
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectImport(f.root, f.directory).errors.some((error) => error.error.includes("match catalogue title"))).toBe(true);
  });
  it("rejects incomplete reader structures and unfinished content", () => {
    const f = fixture(); f.sheet.drugs = [{ drug: "Incomplete" }];
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectImport(f.root, f.directory).errors.some((error) => error.error.includes("drugs.0.dose"))).toBe(true);
    f.sheet.drugs = []; f.sheet.title = "TODO";
    writeFileSync(f.file, JSON.stringify(f.sheet));
    expect(inspectImport(f.root, f.directory).errors.some((error) => error.error.includes("placeholder"))).toBe(true);
  });
  it("reports malformed JSON and empty import folders", () => {
    const f = fixture();
    expect(inspectImport(f.root, f.directory).errors).toHaveLength(1);
    writeFileSync(f.file, "{");
    expect(inspectImport(f.root, f.directory).errors).toHaveLength(1);
  });
  it("refuses to replace a file created after inspection", () => {
    const f = fixture();
    writeFileSync(f.file, JSON.stringify(f.sheet));
    const report = inspectImport(f.root, f.directory);
    writeFileSync(f.target, '{"newer":true}');
    expect(() => applyImport(f.root, report)).toThrow();
    expect(readFileSync(f.target, "utf8")).toBe('{"newer":true}');
  });
});