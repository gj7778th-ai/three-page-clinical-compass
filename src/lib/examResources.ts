// Free, official (non-commercial) exam resources per country. Static, no runtime AI.
export type ExamResource = { label: string; url: string };
export type CountryResources = { country: string; links: ExamResource[] };

export const EXAM_RESOURCES: CountryResources[] = [
  { country: "Australia", links: [
    { label: "RACGP Fellowship exams (AKT, KFP, CCE)", url: "https://www.racgp.org.au/education/registrars/fracgp-exams" },
    { label: "RACGP curriculum and syllabus", url: "https://www.racgp.org.au/education/education-providers/curriculum" },
    { label: "ACRRM assessment (MCQ, StAMPS, CBD)", url: "https://www.acrrm.org.au/fellowship/assessment" },
    { label: "Australian Medical Council examinations", url: "https://www.amc.org.au/assessment/" },
  ] },
  { country: "Canada", links: [
    { label: "CFPC Priority Topics and Key Features (105 topics)", url: "https://www.cfpc.ca/en/education-professional-development/examinations-and-certification/certification-examination-in-family-medicine" },
    { label: "CFPC certification exam (SAMPs and SOOs)", url: "https://www.cfpc.ca/en/education-professional-development/examinations-and-certification" },
    { label: "CanMEDS-Family Medicine", url: "https://www.cfpc.ca/en/education-professional-development/educational-frameworks-and-reference-guides/canmeds-family-medicine" },
    { label: "Medical Council of Canada – objectives and exams", url: "https://mcc.ca/examinations-assessments/" },
  ] },
  { country: "United Kingdom", links: [
    { label: "RCGP MRCGP exams (AKT, SCA)", url: "https://www.rcgp.org.uk/mrcgp-exams" },
    { label: "RCGP curriculum", url: "https://www.rcgp.org.uk/mrcgp-exams/gp-curriculum" },
    { label: "GMC Medical Licensing Assessment content map", url: "https://www.gmc-uk.org/education/medical-licensing-assessment" },
    { label: "GMC PLAB", url: "https://www.gmc-uk.org/registration-and-licensing/join-the-register/plab" },
  ] },
  { country: "New Zealand", links: [
    { label: "RNZCGP – GPEP and fellowship assessment", url: "https://www.rnzcgp.org.nz/" },
    { label: "Medical Council of NZ – NZREX Clinical", url: "https://www.mcnz.org.nz/registration/getting-registered/registration-exam-nzrex/" },
  ] },
  { country: "International", links: [
    { label: "RCGP MRCGP [INT]", url: "https://www.rcgp.org.uk/mrcgp-international" },
    { label: "WONCA – World Family Doctors", url: "https://www.globalfamilydoctor.com/" },
  ] },
];
