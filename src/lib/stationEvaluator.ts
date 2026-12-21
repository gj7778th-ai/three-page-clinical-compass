/** Extension contract only: no AI client, network request or paid mode is enabled. */
export type StationTaskContext = {
  stationId: string;
  format: 'cce' | 'osce' | 'cbd' | 'stamps' | 'soo' | 'samp';
  taskId: string;
  candidateAnswer: string;
  criteria: { id: string; text: string; critical?: boolean }[];
  openedPromptCount: number;
};
export type StationEvaluation = { detectedCriteriaIds: string[]; missedCriteriaIds: string[]; feedback?: string };
export interface StationEvaluator {
  readonly engine: 'deterministic' | 'ai';
  evaluateTask(context: StationTaskContext): Promise<StationEvaluation>;
}
export const STATION_AI_ENABLED = false;