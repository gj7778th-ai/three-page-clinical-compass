import { OPTION_MARK, OPTION_MARK_LABEL, OPTION_TONE, optionState } from "@/lib/optionTone";

/** Answer option card: neutral while choosing; after Check answer the key turns green and a wrong pick red. */
export function OptionButton({ i, letter, label, picked, keyed, checked, onPick }: {
  i: number; letter: string; label: string; picked: readonly number[]; keyed: readonly number[]; checked: boolean; onPick: (i: number) => void;
}) {
  const state = optionState(i, picked, keyed, checked);
  return (
    <button type="button" disabled={checked} aria-pressed={picked.includes(i)} data-state={state} onClick={() => onPick(i)}
      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-[0.95rem] leading-[1.6] transition-colors ${OPTION_TONE[state]}`}>
      <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs font-bold">{letter}</span>
      <span className="min-w-0 flex-1">{label}</span>
      {OPTION_MARK[state] && <span role="img" aria-label={OPTION_MARK_LABEL[state]} className="shrink-0 text-base font-bold">{OPTION_MARK[state]}</span>}
    </button>
  );
}
