import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StationPlayer } from "./StationPlayer";
import { StampsPlayer } from "./StampsPlayer";
import { saveAttempt } from "@/lib/exam-engine";
import { buildStationRubric } from "@/lib/stationScoring";
import { asList, text, type Format, type Item } from "@/lib/examStudio";
import { recordAttempt } from "@/lib/examPractice";
import type { CceStation, OsceStation, StampsStation, AttemptRecord } from "@/lib/exam-types";

export function OriginalStation({ it, fmt, number, total, onPrev, onNext }: { it: Item; fmt: Format; number: number; total: number; onPrev: () => void; onNext: () => void }) {
  const [parts, setParts] = useState(false);
  const row = it['originalStation'] as Record<string, unknown> | undefined;
  const rubric = row ? null : buildStationRubric(it);
  const enriched = row ? enrichGenericRow(row, it['generatedSource'] as Record<string, unknown> | undefined) : null;
  const base = enriched ?? {
    id: it.sid, title: it.title ?? 'Station', domain: text(it['topic']), difficulty: 'Difficult', exams: [],
    brief: text(it['brief'] ?? it['scenario']), scenario: text(it['scenario'] ?? it['brief']),
    mode: 'encounter', candidateTasks: asList(it['tasks'] ?? it['candidate_tasks']), candidateTask: text(it['candidate_task'] ?? it['tasks']),
    patientPrompts: asList(it['patient_prompts']), actorPrompts: asList(it['actor_prompts']),
    patientOpening: text(it['simulated_patient_opening']), timing: '',
    checklist: rubric!.checklist, criticalErrors: rubric!.criticalErrors, modelAnswer: rubric!.modelAnswer,
    caseSummary: rubric!.caseSummary, noMarkingGuide: !rubric!.hasGuide,
    illustration: null, atlasLink: null,
  };
  const onRecord = (record: AttemptRecord) => { saveAttempt(record); recordAttempt(it, fmt, record.criticalError ? 0 : record.earned / Math.max(1, record.possible)); };
  const common = { itemNumber: number, totalCount: total, onPrev, onNext, onRecord };
  if (fmt === 'stamps') {
    const station = { ...base, brief: base['scenario'], candidateTasks: base['tasks'] ?? [], patientPrompts: [], mode: 'discussion', durationMinutes: 15 } as unknown as CceStation;
    return <>
      <h2 className="mb-3 text-xl font-bold text-sec-teal">StAMPS · Rural consultation</h2>
      <StationPlayer key={it.sid} format="cce" item={station} {...common} />
      {Array.isArray(base['parts']) && base['parts'].length > 0 && <div className="mt-5"><Button variant="outline" onClick={() => setParts(!parts)}>{parts ? 'Close' : 'Open'} original multiple-choice parts</Button>{parts && <StampsPlayer item={base as unknown as StampsStation} {...common} />}</div>}
    </>;
  }
  return fmt === 'osce' ? <StationPlayer key={it.sid} format="osce" item={base as unknown as OsceStation} {...common} /> : <StationPlayer key={it.sid} format="cce" item={base as unknown as CceStation} {...common} />;
}
const GENERIC = /^(Communication & Consultation Skills|Clinical Information Gathering & Reasoning|Clinical Management & Safety-Netting|Professionalism, Whole-Person & Ethical Practice)$/;

/** Original rows whose checklist is only the four generic domains get task-by-task marking from their own text (and their generated twin); wording is untouched. */
function enrichGenericRow(row: Record<string, unknown>, twin?: Record<string, unknown>): Record<string, unknown> {
  const list = (row['checklist'] as { criterion: string; group?: string }[] | undefined) ?? [];
  if (row['stages'] || !list.length || !list.every((c) => GENERIC.test(c.criterion))) return row;
  const r = buildStationRubric({
    candidate_tasks: row['candidateTasks'] ?? row['candidateTask'],
    critical_errors: row['criticalErrors'],
    model_answer: row['modelAnswer'],
    ...(twin ? { examiner_checklist: twin['examiner_checklist'], examiner_rubric: twin['examiner_rubric'], examiner_essentials: twin['examiner_essentials'], answer_key_points: twin['answer_key_points'] } : {}),
  });
  if (!r.hasGuide) return row;
  return { ...row, checklist: [...r.checklist, ...list.map((c) => ({ ...c, group: 'Overall competency domains' }))], caseSummary: r.caseSummary, criticalErrors: r.criticalErrors || row['criticalErrors'] };
}
