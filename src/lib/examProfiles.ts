// Versioned exam profile metadata (owner 15 Dec 2026). One record per exam part.
// Rules: a timing or count is stored only with the official page it was read from and the date it was read;
// anything not read from an official page this pass carries verified:false and is never shown as official.
// "supplemental" parts are practice formats that the real exam does not use (or no longer uses).
import type { Format } from "./examStudio";

export const EXAM_PROFILE_VERSION = "2026-12-15.2";
export const PROFILE_CHECKED = "2026-12-15";

export type Region = "AU" | "UK" | "CA" | "NZ" | "INT";
export type ProfileStatus = "official" | "supplemental";
export type Level = "licensing" | "postgraduate";
export type ExamProfile = {
  id: string; bank: string; label: string; format: Format; clinical?: boolean;
  region: Region; standard: string; level: Level; status: ProfileStatus;
  /** One-line description of the real assessment, in words taken from the source page. */
  structure: string;
  /** Why a supplemental part is not the official format. */
  practiceNote?: string;
  sourceUrl: string; sourceTitle: string; checked: string; effective?: string;
  /** Written papers: items and minutes. Stations: number of stations, reading and station minutes. Present only when read from the source. */
  timing?: { items?: number; minutes?: number; stations?: number; readingMinutes?: number; stationMinutes?: number };
  /** False when the figures were not re-read from the official page in this pass. */
  verified: boolean;
  /** Official marking domains, when the source names them. */
  domains?: string[];
  /** Official scoring is stated only when the source states it; practice scoring is always labelled practice. */
  scoringNote: string;
};

const PRACTICE_SCORING = "Practice scoring in GP Atlas is a self-assessment aid; it is not the official marking scheme or pass standard.";
const U = {
  cce: "https://www.racgp.org.au/education/fracgp-exams/fellowship-exams/clinical-competency-exam",
  racgpGuide: "https://www.racgp.org.au/FSDEDEV/media/documents/Education/Registrars/Fellowship%20Pathways/Exams/Examinations-guide.pdf",
  acrrm: "https://curriculum.acrrm.org.au/fellowship-assessment/assessment-modalities",
  rcgp: "https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/akt-introduction",
  sca: "https://www.rcgp.org.uk/mrcgp-exams/simulated-consultation-assessment",
  scaMarking: "https://www.rcgp.org.uk/mrcgp-exams/simulated-consultation-assessment/Marking-and-results",
  amcMcq: "https://www.amc.org.au/pathways/standard-pathway/amc-assessments/mcq-examination",
  amcClinical: "https://www.amc.org.au/pathways/standard-pathway/amc-assessments/clinical-examination/",
  plab1: "https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/plab-1-guide/what-is-the-plab-1-exam",
  plab2: "https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/plab-2-guide/what-is-the-plab-2-exam",
  nzrex: "https://www.mcnz.org.nz/registration/getting-registered/registration-exam-nzrex/",
  cfpc: "https://www.cfpc.ca/en/exams",
  rnzcgp: "https://www.rnzcgp.org.nz/RNZCGP/GPEP/GPEP_Examinations.aspx",
  mccqe: "https://mcc.ca/examinations-assessments/mccqe-part-i/",
  nac: "https://mcc.ca/examinations-assessments/nac-examination/",
};
const p = (x: Omit<ExamProfile, "checked" | "scoringNote"> & { scoringNote?: string }): ExamProfile => ({ checked: PROFILE_CHECKED, scoringNote: PRACTICE_SCORING, ...x });

