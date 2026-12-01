/** Clinical guides recovered from chat (static HTML in public/chat-guides, written by scripts/recover-chat-content.py). */
export type ChatGuide = { slug: string; title: string; group: string; owner?: true; hidden?: true }; // hidden: kept at its URL, listed on /pathways instead // owner: owner-supplied document, no AI-drafted banner
export const CHAT_GUIDES: ChatGuide[] = [
  { slug: "cvs-examination", title: "Cardiovascular Examination – Step by Step", group: "Examination & Investigations" },
  { slug: "clinical-pathways", title: "Clinical Decision Pathways", group: "Examination & Investigations", hidden: true },
  { slug: "fellowship-practice", title: "Fellowship Practice Cases", group: "Examination & Investigations" },
  { slug: "pathology-test-selection", title: "Combined Pathology Test Selection Guide", group: "Examination & Investigations", owner: true },
  { slug: "lifestyle-diet-exercise", title: "Therapeutic Diets, Physical Fitness & Rehabilitation Exercises", group: "Lifestyle & Rehabilitation" },
  { slug: "drug-safety", title: "Drug Safety – Pregnancy, Children, Interactions, Food Timing & Adverse Effects", group: "Prescribing" },
  { slug: "prescribing-safety", title: "Prescribing Safety & Organ Toxicity", group: "Prescribing" },
  { slug: "vaccine-safety", title: "Vaccine Contraindications & Live/Inactivated Spacing", group: "Prescribing" },
  { slug: "biologics-antivirals", title: "Biologics, Antivirals, Immunomodulators & Allergen Immunotherapy", group: "Prescribing" },
  { slug: "weight-smoking", title: "Weight-Loss Medicines & Smoking/Vaping Cessation", group: "Prescribing" },
  { slug: "hormone-therapy", title: "Menopausal Hormone Therapy & Testosterone Replacement", group: "Prescribing" },
  { slug: "contraception", title: "Choice of Contraception", group: "Prescribing" },
  { slug: "diabetes-hypertension", title: "Type 1 & 2 Diabetes and Hypertension Algorithms", group: "Prescribing" },
  { slug: "psychotropics", title: "Psychotropic Prescribing", group: "Mental health" },
  { slug: "benzo-adhd", title: "Benzodiazepine Deprescribing & Adult ADHD Medicines", group: "Mental health" },
  { slug: "addiction", title: "Opioid, Alcohol, Stimulant & Inhalant Use Disorders", group: "Mental health" },
  { slug: "psychiatric-assessment", title: "Psychiatric Assessment Algorithm", group: "Mental health" },
  { slug: "cbt-fps", title: "CBT & Focused Psychological Strategies – Step by Step", group: "Mental health" },
  { slug: "fps-stations", title: "FPS Practice Stations (BA, OCD ERP, Panic, Social Anxiety, PTSD)", group: "Mental health" },
  { slug: "teleconsultation", title: "Teleconsultation – Conducting, History, Remote Examination & Suitable Consultations", group: "Teleconsultation", owner: true },
  { slug: "teleconsultation-handbook", title: "Teleconsultation Handbook – Essential Tasks & Quick Steps", group: "Teleconsultation", owner: true },
];
export const chatGuide = (slug: string) => CHAT_GUIDES.find((g) => g.slug === slug);
