import { chapterSlug } from "./chapterNav";
import { presentationChapters, skills, GUIDE_HOME } from "./chapters";
import { CHAT_GUIDES } from "./chatGuides";

export const READING_HOME: Record<string, string> = {
  "Genetics, Genomics & Genetic Counselling": "Genetics, Genomics & Genetic Counselling",
  "Lifestyle & Rehabilitation": "Preventive Care: Health Checks, Care Plans, Immunisation & Screening",
  "Combined Pathology and Imaging – Diagnostic Imaging & Interpretation": "Choosing & Interpreting Pathology",
  "Combined Pathology and Imaging – Test Selection & Interpretation": "Choosing & Interpreting Pathology",
  "Gynaecology & Obstetrics": "Gynaecology & Obstetrics", "Infections & Immunology": "Infections & Immunology",
  "Blood & Bone Marrow": "Blood & Bone Marrow (incl. Myeloproliferative & Lymphomas)",
  "Cannabis Medicine": "Cannabis Medicine", "Prescribing": "Prescribing & Medication Requests", "Teleconsultation": "Telehealth Consultations",
  "Mental health": "Psychiatry & Mental Health", "Occupational & WorkCover": "Occupational Medicine", "Sports Medicine": "Sports Medicine & Injuries",
  "Dermatology": "Skin", "Adolescent Health": "Paediatrics & Adolescents", "Forensic Medicine": "Miscellaneous",
  "Insurance & Medicolegal": "Everyday Non-Clinical Scenarios", "Statutory & Disability Assessments": "Everyday Non-Clinical Scenarios",
};

export function bookChapterTarget(name: string): string {
  if (name === "Choosing & Interpreting Pathology" || name === "Choosing & Interpreting Imaging") return "/book#chapter-pathology-imaging";
  return `/book#chapter-${chapterSlug(GUIDE_HOME[name] ?? name)}`;
}
/** A chapter target is derived from the page, not a chapter visited earlier in the session. */
export function sheetChapter(route: string, slug: string, fallback: string): string {
  if (fallback === "/exam-studio" || fallback === "/emergencies") return fallback;
  if (route === "/gp-aids/$slug" && slug.startsWith("ebm-")) return "/book#chapter-evidence-based-medicine";
  if (route === "/exam/$slug") return bookChapterTarget(slug === "history" ? "History Taking" : "Physical Examination");
  if (route === "/guide/$slug") {
    const g = CHAT_GUIDES.find((x) => x.slug === slug);
    if (g?.group === "GP Aids & Evidence-Based Medicine") return "/book#chapter-evidence-based-medicine";
    const home = g ? READING_HOME[g.group] ?? g.group : "";
    const c = [...presentationChapters, ...skills].find((x) => x.name === home);
    if (c) return bookChapterTarget(c.name);
  }
  if (route === "/ref/$slug") {
    const c = skills.find((x) => x.ref?.slug === slug);
    if (c) return bookChapterTarget(c.name);
  }
  return fallback;
}
export function neighbours<T extends { slug: string; group?: string }>(items: T[], slug: string, hidden: ReadonlySet<string> = new Set()) {
  const current = items.find((x) => x.slug === slug);
  if (!current) return { prev: undefined, next: undefined };
  const visible = items.filter((x) => x.slug === slug || !hidden.has(x.slug));
  const list = visible.filter((x) => !current.group || x.group === current.group);
  const i = list.findIndex((x) => x.slug === slug);
  // At the end of a group reading continues into the adjacent group, in list order (owner 24 Dec 2026).
  const groups = [...new Set(visible.map((x) => x.group))];
  const g = groups.indexOf(current.group);
  const of = (k: number) => (k >= 0 && k < groups.length ? visible.filter((x) => x.group === groups[k]) : []);
  return { prev: list[i - 1] ?? of(g - 1).at(-1), next: list[i + 1] ?? of(g + 1)[0] };
}
