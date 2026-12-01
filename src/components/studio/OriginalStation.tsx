import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StationPlayer } from "./StationPlayer";
import { StampsPlayer } from "./StampsPlayer";
import { saveAttempt } from "@/lib/exam-engine";
import { buildChecklist } from "@/lib/stationScoring";
import { asList, text, type Format, type Item } from "@/lib/examStudio";
import { recordAttempt } from "@/lib/examPractice";
import type { CceStation, OsceStation, StampsStation, AttemptRecord } from "@/lib/exam-types";

export function OriginalStation({ it, fmt, number, total, onPrev, onNext }: { it: Item; fmt: Format; number: number; total: number; onPrev: () => void; onNext: () => void }) {
  const [parts, setParts] = useState(false);
  const row = it['originalStation'] as Record<string, unknown> | undefined;
  const base = row ?? {
    id: it.sid, title: it.title ?? 'Station', domain: text(it['topic']), difficulty: 'Difficult', exams: [],
    brief: text(it['brief'] ?? it['scenario']), scenario: text(it['scenario'] ?? it['brief']),
    mode: 'encounter', candidateTasks: asList(it['tasks'] ?? it['candidate_tasks']), candidateTask: text(it['candidate_task'] ?? it['tasks']),
    patientPrompts: asList(it['patient_prompts']), actorPrompts: asList(it['actor_prompts']),
    patientOpening: text(it['simulated_patient_opening']), timing: '',
    checklist: buildChecklist(it).map((c) => ({ criterion: c.text, marks: c.marks, detail: '', group: c.domain })),
    criticalErrors: text(it['critical_errors']), modelAnswer: text(it['model_answer'] ?? it['model_answer_brief'] ?? it['examiner_essentials']),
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