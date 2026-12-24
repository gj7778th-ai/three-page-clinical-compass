/** History Taking and Physical Examination are reference chapters, not symptom sheets (owner 21 Dec 2026).
 *  Each chapter lists its teaching headings and the sheet fields shown under them, in the sheet's own words. */
export type ChapterPart = { path: string; label?: string; expandable?: boolean };
export type ChapterSection = { id: string; heading: string; parts: ChapterPart[] };
export type ReferenceChapterSpec = { name: string; sections: ChapterSection[]; omit: string[] };

const closing: ChapterSection[] = [
  { id: "gp-domains", heading: "GP domains", parts: [{ path: "gpDomains" }, { path: "chronicPrevention", label: "Prevention" }] },
  { id: "key-points", heading: "Key points", parts: [{ path: "takeHome" }, { path: "template.pearls" }, { path: "recoveredNotes" }, { path: "reviewPoints", label: "Check before use" }] },
];

/** Communication Skills, Interviewing, and Interviewing and history taking read as articles (owner 24 Dec 2026): plain headings, no steps, every sheet line kept. */
const communicationArticle = (name: string): ReferenceChapterSpec => ({
  name,
  omit: ["history.mnemonic"],
  sections: [
    { id: "purpose", heading: "Purpose and principles", parts: [{ path: "objectives" }, { path: "pathway", label: "Sequence of the conversation" }] },
    { id: "opening", heading: "Opening the conversation", parts: [{ path: "openingQuestions" }] },
    { id: "questioning", heading: "Questioning and listening", parts: [{ path: "template.historyQuestions", label: "Questions and listening prompts" }, { path: "history.items", label: "Areas to explore" }, { path: "discriminators", label: "Questions that clarify" }, { path: "template.questionLinks", label: "What an answer tells you" }, { path: "systemsReview", label: "Checking nothing is missed" }] },
    { id: "barriers", heading: "Barriers and what may lie behind them", parts: [{ path: "riskFactors" }, { path: "masquerades", label: "Easily missed" }, { path: "notToBeMissed", label: "Do not miss" }, { path: "differentials", label: "What a communication difficulty may represent" }, { path: "template.ddxRows", label: "Worked examples", expandable: true }] },
    { id: "observing", heading: "Observing the patient", parts: [{ path: "examination" }, { path: "positiveFindings", label: "What you may notice" }] },
    { id: "sensitive", heading: "Sensitive topics and medicines", parts: [{ path: "drugSexHistory" }, { path: "interactionAlerts", label: "Medicine history" }, { path: "conditionMgmt", label: "Responding to specific situations" }, { path: "drugs" }, { path: "template.medicines" }] },
    { id: "patient-groups", heading: "Patient groups", parts: [{ path: "specialPopulations" }, { path: "variantDdx", label: "Adapting to the patient" }, { path: "template.ageSexVariants" }] },
    { id: "unwell", heading: "When the patient is unwell or at risk", parts: [{ path: "triage.call000" }, { path: "triage.abcde", label: "Assess before continuing the conversation" }, { path: "riskTool", label: "Urgency checklist" }] },
    { id: "tests", heading: "Tests and procedures", parts: [{ path: "investigations" }, { path: "template.investigationRationale" }, { path: "ecgPatterns" }, { path: "procedures" }] },
    { id: "explaining", heading: "Explaining, agreeing and closing", parts: [{ path: "patientEducation", label: "Explaining and agreeing the plan" }, { path: "closingQuestions" }, { path: "homeCare" }, { path: "homeRemedies" }] },
    { id: "follow-up", heading: "Follow-up, referral and safety-netting", parts: [{ path: "followUp" }, { path: "referral", label: "Referral" }, { path: "safetyNet", label: "Safety-netting" }, { path: "template.safetyNet" }] },
    ...closing,
  ],
});

