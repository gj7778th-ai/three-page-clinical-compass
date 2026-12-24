/**
 * Work-related presentations (owner, 24 Dec 2026). Four purpose-built approaches, by hand-checked catalogue number:
 *  - initial: a new physical work injury – the clinical (Type A) sheet with work-related additions, then the certificate.
 *  - review: review of a physical work injury – the same approach, briefer, in three stages, ending in a progress certificate.
 *  - stress / bullying: a mental health approach with work-related additions (no ABCDE).
 * The additions are interview and documentation prompts only: no doses, thresholds or scheme rules are stated,
 * because forms and rules differ between states and territories.
 */
export type WorkKind = "initial" | "review" | "stress" | "bullying" | "certificate";
const LISTED: Record<WorkKind, readonly number[]> = {
  initial: [501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512],
  review: [521, 524, 526, 528, 1405, 1407, 1411],
  stress: [513, 514, 516],
  bullying: [515],
  certificate: [527],
};
const BY_NUMBER = new Map(Object.entries(LISTED).flatMap(([k, ns]) => ns.map((n) => [n, k as WorkKind] as const)));
export const WORK_NUMBERS = LISTED;
export const workKind = (n: number): WorkKind | null => BY_NUMBER.get(n) ?? null;
/** Sheets that leave the clinical P1 layout for the three-stage layout. */
export const isWorkThreeStage = (n: number) => { const k = workKind(n); return k === "review" || k === "stress" || k === "bullying"; };
export const isWorkMentalHealth = (n: number) => { const k = workKind(n); return k === "stress" || k === "bullying"; };
export const WORK_GROUP: Record<Exclude<WorkKind, "initial">, string> = {
  review: "Work injury review and progress certificate",
  stress: "Work-related stress or psychological injury – mental health assessment",
  bullying: "Workplace bullying or harassment – mental health assessment",
  certificate: "Workers compensation certificate",
};
/** The sheets the certificate request links to, and the certificate sheet the injury sheets link back to. */
export const WORK_LINKS = { initial: 501, review: 1411, certificate: 527 } as const;

export type Prompt = { area: string; ask: string; why: string };
const CERT_FORM = "Use the current certificate form of the state or territory scheme; its name, fields and rules differ between schemes, so check the regulator's own page.";

