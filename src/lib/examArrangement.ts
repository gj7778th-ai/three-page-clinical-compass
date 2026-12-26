/**
 * Exam Studio arrangements (owner, 25–26 Dec 2026): every station is sat either alone or as a two-person exam.
 * One table decides what each side may see; players never decide visibility themselves.
 */
export type Arrangement = 'solo' | 'paired';
export type Side = 'candidate' | 'examiner';

export const ARRANGEMENTS: { id: Arrangement; label: string; note: string }[] = [
  { id: 'solo', label: 'Candidate only – Self-practice', note: 'You work alone. A help prompt appears only if a saved answer misses a step. Marking and model answers open after you submit.' },
  { id: 'paired', label: 'Candidate + Examiner – Two-person examination', note: 'Two tabs. The candidate sees no prompts or marking. The examiner holds the prompts and ticks the marking points, and those ticks are the mark.' },
];

export const CANDIDATE_TABS = ['Station Overview', 'Patient Summary', 'Case Materials', 'Station Tasks'] as const;
export const EXAMINER_TABS = ['Station Overview', 'Patient Summary', 'Case Materials', 'Examiner Instructions', 'Examiner Prompts', 'Marking & Assessment', 'Expected Responses'] as const;
export type Subtab = (typeof EXAMINER_TABS)[number] | (typeof CANDIDATE_TABS)[number];

export type Visibility = { helpPrompts: boolean; examinerInstructions: boolean; examinerPrompts: boolean; marking: boolean; modelAnswers: boolean };

/** What the person looking at this side may see. After submission the review opens for whoever is looking. */
export function visibility(arrangement: Arrangement, side: Side, submitted: boolean): Visibility {
  const review = submitted || (arrangement === 'paired' && side === 'examiner');
  return { helpPrompts: arrangement === 'solo' && !submitted, examinerInstructions: review, examinerPrompts: review, marking: review, modelAnswers: review };
}

/** The Examiner tab exists only in the two-person arrangement. */
export const sidesFor = (arrangement: Arrangement): Side[] => (arrangement === 'paired' ? ['candidate', 'examiner'] : ['candidate']);
export const subtabsFor = (arrangement: Arrangement, side: Side, submitted: boolean): readonly Subtab[] =>
  visibility(arrangement, side, submitted).marking ? EXAMINER_TABS : CANDIDATE_TABS;
/** In a two-person exam the examiner's ticks are the mark; alone, coverage is detected from the written answers. */
export const examinerMarks = (arrangement: Arrangement) => arrangement === 'paired';
