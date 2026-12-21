import { StationPlayer } from "./StationPlayer";
import { stationExhibitId } from './StationExhibits';
import { saveAttempt } from "@/lib/exam-engine";
import { buildStationRubric } from "@/lib/stationScoring";
import { asList, text, type Format, type Item } from "@/lib/examStudio";
import { recordAttempt } from "@/lib/examPractice";
import { stationClock } from "@/lib/examProfiles";
import type { CceStation, OsceStation, AttemptRecord } from "@/lib/exam-types";

export function OriginalStation({ it, fmt, number, total, profileId, onPrev, onNext }: { it: Item; fmt: Format; number: number; total: number; profileId?: string | undefined; onPrev: () => void; onNext: () => void }) {
  const row = it['originalStation'] as Record<string, unknown> | undefined;
  const rubric = row ? null : buildStationRubric(it);
  const enriched = row ? enrichGenericRow(row, it['generatedSource'] as Record<string, unknown> | undefined) : null;
  const base = enriched ?? {
    id: it.sid, title: it.title ?? 'Station', domain: text(it['topic']), difficulty: 'Difficult', exams: [],
    brief: text(it['brief'] ?? it['scenario']), scenario: text(it['scenario'] ?? it['brief']),
    mode: 'encounter', candidateTasks: stationTasks(it), candidateTask: text(it['candidate_task'] ?? it['tasks']),
    patientPrompts: scriptLines(it['patient_prompts'] ?? it['actor_prompts']), actorPrompts: scriptLines(it['actor_prompts'] ?? it['patient_prompts']),
    patientOpening: text(it['simulated_patient_opening']), timing: '',
    checklist: rubric!.checklist, criticalErrors: rubric!.criticalErrors, modelAnswer: rubric!.modelAnswer,
    caseSummary: rubric!.caseSummary, noMarkingGuide: !rubric!.hasGuide,
    illustration: null, atlasLink: null,
  };
  const onRecord = (record: AttemptRecord) => { saveAttempt(record); recordAttempt(it, fmt, record.criticalError ? 0 : record.earned / Math.max(1, record.possible), record.domains); };
  const common = { itemNumber: number, totalCount: total, onPrev, onNext, onRecord, profileId, exhibitId: stationExhibitId(it) };
  if (fmt === 'stamps') {
    const viva = stampsAsViva(base);
    // ACRRM StAMPS: ten-minute viva with three questions (examProfiles.ts). Questions are shown as authored; they are never joined together.
    const clock = stationClock('stamps', profileId);
    const tasks = viva?.tasks ?? asList(base['tasks'] ?? base['candidateTasks']).map(String).filter((t) => !NOT_A_QUESTION.test(t));
    const station = { ...base, exams: Array.from(new Set([...((base['exams'] as string[] | undefined) ?? []), 'StAMPS'])), brief: base['scenario'], candidateTasks: tasks, patientPrompts: scriptLines(base['patientPrompts'] ?? base['actorPrompts']), modelAnswer: text(base['modelAnswer'] ?? base['examinerEssentials'] ?? base['examiner_essentials']), mode: 'discussion', durationMinutes: clock.stationMinutes, ...(viva ? { checklist: [...viva.checklist, ...((base['checklist'] as unknown[]) ?? [])] } : {}) } as unknown as CceStation;
    return <>
      <h2 className="mb-3 text-xl font-bold text-sec-teal">StAMPS · Rural consultation</h2>
      {tasks.length !== 3 && <p className="mb-3 rounded-md border-l-4 border-sec-red bg-card p-3 text-sm">Practice station: this case has {tasks.length} questions. The ACRRM StAMPS has three questions per scenario, so treat it as extra practice, not as an exam-format scenario.</p>}
      <StationPlayer key={it.sid} format="cce" item={station} {...common} />
    </>;
  }
  return fmt === 'osce' ? <StationPlayer key={it.sid} format="osce" item={base as unknown as OsceStation} {...common} /> : <StationPlayer key={it.sid} format="cce" item={base as unknown as CceStation} {...common} />;
}
const scriptLines = (value: unknown): string[] => Array.isArray(value) ? value.map(text) : value ? [text(value)] : [];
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

/** Lines stored among a station's tasks that are instructions about timing, not questions. */
const NOT_A_QUESTION = /^\s*timing\s*:/i;

/** Original multiple-choice StAMPS parts are asked as free-answer viva questions; the best option and its explanation become hidden marking points.
 *  A station with three authored questions shows those. Without them each source part is its own question: prompts are never joined into one. */
export function stampsAsViva(base: Record<string, unknown>) {
  const parts = base['parts'] as { partNumber?: number; prompt: string; options: string[]; correctIndex: number; explanation?: string }[] | undefined;
  if (!Array.isArray(parts) || !parts.length) return null;
  const rewritten = base['rewriteTasks'] as string[] | undefined;
  const authored = Array.isArray(rewritten) && rewritten.length === 3;
  const groupOf = (i: number) => (authored ? Math.min(2, Math.floor(i * 3 / parts.length)) : i);
  return {
    tasks: authored ? rewritten : parts.map((p) => p.prompt.replace(/^Part \d+\s*[—-]\s*/, "")),
    authored,
    checklist: parts.map((p, i) => ({ criterion: p.options[p.correctIndex] ?? "", detail: p.explanation ?? "", marks: 2, group: `Task ${groupOf(i) + 1}` })),
  };
}

/** Task list for a station: stored list, else numbered lines or sentences of the instruction text (words unchanged), so no station opens with only its story. */
export function stationTasks(it: Item): string[] {
  const l = asList(it['tasks'] ?? it['candidate_tasks']).map(String).filter((t) => t.trim());
  if (l.length) return l;
  const raw = text(it['candidate_instructions'] ?? it['candidate_task']).trim();
  if (!raw) return [];
  const lines = raw.split(/\n+|\s(?=\(?\d+[.)]\s)/).map((t) => t.replace(/^\(?\d+[.)]\s*/, '').trim()).filter(Boolean);
  if (lines.length > 1) return lines;
  return raw.split(/(?<=[.?!])\s+(?=[A-Z])/).map((t) => t.trim()).filter(Boolean);
}