export const EXAM_PROFILES: ExamProfile[] = [
  // ---- Australia: RACGP ----
  p({ id: "fracgp-akt", bank: "fracgp", label: "AKT", format: "mcq", region: "AU", standard: "Independent GP (Fellowship)", level: "postgraduate", status: "official",
    structure: "Applied Knowledge Test: 150 single-best-answer questions, each with 5–10 options and one correct answer; 4 hours including the 30-minute universal allowance.",
    sourceUrl: U.racgpGuide, sourceTitle: "RACGP AKT and KFP guide (2023)", timing: { items: 150, minutes: 240 }, verified: true }),
  p({ id: "fracgp-emq", bank: "fracgp", label: "EMQ practice", format: "emq", region: "AU", standard: "Independent GP (Fellowship)", level: "postgraduate", status: "supplemental",
    structure: "GP Atlas practice sets: 12–15 options of one kind and 8–11 separately keyed cases under one lead-in; an option may be used more than once or not at all.",
    practiceNote: "Extended matching sets are a GP Atlas practice format. They are not the official RACGP AKT format.", sourceUrl: U.racgpGuide, sourceTitle: "RACGP Examinations guide", verified: false }),
  p({ id: "fracgp-kfp", bank: "fracgp", label: "KFP", format: "kfp", region: "AU", standard: "Independent GP (Fellowship)", level: "postgraduate", status: "official",
    structure: "Key Feature Problem: 70 single-task multiple-selection items, each stating how many to select, with 2–6 correct choices; 4 hours including the universal time allowance.",
    sourceUrl: U.racgpGuide, sourceTitle: "RACGP Examinations guide", timing: { items: 70, minutes: 240 }, verified: true }),
  p({ id: "fracgp-cce", bank: "fracgp", label: "CCE", format: "cce", clinical: true, region: "AU", standard: "Independent GP (Fellowship)", level: "postgraduate", status: "official",
    structure: "Nine clinical cases: four case discussions with the examiner and five clinical encounters with a role-player. Each case is 15 minutes plus 5 minutes reading time.",
    sourceUrl: U.cce, sourceTitle: "RACGP Clinical Competency Exam (CCE)", timing: { stations: 9, readingMinutes: 5, stationMinutes: 15 }, verified: true }),
  // ---- Australia: ACRRM ----
  p({ id: "facrrm-mcq", bank: "facrrm", label: "MCQ", format: "mcq", region: "AU", standard: "Rural generalist (Fellowship)", level: "postgraduate", status: "official",
    structure: "ACRRM multiple choice question assessment.", sourceUrl: U.acrrm, sourceTitle: "ACRRM assessment modalities", verified: false }),
  p({ id: "facrrm-stamps", bank: "facrrm", label: "StAMPS", format: "stamps", clinical: true, region: "AU", standard: "Rural generalist (Fellowship)", level: "postgraduate", status: "official",
    structure: "Eight viva scenarios of ten minutes each, set in a rural community described by the Community Profile. Each scenario gives introductory case information and then three questions; 5 minutes are allowed between scenarios to read the next one.",
    sourceUrl: U.acrrm, sourceTitle: "ACRRM assessment modalities", timing: { stations: 8, readingMinutes: 5, stationMinutes: 10 }, verified: true,
    domains: ["Management in the rural-remote context – question 1", "Management in the rural-remote context – question 2", "Management in the rural-remote context – question 3", "Problem definition and structured approach", "Communication and professionalism", "Flexibility to changing context"],
    scoringNote: "ACRRM scores six areas per scenario (management for each of the three questions, plus three whole-scenario areas). " + PRACTICE_SCORING }),
  p({ id: "facrrm-cbd", bank: "facrrm", label: "CBD", format: "cce", clinical: true, region: "AU", standard: "Rural generalist (Fellowship)", level: "postgraduate", status: "official",
    structure: "Case Based Discussion: an assessed discussion of the registrar's own real cases, separate from StAMPS. Practised on the CBD page, not as an OSCE station.",
    sourceUrl: U.acrrm, sourceTitle: "ACRRM assessment modalities", verified: true }),
  // ---- Australia: AMC ----
  p({ id: "amc-cat", bank: "amc", label: "AMC CAT", format: "mcq", region: "AU", standard: "Internship entry (licensing)", level: "licensing", status: "official",
    structure: "Computer adaptive MCQ examination: 150 questions with one correct response from five options, in one 3.5-hour session.",
    sourceUrl: U.amcMcq, sourceTitle: "AMC CAT MCQ Examination", timing: { items: 150, minutes: 210 }, verified: true }),
  p({ id: "amc-clinical", bank: "amc", label: "AMC Clinical", format: "osce", clinical: true, region: "AU", standard: "Internship entry (licensing)", level: "licensing", status: "official",
    structure: "16 assessed stations and four rest stations; each station is 2 minutes reading and 8 minutes assessment.",
    sourceUrl: U.amcClinical, sourceTitle: "AMC Clinical Examination", timing: { stations: 16, readingMinutes: 2, stationMinutes: 8 }, verified: true }),
  // ---- United Kingdom ----
  p({ id: "plab-1", bank: "plab2", label: "PLAB 1", format: "mcq", region: "UK", standard: "Foundation Year 2 entry (licensing)", level: "licensing", status: "official",
    structure: "180 multiple choice questions in three hours, each with five possible answers; set at Foundation Year 2 level and compliant with the Medical Licensing Assessment requirements. It excludes the advanced duties of a GP.",
    sourceUrl: U.plab1, sourceTitle: "GMC: What is the PLAB 1 exam?", timing: { items: 180, minutes: 180 }, verified: true }),
  p({ id: "plab-2", bank: "plab2", label: "PLAB 2", format: "osce", clinical: true, region: "UK", standard: "Foundation Year 2 entry (licensing)", level: "licensing", status: "official",
    structure: "16 scenarios, each lasting eight minutes, with at least two rest stations; about three hours in total.",
    sourceUrl: U.plab2, sourceTitle: "GMC: What is the PLAB 2 exam?", timing: { stations: 16, stationMinutes: 8 }, verified: true }),
  p({ id: "mrcgp-akt", bank: "mrcgp", label: "AKT", format: "mcq", region: "UK", standard: "Independent GP (MRCGP)", level: "postgraduate", status: "official",
    structure: "Applied Knowledge Test: 160 items in 160 minutes (from October 2025); about 80% clinical knowledge, 10% evidence-based practice and 10% organisation and management.",
    sourceUrl: U.rcgp, sourceTitle: "RCGP: About the AKT", effective: "2025-10", timing: { items: 160, minutes: 160 }, verified: true }),
  p({ id: "mrcgp-emq", bank: "mrcgp", label: "EMQ practice", format: "emq", region: "UK", standard: "Independent GP (MRCGP)", level: "postgraduate", status: "supplemental",
    structure: "GP Atlas practice sets: 12–16 options of one kind and separately keyed cases under one lead-in; an option may be used more than once or not at all.",
    practiceNote: "Extended matching sets here are GP Atlas practice material. They are not an official RCGP paper and do not reproduce AKT items.", sourceUrl: U.rcgp, sourceTitle: "RCGP: About the AKT", verified: false }),
  p({ id: "mrcgp-sca", bank: "mrcgp", label: "SCA", format: "cce", clinical: true, region: "UK", standard: "Independent GP (MRCGP)", level: "postgraduate", status: "official",
    structure: "Simulated Consultation Assessment: twelve simulated patient consultations of twelve minutes each, conducted remotely from a local GP surgery, in UK primary care.",
    sourceUrl: U.sca, sourceTitle: "RCGP Simulated Consultation Assessment", timing: { stations: 12, stationMinutes: 12 }, verified: true,
    domains: ["Data gathering and diagnosis", "Clinical management and medical complexity", "Relating to others"],
    scoringNote: "The RCGP marks each consultation in three domains, graded Clear Pass, Pass, Fail or Clear Fail. " + PRACTICE_SCORING }),
  // ---- Canada ----
  p({ id: "mccqe-1", bank: "mccqe", label: "MCCQE Part I", format: "mcq", region: "CA", standard: "Residency entry (licensing)", level: "licensing", status: "official",
    structure: "230 multiple-choice questions in two sections of 115, with up to 2 hours 40 minutes per section. The earlier clinical decision-making (CDM) short-answer component is historical and is not part of the current exam.",
    sourceUrl: U.mccqe, sourceTitle: "Medical Council of Canada: MCCQE Part I", timing: { items: 230, minutes: 320 }, verified: true }),
  p({ id: "nac-osce", bank: "nac", label: "NAC OSCE", format: "osce", clinical: true, region: "CA", standard: "Residency entry (licensing)", level: "licensing", status: "official",
    structure: "12 stations (2 are unscored pilot stations), each 11 minutes long with 2 minutes between stations.",
    sourceUrl: U.nac, sourceTitle: "Medical Council of Canada: NAC Examination", timing: { stations: 12, readingMinutes: 2, stationMinutes: 11 }, verified: true }),
  p({ id: "ccfp-samp", bank: "ccfp", label: "SAMP", format: "mcq", region: "CA", standard: "Family physician (CCFP)", level: "postgraduate", status: "official",
    structure: "Short-answer management problems. In 2026 up to 25% of cases use multiple-choice or short-menu questions; in 2027 all cases do.",
    sourceUrl: U.cfpc, sourceTitle: "CFPC Exams", effective: "2026-04", verified: true }),
  p({ id: "ccfp-kfp", bank: "ccfp", label: "Short-menu practice", format: "kfp", region: "CA", standard: "Family physician (CCFP)", level: "postgraduate", status: "supplemental",
    structure: "GP Atlas multiple-selection practice cases.", practiceNote: "These are Australian key-feature practice cases, not CFPC SAMP cases.", sourceUrl: U.cfpc, sourceTitle: "CFPC Exams", verified: true }),
  p({ id: "ccfp-soo", bank: "ccfp", label: "SOO", format: "cce", clinical: true, region: "CA", standard: "Family physician (CCFP)", level: "postgraduate", status: "official",
    structure: "Simulated office orals, a separate component from the SAMP written exam.", sourceUrl: U.cfpc, sourceTitle: "CFPC Exams", verified: true }),
  // ---- New Zealand ----
  p({ id: "nzrex-clinical", bank: "nzrex", label: "NZREX Clinical", format: "osce", clinical: true, region: "NZ", standard: "Registration entry (licensing)", level: "licensing", status: "official",
    structure: "An OSCE of 12 equally weighted stations in a 3-hour exam. It is a clinical exam, not a multiple-choice paper.",
    sourceUrl: U.nzrex, sourceTitle: "Medical Council of New Zealand: NZREX Clinical", timing: { stations: 12 }, verified: true }),
  p({ id: "nzrex-knowledge", bank: "nzrex", label: "Knowledge practice", format: "mcq", region: "NZ", standard: "Registration entry (licensing)", level: "licensing", status: "supplemental",
    structure: "GP Atlas single-best-answer practice questions.", practiceNote: "NZREX Clinical is a station exam only; these written questions are extra knowledge practice and are not part of the official exam.", sourceUrl: U.nzrex, sourceTitle: "Medical Council of New Zealand: NZREX Clinical", verified: true }),
  p({ id: "gpep-written", bank: "frnzcgp", label: "GPEP written", format: "mcq", region: "NZ", standard: "End of GPEP year one", level: "postgraduate", status: "official",
    structure: "GPEP Written Examinations, sat after the first year of training. They are a year-one assessment, not a final fellowship exam.",
    sourceUrl: U.rnzcgp, sourceTitle: "RNZCGP GPEP Examinations", verified: true }),
  p({ id: "gpep-clinical", bank: "frnzcgp", label: "GPEP clinical", format: "cce", clinical: true, region: "NZ", standard: "End of GPEP year one", level: "postgraduate", status: "official",
    structure: "GPEP Clinical Examination: performance in simulated consultations, sat after the first year of training.",
    sourceUrl: U.rnzcgp, sourceTitle: "RNZCGP GPEP Examinations", verified: true }),
  // ---- MRCGP International ----
  p({ id: "mrcgp-int-written", bank: "mrcgp-int", label: "MRCGP[INT] written", format: "mcq", region: "INT", standard: "Family physician (set by each accredited site)", level: "postgraduate", status: "official",
    structure: "MRCGP International is accredited site by site. Each country sets its own written paper, so there is no single worldwide format.",
    sourceUrl: U.rcgp, sourceTitle: "RCGP MRCGP exams", verified: false }),
  p({ id: "mrcgp-int-osce", bank: "mrcgp-int", label: "MRCGP[INT] OSCE", format: "osce", clinical: true, region: "INT", standard: "Family physician (set by each accredited site)", level: "postgraduate", status: "official",
    structure: "MRCGP International is accredited site by site. Each country sets its own clinical assessment, so there is no single worldwide format.",
    sourceUrl: U.rcgp, sourceTitle: "RCGP MRCGP exams", verified: false }),
];

