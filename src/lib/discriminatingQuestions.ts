import type { Presentation } from "./presentations";
import { atlasTags, keyQuestions } from "./gpAtlas";
import { namesCondition } from "./clinicalMatching";
import { chapterOfNumber } from "./chapterOf";

const normalise = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
type Row = { question: string; positive: string; cause: string; followUp: string };
type QuestionLink = { q?: string; answers?: { answer?: string; pointsTo?: string; why?: string }[] };
type DdxRow = { tier?: string; condition?: string; features?: string; discriminator?: string };
const STOP = new Set(["acute", "chronic", "disease", "syndrome", "disorder", "infection", "injury", "primary", "secondary", "with", "from", "and", "the", "other", "related", "induced", "type", "severe", "cancer", "failure"]);
const words = (s?: string) => normalise(s).split(" ").filter((w) => w.length > 3 && !STOP.has(w));
/** True when an existing row already names this condition (any distinctive word of its name). */
const covers = (rows: Row[], condition: string) => {
  return rows.some(r => namesCondition(r.cause, condition));
};
const sentence = (s?: string) => (s ?? "").trim().replace(/\.$/, "");
/**
 * Step 2A discriminating questions come from the sheet itself (owner 16 Dec 2026): its discriminators,
 * its question-to-cause links, and a probe for any must-not-miss cause that has no question yet.
 * Generic system questions appear only when the sheet has none of its own.
 */
export function mergeDiscriminatingQuestions(p: Presentation) {
  const template = (p as unknown as { template?: { questionLinks?: QuestionLink[]; ddxRows?: DdxRow[] } }).template;
  const links: Row[] = (Array.isArray(template?.questionLinks) ? template.questionLinks : []).map((l) => {
    const answers = (l.answers ?? []).filter((a) => a.answer || a.pointsTo);
    return {
      question: l.q ?? "",
      cause: answers.map((a) => a.pointsTo ?? "").filter(Boolean).join(" · "),
      positive: answers.map((a) => answers.length > 1 ? [sentence(a.answer), a.pointsTo].filter(Boolean).join(" → ") : [sentence(a.answer), sentence(a.why)].filter(Boolean).join(". ")).join(" · "),
      followUp: "",
    };
  });
  const own: Row[] = [
    ...(p.discriminators ?? []).map(d => ({ question: d.question, positive: d.positive, cause: d.cause, followUp: d.followUp ?? "" })),
    ...links,
    // Some sheets store opening questions as plain strings; both shapes must render.
    ...((p.openingQuestions ?? []) as unknown[]).map((d) => typeof d === "string" ? { question: d, positive: "", cause: "", followUp: "" } : { question: (d as { ask?: string }).ask ?? "", positive: (d as { pointsTo?: string }).pointsTo ?? "", cause: (d as { pointsTo?: string }).pointsTo ?? "", followUp: "" }),
  ].filter((r) => normalise(r.question));
  const probes: Row[] = [];
  for (const d of Array.isArray(template?.ddxRows) ? template.ddxRows : []) {
    const clue = sentence(d.discriminator || d.features);
    if (d.tier !== "mustNotMiss" || !d.condition || !clue) continue;
    if (covers([...own, ...probes], d.condition)) continue;
    probes.push({ question: `Not to miss – ask about: ${clue}?`, positive: "Present → assess urgently for this cause", cause: d.condition, followUp: "" });
  }
  const rows: Row[] = [...own, ...probes];
  if (!rows.length) rows.push(...keyQuestions(p.presentation, atlasTags(p.number)?.category, chapterOfNumber(p.number)).map(([question, positive, cause]) => ({ question, positive, cause, followUp: "" })));
  const merged = new Map<string, Row>();
  for (const row of rows) {
    const key = normalise(row.question);
    if (!key) continue;
    const prior = merged.get(key);
    if (!prior) merged.set(key, { ...row });
    else for (const field of ["positive", "cause", "followUp"] as const) {
      if (row[field] && !normalise(prior[field]).includes(normalise(row[field]))) prior[field] = [prior[field], row[field]].filter(Boolean).join(" · ");
    }
  }
  return [...merged.values()];
}
export type HistoryBucket = "discriminator" | "pmh" | "meds";
const MEDS = /\b(medicat\w*|medicines?|drugs?|tablets?|anticoagul\w*|warfarin|steroids?|corticosteroid\w*|nsaids?|aspirin|antibiotics?|statins?|insulin|chemotherap\w*|immunosuppress\w*|contracepti\w*|hrt|over[- ]the[- ]counter|supplements?|herbal|allerg\w*|prescri\w*)\b/i;
const PMH = /\b(history of|previous(ly)?|past (medical|surgical)|known|diagnosed with|ever (had|been)|operations?|surgery|surgical|had .* before|chronic kidney|ckd|diabetes|ihd|heart disease|cancer|transplant|hiv|immunocompromis\w*)\b/i;
/** Medication/allergy and past-history questions get their own headings; symptom probes stay discriminators. */
export function historyBucket(question: string): HistoryBucket {
  // Combined source rows stay with their leading question; a later "had this before" must not move onset into PMH.
  const leading = question.split("?")[0] ?? question;
  if (/^(?:does?|is|are|when|where|how|what)\b/i.test(leading.trim()) && /\bpain\b|symptoms?|bleeding|breath|onset|start/i.test(leading)) return "discriminator";
  if (MEDS.test(leading)) return "meds";
  if (PMH.test(leading)) return "pmh";
  return "discriminator";
}
