// Development-only, read-only content audit. No AI calls or clinical-source rewrites.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { classifyPresentation, presentationModules, substantive, type ClassificationInput } from "../src/lib/presentationClassification";

const catalogue = JSON.parse(readFileSync("src/data/catalogue.json", "utf8")) as { n: number; t: string; s?: string }[];
const numbers = JSON.parse(readFileSync("src/data/presentation-numbers.json", "utf8")) as Record<string, number>;
const source = new Map<number, { doc: Record<string, unknown>; path: string; hash: string }>();
for (const folder of ["src/data/cardio", "src/data/pres"]) {
  for (const name of readdirSync(folder).filter(n => n.endsWith(".json")).sort()) {
    const path = `${folder}/${name}`;
    const bytes = readFileSync(path);
    const doc = JSON.parse(bytes.toString()) as Record<string, unknown>;
    const number = Number(doc["number"] ?? name.replace(".json", ""));
    source.set(number, { doc, path, hash: createHash("sha256").update(bytes).digest("hex") });
  }
}
const rows = catalogue.map(item => {
  const sheet = source.get(item.n);
  const p = { ...sheet?.doc, number: item.n, title: String(sheet?.doc["presentation"] || sheet?.doc["title"] || item.t) } as ClassificationInput;
  const category = classifyPresentation(p);
  const modules = presentationModules(p);
  const corrections: string[] = [];
  const doc = sheet?.doc ?? {};
  if (!sheet) corrections.push("Missing source sheet");
  if (!doc["presentationCategory"]) corrections.push("Confirm provisional classification individually");
  if (category !== "A") {
    for (const field of ["examination", "investigations", "drugs", "conditionMgmt"]) {
      if (Array.isArray(doc[field]) && substantive(doc[field] as unknown[]).length > 0) corrections.push(`Review legacy ${field} for individual relevance; hidden unless explicitly activated`);
    }
    const history = doc["history"] as { mnemonic?: string } | undefined;
    if (/SOCRATES/i.test(history?.mnemonic ?? "")) corrections.push("Replace mechanical symptom history with consultation-specific questions");
    if (!Array.isArray(doc["professionalSections"]) || !doc["professionalSections"].length) corrections.push("Review completeness of ethical/professional/functional content, examples and jurisdictional rules");
  }
  for (const [key, value] of Object.entries(doc)) {
    if (!Array.isArray(value)) continue;
    const texts = value.map(v => JSON.stringify(v));
    if (new Set(texts).size < texts.length) corrections.push(`Review repetitive rows in ${key}`);
    if (texts.some(t => /not applicable|to be written|\bTODO\b|\bTBD\b/i.test(t))) corrections.push(`Review placeholder material in ${key}`);
  }
  if (!Array.isArray(doc["completionChecklist"]) || !doc["completionChecklist"].length) corrections.push("Write or confirm presentation-specific completion checklist");
  return {
    id: item.n, displayNumber: numbers[String(item.n)] ? `P${numbers[String(item.n)]}` : null,
    title: p.title, category, activatedModules: modules,
    classificationStatus: doc["presentationCategory"] ? "author-specified" : "provisional — rule-based",
    referenceVerificationStatus: "not independently verified",
    contentReviewStatus: doc["review"] ?? "not independently reviewed in this audit",
    outstandingCorrections: corrections, sourcePath: sheet?.path ?? null, sourceSha256: sheet?.hash ?? null,
  };
});
mkdirSync("drafts/presentation-review", { recursive: true });
const totals = Object.fromEntries(["A", "B", "C"].map(category => [category, rows.filter(r => r.category === category).length]));
const manifest = JSON.parse(readFileSync("src/data/sheet-manifest.json", "utf8")) as { presentations: Record<string, string> };
const missing = catalogue.filter(item => !manifest.presentations[String(item.n)]).map(item => ({ number: item.n, title: item.t, section: item.s ?? null, status: "catalogue entry has no published presentation asset" }));
const unlisted = Object.keys(manifest.presentations).filter(id => !catalogue.some(item => String(item.n) === id));
writeFileSync("drafts/presentation-review/completion-register.json", JSON.stringify({ totals, scope: "All catalogue records; packaged sources only; saved owner overrides require separate review. Classification is not clinical or legal approval.", rows }, null, 2));
writeFileSync("drafts/presentation-review/catalogue-coverage.json", JSON.stringify({ generatedFrom: ["src/data/catalogue.json", "src/data/sheet-manifest.json"], catalogueEntries: catalogue.length, publishedPresentationAssets: Object.keys(manifest.presentations).length, missingPublishedAssets: missing.length, unlistedPublishedAssets: unlisted.length, missing, unlisted, scope: "Catalogue-to-manifest coverage only. Does not assess clinical completeness, correctness, source quality or review status." }, null, 2));
console.log(JSON.stringify({ presentations: rows.length, packaged: source.size, catalogue: catalogue.length, publishedAssets: Object.keys(manifest.presentations).length, missingPublishedAssets: missing.length, unlistedPublishedAssets: unlisted.length, totals, flagged: rows.filter(r => r.outstandingCorrections.length).length }));