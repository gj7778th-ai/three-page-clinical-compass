/** Standard GP history question sets shown on every presentation sheet (static, no AI). */
export type HxRow = [question: string, ifPositive: string];
export const HX: { key: string; title: string; clinicalOnly?: boolean; rows: HxRow[] }[] = [
  { key: "pmh", title: "Past medical & surgical history", clinicalOnly: true, rows: [
    ["Have you had this before? What was it diagnosed as?", "Recurrence – review prior work-up, letters"],
    ["Any heart, lung, kidney, liver disease, diabetes, cancer, stroke?", "Comorbidity raises pre-test probability and risk"],
    ["Any operations, hospital admissions or ED visits?", "Post-op complication, adhesions, VTE risk"],
  ] },
  { key: "meds", title: "Medicines & allergies", rows: [
    ["What medicines do you take – prescribed, chemist, herbal, supplements?", "Adverse effect or interaction; adherence issue"],
    ["Any recent change, new medicine or stopped one?", "Drug-induced cause or withdrawal"],
    ["Any allergies? What happened (rash, swelling, breathing)?", "True allergy vs intolerance – record reaction"],
  ] },
  { key: "fh", title: "Family history", clinicalOnly: true, rows: [
    ["Any family members with similar problems?", "Inherited or shared-environment cause"],
    ["Heart disease or sudden death under 55 (men) / 65 (women)?", "Premature CVD – raise risk; consider genetic cause"],
    ["Cancer, diabetes, thyroid, bleeding or clotting disorders, mental illness?", "Screening / earlier testing indicated"],
  ] },
  { key: "sh", title: "Social history", rows: [
    ["Who do you live with? Who helps you? Are you a carer?", "Support needs, safety, discharge planning"],
    ["Do you smoke or vape? How much, for how long?", "Pack-years – CVD, lung, cancer risk; quit advice"],
    ["How much alcohol in a typical week? (AUDIT-C)", "Hazardous drinking, withdrawal, liver disease"],
    ["Any recreational or other drugs?", "Drug-related cause; harm reduction"],
    ["Do you drive? Diet, exercise, recent travel?", "Fitness to drive (Austroads); travel-related infection"],
    ["Is anyone at home hurting or frightening you?", "Family violence – safety plan, 1800RESPECT"],
  ] },
  { key: "oh", title: "Occupational history", rows: [
    ["What work do you do? Shift work, lifting, screens?", "Work-related cause or aggravation"],
    ["Exposure to dust, chemicals, noise, animals, sick people?", "Occupational disease – notify / WorkCover"],
    ["Was this caused at work? Time off needed?", "Workers' compensation certificate; return-to-work plan"],
  ] },
  { key: "mh", title: "Mental health", rows: [
    ["Over 2 weeks: feeling down or hopeless? Little interest or pleasure? (PHQ-2)", "≥3 – complete PHQ-9; depression"],
    ["Feeling nervous, worried, unable to stop worrying? (GAD-2)", "≥3 – GAD-7; anxiety / panic"],
    ["How is your sleep, stress, energy?", "Insomnia, burnout, mood disorder"],
    ["Any thoughts of harming yourself or ending your life?", "Suicide risk – assess plan/means; safety plan; urgent referral"],
  ] },
  { key: "ros", title: "Systems review", clinicalOnly: true, rows: [
    ["Fever, sweats, weight loss, fatigue?", "Infection, malignancy, inflammatory (red flag)"],
    ["Chest pain, breathlessness, palpitations, cough?", "Cardiorespiratory cause"],
    ["Bowel, bladder, appetite, swallowing change?", "GI / GU cause"],
    ["Headache, weakness, numbness, vision change? Rash, joint pain?", "Neurological; rheumatological / skin"],
  ] },
];
export const ICE: HxRow[] = [
  ["What do you think is causing this?", "Ideas – address directly"],
  ["What worries you most about it?", "Concerns – hidden agenda, fear of cancer etc."],
  ["What were you hoping we could do today?", "Expectations – negotiate plan"],
  ["Is the patient trying to tell me something? (cues, hesitation, hidden agenda)", "Unspoken agenda – DV, mental health, sexual, fear"],
  ["Is there anything else you wanted to mention?", "Additional agenda before closing"],
];
