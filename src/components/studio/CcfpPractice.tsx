import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { StationCaseTabs } from './StationCaseTabs';
import { casePrompts, groupMaterials, missedPoints, sooPoints } from '@/lib/caseMaterials';
import { PromptBubble } from './PromptBubble';
import { nextPromptCount } from '@/lib/stationWorkingPad';
import { concealPrompt, concealTask } from '@/lib/concealDiagnosis';
import { DictateButton } from './DictateButton';
import { loadCcfpBank, loadSampExtras, type CcfpBank, type CcfpItem } from '@/lib/ccfpPractice';
import { sampCases, type SampExtras } from '@/lib/sampCases';
import { SampCasePlayer } from './SampPractice';
import { ArrangementChoice, SideTabs, sideClass } from './ArrangementBar';
import type { Arrangement, Side } from '@/lib/examArrangement';

export function CcfpPractice({ embedded = false, selectedFormat, onFormatChange }: { embedded?: boolean; selectedFormat?: 'soo' | 'samp'; onFormatChange?: (format: 'soo' | 'samp') => void }) {
  const [bank, setBank] = useState<CcfpBank | null>(null);
  const [error, setError] = useState(false);
  const [extras, setExtras] = useState<SampExtras>({});
  const [format, setFormat] = useState<'soo' | 'samp'>(selectedFormat ?? 'soo');
  const [index, setIndex] = useState(0);
  useEffect(() => { let cancelled = false;
    loadCcfpBank()
      .then(data => { if (!cancelled) setBank(data); return loadSampExtras(); }).then(found => { if (!cancelled && found) setExtras(found); }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { if (selectedFormat) { setFormat(selectedFormat); setIndex(0); } }, [selectedFormat]);
  const items = bank?.items.filter(item => item.format === format) ?? [];
  const item = items[index];
  const cases = format === 'samp' && bank ? sampCases(bank.items, extras) : [];
  const count = format === 'samp' ? cases.length : items.length;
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
          {(format === 'samp' ? cases : items).map((entry, i) => <option key={entry.id} value={i}>{i + 1} · {entry.id}</option>)}
        </select>
      </label>
      {format === 'samp' ? cases[index] && <SampCasePlayer key={cases[index]!.id} sampCase={cases[index]!} number={index + 1} total={cases.length} /> : item && <PracticeItem key={item.id} item={item} />}
      <div className="flex justify-between gap-2">
        <button disabled={index === 0} onClick={() => setIndex(i => i - 1)} className="rounded-md border px-4 py-2 disabled:opacity-40">← Previous item</button>
        <button disabled={index >= count - 1} onClick={() => setIndex(i => i + 1)} className="rounded-md border px-4 py-2 disabled:opacity-40">Next item →</button>
      </div>
      <details className="rounded-md border p-3"><summary className="font-semibold">Scope and source limitations</summary><ul className="list-disc space-y-1 pl-5 text-sm">{bank.limitations.map(note => <li key={note}>{note}</li>)}</ul></details>
    </>}
  </section>;
}

function PracticeItem({ item }: { item: CcfpItem }) {
  const [submitted, setSubmitted] = useState(false);
  const [started, setStarted] = useState(false);
  const [arrangement, setArrangement] = useState<Arrangement>('solo');
  const [side, setSide] = useState<Side>('candidate');
  const [answer, setAnswer] = useState('');
  const paired = arrangement === 'paired';
  const examiner = paired && side === 'examiner';
  const review = submitted || examiner;
  const points = sooPoints(item.checklist);
  const [ticks, setTicks] = useState<Record<number, boolean>>({});
  const [prompted, setPrompted] = useState<{ count: number; state: string } | null>(null);
  const prompts = casePrompts({ authored: (item.prompts ?? []).map(p => concealPrompt(p, item.title)), points, answer: prompted?.state ?? '', style: 'patient' });
  /** Self-practice: a prompt bubble appears only when the saved answer misses something; a second press without edits submits. */
  const submit = () => {
    const count = paired ? null : nextPromptCount(prompted?.count ?? 0, missedPoints(points, answer).length > 0, answer !== (prompted?.state ?? ''));
    if (count !== null) { setPrompted({ count, state: answer }); return; }
    setSubmitted(true);
  };
  const covered = (pt: string, i: number) => (paired ? !!ticks[i] : !missedPoints([pt], answer).length);
  const text = (value: string) => (review ? value : concealTask(value, item.title));
  return <section aria-label="CCFP practice item" className={`space-y-4 rounded-lg border bg-card p-4 ${sideClass(side)}`}>
    <h2 className="text-xl font-bold text-primary">{review ? item.title : item.id}</h2>
    {!started && !submitted && <div className="space-y-3 rounded-md border-2 border-primary/40 p-4" aria-label="Before you start">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Before you start</h3>
      <ArrangementChoice value={arrangement} onChange={(a) => { setArrangement(a); setSide('candidate'); }} />
      <button type="button" onClick={() => setStarted(true)} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Start station</button>
    </div>}
    {(started || submitted) && <>
    <SideTabs arrangement={arrangement} side={side} onChange={setSide} />
    <StationCaseTabs scenario={item.scenario} title={item.title} examiner={examiner} submitted={submitted}
      overview={[{ label: 'Station', value: item.id }, { label: 'Exam type', value: 'CFPC SOO – GP Atlas practice adaptation' }]}
      examinerOverview={item.concerns?.length ? [{ label: 'Source concerns', value: item.concerns.join(' · ') }] : []}
      groups={groupMaterials(item.scenario)}
      candidateInstructions={text(item.instructions ?? '')}
      narrative={item.examinerNarrative ?? ''} patientScript={[item.patientOpening ?? '', ...(item.patientScript ?? [])].filter(Boolean).join('\n')}
      prompts={(item.prompts ?? []).map((p) => ({ prompt: p, tests: '' }))}
      expected={item.examinerNarrative ?? ''}
      marking={points.length ? <div><ul className="space-y-1">{points.map((pt, i) => <li key={i}><label className="flex items-start gap-2"><input type="checkbox" className="mt-1" disabled={!paired} checked={covered(pt, i)} onChange={(e) => setTicks((t) => ({ ...t, [i]: e.target.checked }))} /><span>{pt}</span></label></li>)}</ul>
        <p className="mt-2 text-xs text-muted-foreground">{paired ? 'The examiner’s ticks are the mark.' : 'Ticked automatically from the written answer.'} Source practice checklist, not official CFPC scoring.</p></div> : undefined} />
    {(!examiner || submitted) && <>
      <label className="block font-semibold" htmlFor="ccfp-answer">Your consultation approach</label>
      <textarea id="ccfp-answer" value={answer} disabled={submitted} onChange={e => setAnswer(e.target.value)} rows={7} className="w-full rounded-md border bg-background p-3" />
      {!submitted && <DictateButton onText={text => setAnswer(value => `${value} ${text}`.trim())} />}
    </>}
    {!review && prompted && <PromptBubble count={prompted.count} label="Prompt" text={prompts[Math.min(prompted.count, prompts.length) - 1] ?? ''} moveOn="Submit practice" />}
    <button disabled={submitted} onClick={submit} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-40">{examiner ? 'End station and mark' : 'Submit practice'}</button>
    {submitted && <section aria-label="Practice feedback" className="space-y-2 rounded-md border bg-secondary p-3">
      <h3 className="font-bold">Source-derived practice feedback</h3>
      {points.length > 0 && <p>Marking points covered: {points.filter((pt, i) => covered(pt, i)).length} of {points.length} ({paired ? 'examiner’s ticks' : 'detected from your answer'}).</p>}
      {item.checklist && <details><summary className="font-semibold">Source practice checklist — not official CFPC scoring</summary><p className="whitespace-pre-line text-sm">{item.checklist}</p></details>}
      <p className="text-xs">Clinical source content has not been independently verified against current Canadian guidance.</p>
      {item.source.format === 'cbd' ? <Link to="/exam-studio/cbd" className="text-sm font-semibold underline">Open original CBD bank</Link> : <Link to="/exam-studio" search={{ fmt: item.source.format === 'isce_osce' ? 'osce' : item.source.format, q: item.source.sid }} className="text-sm font-semibold underline">Open original source</Link>}
    </section>}
    </>}
  </section>;
}