const INITIAL: Prompt[] = [
  { area: "Chronology of events", ask: "Date, time and place of the injury; the task being done; exactly how it happened; when symptoms began; when and to whom it was reported; first aid given; whether work stopped.", why: "The certificate records the worker's stated history, and the order of events shows whether the findings fit it." },
  { area: "The job", ask: "Job title, employer, time in the role, usual duties and their physical demands (lifting, repetition, postures, hours, shifts), and any second job.", why: "Capacity is judged against the real duties, not a job title." },
  { area: "Past history (if applicable)", ask: "Earlier injury or symptoms in the same area, earlier claims, and other conditions that affect recovery.", why: "Separates a new injury from an aggravation and shapes the expected recovery." },
  { area: "Assessments so far", ask: "Pathology tests, imaging, emergency department or specialist visits since the injury – what, when, the result and who holds the report.", why: "Avoids repeating tests and anchors the diagnosis." },
  { area: "Treatment so far", ask: "Medicines including non-prescription ones, any procedure or operation, and physiotherapy or other rehabilitation – what was done and whether it helped.", why: "Shows the response so far and what to plan next." },
  { area: "Function now", ask: "What can and cannot be done at work and at home today: lifting, standing, sitting, gripping, driving, sleep.", why: "Restrictions on the certificate must be specific and measurable." },
  { area: "Worries and barriers", ask: "Concerns about going back, relationship with the supervisor, money pressure, and what the worker expects.", why: "These predict a slow return to work more than the injury does." },
];
const REVIEW: Prompt[] = [
  { area: "Chronology since the last visit", ask: "What has changed since the last certificate – better, the same or worse – and any new event, flare or re-injury, with dates.", why: "The progress certificate reports change, not the whole story again." },
  { area: "Original injury and past history (if applicable)", ask: "Confirm the date and mechanism already recorded; ask about earlier problems in the same area only if not already documented.", why: "Keeps the record consistent across certificates." },
  { area: "Assessments since the last visit", ask: "Pathology tests, imaging and specialist or independent medical reviews done or booked – results, recommendations and who holds the report.", why: "New results may change the diagnosis, the plan or capacity." },
  { area: "Medicines", ask: "What is being taken now, the dose as the worker takes it, benefit, side effects (drowsiness matters for driving and machinery) and anything stopped.", why: "Medicine effects can limit safe duties." },
  { area: "Operations and procedures", ask: "Any operation or procedure done or planned, the date, and the surgeon's post-operative restrictions.", why: "Surgical restrictions set the upper limit of capacity." },
  { area: "Rehabilitation", ask: "Physiotherapy, exercise programme, occupational therapy, psychology or a workplace rehabilitation provider – attendance, progress and goals.", why: "Shows whether the plan is working or needs changing." },
  { area: "Work since the last visit", ask: "Duties and hours actually worked, what was managed, what caused symptoms, and whether suitable duties were offered.", why: "The next upgrade in duties starts from what was tolerated." },
];
const STRESS: Prompt[] = [
  { area: "Chronology of events", ask: "When the problem began, the main workplace events in order, when it was reported and to whom, and any time off.", why: "A clear timeline supports both the formulation and any claim." },
  { area: "Work factors", ask: "Workload and hours, clarity of the role, control over the work, support from managers and peers, conflict, organisational change, job security, and exposure to distressing events.", why: "Identifies what would have to change for a safe return." },
  { area: "Outside work", ask: "Other stresses, relationships, money, caring duties, alcohol and other substances, and who supports the person.", why: "Work is rarely the only factor, and the record should be balanced." },
  { area: "Past history (if applicable)", ask: "Earlier episodes of anxiety, depression or other mental illness, their treatment, and earlier claims.", why: "Distinguishes a new condition from a recurrence or aggravation." },
  { area: "Assessments so far", ask: "Reviews by a psychologist, psychiatrist or employee assistance service, and any questionnaire scores already recorded.", why: "Builds on what is known rather than starting again." },
  { area: "Treatment so far", ask: "Medicines, psychological therapy, time off and any change already made at work – and what helped.", why: "Guides the next step in the plan." },
  { area: "Function and capacity", ask: "Sleep, concentration, memory, decision-making, driving, and which duties feel possible or impossible.", why: "Capacity is described by what the person can do, in which setting, for how long." },
];
const BULLYING: Prompt[] = [
  { area: "What has happened", ask: "The behaviours in the person's own words, who is involved, how often, since when, any witnesses, and whether a written record or messages exist.", why: "Record it as the person's account; the doctor does not determine whether bullying occurred." },
  { area: "Safety at work", ask: "Any threat, physical violence, sexual harassment or discrimination, and whether the person feels safe to attend.", why: "These need a faster and different pathway than conflict alone." },
  { area: "What has been tried", ask: "Whether it was reported inside the workplace, to whom, the response, and whether a union, health and safety representative or regulator is involved.", why: "Shows which options are still open." },
  ...STRESS.slice(1),
];
const CERTIFICATE: Prompt[] = [
  { area: "Is this the first certificate?", ask: "If the injury has not yet been assessed, do the full clinical assessment first; if it has, review progress since the last certificate.", why: "A certificate follows an assessment made on the day." },
  ...REVIEW.slice(1),
];
/** Work-related additions to the history, for each approach. */
export const workHistory = (k: WorkKind): Prompt[] => ({ initial: INITIAL, review: REVIEW, stress: STRESS, bullying: BULLYING, certificate: CERTIFICATE })[k];

/** Additions to the examination. */
export const workExamination = (k: WorkKind): string[] => k === "stress" || k === "bullying" ? [
  "Mental state examination: appearance and behaviour, speech, mood and affect, thought form and content, perception, cognition, insight and judgement.",
  "Ask directly about thoughts of self-harm or suicide, and about harm to others.",
  "A focused physical check only where symptoms call for it (for example sleep loss, weight change, palpitations, headache).",
] : [
  "Record findings in measurable terms: range of movement, strength, swelling, and wounds with their size and site.",
  "Compare with the uninjured side.",
  "Test the movements the job needs – lifting from the floor, reaching overhead, gripping, prolonged sitting or standing – as far as is safe.",
  "Note what was seen, separately from what was reported.",
];

/** What the certificate should hold. */
export const workCertificate = (k: WorkKind): string[] => {
  const mh = k === "stress" || k === "bullying";
  return [
    mh ? "Diagnosis: record a clinical diagnosis where one is present; “stress” or “burnout” describes a reaction rather than a condition, and schemes differ on what they accept."
       : "Diagnosis: a clear clinical diagnosis rather than a symptom wherever the assessment supports one.",
    "Stated cause: how the worker says it happened, and whether the findings are consistent with that account. Do not state as fact what was not seen.",
    "Capacity, with dates: fit for pre-injury duties, fit for suitable duties with stated restrictions, or no current capacity for any work.",
    mh ? "Restrictions in practical terms: hours, workload, contact with named people or situations, shift pattern, safety-critical tasks and driving."
       : "Restrictions in practical terms: weight limits, postures, repetition, hours, breaks, driving and use of machinery.",
    k !== "review" && k !== "certificate" ? "Treatment plan, referrals and the expected time to recovery." : "What has changed since the last certificate, the treatment plan, referrals and the expected time to recovery.",
    "Review date, and what would bring the review forward.",
    "Consent: share with the employer and insurer only what is relevant to the claim, with the worker's agreement.",
    "Date the certificate on the day of the assessment and state separately the period it covers.",
    CERT_FORM,
  ];
};