export const REFERENCE_CHAPTERS: Record<number, ReferenceChapterSpec> = {
  2008: communicationArticle("Communication Skills"),
  2013: communicationArticle("Interviewing"),
  2028: communicationArticle("Interviewing and history taking"),
  1957: {
    name: "History Taking",
    omit: ["history.mnemonic"],
    sections: [
      { id: "structure", heading: "Consultation structure (Calgary-Cambridge)", parts: [{ path: "objectives" }, { path: "pathway", label: "Sequence of the consultation" }] },
      { id: "opening", heading: "Opening the consultation", parts: [{ path: "openingQuestions" }] },
      { id: "presenting-concern", heading: "Exploring the presenting concern", parts: [{ path: "template.historyQuestions", label: "General questions for any clinical history" }, { path: "history.items", label: "SOCRATES for pain and broader history domains" }] },
      { id: "complaint-frameworks", heading: "Choosing the right history framework", parts: [{ path: "template.historyFrameworkIntro" }, { path: "template.historyFrameworks", label: "Complaint-specific mnemonics and question sets", expandable: true }, { path: "template.historyFrameworkSources", label: "Further reading and source notes" }] },
      { id: "discriminating", heading: "Discriminating questions", parts: [{ path: "discriminators" }, { path: "template.questionLinks", label: "What an answer points to" }] },
      { id: "systems-review", heading: "Systems review", parts: [{ path: "systemsReview" }] },
      { id: "medicines-sensitive", heading: "Medicines, substances and sensitive history", parts: [{ path: "drugSexHistory" }, { path: "interactionAlerts", label: "Medicine history" }, { path: "conditionMgmt", label: "Before any prescribing" }, { path: "drugs" }, { path: "template.medicines", label: "Emergency medicines named in the examples" }] },
      { id: "background", heading: "Background and risk factors", parts: [{ path: "riskFactors" }, { path: "masquerades", label: "Easily missed in the history" }] },
      { id: "patient-groups", heading: "Patient groups", parts: [{ path: "specialPopulations" }, { path: "variantDdx", label: "Questions that change with the patient" }, { path: "template.ageSexVariants" }] },
      { id: "closing", heading: "Closing the consultation", parts: [{ path: "closingQuestions" }, { path: "patientEducation", label: "Explaining and agreeing the plan" }, { path: "homeCare" }, { path: "homeRemedies" }] },
      { id: "unstable", heading: "When the patient is unstable", parts: [{ path: "triage.call000" }, { path: "triage.abcde", label: "Assess before completing the history" }, { path: "riskTool", label: "Urgency checklist" }, { path: "notToBeMissed", label: "Vague histories that hide urgent illness" }] },
      { id: "history-to-tests", heading: "From history to examination and tests", parts: [{ path: "examination", label: "Examination guided by the history" }, { path: "procedures" }, { path: "investigations", label: "Choosing tests" }, { path: "template.investigationRationale" }, { path: "ecgPatterns" }, { path: "positiveFindings", label: "Findings that change urgency" }, { path: "differentials", label: "Building a list of causes from the history" }, { path: "template.ddxRows", label: "Worked examples" }] },
      { id: "follow-up", heading: "Follow-up, referral and safety-netting", parts: [{ path: "followUp" }, { path: "referral", label: "Referral" }, { path: "safetyNet", label: "Safety-netting" }, { path: "template.safetyNet" }] },
      ...closing,
    ],
  },
  2014: {
    name: "Physical Examination",
    // Generic pain-history letters belong to the History Taking chapter, not here.
    omit: ["history"],
    sections: [
      { id: "principles", heading: "Principles: consent, chaperone, dignity, hand hygiene", parts: [{ path: "objectives" }] },
      { id: "before-examining", heading: "Before examining: what directs the examination", parts: [{ path: "openingQuestions" }, { path: "template.historyQuestions", label: "Questions that focus the examination" }, { path: "template.questionLinks" }, { path: "discriminators", label: "Features that change what is examined" }, { path: "systemsReview", label: "Systems review" }, { path: "riskFactors", label: "Risk and safety" }, { path: "drugSexHistory", label: "Sensitive history" }] },
      { id: "sequence", heading: "Preparation and sequence of examination", parts: [{ path: "examination" }, { path: "pathway", label: "Sequence" }] },
      { id: "observations", heading: "Observations and their interpretation", parts: [{ path: "investigations" }, { path: "template.investigationRationale" }, { path: "ecgPatterns" }] },
      { id: "interpreting", heading: "Interpreting findings and their limits", parts: [{ path: "positiveFindings" }, { path: "differentials", label: "What a finding may represent" }, { path: "template.ddxRows", label: "Worked examples" }, { path: "masquerades", label: "Misleading examinations" }, { path: "notToBeMissed", label: "Serious illness with subtle signs" }] },
      { id: "patient-groups", heading: "Patient groups", parts: [{ path: "specialPopulations" }, { path: "variantDdx" }, { path: "template.ageSexVariants" }] },
      { id: "unstable", heading: "When the patient is unstable", parts: [{ path: "triage.call000" }, { path: "triage.abcde" }, { path: "riskTool" }] },
      { id: "procedures", heading: "Procedures linked to examination", parts: [{ path: "procedures" }, { path: "conditionMgmt", label: "Anaphylaxis during an examination" }, { path: "drugs" }, { path: "template.medicines" }, { path: "interactionAlerts" }] },
      { id: "follow-up", heading: "Explaining findings, follow-up and referral", parts: [{ path: "patientEducation" }, { path: "closingQuestions", label: "Closing questions" }, { path: "followUp", label: "Follow-up" }, { path: "referral", label: "Referral" }, { path: "safetyNet", label: "Safety-netting" }, { path: "template.safetyNet" }, { path: "homeCare" }, { path: "homeRemedies" }] },
      ...closing,
    ],
  },
};

