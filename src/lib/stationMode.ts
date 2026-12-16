import { autoDetected } from './stationWorkingPad';
import { pointCovered } from './cbd';
import type { CceStation, OsceStation } from './exam-types';

/** Examiner ticks are authoritative; candidate practice detects coverage from answers. */
export function stationModeChecks(item: CceStation | OsceStation, answer: string, examiner: boolean, manual: number[]): number[] {
  return examiner ? [...manual] : autoDetected(item, answer);
}

export function caseModeTicks(tasks: { points: string[] }[], answers: string[], examiner: boolean, manual: Record<string, boolean>): Record<string, boolean> {
  const ticks: Record<string, boolean> = {};
  tasks.forEach((task, i) => task.points.forEach((point, k) => {
    const key = `${i}-${k}`;
    ticks[key] = examiner ? !!manual[key] : pointCovered(point, answers[i] ?? '');
  }));
  return ticks;
}