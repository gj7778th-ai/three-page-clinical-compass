export type ExamFormat = "mcq" | "emq" | "kfp" | "osce" | "cce" | "stamps";
export type ExamTrack = "ALL" | "FRACGP" | "FACRRM" | "MRCGP" | "AMC" | "PLAB";
export type DifficultyLevel = "ALL" | "Moderate" | "High" | "Difficult";

export interface ClinicalIllustration {
  src: string;
  caption: string;
}

export interface AtlasLink {
  family: string;
  condition: string;
}

export interface EducationalMetadata {
  references?: string[];
  reviewNote?: string;
  caseFamily?: string;
}

export interface McqItem extends EducationalMetadata {
  id: string;
  title: string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  scenario: string;
  leadIn: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  optionExplanations: string[];
  safetyNote: string;
  illustration: ClinicalIllustration | null;
  atlasLink: AtlasLink | null;
}

export interface KfpItem extends EducationalMetadata {
  id: string;
  title: string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  scenario: string;
  task: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
  optionExplanations: string[];
  safetyNote: string;
  markingNote: string;
  illustration: ClinicalIllustration | null;
  atlasLink: AtlasLink | null;
}

export interface EmqVignette {
  stem: string;
  answerIndex: number;
  answerText: string;
  explanation: string;
  illustration: ClinicalIllustration | null;
}

export interface EmqSet extends EducationalMetadata {
  id: string;
  theme: string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  instruction: string;
  options: string[];
  vignettes: EmqVignette[];
}

export interface RubricItem {
  criterion: string;
  marks: number;
  detail: string;
  group?: string;
}

export interface StationStage {
  id: string;
  title: string;
  question: string;
  disclosure: string;
  prompt?: string;
  minutes?: number;
  maximumMarks?: number;
  checklist: RubricItem[];
}

export interface CceStation extends EducationalMetadata {
  id: string;
  title: string;
  mode: "encounter" | "discussion" | string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  brief: string;
  candidateTasks: string[];
  patientPrompts: string[];
  stages?: StationStage[];
  checklist: RubricItem[];
  criticalErrors: string;
  modelAnswer: string;
  /** Generated stations: what was required of the candidate, shown after submit. */
  caseSummary?: string;
  /** Generated stations with nothing to mark against. */
  noMarkingGuide?: boolean;
  illustration: ClinicalIllustration | null;
  atlasLink: AtlasLink | null;
  durationMinutes?: number;
  passThreshold?: number;
  pairedCaseId?: string;
  review?: string;
  reviewNote?: string;
}

export interface OsceStation extends EducationalMetadata {
  id: string;
  title: string;
  alignment: string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  scenario: string;
  candidateTask: string;
  patientOpening: string;
  actorPrompts: string[];
  stages?: StationStage[];
  timing: string;
  checklist: RubricItem[];
  criticalErrors: string;
  modelAnswer: string;
  /** Generated stations: what was required of the candidate, shown after submit. */
  caseSummary?: string;
  /** Generated stations with nothing to mark against. */
  noMarkingGuide?: boolean;
  atlasLink: AtlasLink | null;
  durationMinutes?: number;
  passThreshold?: number;
  pairedCaseId?: string;
  review?: string;
  reviewNote?: string;
}

export interface StampsPart {
  partNumber: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StampsStation extends EducationalMetadata {
  id: string;
  title: string;
  domain: string;
  subtopics?: string[];
  difficulty: "Moderate" | "High" | "Difficult";
  exams: string[];
  scenario: string;
  tasks: string[];
  parts?: StampsPart[];
  ruralContext: string;
  examinerEssentials: string;
  passThreshold?: number;
  checklist: RubricItem[];
  criticalErrors: string;
  modelAnswer: string;
  /** Generated stations: what was required of the candidate, shown after submit. */
  caseSummary?: string;
  /** Generated stations with nothing to mark against. */
  noMarkingGuide?: boolean;
  illustration: ClinicalIllustration | null;
  atlasLink: AtlasLink | null;
}

export interface WorkingPadDraft {
  historyIce: string;
  examInvestigations: string;
  reasoning: string;
  managementSafety: string;
  updatedAt: string;
}

export interface ExamManifest {
  batch: string;
  updated: string;
  targetRepo: string;
  counts: {
    mcq: number;
    kfp: number;
    emqSets: number;
    emqVignettes: number;
    cce: number;
    osce: number;
    stamps: number;
  };
  domains: string[];
  subtopics?: string[];
  exams: string[];
  difficulties: string[];
}

export interface AttemptRecord {
  id: string;
  format: ExamFormat;
  earned: number;
  possible: number;
  criticalError?: boolean;
  completedAt: string;
  domains?: Record<string, number>;
}