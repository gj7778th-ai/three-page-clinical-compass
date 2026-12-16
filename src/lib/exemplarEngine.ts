import { z } from "zod";

export const exemplarSchema = z.object({
  case_id: z.string(), exam_profile: z.string(), title: z.string(), clinical_narrative: z.string(),
  candidate_instructions: z.array(z.string()).min(1), information_release: z.record(z.string()),
  model_answers: z.array(z.string()).min(1), expected_actions: z.array(z.string()), critical_errors: z.array(z.string()),
  educational_prompt: z.string(), clinical_review_status: z.string(), reading_minutes: z.number().nullable(),
  assessment_minutes: z.number().positive(), assessment_note: z.string(), references: z.array(z.string()),
});
export type Exemplar = z.infer<typeof exemplarSchema>;
export type AttemptState = {
  id: string; caseId: string; mode: "practice" | "mock"; phase: "reading" | "assessment" | "completed";
  task: number; deadline: number; answers: string[]; facts: string[]; cues: number[];
  checklist: boolean[]; safety: boolean[]; ratings: number[]; revision: number;
};
export type Action = { type: "start" | "answer" | "request" | "next" | "finish" | "cue" | "rate"; text?: string; key?: string; checklist?: boolean[]; safety?: boolean[]; ratings?: number[] };
export const sequential = (c: Exemplar) => /CCD|StAMPS/.test(c.exam_profile);
export function readingSeconds(c: Exemplar) { return c.exam_profile.includes("PLAB") ? 90 : (c.reading_minutes ?? 0) * 60; }
export function newAttempt(c: Exemplar, mode: AttemptState["mode"], id: string, now: number): AttemptState {
  return { id, caseId: c.case_id, mode, phase: "reading", task: 0, deadline: now + readingSeconds(c) * 1000, answers: c.candidate_instructions.map(() => ""), facts: [], cues: [], checklist: [], safety: [], ratings: [], revision: 0 };
}
export function transition(c: Exemplar, original: AttemptState, action: Action, now: number): AttemptState {
  const s = structuredClone(original);
  s.revision++;
  if (s.phase === "assessment" && now >= s.deadline) s.phase = "completed";
  if (action.type === "start" && s.phase === "reading") { s.phase = "assessment"; s.deadline = now + c.assessment_minutes * 60000; }
  else if (action.type === "rate" && s.phase === "completed") {
    s.checklist = c.expected_actions.map((_, i) => action.checklist?.[i] === true);
    s.safety = c.critical_errors.map((_, i) => action.safety?.[i] === true);
    const count = c.exam_profile.includes("StAMPS") ? 5 : c.exam_profile.includes("AMC") ? 1 : 3;
    s.ratings = Array.from({ length: count }, (_, i) => Math.max(0, Math.min(7, Math.round(action.ratings?.[i] ?? 0))));
  } else if (s.phase === "assessment") {
    if (action.type === "answer") s.answers[s.task] = (action.text ?? "").slice(0, 20000);
    if (action.type === "request" && action.key && !action.key.startsWith("question_") && Object.hasOwn(c.information_release, action.key)) s.facts = [...new Set([...s.facts, action.key])];
    if (action.type === "cue" && s.mode === "practice" && !s.cues.includes(s.task)) s.cues.push(s.task);
    if (action.type === "next") {
      if (!s.answers[s.task]?.trim()) throw new Error("Record your response before advancing.");
      if (s.task < c.candidate_instructions.length - 1) s.task++;
      else s.phase = "completed";
    }
    if (action.type === "finish") s.phase = "completed";
  }
  return s;
}
export function candidateView(c: Exemplar, s: AttemptState) {
  const completed = s.phase === "completed";
  const allowed = s.phase === "reading" ? [] : Object.entries(c.information_release).filter(([k]) => k.startsWith("question_") ? Number(k.slice(9)) <= s.task + 1 : s.facts.includes(k));
  return {
    state: s, profile: c.exam_profile, title: completed ? c.title : `Exemplar ${c.case_id}`,
    narrative: c.clinical_narrative, instructions: sequential(c) && !completed ? c.candidate_instructions.slice(0, s.task + 1) : c.candidate_instructions,
    requests: s.phase === "assessment" ? Object.keys(c.information_release).filter(k => !k.startsWith("question_")) : [],
    disclosed: Object.fromEntries(allowed), cue: s.mode === "practice" && s.cues.includes(s.task) ? c.educational_prompt : null,
    assessmentSeconds: c.assessment_minutes * 60, readingSeconds: readingSeconds(c), reviewStatus: c.clinical_review_status,
    feedback: completed ? { modelAnswers: c.model_answers, checklist: c.expected_actions, safety: c.critical_errors, note: c.assessment_note, references: c.references } : null,
  };
}
export type CandidateView = ReturnType<typeof candidateView>;
export function stampsTotal(ratings: number[][]) {
  return ratings.slice(0, 8).reduce((sum, row) => sum + row.slice(0, 5).reduce((n, v) => n + Math.max(0, Math.min(7, v)), 0), 0);
}