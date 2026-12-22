/** One rule for answer colours in every Exam Studio format (owner 22 Dec 2026): nothing is revealed until the answer is checked. */
export type OptionState = "idle" | "selected" | "correct" | "wrong" | "locked";

export function optionState(i: number, picked: readonly number[], keyed: readonly number[], checked: boolean): OptionState {
  if (!checked) return picked.includes(i) ? "selected" : "idle";
  if (keyed.includes(i)) return "correct";
  return picked.includes(i) ? "wrong" : "locked";
}

export const OPTION_TONE: Record<OptionState, string> = {
  idle: "bg-card hover:border-primary",
  selected: "border-primary bg-secondary font-semibold",
  correct: "border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold",
  wrong: "border-red-700 bg-red-50 text-red-900 font-semibold",
  locked: "bg-card opacity-70",
};
/** Tick or cross beside the colour, so colour is never the only signal. */
export const OPTION_MARK: Record<OptionState, string> = { idle: "", selected: "", correct: "✓", wrong: "✗", locked: "" };
export const OPTION_MARK_LABEL: Record<OptionState, string> = { idle: "", selected: "", correct: "Correct answer", wrong: "Your answer, incorrect", locked: "" };
