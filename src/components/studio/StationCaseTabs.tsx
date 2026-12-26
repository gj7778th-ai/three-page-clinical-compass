import { useEffect, useState, type ReactNode } from 'react';
import { materialRows, type MaterialGroup, type MaterialRow } from '@/lib/caseMaterials';
import { CANDIDATE_TABS, EXAMINER_TABS, type Subtab } from '@/lib/examArrangement';
import { hasPatient, visibleSummary } from '@/lib/patientSummary';
import { concealLine } from '@/lib/concealDiagnosis';
import { toPoints } from '@/lib/stationPoints';

/** Organisational practice cues only; they introduce no diagnosis, result or treatment. */
export function practicePrompts(authored: string): string[] {
  return [authored.trim() || 'What further information would you seek before proceeding?',
    'Explain the reasoning behind your approach and how you would address uncertainty.',
    'How would you agree the next steps with the patient and check their understanding?'];
}

export const NO_MATERIAL_NOTE = 'No case materials are supplied at this stage. Task-specific material is released under each task.';
/** Case Materials table: Type · Item · Detail. Every cell is the case's own wording. */
export function MaterialTable({ rows }: { rows: MaterialRow[] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{NO_MATERIAL_NOTE}</p>;
  return <div className="overflow-x-auto"><table className="case-table" aria-label="Case Materials">
    <thead><tr><th scope="col">Type</th><th scope="col">Item</th><th scope="col">Detail</th></tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}><td className="font-semibold">{r.type}</td><td>{r.item}</td><td className="whitespace-pre-line">{r.detail}</td></tr>)}</tbody>
  </table></div>;
}
/** "Label: text" strings and {label,text} material become table rows without changing a word. */
export const labelledRows = (items: { label: string; text: string }[]): MaterialRow[] => materialRows(items.map((m) => ({ heading: m.label, lines: [m.text] })));

export type OverviewRow = { label: string; value: string };
export type ExaminerPrompt = { prompt: string; tests: string };
type Props = {
  scenario: string; title?: string; examiner?: boolean; submitted?: boolean;
  overview?: OverviewRow[]; examinerOverview?: OverviewRow[];
  candidateInstructions?: string; tasks?: string[];
  material?: string[]; groups?: MaterialGroup[];
  narrative?: string; patientScript?: string;
  prompts?: ExaminerPrompt[]; marking?: ReactNode; markingPoints?: string[]; expected?: string;
  summaryText?: string; children?: ReactNode;
};

/**
 * One case panel for every station format. The candidate sees Station Overview, Patient Summary, Case Materials and
 * Station Tasks; the examiner (or anyone after submission) also gets instructions, prompts, marking and expected responses.
 */
