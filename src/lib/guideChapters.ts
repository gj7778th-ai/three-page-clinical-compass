/** Supplementary chapter sections never replace the original guide or its stable S identifiers. */
export type ChapterSection = { id: string; title: string; html: string };
export type GuideChapter = { slug: string; title: string; sections: ChapterSection[]; related?: { to: string; label: string }[] };

export const standaloneGuides = [
  { slug: "fps", title: "Focused Psychological Strategies" },
  { slug: "posters", title: "System History & Examination Posters" },
  { slug: "consult-domains", title: "30 Domains of a GP Consultation" },
  { slug: "bariatrics", title: "Bariatrics, Diet & Exercise" },
  { slug: "fitness-to-fly", title: "Fitness to Fly" },
  { slug: "driving", title: "Fitness to Drive" },
  { slug: "centrelink-ndis", title: "Centrelink DSP & NDIS Documentation" },
  { slug: "pccm", title: "Remote & Rural Emergency Care (PCCM)" },
  { slug: "immunisations", title: "Immunisations by Age Group" },
  { slug: "therapeutics", title: "Therapeutics" },
  { slug: "polypharmacy", title: "Polypharmacy & Medication Review" },
  { slug: "indigenous-health", title: "Aboriginal & Torres Strait Islander Health" },
  { slug: "care-plans", title: "Health Assessments & Care Plans" },
  { slug: "rural-medicine", title: "Rural & Remote Medicine" },
  { slug: "trauma", title: "Trauma & Initial Management" },
  { slug: "abuse", title: "Domestic Violence, Child & Elder Abuse" },
  { slug: "sleep-medicine", title: "Sleep Medicine" },
  { slug: "older-adults", title: "Older Adults, Capacity & Palliative Care" },
  { slug: "new-drugs", title: "New Medicines & Protocol Appraisal" },
  { slug: "occupational", title: "Occupational & Insurance Medicine" },
  { slug: "ramadan-diabetes", title: "Ramadan Fasting with Diabetes" },
  { slug: "specialties", title: "Specialty Practice Guides" },
  { slug: "symptom-navigation", title: "Symptom Assessment & Presentation Navigation" },
  { slug: "presentation-index", title: "Body-System Assessment & Presentations Index" },
  { slug: "diagnostic-panels", title: "Diagnostic Panels & Investigation Stewardship" },
  { slug: "imaging-results", title: "Imaging Results: Patient-Friendly Interpretation & GP Action" },
  { slug: "pathology-results", title: "Pathology & Serology Results: Patient-Friendly Interpretation & GP Action" },
  { slug: "gp-domain-practice", title: "Applying GP Domains in Clinical Practice" },
  { slug: "clinical-library", title: "Using Clinical Guides in Complex & Remote Care" },
  { slug: "physical-signs", title: "Physical Signs: Recognition & Interpretation" },
  { slug: "dermatology-scheme", title: "Dermatology Consultation Scheme" },
] as const;

/** Add missing chapters after existing skills; existing S numbers must not change. */
export function appendStandaloneChapters<T extends { name: string; topics: string[]; ref?: { slug: string; label: string } }>(base: T[]) {
  const known = new Set(base.flatMap((chapter) => chapter.ref ? [chapter.ref.slug] : []));
  return [...base, ...standaloneGuides.filter((guide) => !known.has(guide.slug)).map((guide) => ({
    name: guide.title,
    ref: { slug: guide.slug, label: `${guide.title} – comprehensive chapter` },
    topics: [guide.title],
  }))];
}