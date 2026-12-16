/** Care plan and health assessment sheets: static HTML in public/care-plans/<slug>.html, written at development time. */
export type CarePlan = { slug: string; title: string; group: string; brief: string };
const G1 = "Health assessments", G2 = "Chronic condition management", G3 = "Mental health and other plans";
export const CARE_PLANS: CarePlan[] = [
  { slug: "ha-45-49", group: G1, title: "45–49 year old health assessment", brief: "At-risk adults aged 45–49: lifestyle, cardiovascular, diabetes and cancer screening risks." },
  { slug: "ha-75-plus", group: G1, title: "75 years and over health assessment", brief: "Annual older-person assessment in rooms or at home: function, falls, cognition, continence, medicines, social supports." },
  { slug: "ha-atsi-715", group: G1, title: "Aboriginal and Torres Strait Islander health check (715)", brief: "Child, adult and older-person versions, culturally safe, with follow-up and Closing the Gap PBS notes." },
  { slug: "ha-intellectual-disability", group: G1, title: "Intellectual disability health assessment", brief: "Annual assessment using a structured tool, with carers, communication needs and syndrome-specific screening." },
  { slug: "ha-refugee", group: G1, title: "Refugee and humanitarian entrant health assessment", brief: "Post-arrival screening, catch-up immunisation, infectious disease, trauma and interpreter use." },
  { slug: "ha-former-adf", group: G1, title: "Former ADF member health assessment", brief: "One-off assessment for ex-serving members: mental health, hearing, injuries, alcohol and DVA links." },
  { slug: "ha-racf-cma", group: G1, title: "Residential aged care comprehensive medical assessment", brief: "Assessment on admission and yearly, with medicines, goals of care and advance care planning." },
  { slug: "gpccmp", group: G2, title: "GP Chronic Condition Management Plan (965/967)", brief: "Preparing and reviewing a GPCCMP: eligibility, goals, team, allied health referrals and review timing." },
  { slug: "cp-type-2-diabetes", group: G2, title: "Care plan: type 2 diabetes", brief: "Worked GPCCMP with annual cycle of care, targets, medicines, feet, eyes and kidneys." },
  { slug: "cp-type-1-diabetes", group: G2, title: "Care plan: type 1 diabetes", brief: "Worked plan with insulin, sick-day rules, devices, hypoglycaemia and driving." },
  { slug: "cp-copd", group: G2, title: "Care plan: COPD", brief: "Worked plan with COPD-X steps, action plan, pulmonary rehab, vaccines and oxygen." },
  { slug: "cp-asthma", group: G2, title: "Care plan: asthma", brief: "Worked plan with written action plan, inhaler technique, control review and triggers." },
  { slug: "cp-heart-failure", group: G2, title: "Care plan: heart failure", brief: "Worked plan with guideline medicines, weight monitoring, fluid, rehab and when to escalate." },
  { slug: "cp-coronary-heart-disease", group: G2, title: "Care plan: coronary heart disease", brief: "Worked plan with secondary prevention, cardiac rehab, risk targets and chest pain action." },
  { slug: "cp-ckd", group: G2, title: "Care plan: chronic kidney disease", brief: "Worked plan with KHA staging, BP and albuminuria targets, medicine dosing and referral triggers." },
  { slug: "cp-osteoarthritis", group: G2, title: "Care plan: osteoarthritis", brief: "Worked plan with exercise, weight, physiotherapy, analgesia steps and joint replacement referral." },
  { slug: "cp-chronic-pain", group: G2, title: "Care plan: chronic pain", brief: "Worked biopsychosocial plan with pacing, opioid stewardship and multidisciplinary pain care." },
  { slug: "cp-obesity", group: G2, title: "Care plan: obesity", brief: "Worked plan with dietitian, exercise physiologist, medicines and bariatric referral criteria." },
  { slug: "cp-dementia", group: G2, title: "Care plan: dementia", brief: "Worked plan with carer support, My Aged Care, capacity, driving and advance care planning." },
  { slug: "cp-multimorbidity", group: G2, title: "Care plan: multimorbidity in an older adult", brief: "Worked plan balancing several conditions, deprescribing, falls and goals of care." },
  { slug: "allied-health-referrals", group: G2, title: "Allied health and group referrals under a GPCCMP", brief: "Individual and group services, eligibility, referral content and session limits." },
  { slug: "mhtp", group: G3, title: "Mental Health Treatment Plan (Better Access)", brief: "Preparing, reviewing and the consult item, with worked depression and anxiety plans." },
  { slug: "eating-disorder-plan", group: G3, title: "Eating disorder treatment and management plan", brief: "Eligibility, medical monitoring, psychology and dietetic sessions, and review points." },
  { slug: "advance-care-planning", group: G3, title: "Advance care planning and goals of care", brief: "Starting the conversation, substitute decision-makers, state documents and review." },
  { slug: "medication-review", group: G3, title: "Medication management review (HMR / RMMR)", brief: "Who qualifies, referral to a pharmacist, the follow-up plan and deprescribing." },
  { slug: "case-conference", group: G3, title: "Case conferencing and multidisciplinary care", brief: "Organising and joining case conferences in the community and residential aged care." },
  { slug: "ndis-centrelink-evidence", group: G3, title: "NDIS and Centrelink evidence linked to a plan", brief: "Using the care plan to write functional-impact evidence for NDIS and DSP." },
];
export const carePlan = (slug: string) => CARE_PLANS.find((p) => p.slug === slug);
export const CARE_GROUPS = [G1, G2, G3];