// Supplemental written revision has no official paper length or timing.
for (const bank of new Set(EXAM_PROFILES.map(profile => profile.bank))) {
  const base = EXAM_PROFILES.find(profile => profile.bank === bank)!;
  for (const format of ["mcq", "emq"] as const) {
    if (EXAM_PROFILES.some(profile => profile.bank === bank && profile.format === format)) continue;
    EXAM_PROFILES.push(p({
      id: bank + "-" + format + "-practice", bank, format, region: base.region,
      label: format.toUpperCase() + " practice", standard: base.standard, level: base.level,
      status: "supplemental", verified: false,
      structure: format === "emq" ? "Extended matching with a shared option list." : "Single-best-answer knowledge practice.",
      practiceNote: "Supplemental GP Atlas revision only. This exercise does not simulate the official assessment.",
      sourceUrl: base.sourceUrl, sourceTitle: base.sourceTitle,
    }));
  }
}

export const profilesForBank = (bank: string) => EXAM_PROFILES.filter((x) => x.bank === bank);
export const profileById = (id: string) => EXAM_PROFILES.find((x) => x.id === id);
/** The part of an exam that a format is practised under (first match in list order). */
export const profileFor = (bank: string, fmt: Format) => EXAM_PROFILES.find((x) => x.bank === bank && x.format === fmt);

