import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const originals = read("public/studio-original/kfp.json");
const patches = read(join(root, "kfp-original-rewrite.json"));
const ids = new Set(originals.map(row => row.id));
const generated = readdirSync(root).filter(file => /^kfp-[0-9]+\.json$/.test(file))
  .flatMap(file => read(join(root, file)).items).filter(row => !row.id || !ids.has(row.id));
const candidates = [
  ...originals.map(row => ({ ...row, ...(patches[row.id] ?? {}), correct_indices: patches[row.id]?.correctIndices ?? row.correctIndices })),
  ...generated,
];
const queue = [];
for (const row of candidates) {
  const notes = row.option_by_option_v4;
  const keys = row.correct_indices ?? [];
  let reason = "";
  if (!Array.isArray(notes) || notes.length !== row.options?.length || notes.some(note => typeof note !== "string" || !note.trim())) {
    reason = "missing-option-feedback";
  } else if (notes.some((note, i) => (/^correct\s*:/i.test(note) && !keys.includes(i)) || (/^incorrect\s*:/i.test(note) && keys.includes(i)))) {
    reason = "explicit-feedback-key-conflict";
  }
  if (reason) queue.push({ id: row.id ?? row.sid, reason, status: "needs-review" });
}
console.log(JSON.stringify({
  scope: "Original-first candidates before scenario deduplication and user edits. Heuristics do not establish clinical accuracy.",
  count: queue.length, items: queue
}, null, 2));
