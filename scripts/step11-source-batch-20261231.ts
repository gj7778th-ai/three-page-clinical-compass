// Small source-checked Part 1 batch (31 Dec 2026). One exact row occurrence; each cell stands alone; no medicine/dose changes.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { recordedAppends, needs } from "./fill-step11";
import { crossReferenceText } from "../src/lib/managementCoverage";
import type { Presentation } from "../src/lib/presentations";

const path = "src/data/pres/3053.json";
const accessed = "2026-12-31";
const condition = "Cardiac amyloidosis or treatable storage disease";
const rowKey = "cardiac amyloidosis or treatable storage disease#1";
const sources = [
  { title: "Cardiac amyloidosis: recognition, diagnosis and management, Australian Prescriber 49(5):174–181 (6 October 2026)", url: "https://doi.org/10.18773/austprescr.2026.039" },
  { title: "Diagnosis: the basic workup and approach, Australian Amyloidosis Network (updated 24 October 2025)", url: "https://aan.org.au/health-professionals/diagnosis/" },
  { title: "2024 Australia–New Zealand Expert Consensus Statement on Cardiac Amyloidosis, Heart, Lung and Circulation 33(4):420–442 (April 2024)", url: "https://www.heartlungcirc.org/article/S1443-9506(24)00123-9/fulltext" },
];
const sourceText = `AI-drafted, unreviewed; source-checked development addition, ${accessed}; clinician review still required. ${sources.map(s => `${s.title}: ${s.url}`).join("; ")}`;
const fields = {
  discriminator: "Unexplained left ventricular wall thickening with heart failure in a person aged over 65 years, particularly with carpal tunnel syndrome or peripheral or autonomic neuropathy, suggests cardiac amyloidosis.",
  expected: "A negative monoclonal protein screen with cardiac uptake on bone scintigraphy supports transthyretin amyloidosis; a detected monoclonal protein requires biopsy to distinguish light-chain amyloidosis.",
  initialManagement: "Refer promptly to a cardiologist or amyloidosis centre for confirmatory testing. A detected monoclonal protein or suspected light-chain amyloidosis needs urgent haematology review. Begin serum free light chains, serum and urine protein electrophoresis and a standard heart failure assessment in primary care without delaying referral. Disease-modifying treatment is specialist-directed.",
};
for (const [name, text] of Object.entries(fields)) if (crossReferenceText(text)) throw new Error(`${name} contains a cross-reference`);
const before = readFileSync(path, "utf8");
const p = { ...JSON.parse(before), number: 3053 } as Presentation;
const row = needs(p).find(r => r.rowKey === rowKey && r.condition === condition);
for (const field of ["discriminator", "expected", "management"] as const) if (!row?.need.includes(field)) throw new Error(`${field} is no longer empty; stop rather than overwrite`);
const output = recordedAppends(before, [
  ["conditionMgmt", [{ condition, rowKey, initialManagement: fields.initialManagement, medicines: "", sideEffects: "", contraindications: "", managementSource: sourceText }]],
  ["ddxSupplement", [{ condition, rowKey, discriminator: fields.discriminator, expected: fields.expected, source: sourceText }]],
]);
const audit = {
  date: accessed, scope: "Part 1 only; sheet 3053; one not-to-be-missed row occurrence filled independently by rowKey; no alias linkage, new diagnosis, medicine or dose",
  savedOverrideCheck: "No presentation override for 3053 in the live Lovable Cloud query on 30 December 2026; rechecked 31 December 2026",
  changes: [{ number: 3053, condition, rowKey, fields: ["discriminator", "expected", "initialManagement"], text: fields, sources: sources.map(s => ({ ...s, accessed })), review: "AI-drafted, unreviewed; source-checked, not clinician-reviewed" }],
  totals: { rows: 1, fields: 3, dosesAdded: 0, medicinesAdded: 0, diagnosesAdded: 0 },
  preservation: { path, preSha256: createHash("sha256").update(before).digest("hex"), ops: output.ops },
  limitations: ["The wording covers cardiac amyloidosis only; the 'treatable storage disease' half of this combined row is covered by the separate Fabry, Pompe and Danon rows and received no new text here.", "Medicine and dosing columns stay unfilled: disease-modifying treatment is specialist-directed, so the row is not labelled no medicine indicated.", "Sources were read as published abstracts and public pages; full-text detail beyond those was not relied on."],
};
if (process.argv.includes("--write")) {
  writeFileSync(path, output.text);
  writeFileSync("docs/audits/step11-source-batch-20261231.json", JSON.stringify(audit, null, 1) + "\n");
}
console.log(JSON.stringify({ mode: process.argv.includes("--write") ? "write" : "dry-run", ...audit.totals }));
