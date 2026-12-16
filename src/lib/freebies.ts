/** Free supplementary apps and websites shown on /freebies. Owner can edit this list. */
export type Freebie = { name: string; url: string; what: string; platforms: string };
export const FREEBIES: { group: string; items: Freebie[] }[] = [
  { group: "Calculators and risk tools", items: [
    { name: "Australian CVD Risk Calculator", url: "https://www.cvdcheck.org.au", what: "Five-year cardiovascular risk using the Australian guideline.", platforms: "Web" },
    { name: "AUSDRISK", url: "https://www.health.gov.au/resources/apps-and-tools/the-australian-type-2-diabetes-risk-assessment-tool-ausdrisk", what: "Type 2 diabetes risk score.", platforms: "Web" },
    { name: "MDCalc", url: "https://www.mdcalc.com", what: "Hundreds of clinical scores and calculators.", platforms: "Web · iPhone · Android" },
    { name: "QxMD Calculate", url: "https://qxmd.com/calculate", what: "Medical calculators organised by specialty.", platforms: "Web · iPhone · Android" },
  ]},
  { group: "Medicines and prescribing", items: [
    { name: "TGA medicine search", url: "https://www.tga.gov.au/resources/artg", what: "Product information and consumer medicine information.", platforms: "Web" },
    { name: "PBS Schedule", url: "https://www.pbs.gov.au", what: "PBS listings, restrictions and authority codes.", platforms: "Web" },
    { name: "Australian Prescriber", url: "https://www.nps.org.au/australian-prescriber", what: "Free independent articles on medicines.", platforms: "Web" },
  ]},
  { group: "Immunisation", items: [
    { name: "Australian Immunisation Handbook", url: "https://immunisationhandbook.health.gov.au", what: "Current national vaccine recommendations and catch-up calculator.", platforms: "Web" },
  ]},
  { group: "Patient information", items: [
    { name: "healthdirect", url: "https://www.healthdirect.gov.au", what: "Plain-language health information and symptom checker for patients.", platforms: "Web · iPhone · Android" },
    { name: "Kids Health Info (RCH)", url: "https://www.rch.org.au/kidsinfo", what: "Children's health fact sheets for parents.", platforms: "Web" },
  ]},
  { group: "Mental health", items: [
    { name: "Head to Health", url: "https://www.headtohealth.gov.au", what: "National mental health services and resources.", platforms: "Web" },
    { name: "Beyond Blue", url: "https://www.beyondblue.org.au", what: "Support, information and safety planning (BeyondNow app).", platforms: "Web · iPhone · Android" },
    { name: "MindSpot", url: "https://www.mindspot.org.au", what: "Free online assessment and treatment courses.", platforms: "Web" },
    { name: "Lifeline", url: "https://www.lifeline.org.au", what: "24-hour crisis support, 13 11 14.", platforms: "Web · phone" },
  ]},
  { group: "Study and exam preparation", items: [
    { name: "Geeky Medics", url: "https://geekymedics.com", what: "Free OSCE and examination guides.", platforms: "Web · iPhone · Android" },
    { name: "Family Practice Notebook", url: "https://fpnotebook.com", what: "Free primary care reference.", platforms: "Web" },
    { name: "Life in the Fast Lane", url: "https://litfl.com", what: "Free ECG library and emergency medicine reference.", platforms: "Web" },
  ]},
];
