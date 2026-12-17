import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/exam-studio";
const reviewed = new Set(["CBD-001", "CBD-002", "CBD-003", "CBD-004", "CBD-005", "CBD-006", "CBD-007", "CBD-008", "CBD-009", "PESCI-003", "PESCI-004", "PESCI-005", "PESCI-006", "PESCI-007", "PESCI-008", "CBD-010", "CBD-011", "CBD-012", "CBD-013", "CBD-014", "PESCI-011", "PESCI-012", "PESCI-013", "PESCI-014", "PESCI-015", "CBD-015", "CBD-016", "CBD-017", "CBD-018", "CBD-019", "PESCI-016", "PESCI-017", "PESCI-018", "PESCI-019", "PESCI-020", "PESCI-098"]);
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
const stamps = JSON.parse(readFileSync(join(root, "stamps-original-rewrite.json"), "utf8"));
for (const id of ["STAMPS-B45-045", "STAMPS-165", "STAMPS-010", "STAMPS-011", "STAMPS-012", "STAMPS-013", "STAMPS-014", "STAMPS-015", "STAMPS-016", "STAMPS-017", "STAMPS-018", "STAMPS-019", "STAMPS-020", "STAMPS-021", "STAMPS-022", "STAMPS-023", "STAMPS-024", "STAMPS-025", "STAMPS-026", "STAMPS-027", "STAMPS-028", "STAMPS-029", "STAMPS-030", "STAMPS-031", "STAMPS-032", "STAMPS-033", "STAMPS-034", "STAMPS-035", "STAMPS-036", "STAMPS-037", "STAMPS-038", "STAMPS-039", "STAMPS-040", "STAMPS-041", "STAMPS-042", "STAMPS-043", "STAMPS-044", "STAMPS-045", "STAMPS-046", "STAMPS-047", "STAMPS-048", "STAMPS-049", "STAMPS-050", "STAMPS-051", "STAMPS-052", "STAMPS-053", "STAMPS-054", "STAMPS-055", "STAMPS-056", "STAMPS-057", "STAMPS-058", "STAMPS-059", "STAMPS-060", "STAMPS-061", "STAMPS-062", "STAMPS-063", "STAMPS-064", "STAMPS-065", "STAMPS-066", "STAMPS-067", "STAMPS-068", "STAMPS-069", "STAMPS-070", "STAMPS-071", "STAMPS-072", "STAMPS-073", "STAMPS-074", "STAMPS-075", "STAMPS-076", "STAMPS-077", "STAMPS-078", "STAMPS-079"]) {
  const item = stamps[id];
  if (!item || item.tasks?.length !== 3 || item.marking?.length !== 9) {
    failures.push(`${id}: missing StAMPS tasks or marking`);
    continue;
  }
  if (!id.includes("B45") && id !== "STAMPS-165" && (!item.references?.length || !item.modelAnswer?.trim() || !item.reviewNote?.includes("review"))) failures.push(`${id}: missing clinical review metadata`);
  for (const group of ["Task 1", "Task 2", "Task 3"]) {
    const points = item.marking.filter(p => p.group === group);
    if (points.length !== 3 || points.some(p => !p.criterion?.trim() || !p.detail?.trim() || p.marks !== 1)) failures.push(`${id}: invalid ${group}`);
  }
}
report.stamps = { authoredRubricsChecked: 72 };
for (const id of ["STAMPS-015", "STAMPS-016", "STAMPS-017", "STAMPS-018", "STAMPS-019", "STAMPS-020", "STAMPS-021", "STAMPS-022", "STAMPS-023", "STAMPS-024", "STAMPS-025", "STAMPS-026", "STAMPS-027", "STAMPS-028", "STAMPS-029"]) {
  const refs = stamps[id]?.references ?? [];
  if (!refs.length || refs.some(ref => !ref.startsWith("https://"))) failures.push(`${id}: missing HTTPS reference`);
}
const kfp = JSON.parse(readFileSync(join(root, "kfp-003.json"), "utf8")).items.find(x => x.sid === "KFP-00501");
if (!kfp || !Array.isArray(kfp.selection_groups)) failures.push("KFP-00501: missing stage groups");
else {
  const covered = kfp.selection_groups.flatMap(g => g.options);
  if (new Set(covered).size !== kfp.options.length || covered.some(i => i < 0 || i >= kfp.options.length)) failures.push("KFP-00501: invalid option groups");
  for (const g of kfp.selection_groups) {
    if (kfp.correct_indices.filter(i => g.options.includes(i)).length > g.max) failures.push("KFP-00501: key exceeds stage limit");
  }
}
const kfpRows = JSON.parse(readFileSync(join(root, "kfp-003.json"), "utf8")).items;
for (const item of kfpRows.filter(x => ["KFP-00501", "KFP-00502", "KFP-00503", "KFP-00504", "KFP-00505"].includes(x.sid))) {
  const keyed = item.correct_indices.map(i => item.options[i]).sort();
  if (JSON.stringify(keyed) !== JSON.stringify([...(item.answer_texts ?? [])].sort())) failures.push(`${item.sid}: answer text mismatch`);
  if (item.option_by_option_v4?.length !== item.options.length) failures.push(`${item.sid}: option feedback count mismatch`);
}
const osceSource = JSON.parse(readFileSync("public/studio-original/osce.json", "utf8"));
const osceIds = new Set(osceSource.map(row => row.id));
const oscePatches = JSON.parse(readFileSync(join(root, "osce-scenario-expansions.json"), "utf8"));
const postgraduateBatch = ["OSCE-S004", "OSCE-S005", "OSCE-S016", "OSCE-S019", "OSCE-S025", "OSCE-S030", "OSCE-S031", "OSCE-S032", "OSCE-S033", "OSCE-S034"];
for (const id of postgraduateBatch) {
  const patch = oscePatches[id];
  if (!osceIds.has(id) || !patch) { failures.push(`${id}: missing source or expansion`); continue; }
  if (!patch.scenario?.trim() || !patch.candidateTask?.trim() || !patch.modelAnswer?.trim() || !patch.criticalErrors?.trim()) failures.push(`${id}: incomplete scenario`);
  if (!patch.references?.length || patch.references.some(url => !url.startsWith("https://"))) failures.push(`${id}: invalid references`);
  if (!patch.reviewNote?.includes("review")) failures.push(`${id}: missing review status`);
  for (const group of ["Task 1", "Task 2", "Task 3", "Task 4"]) {
    const points = (patch.checklist ?? []).filter(point => point.group === group);
    if (points.length < 2 || points.some(point => !point.criterion?.trim() || !(point.marks > 0))) failures.push(`${id}: invalid ${group}`);
  }
}
report.osce = { postgraduateExpansionsChecked: postgraduateBatch.length };
const kfpPatches = JSON.parse(readFileSync(join(root, "kfp-original-rewrite.json"), "utf8"));
const kfpOriginalIds = new Set(JSON.parse(readFileSync("public/studio-original/kfp.json", "utf8")).map(row => row.id));
for (const [id, patch] of Object.entries(kfpPatches)) {
  if (!kfpOriginalIds.has(id) || !patch.scenario?.trim()) failures.push(`${id}: invalid KFP scenario overlay`);
}
console.log(JSON.stringify({ report, failures, note: "Structural checks do not establish clinical accuracy." }, null, 2));
if (failures.length) process.exitCode = 1;
