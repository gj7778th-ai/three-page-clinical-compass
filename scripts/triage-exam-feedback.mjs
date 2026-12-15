import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const result = { kfpFeedback: { flagged: 0, examples: [] }, stationRubrics: {} };
for (const format of ["kfp", "cce", "osce", "stamps"]) {
  const files = readdirSync(root).filter(f => new RegExp(`^${format}-[0-9]+\\.json$`).test(f));
  const rows = files.flatMap(f => read(join(root, f)).items);
  if (format === "kfp") {
    for (const row of rows) {
      const notes = row.option_by_option_v4;
      if (!Array.isArray(notes) || !Array.isArray(row.correct_indices)) continue;
      const mismatch = notes.some((note, i) => typeof note === "string" &&
        ((/^correct\s*:/i.test(note) && !row.correct_indices.includes(i)) ||
         (/^incorrect\s*:/i.test(note) && row.correct_indices.includes(i))));
      if (mismatch) {
        result.kfpFeedback.flagged++;
        if (result.kfpFeedback.examples.length < 25) result.kfpFeedback.examples.push(row.id ?? row.sid);
      }
    }
  } else {
    const frequencies = new Map();
    for (const row of rows) {
      const rubric = row.examiner_checklist;
      if (!rubric) continue;
      const key = JSON.stringify(rubric);
      const entry = frequencies.get(key) ?? { count: 0, first: row.id ?? row.sid };
      entry.count++;
      frequencies.set(key, entry);
    }
    const repeated = [...frequencies.values()].filter(x => x.count > 1).sort((a, b) => b.count - a.count);
    result.stationRubrics[format] = { rows: rows.length, repeatedRubricGroups: repeated.length, rowsInRepeatedGroups: repeated.reduce((a, x) => a + x.count, 0), examples: repeated.slice(0, 10) };
  }
}
// Match the original-first selection used by loadFormat before scenario deduplication.
const originals = read("public/studio-original/kfp.json");
const patches = read(join(root, "kfp-original-rewrite.json"));
const originalIds = new Set(originals.map(row => row.id));
const generated = readdirSync(root).filter(f => /^kfp-[0-9]+\\.json$/.test(f))
  .flatMap(f => read(join(root, f)).items).filter(row => !row.id || !originalIds.has(row.id));
const displayed = [
  ...originals.map(row => ({ ...row, ...(patches[row.id] ?? {}), correct_indices: patches[row.id]?.correctIndices ?? row.correctIndices })),
  ...generated,
];
const visible = { candidatesBeforeScenarioDeduplication: displayed.length, originalOverlays: Object.keys(patches).length,
  missingFeedback: 0, conflictingFeedback: 0, conflictExamples: [], missingExamples: [] };
for (const row of displayed) {
  const notes = row.option_by_option_v4;
  if (!Array.isArray(notes) || notes.length !== row.options?.length || notes.some(n => typeof n !== "string" || !n.trim())) {
    visible.missingFeedback++;
    if (visible.missingExamples.length < 25) visible.missingExamples.push(row.id ?? row.sid);
    continue;
  }
  const keys = row.correct_indices ?? [];
  if (notes.some((n, i) => (/^correct\\s*:/i.test(n) && !keys.includes(i)) || (/^incorrect\\s*:/i.test(n) && keys.includes(i)))) {
    visible.conflictingFeedback++;
    if (visible.conflictExamples.length < 25) visible.conflictExamples.push(row.id ?? row.sid);
  }
}
result.kfpDisplayedCandidates = visible;
console.log(JSON.stringify({ ...result, note: "Heuristic flags require manual review. Repeated rubrics may be appropriate. Raw generated rows include original-ID overlaps." }, null, 2));