/** Short work-specific management additions. */
export const workPlan = (k: WorkKind): string[] => k === "bullying" ? [
  "Agree a safety plan and when to seek urgent help.",
  "Explain the options without directing the choice: the employer's complaint process, a health and safety representative or union, the state or territory work health and safety regulator, and the Fair Work Commission, which can consider an application for an order to stop bullying from eligible workers – check current eligibility.",
  "Encourage a dated written record of events.",
  "Offer psychological support and a planned review.",
] : k === "stress" ? [
  "Agree a safety plan and when to seek urgent help.",
  "Name the changes at work that would make a return possible, and with consent pass them to the employer or rehabilitation provider.",
  "Offer psychological support and a planned review; staying connected with work, where it is safe, usually helps recovery.",
] : [
  "Staying at work or returning early on suitable duties, where it is safe, usually helps recovery – say so and plan for it.",
  "With consent, tell the employer which duties are suitable rather than only which are not.",
  "Book the review before the certificate ends.",
];

/** Stage 2 of a mixed (Type B) consultation, owner 24 Dec 2026: what has happened and what has already been done. */
const TRAVEL = /travel|vaccination/i, FLY_DIVE = /fly|aviation|diving/i, HEALTH = /^Health assessment/i;
export function stageTwo(group: string, n: number): Prompt[] {
  const k = workKind(n);
  if (k && k !== "initial") return workHistory(k);
  if (TRAVEL.test(group)) return [
    { area: "Chronology and plans", ask: "Departure date, destinations in order, length of stay, type of travel and activities, and earlier trips with any illness.", why: "Timing decides what can be completed before leaving." },
    { area: "Past history (if applicable)", ask: "Long-term conditions, pregnancy or plans, immune suppression, allergies, and reactions to earlier vaccines.", why: "Changes which advice and vaccines are suitable." },
    { area: "Assessments and records so far", ask: "Vaccination record, earlier blood tests for immunity, and any specialist advice about travelling.", why: "Avoids repeating doses and tests." },
    { area: "Medicines", ask: "Regular medicines, supply for the trip, and anything that interacts with travel medicines.", why: "Supply, storage and interactions need planning before departure." },
  ];
  const base: Prompt[] = [
    { area: "Chronology of events", ask: "What has happened, in order, from the start until today – with dates where the person knows them.", why: "The decision rests on a clear sequence, and the document will need the dates." },
    { area: "Past history (if applicable)", ask: "Earlier episodes of the same problem and other conditions that bear on the request.", why: "Shows whether this is new, long-standing or an aggravation." },
    { area: "Assessments so far", ask: "Pathology tests, imaging and specialist reviews already done or booked – the results, and who holds the reports.", why: "The decision should rest on existing evidence before new tests are ordered." },
    { area: "Medicines", ask: "Current medicines, benefit and side effects, especially drowsiness or slowed thinking.", why: "Treatment effects can decide fitness as much as the condition." },
  ];
  if (FLY_DIVE.test(group) || HEALTH.test(group)) return [...base, { area: "Operations and procedures", ask: "Any recent or planned operation or procedure, with the date.", why: "Recent surgery can change the timing of the decision." }];
  return [...base,
    { area: "Operations and procedures", ask: "Any operation or procedure done or planned, the date and the outcome.", why: "Sets expectations for recovery and restrictions." },
    { area: "Rehabilitation and support", ask: "Physiotherapy, exercise programme, occupational therapy, psychology, aids or services in place – attendance and progress.", why: "Shows what has been tried and how much function has returned." },
  ];
}
/** Stage 3 outcomes: every mixed consultation ends in one of these. */
export function decisionOptions(group: string, n: number): string[] {
  const k = workKind(n);
  if (k && k !== "initial") return ["Fit for usual duties.", "Fit for suitable duties – state the restrictions and the dates.", "No current capacity for work – state the dates and the review.", "Decision deferred – name the information needed and when it is due.", "Clinical risk comes first – treat or refer urgently and complete the paperwork afterwards."];
  if (TRAVEL.test(group)) return ["Advice and vaccines given today.", "Further doses or tests booked – with dates before departure.", "Referral to a travel medicine clinic or specialist.", "Advise delaying or changing the trip – state why.", "Clinical risk comes first – assess and treat before travel advice."];
  return ["Supported as requested.", "Supported with conditions or restrictions – state them.", "Not supported on today's findings – explain why and what would change it.", "Decision deferred – name the information needed and when it is due.", "Clinical risk comes first – treat or refer urgently and complete the paperwork afterwards."];
}