export function StationCaseTabs({ scenario, title, examiner = false, submitted = false, overview = [], examinerOverview = [], candidateInstructions = '', tasks = [],
  material = [], groups = [], narrative = '', patientScript = '', prompts = [], marking, markingPoints = [], expected = '', summaryText, children }: Props) {
  const review = examiner || submitted;
  const facts = summaryText ?? scenario;
  const withPatient = hasPatient(facts);
  const tabs = (review ? EXAMINER_TABS : CANDIDATE_TABS).filter((t) => t !== 'Patient Summary' || withPatient) as Subtab[];
  const [active, setActive] = useState<Subtab>('Station Overview');
  useEffect(() => setActive('Station Overview'), [scenario]);
  const current = tabs.includes(active) ? active : 'Station Overview';
  const safe = (s: string) => (review || !title ? s : concealLine(s, title));
  const summary = visibleSummary(facts, review, title);
  const rows = [
    ...materialRows(groups.filter((g) => !withPatient || g.heading !== 'Patient record')),
    ...material.map((m) => { const hit = m.match(/^([^:\n]{2,40}):\s+([\s\S]+)$/); if (!hit) return { type: 'Other material', item: 'Other material', detail: m }; const own = hit[2]!.match(/^([A-Za-z][^:.\n]{1,38}):\s+([\s\S]+)$/); return own ? { type: hit[1]!, item: own[1]!.trim(), detail: own[2]!.trim() } : { type: hit[1]!, item: hit[1]!, detail: hit[2]! }; }),
  ].map((r) => ({ ...r, detail: r.detail.split('\n').map(safe).join('\n') }));
  const shownOverview = review ? [...overview, ...examinerOverview] : overview;
  return <section aria-label="Station case resources" className="rounded-md border bg-card p-3">
    <div role="tablist" aria-label="Case information" className="flex flex-wrap gap-2">
      {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={current === tab} onClick={() => setActive(tab)} className={`rounded-md border border-primary/40 px-3 py-1.5 text-sm font-semibold ${current === tab ? 'bg-primary text-primary-foreground' : 'text-primary'}`}>{tab}</button>)}
    </div>
    <div role="tabpanel" aria-label={current} className="mt-3 space-y-3 text-sm leading-relaxed">
      {current === 'Station Overview' && <>
        {shownOverview.length > 0 && <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)]">{shownOverview.map((r) => <div key={r.label} className="contents"><dt className="font-semibold text-primary">{r.label}</dt><dd>{r.value}</dd></div>)}</dl>}
        <div><h4 className="font-bold text-primary">Candidate instructions</h4><p className="whitespace-pre-line">{[scenario, candidateInstructions].filter(Boolean).join('\n\n')}</p></div>
        {tasks.length > 0 && <div><h4 className="font-bold text-primary">Tasks</h4><ol className="list-decimal space-y-1 pl-5">{tasks.map((t, i) => <li key={i} className="whitespace-pre-line">{t}</li>)}</ol></div>}
      </>}
      {current === 'Patient Summary' && <div className="overflow-x-auto"><table className="case-table" aria-label="Patient Summary">
        <tbody>{summary.map((r) => <tr key={r.label}><th scope="row" className="w-44 bg-secondary">{r.label}</th><td className={r.stated ? '' : 'text-muted-foreground'}>
          {r.stated && r.value.includes('\n') ? <ul className="list-disc space-y-0.5 pl-5">{r.value.split('\n').map((l, i) => <li key={i}>{l}</li>)}</ul> : r.value}</td></tr>)}</tbody>
      </table><p className="mt-1 text-xs text-muted-foreground">Taken from this case's own wording. {review ? 'Empty rows are not stated in the case.' : 'Do not assume anything not listed is normal or negative.'}</p></div>}
      {current === 'Case Materials' && <MaterialTable rows={rows} />}
      {current === 'Station Tasks' && (children ?? (tasks.length ? <ol className="list-decimal space-y-1 pl-5">{tasks.map((t, i) => <li key={i} className="whitespace-pre-line">{t}</li>)}</ol> : <p className="whitespace-pre-line">{candidateInstructions || 'Tasks are listed in the answer area below.'}</p>))}
      {current === 'Examiner Instructions' && <>
        <p className="whitespace-pre-line">{narrative || 'No authored examiner narrative is supplied. Use the original scenario and task instructions; do not invent findings or marking points.'}</p>
        <div><h4 className="font-bold text-primary">Patient / role-player script</h4><p className="whitespace-pre-line">{patientScript || 'No separate role-player script is supplied for this station.'}</p></div>
        <p className="text-xs text-muted-foreground">Source-derived examiner material for practice, not an official college marking rubric.</p>
      </>}
      {current === 'Examiner Prompts' && (prompts.filter((p) => p.prompt.trim()).length
        ? <div className="space-y-2">{prompts.filter((p) => p.prompt.trim()).map((p, i) => <details key={i} className="rounded-md border p-2"><summary className="cursor-pointer font-semibold">Prompt {i + 1}: {p.prompt}</summary>
            <p className="mt-1 text-xs font-semibold uppercase text-muted-foreground">Marking point it tests</p><ul className="list-disc pl-5">{(toPoints(p.tests).length ? toPoints(p.tests) : ['Not linked to a single marking point in this case.']).map((l, k) => <li key={k}>{l}</li>)}</ul></details>)}
            <p className="text-xs text-muted-foreground">Give a prompt only when the candidate has missed the point it tests. Never state the answer.</p></div>
        : <p>No examiner prompts are written for this station.</p>)}
      {current === 'Marking & Assessment' && (marking ?? (markingPoints.length ? <ul className="list-disc space-y-1 pl-5">{markingPoints.map((p, i) => <li key={i}>{p}</li>)}</ul> : <p>No marking points are supplied for this station.</p>))}
      {current === 'Expected Responses' && <p className="whitespace-pre-line">{expected || narrative || 'No model answer is supplied for this station.'}</p>}
    </div>
  </section>;
}
