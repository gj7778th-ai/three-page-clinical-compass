import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const reviewed = new Set(["CBD-001", "CBD-002", "CBD-003", "CBD-004", "CBD-005", "CBD-006", "CBD-007", "CBD-008", "CBD-009", "PESCI-098"]);
const failures = [];
const report = {};
for (const bank of ["cbd", "pesci"]) {
  const dir = join(root, bank);
  const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8"));
  const ids = new Set();
  let checked = 0;
  for (const row of index.items) {
    if (ids.has(row.id)) failures.push(`${bank}: duplicate ${row.id}`);
    ids.add(row.id);
    if (!/^(CBD|PESCI)-\d{3}$/.test(row.id)) {
      failures.push(`${bank}: invalid ID`);
      continue;
    }
    const item = JSON.parse(readFileSync(join(dir, row.id + ".json"), "utf8"));
    if (item.id !== row.id) failures.push(`${row.id}: ID mismatch`);
    if (!reviewed.has(row.id)) continue;
    checked++;
    if (!Array.isArray(item.tasks) || item.tasks.length !== row.tasks) failures.push(`${row.id}: task count mismatch`);
    if (Array.isArray(row.qs) && JSON.stringify(row.qs) !== JSON.stringify(item.tasks.map(t => t.q))) failures.push(`${row.id}: question index mismatch`);
    for (const [i, task] of (item.tasks ?? []).entries()) {
      if (!task.q?.trim() || !task.model?.trim() || !task.points?.length) failures.push(`${row.id} task ${i + 1}: incomplete`);
      if (new Set((task.points ?? []).map(p => p.trim().toLowerCase())).size !== (task.points ?? []).length) failures.push(`${row.id} task ${i + 1}: duplicate criteria`);
    }
  }
  report[bank] = { indexed: ids.size, reviewedChecked: checked };
}
console.log(JSON.stringify({ report, failures, note: "Structural checks do not establish clinical accuracy." }, null, 2));
if (failures.length) process.exitCode = 1;
