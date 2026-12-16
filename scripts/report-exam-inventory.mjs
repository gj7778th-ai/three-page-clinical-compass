import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const formats = ["kfp", "cce", "osce", "stamps"];
const read = path => JSON.parse(readFileSync(path, "utf8"));
const report = {};
for (const format of formats) {
  const original = read(`public/studio-original/${format}.json`);
  const chunks = readdirSync(root).filter(name => new RegExp(`^${format}-[0-9]+\\.json$`).test(name));
  const generated = chunks.flatMap(name => read(join(root, name)).items);
  const originalIds = new Set(original.map(row => row.id).filter(Boolean));
  report[format] = {
    originalRows: original.length,
    generatedRows: generated.length,
    generatedWithOriginalId: generated.filter(row => row.id && originalIds.has(row.id)).length,
    note: "Raw inventory counts precede scenario deduplication and user edits."
  };
}
for (const format of ["cbd", "pesci"]) {
  const index = read(join(root, format, "index.json"));
  report[format] = { indexedRows: index.items.length };
}
const stamps = read(join(root, "stamps-original-rewrite.json"));
const osceSource = readFileSync("src/lib/osceTrainingLevel.ts", "utf8");
const licensing = [...osceSource.matchAll(/"(OSCE-[^"]+)"/g)].map(match => match[1]);
report.stamps.authoredMarkingDrafts = Object.values(stamps).filter(row => Array.isArray(row.marking)).length;
report.osce.licensingIds = new Set(licensing).size;
console.log(JSON.stringify(report, null, 2));
