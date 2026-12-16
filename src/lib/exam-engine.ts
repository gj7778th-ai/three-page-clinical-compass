import type {
  AttemptRecord,
  DifficultyLevel,
  ExamFormat,
  ExamTrack,
  RubricItem,
  StampsPart,
  WorkingPadDraft,
} from "./exam-types";

export const FORMAT_META: Record<
  ExamFormat,
  { label: string; itemNoun: string; fullName: string; examsHint: string; dataPath: string }
> = {
  mcq: {
    label: "MCQ",
    itemNoun: "Question",
    fullName: "Multiple Choice Questions (AKT / CAT)",
    examsHint: "FRACGP · FACRRM · MRCGP · AMC · PLAB",
    dataPath: "/data/mcq.json",
  },
  kfp: {
    label: "KFP",
    itemNoun: "Case",
    fullName: "Key Feature Problems",
    examsHint: "FRACGP · FACRRM",
    dataPath: "/data/kfp.json",
  },
  emq: {
    label: "EMQ",
    itemNoun: "Set",
    fullName: "Extended Matching Questions",
    examsHint: "FRACGP · FACRRM · MRCGP · AMC · PLAB",
    dataPath: "/data/emq.json",
  },
  cce: {
    label: "CCE",
    itemNoun: "Station",
    fullName: "Clinical Competency Exam",
    examsHint: "FRACGP · FACRRM",
    dataPath: "/data/cce.json",
  },
  osce: {
    label: "OSCE",
    itemNoun: "Station",
    fullName: "Objective Structured Clinical Exam",
    examsHint: "MRCGP SCA · AMC · PLAB 2 · FRACGP",
    dataPath: "/data/osce.json",
  },
  stamps: {
    label: "StAMPS",
    itemNoun: "Station",
    fullName: "Structured Assessment Using Multiple Patient Scenarios",
    examsHint: "FACRRM · Rural & Remote",
    dataPath: "/data/stamps.json",
  },
};

export interface FilterableItem {
  id: string;
  domain: string;
  subtopics?: string[];
  difficulty: string;
  exams: string[];
  title?: string;
  theme?: string;
  scenario?: string;
  brief?: string;
  caseFamily?: string;
}

export function filterExamItems<T extends FilterableItem>(
  items: T[],
  filters: { exam: ExamTrack; difficulty: DifficultyLevel; domain: string; query: string },
): T[] {
  const q = filters.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.exam !== "ALL" && !item.exams.includes(filters.exam)) return false;
    if (filters.difficulty !== "ALL" && item.difficulty !== filters.difficulty) return false;
    if (filters.domain !== "ALL" && item.domain !== filters.domain) return false;
    if (q) {
      const subText = item.subtopics ? item.subtopics.join(" ") : "";
      const hay = `${item.id} ${item.title ?? ""} ${item.theme ?? ""} ${item.domain} ${subText} ${item.caseFamily ?? ""} ${item.scenario ?? ""} ${item.brief ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/** RACGP KFP key-feature scoring: awards credit for correct key features, penalises over-selection */
export function scoreKfpSelection(
  selected: number[],
  correctIndices: number[],
): { earned: number; possible: number; hits: number; deduction: number; overSelected: boolean } {
  const possible = correctIndices.length;
  if (possible === 0) return { earned: 0, possible: 0, hits: 0, deduction: 0, overSelected: false };
  const correctSet = new Set(correctIndices);
  const uniqueSelected = Array.from(new Set(selected));
  const overSelected = uniqueSelected.length > possible;
  const hits = uniqueSelected.filter((i) => correctSet.has(i)).length;
  const deduction = Math.max(0, uniqueSelected.length - possible);
  const earned = Math.max(0, hits - deduction);
  return { earned, possible, hits, deduction, overSelected };
}

/** StAMPS multi-part scoring: 1 mark per sequential part answered correctly */
export function scoreStampsParts(
  parts: StampsPart[],
  selections: Record<number, number>,
  passThreshold = 65,
): { earned: number; possible: number; passed: boolean } {
  const possible = parts.length;
  if (possible === 0) return { earned: 0, possible: 0, passed: false };
  const earned = parts.reduce((sum, part, idx) => (selections[idx] === part.correctIndex ? sum + 1 : sum), 0);
  return { earned, possible, passed: (earned / possible) * 100 >= passThreshold };
}

/** Station self-marking score with RACGP critical-error gate */
export function scoreStationChecklist(
  checklist: RubricItem[],
  checkedIndices: number[],
  criticalErrorCommitted: boolean,
  passThreshold = 65,
): { earned: number; possible: number; passed: boolean } {
  const possible = checklist.reduce((sum, c) => sum + c.marks, 0);
  const checkedSet = new Set(checkedIndices);
  const earned = checklist.reduce((sum, c, idx) => (checkedSet.has(idx) ? sum + c.marks : sum), 0);
  const pct = possible > 0 ? (earned / possible) * 100 : 0;
  const passed = !criticalErrorCommitted && pct >= passThreshold;
  return { earned, possible, passed };
}

const STORAGE_KEY = "gp_atlas_exam_studio_attempts_v1";

export function loadAttempts(): Record<string, AttemptRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AttemptRecord>) : {};
  } catch {
    return {};
  }
}

export function saveAttempt(record: AttemptRecord): Record<string, AttemptRecord> {
  const current = loadAttempts();
  const next = { ...current, [record.id]: record };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota issues
    }
  }
  return next;
}

export function clearAttempts(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

const PAD_STORAGE_PREFIX = "gp_atlas_pad_v1_";

export const EMPTY_PAD_DRAFT: WorkingPadDraft = {
  historyIce: "",
  examInvestigations: "",
  reasoning: "",
  managementSafety: "",
  updatedAt: "",
};

export function loadPadDraft(stationId: string): WorkingPadDraft {
  if (typeof window === "undefined") return { ...EMPTY_PAD_DRAFT };
  try {
    const raw = window.localStorage.getItem(`${PAD_STORAGE_PREFIX}${stationId}`);
    if (!raw) return { ...EMPTY_PAD_DRAFT };
    const parsed = JSON.parse(raw) as Partial<WorkingPadDraft>;
    return {
      historyIce: parsed.historyIce ?? "",
      examInvestigations: parsed.examInvestigations ?? "",
      reasoning: parsed.reasoning ?? "",
      managementSafety: parsed.managementSafety ?? "",
      updatedAt: parsed.updatedAt ?? "",
    };
  } catch {
    return { ...EMPTY_PAD_DRAFT };
  }
}

export function savePadDraft(stationId: string, draft: WorkingPadDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PAD_STORAGE_PREFIX}${stationId}`, JSON.stringify(draft));
  } catch {
    // ignore storage quota issues
  }
}