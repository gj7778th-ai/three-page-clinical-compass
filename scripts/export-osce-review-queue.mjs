import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const source = read("public/studio-original/osce.json");
const patches = read("public/exam-studio/osce-scenario-expansions.json");
const allocation = readFileSync("src/lib/osceTrainingLevel.ts", "utf8");
const licensing = new Set([...allocation.matchAll(/"(OSCE-[^"]+)"/g)].map(match => match[1]));
const urgent = /sepsis|shock|stroke|anaphylaxis|eclampsia|ketoacidosis|ectopic|haemorrhage|hemorrhage|hypoglyc|airway|suicid|torsion|ischaemia|asthma|overdose/i;
const generic = /communication & consultation skills|clinical information gathering & reasoning|clinical management & safety.netting|professionalism, whole.person/i;
const rows = source.map(row => {
  const patch = patches[row.id];
  const caseRow = { ...row, ...patch };
  const criteria = Array.isArray(caseRow.checklist) ? caseRow.checklist : [];
  const flags = [];
  if (!patch) flags.push("no authored expansion");
  if (!caseRow.scenario || caseRow.scenario.length < 100) flags.push("short scenario");
  if (!Array.isArray(caseRow.references) || !caseRow.references.length) flags.push("no linked references");
  if (criteria.some(c => generic.test(c.criterion ?? ""))) flags.push("generic marking");
  if (!criteria.length) flags.push("no marking");
  if (!caseRow.modelAnswer) flags.push("no model answer");
  return {
    id: row.id,
    title: row.title,
    targetLevel: licensing.has(row.id) ? "AMC/PLAB" : "postgraduate",
    priority: urgent.test([row.title, caseRow.scenario, row.domain].join(" ")) ? "urgent topic" : "routine",
    expansionPresent: Boolean(patch),
    flags,
    clinicalReview: "pending independent physician review"
  };
});
rows.sort((a, b) => Number(b.priority === "urgent topic") - Number(a.priority === "urgent topic") ||
  b.flags.length - a.flags.length || a.id.localeCompare(b.id));
console.log(JSON.stringify({
  note: "Structural triage only. An expansion or a linked reference does not establish clinical accuracy or examination level.",
  summary: { total: rows.length, licensing: rows.filter(r => r.targetLevel === "AMC/PLAB").length,
    postgraduate: rows.filter(r => r.targetLevel === "postgraduate").length,
    expansions: rows.filter(r => r.expansionPresent).length },
  rows
}, null, 2));
