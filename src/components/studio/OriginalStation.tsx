import { StationPlayer } from "./StationPlayer";
import { saveAttempt } from "@/lib/exam-engine";
import { buildStationRubric } from "@/lib/stationScoring";
import { asList, text, type Format, type Item } from "@/lib/examStudio";
import { recordAttempt } from "@/lib/examPractice";
import type { CceStation, OsceStation, AttemptRecord } from "@/lib/exam-types";

export function OriginalStation({ it, fmt, number, total, onPrev, onNext }: { it: Item; fmt: Format; number: number; total: number; onPrev: () => void; onNext: () => void }) {
  const row = it['originalStation'] as Record<string, unknown> | undefined;
  const rubric = row ? null : buildStationRubric(it);
  const enriched = row ? enrichGenericRow(row, it['generatedSource'] as Record<string, unknown> | undefined) : null;
  const base = enriched ?? {
    id: it.sid, title: it.title ?? 'Station', domain: text(it['topic']), difficulty: 'Difficult', exams: [],
    brief: text(it['brief'] ?? it['scenario']), scenario: text(it['scenario'] ?? it['brief']),
    mode: 'encounter', candidateTasks: stationTasks(it), candidateTask: text(it['candidate_task'] ?? it['tasks']),
    patientPrompts: asList(it['patient_prompts']), actorPrompts: asList(it['actor_prompts']),
    patientOpening: text(it['simulated_patient_opening']), timing: '',
    checklist: rubric!.checklist, criticalErrors: rubric!.criticalErrors, modelAnswer: rubric!.modelAnswer,
    caseSummary: rubric!.caseSummary, noMarkingGuide: !rubric!.hasGuide,
    illustration: null, atlasLink: null,
  };
  const onRecord = (record: AttemptRecord) => { saveAttempt(record); recordAttempt(it, fmt, record.criticalError ? 0 : record.earned / Math.max(1, record.possible), record.domains); };
  const common = { itemNumber: number, totalCount: total, onPrev, onNext, onRecord };
  if (fmt === 'stamps') {
    const viva = stampsAsViva(base);
    const station = { ...base, exams: Array.from(new Set([...((base['exams'] as string[] | undefined) ?? []), 'StAMPS'])), brief: base['scenario'], candidateTasks: viva?.tasks ?? groupInto(asList(base['tasks'] ?? base['candidateTasks']), 3), patientPrompts: [], mode: 'discussion', durationMinutes: 15, ...(viva ? { checklist: [...viva.checklist, ...((base['checklist'] as unknown[]) ?? [])] } : {}) } as unknown as CceStation;
    return <>
      <h2 className="mb-3 text-xl font-bold text-sec-teal">StAMPS · Rural consultation</h2>
      <StationPlayer key={it.sid} format="cce" item={station} {...common} />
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

/** Join adjacent questions so StAMPS always has 3 viva tasks; nothing is deleted. */
function groupInto(list: string[], n: number): string[] {
  if (list.length <= n) return list;
  return Array.from({ length: n }, (_, i) => list.slice(Math.floor(i * list.length / n), Math.floor((i + 1) * list.length / n)).join("\n"));
}

/** Original multiple-choice StAMPS parts become free-answer viva questions; the best option and explanation become hidden marking points. */
function stampsAsViva(base: Record<string, unknown>) {
  const parts = base['parts'] as { partNumber?: number; prompt: string; options: string[]; correctIndex: number; explanation?: string }[] | undefined;
  if (!Array.isArray(parts) || !parts.length) return null;
  const n = Math.min(3, parts.length);
  const groups = Array.from({ length: n }, (_, i) => parts.slice(Math.floor(i * parts.length / n), Math.floor((i + 1) * parts.length / n)));
  const rewritten = base['rewriteTasks'] as string[] | undefined;
  return {
    // Three clear viva questions (owner 11 Dec 2026); never show joined source prompts or "Part N —" labels.
    tasks: rewritten?.length === n ? rewritten : groups.map((g) => g.map((p) => p.prompt.replace(/^Part \d+\s*[—-]\s*/, "")).join(" Then: ")),
    checklist: groups.flatMap((g, i) => g.map((p) => ({ criterion: p.options[p.correctIndex] ?? "", detail: p.explanation ?? "", marks: 2, group: `Task ${i + 1}` }))),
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
