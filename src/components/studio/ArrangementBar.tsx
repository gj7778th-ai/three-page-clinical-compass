import { ARRANGEMENTS, sidesFor, type Arrangement, type Side } from '@/lib/examArrangement';

/** Blue for the candidate, purple for the examiner (tokens in src/styles.css). */
export const sideClass = (side: Side) => (side === 'examiner' ? 'side-examiner' : 'side-candidate');

/** Start choice shown before every station: practise alone or sit it as a two-person exam. */
export function ArrangementChoice({ value, onChange }: { value: Arrangement; onChange: (a: Arrangement) => void }) {
  return <div role="radiogroup" aria-label="How will you sit this station?" className="grid gap-2 sm:grid-cols-2">
    {ARRANGEMENTS.map((a) => <button key={a.id} type="button" role="radio" aria-checked={value === a.id} onClick={() => onChange(a.id)}
      className={`${a.id === 'paired' ? 'side-examiner' : 'side-candidate'} rounded-md border-2 p-3 text-left ${value === a.id ? 'border-primary bg-primary text-primary-foreground' : 'border-primary/40 bg-card'}`}>
      <span className="block font-bold">{a.label}</span>
      <span className={`mt-1 block text-xs ${value === a.id ? '' : 'text-muted-foreground'}`}>{a.note}</span>
    </button>)}
  </div>;
}

/** One blue Candidate tab alone, or Candidate and purple Examiner tabs in a two-person exam. */
export function SideTabs({ arrangement, side, onChange }: { arrangement: Arrangement; side: Side; onChange: (s: Side) => void }) {
  return <div role="tablist" aria-label="Candidate or Examiner" className="flex flex-wrap gap-2 border-b-2 border-border">
    {sidesFor(arrangement).map((s) => <button key={s} type="button" role="tab" aria-selected={side === s} onClick={() => onChange(s)}
      className={`${sideClass(s)} -mb-0.5 rounded-t-md border-2 border-b-0 border-primary px-5 py-2 text-sm font-bold ${side === s ? 'bg-primary text-primary-foreground' : 'bg-card text-primary'}`}>
      {s === 'candidate' ? 'Candidate' : 'Examiner'}
    </button>)}
  </div>;
}
