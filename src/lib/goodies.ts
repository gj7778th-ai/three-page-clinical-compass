/** Owner-uploaded offline apps ("Goodies"), served unchanged from public/tools. One list for the home page and GP Aids. */
export type Goodie = { name: string; href: string; what: string; group: string };
export const GOODIES: Goodie[] = [
  { group: "Cardiometabolic & therapeutics", name: "Cardiometabolic Advisor", href: "/tools/cardiometabolic/index.html", what: "Diabetes, blood pressure and lipid medicine combinations with interaction alerts." },
  { group: "Cardiometabolic & therapeutics", name: "Insulin Atlas", href: "/tools/insulin/index.html", what: "Starting insulin, step-up regimens, carbohydrate counting and hypo treatment." },
  { group: "Cardiometabolic & therapeutics", name: "Prescribing Companion", href: "/tools/prescribing/index.html", what: "2,791 medicine monographs with doses and cautions." },
  { group: "Cardiometabolic & therapeutics", name: "Infusion & Transfusion Atlas", href: "/tools/infusion/index.html", what: "Iron and zoledronic acid infusions, blood products and reactions." },
  { group: "Cardiometabolic & therapeutics", name: "Cannabis Clinical Compass", href: "/tools/cannabis-compass/index.html", what: "Medicinal cannabis indications, products, dosing and safety." },
  { group: "Women's & children's health", name: "Pill & MHT Selector", href: "/tools/pill-hrt/index.html", what: "Contraceptive pill and menopausal hormone therapy eligibility." },
  { group: "Women's & children's health", name: "Pregnancy Companion", href: "/tools/pregnancy/index.html", what: "Due date, antenatal visit timeline, screening, OGTT and anti-D." },
  { group: "Women's & children's health", name: "Paeds Clinical Compass", href: "/tools/paeds/index.html", what: "Normal vital signs by age, fever and dehydration triage, weight-based doses." },
  { group: "Women's & children's health", name: "Immunisation & Prophylaxis Compass", href: "/tools/immunisation/index.html", what: "Vaccine schedules, catch-up and post-exposure prophylaxis." },
  { group: "Practice & consultation aids", name: "Mental Health Compass", href: "/tools/mental-health/index.html", what: "Stepped care, medicine switching and safety plans." },
  { group: "Practice & consultation aids", name: "Patient Info Leaflets", href: "/tools/patient-info/index.html", what: "Printable A4 patient leaflets with home care and red flags." },
  { group: "Practice & consultation aids", name: "EBM & Statistics Atlas", href: "/tools/ebm-atlas.html", what: "2×2 tables, likelihood ratios, NNT/NNH and pre/post-test probability." },
];
