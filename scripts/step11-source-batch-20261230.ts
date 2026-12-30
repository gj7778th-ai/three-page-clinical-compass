// Small source-checked Part 1 batch. Exact row identities; no medicine/dose changes or alias linking.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { recordedAppends, needs } from "./fill-step11";
import type { Presentation } from "../src/lib/presentations";

const path = "src/data/pres/3053.json";
const accessed = "2026-12-30";
const source = (titles: string[]) => `AI-drafted, unreviewed; source-checked development addition, ${accessed}; clinician review still required. ${titles.join("; ")}`;
const fabrySources = [
  { title: "Fabry Disease, GeneReviews (revision 11 April 2024)", url: "https://www.ncbi.nlm.nih.gov/books/NBK1292/" },
  { title: "Cardiac manifestations of Fabry disease, npj Cardiovascular Health (1 August 2025)", url: "https://www.nature.com/articles/s44325-025-00058-6" },
  { title: "Expert Consensus Document on the Management of Cardiovascular Manifestations of Fabry Disease, European Journal of Heart Failure (July 2020)", url: "https://academic.oup.com/eurjhf/article/22/7/1076/8385201" },
];
const pompeSources = [
  { title: "Pompe Disease, GeneReviews (update 21 August 2025)", url: "https://www.ncbi.nlm.nih.gov/books/NBK1261/" },
  { title: "Diagnosis, management and monitoring of patients with Pompe disease in the UK, BMJ Neurology Open (23 December 2025)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12730829/" },
  { title: "MetabERN clinical pathway recommendations for Pompe disease, Orphanet Journal of Rare Diseases (1 November 2024)", url: "https://link.springer.com/article/10.1186/s13023-024-03373-w" },
];
const entries = [
  {
    condition: "Fabry disease", sources: fabrySources,
    discriminator: "Unexplained ventricular hypertrophy with neuropathic limb pain, angiokeratomas, reduced sweating or renal involvement suggests Fabry disease; cardiac-only variants occur.",
    tests: "Specialist alpha-galactosidase A enzyme assay and GLA gene testing; assess renal function and urine protein; cardiology-directed echocardiography and cardiac magnetic resonance imaging.",
    expected: "Reduced alpha-galactosidase A activity in affected males and a pathogenic or likely pathogenic GLA variant; normal enzyme activity does not exclude disease in females.",
    initialManagement: "Refer to cardiology and a metabolic or clinical genetics service for confirmation, organ assessment and disease-specific treatment decisions. Coordinate renal care and offer genetic counselling and family assessment. Disease-specific medicines are specialist-directed; do not initiate an empiric regimen for unexplained ventricular thickening.",
  },
  {
    condition: "Pompe disease", sources: pompeSources,
    discriminator: "Hypertrophic cardiomyopathy with hypotonia is characteristic of infantile disease; later-onset disease more often presents with proximal and respiratory muscle weakness.",
    tests: "Specialist acid alpha-glucosidase enzyme activity testing and GAA gene analysis; assess muscle and respiratory function and cardiac involvement with specialist-directed investigations.",
    expected: "Deficient acid alpha-glucosidase activity and/or biallelic pathogenic or likely pathogenic GAA variants; specialist confirmation distinguishes true deficiency from pseudodeficiency.",
    initialManagement: "Arrange metabolic and cardiology assessment for diagnostic confirmation and consideration of enzyme replacement therapy, with respiratory and neuromuscular support. An infant with cardiomyopathy and hypotonia needs urgent specialist assessment. Enzyme replacement and cardiac treatment are specialist-directed; do not apply an empiric hypertrophic cardiomyopathy drug regimen.",
  },
];
const before = readFileSync(path, "utf8");
const p = { ...JSON.parse(before), number: 3053 } as Presentation;
const wanted = needs(p);
for (const e of entries) {
  const row = wanted.find(r => r.condition === e.condition);
  for (const field of ["discriminator", "tests", "expected", "management"] as const) {
    if (!row?.need.includes(field)) throw new Error(`${e.condition}: ${field} is no longer empty; stop rather than overwrite`);
  }
}
const supplements = entries.map(e => ({ condition: e.condition, discriminator: e.discriminator, tests: e.tests, expected: e.expected, source: source(e.sources.map(s => `${s.title}: ${s.url}`)) }));
const management = entries.map(e => ({ condition: e.condition, initialManagement: e.initialManagement, medicines: "", sideEffects: "", contraindications: "", managementSource: source(e.sources.map(s => `${s.title}: ${s.url}`)) }));
const output = recordedAppends(before, [["conditionMgmt", management], ["ddxSupplement", supplements]]);
const audit = {
  date: accessed, scope: "Part 1 only; sheet 3053; two exact shorter-name rows filled independently, no alias linkage or new diagnoses",
  savedOverrideCheck: "No presentation override for 3053 in the live Lovable Cloud query on 30 December 2026",
  changes: entries.map(e => ({ number: 3053, condition: e.condition, fields: ["discriminator", "tests", "expected", "initialManagement"], sources: e.sources.map(s => ({ ...s, accessed })), review: "AI-drafted, unreviewed; source-checked, not clinician-reviewed" })),
  totals: { rows: 2, fields: 8, dosesAdded: 0, medicinesAdded: 0, diagnosesAdded: 0 },
  preservation: { path, preSha256: createHash("sha256").update(before).digest("hex"), ops: output.ops },
  limitations: ["Medicine and dosing columns remain unfilled for these rows; specialist treatment is indicated, so they are not labelled no medicine indicated.", "International diagnostic sources are identified; no international prescribing or Australian PBS claim was added.", "The six cells on sheets 124, 145, 146 and 155 already have treatment notes and received no duplicate content."],
};
if (process.argv.includes("--write")) {
  writeFileSync(path, output.text);
  writeFileSync("docs/audits/step11-source-batch-20261230.json", JSON.stringify(audit, null, 1) + "\n");
}
console.log(JSON.stringify({ mode: process.argv.includes("--write") ? "write" : "dry-run", ...audit.totals }));