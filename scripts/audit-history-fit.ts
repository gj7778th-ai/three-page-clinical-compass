// Read-only report: presentations whose chosen opening-question type or generic system block may not fit their chapter.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { catalogueItems, chapterFor } from "../src/lib/chapters";
import { archetypeFor } from "../src/lib/complaintQuestions";
import { isRequestPresentation } from "../src/lib/nonClinical";
const EXPECT: [RegExp, RegExp][] = [
  [/^skin/i, /rash|lump|general|pain|bleeding|discharge|fever|child|chronicReview/],
  [/men's|urogenital|women's|gynaec/i, /^(?!rash$)/],
  [/psychiatr|\bmental/i, /mental|request|child|toxin/],
  [/non-clinical|dilemma/i, /request|general|mental/],
];
const out: { n: number; title: string; chapter: string; archetype: string }[] = [];
for (const i of catalogueItems) {
  const ch = chapterFor(i); const pad = String(i.n).padStart(4, "0");
  if (!existsSync(`src/data/pres/${pad}.json`)) continue;
  const a = archetypeFor(i.t, isRequestPresentation(i.n, i.t), ch);
  const rule = EXPECT.find(([c]) => c.test(ch));
  if (rule && !rule[1].test(a)) out.push({ n: i.n, title: i.t, chapter: ch, archetype: a });
}
mkdirSync("drafts/presentation-review", { recursive: true });
writeFileSync("drafts/presentation-review/history-fit.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify({ mismatches: out.length, sample: out.slice(0, 15) }, null, 1));
void readFileSync;