/** Fields that identify the sheet rather than teach. */
export const CHAPTER_META = new Set(["id", "number", "n", "display", "displayNumber", "chapter", "title", "shortTitle", "presentation", "subtitle", "references", "review", "aiDrafted"]);
const SKIP_KEYS = new Set(["letter", "kind", "tier", "template", "evidence"]);

/** Lines that only say a symptom-sheet field does not apply to a consultation skill. */
export const PLACEHOLDER = /(^|[:;] )not applicable|^no specific medicine$|\bno (specific |home )?(medicine|remedy|test panel) (is |replaces )|is not an indication for|not routine for history taking|no diagnosis is implied|^not specified|^no universal likelihood ratio|^(varies|depends) (by|on) |^catalogue number \d+/i;

export const isReferenceChapter = (n: number | undefined) => n !== undefined && n in REFERENCE_CHAPTERS;
export const at = (root: unknown, path: string): unknown => path.split(".").reduce<unknown>((v, k) => (v && typeof v === "object" ? (v as Record<string, unknown>)[k] : undefined), root);

/** Drops placeholder lines and structural keys; a row left with only its name is dropped too. */
export function prune(v: unknown): unknown {
  if (typeof v === "string") return v.trim() && !PLACEHOLDER.test(v.trim()) ? v : undefined;
  if (Array.isArray(v)) { const out = v.map(prune).filter((x) => x !== undefined); return out.length ? out : undefined; }
  if (v && typeof v === "object") {
    const entries = Object.entries(v).filter(([k]) => !SKIP_KEYS.has(k)).map(([k, x]) => [k, prune(x)] as const).filter(([, x]) => x !== undefined);
    const keys = Object.keys(v);
    if (!entries.length || (keys.length > 2 && entries.length === 1 && entries[0]?.[0] === keys[0])) return undefined;
    return Object.fromEntries(entries);
  }
  return v == null || typeof v === "boolean" ? undefined : String(v);
}

export const leaves = (v: unknown): string[] => typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(leaves) : v && typeof v === "object" ? Object.values(v).flatMap(leaves) : [];

/** What the chapter shows and what it leaves out, for the reader and for the completeness test. */
export function chapterContent(p: Record<string, unknown>, spec: ReferenceChapterSpec) {
  const sections = spec.sections.map((s) => ({ ...s, parts: s.parts.map((part) => ({ ...part, value: prune(at(p, part.path)) })).filter((x) => x.value !== undefined) })).filter((s) => s.parts.length);
  const shown = new Set(sections.flatMap((s) => s.parts.flatMap((x) => leaves(x.value))));
  const mapped = new Set(spec.sections.flatMap((s) => s.parts.map((x) => x.path.split(".")[0] ?? "")));
  const unmapped = Object.keys(p).filter((k) => !CHAPTER_META.has(k) && !mapped.has(k) && !spec.omit.some((o) => o.split(".")[0] === k));
  return { sections, shown, unmapped };
}
