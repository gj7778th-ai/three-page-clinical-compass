import { pointCovered } from './cbd';
import type { CcfpItem } from './ccfpPractice';

/**
 * SAMP (CFPC) cases, owner 25–26 Dec 2026: one clinical scenario with four questions, answered either by selecting
 * from a short menu or by writing listed answers. Built at display time: stored items, ids and keys are unchanged.
 */
export type SampQuestion = { id: string; task: string; options: string[]; answerCount: number; correctIndices: number[]; explanation: string; added?: boolean };
export type SampCase = { id: string; title: string; scenario: string; questions: SampQuestion[]; source: CcfpItem['source']; warning: string };
export type SampExtras = Record<string, Omit<SampQuestion, 'id'>[]>;
export type SampFormat = 'select' | 'written';
export const SAMP_QUESTIONS = 4;
export const MAX_LINES = 5;

const question = (item: CcfpItem): SampQuestion => ({ id: item.id, task: item.task ?? '', options: item.options ?? [], answerCount: item.answerCount ?? 1, correctIndices: item.correctIndices ?? [], explanation: item.explanation ?? '' });

/** Items that share a source scenario become one case, in their original part order; the first item's id is the case id. */
export function sampCases(items: CcfpItem[], extras: SampExtras = {}): SampCase[] {
  const cases = new Map<string, SampCase>();
  for (const item of items) {
    if (item.format !== 'samp') continue;
    const key = item.source.format === 'stamps' ? `stamps:${item.source.sid}` : item.id;
    const found = cases.get(key);
    if (found) { found.questions.push(question(item)); continue; }
    cases.set(key, { id: item.id, title: item.title.replace(/\s+[—–-]\s+Part \d+$/i, ''), scenario: item.scenario, questions: [question(item)], source: item.source, warning: item.warning });
  }
  return [...cases.values()].map((c) => ({ ...c, questions: [...c.questions, ...(extras[c.id] ?? []).map((q, i) => ({ ...q, id: `${c.id}-Q${c.questions.length + i + 1}`, added: true }))] }));
}
export const isComplete = (c: SampCase) => c.questions.length >= SAMP_QUESTIONS;
export const keyedAnswers = (q: SampQuestion) => q.correctIndices.map((i) => q.options[i] ?? '').filter(Boolean);
/** Lines offered for a written answer: as many as the question asks for, never more than five. */
export const lineCount = (q: SampQuestion) => Math.max(1, Math.min(MAX_LINES, q.answerCount));

/** Written answers: each keyed answer counts once when any of the allowed lines covers its clinical point; wording need not match. */
export function scoreWritten(lines: string[], q: SampQuestion): number {
  const keys = keyedAnswers(q);
  const used = lines.map((l) => l.trim()).filter(Boolean).slice(0, lineCount(q));
  if (!keys.length || !used.length) return 0;
  return keys.filter((k) => used.some((l) => pointCovered(k, l))).length / keys.length;
}
/** Which keyed answers the written lines cover, for the feedback list. */
export function writtenCoverage(lines: string[], q: SampQuestion): boolean[] {
  const used = lines.map((l) => l.trim()).filter(Boolean).slice(0, lineCount(q));
  return keyedAnswers(q).map((k) => used.some((l) => pointCovered(k, l)));
}
/** Scenario mark: the mean of its question scores, as a percentage. */
export const caseMark = (scores: number[]) => (scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0);
