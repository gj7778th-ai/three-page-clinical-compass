/** Static consultation-quality self-checks shown in every station debrief (owner GPExams uploads, reworded). AI-drafted, unreviewed. */
export type DebriefCheck = { area: string; ask: string; keywords: RegExp };
export const DEBRIEF_CHECKS: DebriefCheck[] = [
  { area: "Murtagh PROMPT reasoning", ask: "Did you cover probability, red flags, often-missed pitfalls, masquerades and what the patient may really be telling you?", keywords: /red flag|not to be missed|masquerad|differential|rule out|exclude/i },
  { area: "Managing uncertainty and safety-netting", ask: "Did you explain uncertainty honestly, use time and review as a tool, and give clear return advice (what, when, how)?", keywords: /safety.?net|return if|come back|review in|red flag|if worse|worsen|follow.?up/i },
  { area: "Shared decision-making", ask: "Did you check the patient's ideas, concerns and expectations and agree the plan together?", keywords: /concern|expect|idea|prefer|options|agree|shared/i },
  { area: "Cultural safety", ask: "For Aboriginal and Torres Strait Islander or culturally diverse patients: did you offer an Aboriginal health worker, interpreter or family involvement, and consider the 715 health check?", keywords: /aboriginal|torres|health worker|interpreter|culturally|cultural/i },
  { area: "Medicolegal and documentation", ask: "Did you address consent, capacity, confidentiality, mandatory reporting where relevant, and documentation?", keywords: /consent|capacity|confidential|document|record|mandatory|notif/i },
  { area: "Preventive care and GP domains", ask: "Did you use the chance for vaccines, screening, lifestyle or a health assessment?", keywords: /vaccin|immuni|screen|lifestyle|smok|alcohol|exercise|diet|health (check|assessment)/i },
  { area: "Telehealth (remote stations)", ask: "Did you confirm identity and location, consent to telehealth, check the connection and plan an in-person review if needed?", keywords: /identity|location|telehealth|video|phone|in.?person|face.?to.?face/i },
];
export const debriefHits = (answers: string) => DEBRIEF_CHECKS.map((c) => ({ ...c, hit: c.keywords.test(answers) }));
