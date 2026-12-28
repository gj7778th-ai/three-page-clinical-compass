// Single exact-target, source-checked option; dry-run by default. Never replaces existing cells.
import { readFileSync, writeFileSync } from "node:fs";
import { needs } from "./fill-step11";
import { appendManagementText } from "./complete-management-from-source";
import type { Presentation } from "../src/lib/presentations";

export const TARGET = "Herpes zoster, including ophthalmic zoster";
export const SOURCES = [
  { title: "Valaciclovir 500 mg film-coated tablets — UK SmPC, sections 4.1–4.5", date: "2026-09-15", url: "https://www.medicines.org.uk/emc/product/101527/smpc" },
  { title: "Victorian Department of Health — Protocol for Management of Herpes Zoster (Shingles), pp 8 and 21", date: "2024-02", url: "https://www.health.vic.gov.au/sites/default/files/2026-02/protocol-for-management-of-herpes-zoster-shingles.pdf" },
  { title: "Australian Prescriber — Herpes zoster: epidemiology, clinical features, treatment and prevention", date: "2012-10-01", url: "https://australianprescriber.tg.org.au/articles/herpes-zoster-epidemiology-clinical-features-treatment-and-prevention.html" },
];
export function run(write = false) {
  const path = "src/data/pres/0845.json";
  const original = readFileSync(path, "utf8");
  const p = { ...JSON.parse(original), number: 845 } as Presentation;
  const need = needs(p).find(x => x.condition === TARGET);
  if (!need?.need.includes("medicine")) return { mode: write ? "write" : "dry-run", changed: false };
  const reference = p.conditionMgmt?.find(x => x.condition === "Herpes Zoster Ophthalmicus");
  if (!reference?.sideEffects || !reference.contraindications || !reference.monitoring) throw new Error("Missing same-sheet valaciclovir safety reference");
  const additions = [{
    condition: TARGET,
    initialManagement: "",
    medication: "Valaciclovir — selected verified antiviral option; not an exhaustive treatment list",
    medicines: "UK product-information regimen, also supported by the cited Australian sources: immunocompetent adult herpes zoster, valaciclovir 1 g orally three times daily for 7 days. Reduce the dose according to creatinine clearance; this unadjusted regimen must not be applied to renal impairment. This entry does not cover paediatric or immunocompromised dosing. Suspected ocular involvement requires urgent assessment; see the existing ophthalmic-zoster row.",
    sideEffects: reference.sideEffects,
    contraindications: reference.contraindications,
    monitoring: reference.monitoring,
    managementSource: "AI-drafted, unreviewed; source-checked development addition 2026-12-28 (UK/Australian dosing cross-check); clinician review required. Sources accessed 2026-12-28. Safety wording retained from the same sheet's valaciclovir ophthalmic-zoster entry. No PBS status inferred.\n" + SOURCES.map(x => `${x.title}; published/updated ${x.date}. ${x.url}`).join("\n"),
  }];
  const edit = appendManagementText(original, additions);
  if (!edit) throw new Error("No safe append position");
  if (write) {
    const { output, ...insertion } = edit;
    const remaining = needs({ ...JSON.parse(output), number: 845 } as Presentation);
    writeFileSync(path, output);
    writeFileSync("docs/audits/uk-shingles-batch-20261228.json", JSON.stringify({ checked: "2026-12-28", sources: SOURCES, changes: [{ path, condition: TARGET, fields: ["medication", "medicines", "sideEffects", "contraindications", "monitoring", "managementSource"], ...insertion }], beforeRowsNeeding: needs(p).length, afterRowsNeeding: remaining.length, remaining, limitations: ["One selected antiviral option, not comprehensive shingles treatment.", "Existing initial management, ordering, Step 13 doses and all user content unchanged.", "No paediatric, immunocompromised, numeric renal-adjustment or PBS information added.", "Source checking is not complete clinician review."] }, null, 1) + "\n");
  }
  return { mode: write ? "write" : "dry-run", changed: true, number: 845, condition: TARGET, medicineFields: 5 };
}
if (import.meta.main) console.log(JSON.stringify(run(process.argv.includes("--write"))));