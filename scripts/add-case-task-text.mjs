// Adds each case's task questions (qs) to the CBD and PESCI index.json files so Exam Studio can filter by task type.
// Deterministic, no AI; re-run after any CBD/PESCI index rebuild.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
for (const dir of ["cbd", "pesci"]) {
  const p = `exam-bank/exam-studio/${dir}/index.json`; const ix = JSON.parse(readFileSync(p, "utf8"));
  for (const it of ix.items) { const f = `exam-bank/exam-studio/${dir}/${it.id}.json`; if (existsSync(f)) it.qs = (JSON.parse(readFileSync(f, "utf8")).tasks ?? []).map((t) => t.q).filter(Boolean); }
  writeFileSync(p, JSON.stringify(ix)); console.log(dir, ix.items.length);
}
