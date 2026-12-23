import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { StationCaseTabs } from './StationCaseTabs';
import { casePrompts, groupMaterials, missedPoints, sampHints, sooPoints } from '@/lib/caseMaterials';
import { PromptBubble } from './PromptBubble';
import { nextPromptCount } from '@/lib/stationWorkingPad';
import { concealPrompt, concealTask } from '@/lib/concealDiagnosis';
import { OPTION_MARK, OPTION_MARK_LABEL, OPTION_TONE, optionState } from '@/lib/optionTone';
import { DictateButton } from './DictateButton';
import { loadCcfpBank, scoreShortMenu, type CcfpBank, type CcfpItem } from '@/lib/ccfpPractice';

export function CcfpPractice({ embedded = false, selectedFormat, onFormatChange }: { embedded?: boolean; selectedFormat?: 'soo' | 'samp'; onFormatChange?: (format: 'soo' | 'samp') => void }) {
  const [bank, setBank] = useState<CcfpBank | null>(null);
  const [error, setError] = useState(false);
  const [format, setFormat] = useState<'soo' | 'samp'>(selectedFormat ?? 'soo');
  const [index, setIndex] = useState(0);
  useEffect(() => { let cancelled = false;
    loadCcfpBank()
      .then(data => { if (!cancelled) setBank(data); }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { if (selectedFormat) { setFormat(selectedFormat); setIndex(0); } }, [selectedFormat]);
  const items = bank?.items.filter(item => item.format === format) ?? [];
  const item = items[index];
  return <section aria-label="CCFP main practice bank" className={`mx-auto max-w-5xl space-y-4 ${embedded ? 'py-4' : 'px-4 py-8'}`}>
    {!embedded && <Link to="/exam-studio" search={{ exam: 'ccfp', fmt: 'cce' }} className="font-semibold text-primary underline">← CCFP main bank</Link>}
    <h2 className="font-display text-3xl font-bold">CCFP practice adaptations</h2>
    <p className="text-sm">Source-supported SOO-style consultations and SAMP-style short-menu exercises. Existing clinical material is reused, not newly generated or certified as Canadian guidance.</p>
    {error && <p role="alert">These practice materials could not load. Return to Exam Studio and try again.</p>}
    {!bank && !error && <p>Loading CCFP practice…</p>}
    {bank && <>
      <p role="note" className="rounded-md border-l-4 border-sec-red bg-card p-3 text-sm">{bank.warning}</p>
      <p className="text-sm">CFPC format: starting April 2026, up to 25% of SAMP cases use multiple-choice or short-menu questions; in 2027 all cases do. <a href={bank.formatSource} target="_blank" rel="noreferrer" className="underline">CFPC examination information</a>. These adaptations are supplementary study, not a calibrated exam paper.</p>
      <div role="tablist" aria-label="CCFP practice formats" className="flex flex-wrap gap-2">
        {(['soo', 'samp'] as const).map(value => <button key={value} role="tab" aria-selected={format === value} onClick={() => { setFormat(value); setIndex(0); onFormatChange?.(value); }} className={`rounded-md border px-4 py-2 font-semibold ${format === value ? 'bg-primary text-primary-foreground' : ''}`}>{value === 'soo' ? 'SOO-style consultations' : 'SAMP-style short-menu practice'} ({bank.counts[value]})</button>)}
      </div>
      <label className="block text-sm font-semibold">Practice item
        <select aria-label="Practice item" value={index} onChange={e => setIndex(Number(e.target.value))} className="ml-2 max-w-full rounded-md border bg-card p-2">
          {items.map((entry, i) => <option key={entry.id} value={i}>{i + 1} · {entry.id}</option>)}
        </select>
      </label>
      {item && <PracticeItem key={item.id} item={item} />}
      <div className="flex justify-between gap-2">
        <button disabled={index === 0} onClick={() => setIndex(i => i - 1)} className="rounded-md border px-4 py-2 disabled:opacity-40">← Previous item</button>
        <button disabled={index >= items.length - 1} onClick={() => setIndex(i => i + 1)} className="rounded-md border px-4 py-2 disabled:opacity-40">Next item →</button>
      </div>
      <details className="rounded-md border p-3"><summary className="font-semibold">Scope and source limitations</summary><ul className="list-disc space-y-1 pl-5 text-sm">{bank.limitations.map(note => <li key={note}>{note}</li>)}</ul></details>
    </>}
  </section>;
}

function PracticeItem({ item }: { item: CcfpItem }) {
  const [submitted, setSubmitted] = useState(false);
  const [examiner, setExaminer] = useState(false);
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const review = submitted || examiner;
  const points = sooPoints(item.checklist);
  const [prompted, setPrompted] = useState<{ count: number; state: string } | null>(null);
  const state = item.format === 'soo' ? answer : [...picked].sort((a, b) => a - b).join(',');
  const prompts = item.format === 'soo'
    ? casePrompts({ authored: (item.prompts ?? []).map(p => concealPrompt(p, item.title)), points, answer: prompted?.state ?? '', style: 'patient' })
    : sampHints(item.task ?? '', item.scenario, item.answerCount);
  /** Submit: a prompt bubble appears only when the saved answer misses something; a second press without edits submits. */
  const submit = () => {
    const stillMissing = item.format === 'soo'
      ? missedPoints(points, answer).length > 0
      : scoreShortMenu(picked, item.correctIndices ?? [], item.answerCount ?? 0) < 1;
    const count = examiner ? null : nextPromptCount(prompted?.count ?? 0, stillMissing, state !== (prompted?.state ?? ''));
    if (count !== null) { setPrompted({ count, state }); return; }
    setSubmitted(true);
  };
  const text = (value: string) => (review ? value : concealTask(value, item.title));
  return <section aria-label="CCFP practice item" className="space-y-4 rounded-lg border bg-card p-4">
    <h2 className="text-xl font-bold">{review ? item.title : item.id}</h2>
    {item.format === 'soo' && <button role="switch" aria-checked={examiner} onClick={() => setExaminer(value => !value)} className="rounded-md border px-3 py-1.5">{examiner ? 'Examiner mode' : 'Candidate mode'}</button>}
    <StationCaseTabs scenario={item.scenario} examiner={examiner} submitted={submitted}
      groups={groupMaterials(item.scenario)}
      candidateInstructions={text(item.instructions || item.task || '')}
      narrative={item.examinerNarrative ?? ''} patientScript={[item.patientOpening ?? '', ...(item.patientScript ?? [])].filter(Boolean).join('\n')} />
    {item.format === 'soo' ? <>
      <p className="whitespace-pre-line text-sm">{text(item.instructions ?? '')}</p>
      <label className="block font-semibold" htmlFor="ccfp-answer">Your consultation approach</label>
      <textarea id="ccfp-answer" value={answer} onChange={e => setAnswer(e.target.value)} rows={7} className="w-full rounded-md border bg-background p-3" />
      <DictateButton onText={text => setAnswer(value => `${value} ${text}`.trim())} />
    </> : <>
      <p className="whitespace-pre-line font-semibold">{text(item.task ?? '')}</p>
      <p className="text-sm">Answer limit: {item.answerCount}. Selecting more scores zero. Partial credit shown is GP Atlas practice feedback, not official CFPC scoring.</p>
      <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Short-menu options</legend>{item.options?.map((option, i) => { const state = optionState(i, picked, item.correctIndices ?? [], submitted); return <label key={i} data-state={state} className={`flex items-start gap-2 rounded-lg border p-2.5 text-sm leading-[1.6] ${OPTION_TONE[state]}`}><input type="checkbox" checked={picked.includes(i)} onChange={() => setPicked(previous => previous.includes(i) ? previous.filter(value => value !== i) : [...previous, i])} className="mt-1" /><span className="min-w-0 flex-1">{option}</span>{OPTION_MARK[state] && <span role="img" aria-label={OPTION_MARK_LABEL[state]} className="font-bold">{OPTION_MARK[state]}</span>}</label>; })}</fieldset>
    </>}
    {!review && prompted && <PromptBubble count={prompted.count} label={item.format === 'soo' ? 'Prompt' : 'Study hint'} text={prompts[Math.min(prompted.count, prompts.length) - 1] ?? ''} moveOn="Submit practice" />}
    {item.format === 'samp' && !review && <p className="text-xs text-muted-foreground">SAMP is a written paper with no examiner prompts. A study hint appears only if a submitted selection is not yet complete; it does not change the answer key or score.</p>}
    <button disabled={submitted} onClick={submit} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-40">Submit practice</button>
    {review && <section aria-label="Practice feedback" className="space-y-2 rounded-md border bg-secondary p-3">
      <h3 className="font-bold">Source-derived practice feedback</h3>
      {item.format === 'samp' ? <>
        <p>Practice score: {Math.round(scoreShortMenu(picked, item.correctIndices ?? [], item.answerCount ?? 0) * 100)}%</p>
        <ul className="list-disc pl-5">{item.correctIndices?.map(i => <li key={i}>{item.options?.[i]}</li>)}</ul>
        <p className="whitespace-pre-line text-sm">{item.explanation}</p>
      </> : <><p className="text-sm">Source concerns: {item.concerns?.join(' · ')}</p><p className="whitespace-pre-line text-sm">{item.examinerNarrative}</p><details><summary className="font-semibold">Source practice checklist — not official CFPC scoring</summary><p className="whitespace-pre-line text-sm">{item.checklist}</p></details></>}
      <p className="text-xs">Clinical source content has not been independently verified against current Canadian guidance.</p>
      {item.source.format === 'cbd' ? <Link to="/exam-studio/cbd" className="text-sm font-semibold underline">Open original CBD bank</Link> : <Link to="/exam-studio" search={{ fmt: item.source.format === 'isce_osce' ? 'osce' : item.source.format, q: item.source.sid }} className="text-sm font-semibold underline">Open original source case</Link>}
    </section>}
  </section>;
}