/** Station clocks used when no exam is chosen: the Australian exam each format belongs to. */
const DEFAULT_STATION: Record<"cce" | "osce" | "stamps", string> = { cce: "fracgp-cce", osce: "amc-clinical", stamps: "facrrm-stamps" };
export type StationClock = { readingMinutes: number; stationMinutes: number; profile: string; official: boolean };
/** Reading and station minutes for a practice station. Only verified official figures are returned as official; otherwise the format default is used and marked practice. */
export function stationClock(fmt: "cce" | "osce" | "stamps", profileId?: string): StationClock {
  const base = profileById(DEFAULT_STATION[fmt])!;
  const chosen = profileId ? profileById(profileId) : undefined;
  const use = chosen?.verified && chosen.timing?.stationMinutes ? chosen : base;
  const readingMinutes = use === chosen ? (use.timing?.readingMinutes ?? 0) : base.timing!.readingMinutes!;
  return { readingMinutes, stationMinutes: use.timing!.stationMinutes!, profile: use.id, official: use === chosen || !chosen };
}

/** Owner authoring targets for the difficulty mix (15 Dec 2026). These are GP Atlas authoring targets, NOT an official blueprint of any exam. */
export const DIFFICULTY_TARGET: Record<Level, { Moderate: number; Difficult: number; "Very difficult": number }> = {
  licensing: { Moderate: 0.5, Difficult: 0.5, "Very difficult": 0 },
  postgraduate: { Moderate: 0.2, Difficult: 0.4, "Very difficult": 0.4 },
};
export const DIFFICULTY_TARGET_NOTE = "Level mix by exam group (owner 16 Dec 2026): entry exams show moderate and difficult questions only; FRACGP and ACRRM show every suitable moderate question with all difficult and very difficult ones; other postgraduate exams show about one-fifth moderate, the rest difficult and very difficult. Levels are GP Atlas practice labels, not an official blueprint or pass standard of any exam.";
