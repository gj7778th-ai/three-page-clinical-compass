import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const entries = [];
for (const bank of ["cbd", "pesci"]) {
  const index = read(join(root, bank, "index.json"));
  for (const row of index.items) {
    const item = read(join(root, bank, row.id + ".json"));
    const reasons = [];
    if (!Array.isArray(item.references) || !item.references.length) reasons.push("missing case references");
    for (const [i, task] of (item.tasks ?? []).entries()) {
      const body = [task.q, task.model, ...(task.points ?? [])].join(" ");
      if (/\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|μg|mmol|mg\/kg|mL\/kg)\b/i.test(body))
        reasons.push("task " + (i + 1) + ": dose or quantity mentioned");
      if (/\b(?:shock|overdose|seizure|anaphylaxis|suicid|hyperkalaemia|withdrawal|sepsis)\w*/i.test(body))
        reasons.push("task " + (i + 1) + ": acute safety topic");
      if (!task.model?.trim() || !task.points?.length) reasons.push("task " + (i + 1) + ": missing model or marking");
    }
    if (reasons.length) entries.push({ id: row.id, bank, reasons, status: "needs clinical review" });
  }
}
console.log(JSON.stringify({
  scope: "Heuristic prioritisation of indexed cases. Flags do not establish errors or clinical approval.",
  count: entries.length,
  items: entries
}, null, 2));
