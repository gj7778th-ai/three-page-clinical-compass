import { useState } from 'react';
import { ArrangementChoice, SideTabs, sideClass } from './ArrangementBar';
import { MaterialTable } from './StationCaseTabs';
import { PromptBubble } from './PromptBubble';
import { DictateButton } from './DictateButton';
import type { Arrangement, Side } from '@/lib/examArrangement';
import { groupMaterials, materialRows, sampHints } from '@/lib/caseMaterials';
import { hasPatient, visibleSummary } from '@/lib/patientSummary';
import { concealLine, concealTask } from '@/lib/concealDiagnosis';
import { nextPromptCount } from '@/lib/stationWorkingPad';
import { OPTION_MARK, OPTION_MARK_LABEL, OPTION_TONE, optionState } from '@/lib/optionTone';
import { scoreShortMenu } from '@/lib/ccfpPractice';
import { SAMP_QUESTIONS, caseMark, keyedAnswers, lineCount, scoreWritten, writtenCoverage, type SampCase, type SampFormat } from '@/lib/sampCases';

const COUNT_WORD = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];

/** One SAMP case: a scenario and its questions, answered from a short menu or as written lists (owner 25–26 Dec 2026). */
export function SampCasePlayer({ sampCase: c, number, total }: { sampCase: SampCase; number: number; total: number }) {
  const [arrangement, setArrangement] = useState<Arrangement>('solo');
  const [side, setSide] = useState<Side>('candidate');
  const [format, setFormat] = useState<SampFormat>('select');
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tab, setTab] = useState('Station Overview');
  const [picked, setPicked] = useState<Record<number, number[]>>({});
  const [lines, setLines] = useState<Record<number, string[]>>({});
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [prompted, setPrompted] = useState<{ count: number; state: string } | null>(null);
  const paired = arrangement === 'paired';
  const examiner = paired && side === 'examiner';
  const review = submitted || examiner;
  const withPatient = hasPatient(c.scenario);
  const tabs = ['Station Overview', 'Clinical Scenario', ...c.questions.map((_, i) => `Question ${i + 1}`), ...(withPatient ? ['Patient Summary'] : []), 'Case Materials'];
  const current = tabs.includes(tab) ? tab : 'Station Overview';
  const qi = current.startsWith('Question ') ? Number(current.slice(9)) - 1 : -1;
  const linesFor = (i: number) => lines[i] ?? [];
  const scoreOf = (i: number) => {
    const q = c.questions[i]!;
    if (paired) { const keys = keyedAnswers(q); return keys.length ? keys.filter((_, k) => ticks[`${i}-${k}`]).length / keys.length : 0; }
    return format === 'select' ? scoreShortMenu(picked[i] ?? [], q.correctIndices, q.answerCount) : scoreWritten(linesFor(i), q);
  };
  const scores = c.questions.map((_, i) => scoreOf(i));
  const state = JSON.stringify([format, picked, lines]);
  const submit = () => {
    const firstOpen = c.questions.findIndex((_, i) => scoreOf(i) < 1);
    const count = paired ? null : nextPromptCount(prompted?.count ?? 0, firstOpen >= 0, state !== (prompted?.state ?? ''));
    if (count !== null) { setPrompted({ count, state }); if (firstOpen >= 0) setTab(`Question ${firstOpen + 1}`); return; }
    setSubmitted(true); setTab('Station Overview');
  };
  const restart = () => { setSubmitted(false); setStarted(false); setPicked({}); setLines({}); setTicks({}); setPrompted(null); setSide('candidate'); setTab('Station Overview'); };
  const q = qi >= 0 ? c.questions[qi] : undefined;
  const hints = q ? sampHints(q.task, c.scenario, q.answerCount) : [];
  const rows = materialRows(groupMaterials(c.scenario).filter((g) => !withPatient || g.heading !== 'Patient record')).map((r) => (review ? r : { ...r, detail: concealLine(r.detail, c.title) }));
  return <section aria-label="SAMP case" className={`space-y-4 rounded-lg border bg-card p-4 ${sideClass(side)}`}>
    <h2 className="text-xl font-bold text-primary">{review ? c.title : `SAMP case ${number} of ${total}`}</h2>
    {!started && !submitted ? <div className="space-y-3 rounded-md border-2 border-primary/40 p-4" aria-label="Before you start">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Before you start</h3>
      <ArrangementChoice value={arrangement} onChange={(a) => { setArrangement(a); setSide('candidate'); }} />
      <div role="radiogroup" aria-label="Answer format" className="grid gap-2 sm:grid-cols-2">
        {([['select', 'Selectable answers', 'Choose the stated number of answers from a short menu.'], ['written', 'Written / listed answers', 'Write your answers on numbered lines, up to five per question, without seeing a menu.']] as const).map(([id, label, note]) =>
          <button key={id} type="button" role="radio" aria-checked={format === id} onClick={() => setFormat(id)} className={`rounded-md border-2 p-3 text-left ${format === id ? 'border-primary bg-secondary' : 'border-border'}`}><span className="block font-bold">{label}</span><span className="mt-1 block text-xs text-muted-foreground">{note}</span></button>)}
      </div>
      <p className="text-sm text-muted-foreground">One clinical scenario, {c.questions.length} question{c.questions.length === 1 ? '' : 's'}. {c.questions.length < SAMP_QUESTIONS && 'The remaining questions for this case are still being prepared.'}</p>
      <button type="button" onClick={() => { setStarted(true); setTab('Clinical Scenario'); }} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Start case</button>
    </div> : <>
      <SideTabs arrangement={arrangement} side={side} onChange={setSide} />
      <div role="tablist" aria-label="SAMP case sections" className="flex flex-wrap gap-2">
        {tabs.map((t) => <button key={t} type="button" role="tab" aria-selected={current === t} onClick={() => setTab(t)} className={`rounded-md border border-primary/40 px-3 py-1.5 text-sm font-semibold ${current === t ? 'bg-primary text-primary-foreground' : 'text-primary'}`}>{t}</button>)}
      </div>
      <div role="tabpanel" aria-label={current} className="space-y-3 text-sm leading-relaxed">
        {current === 'Station Overview' && <>
          <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)]">
            {[['Case', `${number} of ${total}`], ['Exam type', 'CFPC SAMP – GP Atlas practice adaptation'], ['Answer format', format === 'select' ? 'Selectable answers' : 'Written / listed answers'], ['Questions', String(c.questions.length)]].map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold text-primary">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p>Read the Clinical Scenario, then answer each question in order. {format === 'select' ? 'Choose exactly the number of answers stated; choosing more scores zero for that question.' : 'Write one answer per line. Only the number of lines asked for is marked.'}</p>
          {submitted && <div className="rounded-md border-2 border-primary bg-secondary p-3" data-testid="samp-mark"><p className="text-lg font-bold">Scenario mark: {caseMark(scores)}%</p>
            <ul className="mt-1 list-disc pl-5">{scores.map((s, i) => <li key={i}>Question {i + 1}: {Math.round(s * 100)}%</li>)}</ul>
            <p className="mt-1 text-xs text-muted-foreground">{paired ? 'Marked from the examiner’s ticks.' : format === 'written' ? 'Written answers are matched on the clinical point, not identical wording; check each against the expected answers.' : 'Partial credit is GP Atlas practice feedback, not official CFPC scoring.'}</p>
            <button type="button" onClick={restart} className="mt-2 rounded-md border px-3 py-1 font-semibold">Retry case</button></div>}
        </>}
        {current === 'Clinical Scenario' && <p className="whitespace-pre-line text-base">{c.scenario}</p>}
        {q && <div className="space-y-3">
          <p className="whitespace-pre-line text-base font-semibold">{(review ? q.task : concealTask(q.task, c.title)).replace(format === 'written' ? /\s*\(?Select (?:up to )?[A-Za-z0-9]+\.?\)?\s*$/i : /^$/, '')}</p>
          {(!examiner || submitted) && (format === 'select' ? <>
            {!/select/i.test(q.task) && <p className="font-semibold text-primary">Select {COUNT_WORD[q.answerCount] ?? q.answerCount}.</p>}
            <fieldset disabled={submitted} className="space-y-2"><legend className="sr-only">Short-menu options</legend>{q.options.map((option, i) => { const st = optionState(i, picked[qi] ?? [], q.correctIndices, submitted); const on = (picked[qi] ?? []).includes(i);
              return <label key={i} data-state={st} className={`flex items-start gap-2 rounded-lg border p-2.5 leading-[1.6] ${OPTION_TONE[st]}`}><input type="checkbox" checked={on} onChange={() => setPicked((p) => ({ ...p, [qi]: on ? (p[qi] ?? []).filter((v) => v !== i) : [...(p[qi] ?? []), i] }))} className="mt-1" /><span className="min-w-0 flex-1">{option}</span>{OPTION_MARK[st] && <span role="img" aria-label={OPTION_MARK_LABEL[st]} className="font-bold">{OPTION_MARK[st]}</span>}</label>; })}</fieldset>
          </> : <>
            <p className="font-semibold text-primary">List {COUNT_WORD[lineCount(q)] ?? lineCount(q)}.</p>
            <ol className="space-y-2">{Array.from({ length: lineCount(q) }, (_, k) => <li key={k} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2"><span className="pt-2 font-mono font-bold">{k + 1}.</span>
              <textarea rows={lineCount(q) === 1 ? 4 : 2} disabled={submitted} aria-label={`Question ${qi + 1} answer ${k + 1}`} value={linesFor(qi)[k] ?? ''} onChange={(e) => setLines((l) => ({ ...l, [qi]: Array.from({ length: lineCount(q) }, (_, j) => (j === k ? e.target.value : (l[qi]?.[j] ?? ''))) }))} className="w-full rounded-md border bg-background p-2" /></li>)}</ol>
            {!submitted && <DictateButton onText={(t) => setLines((l) => { const cur = Array.from({ length: lineCount(q) }, (_, j) => l[qi]?.[j] ?? ''); const at = Math.max(0, cur.findIndex((v) => !v.trim())); cur[at] = `${cur[at]} ${t}`.trim(); return { ...l, [qi]: cur }; })} />}
          </>)}
          {!review && prompted && <PromptBubble count={prompted.count} label="Study hint" text={hints[Math.min(prompted.count, hints.length) - 1] ?? ''} moveOn="Submit case" />}
          {review && <div className="space-y-2 rounded-md border-2 border-primary/50 bg-secondary p-3" aria-label="Expected response">
            <h4 className="font-bold text-primary">Expected answers{paired && !submitted ? ' – tick each one the candidate gives' : ''}</h4>
            <ul className="space-y-1">{keyedAnswers(q).map((k, i) => { const covered = paired ? !!ticks[`${qi}-${i}`] : format === 'written' ? writtenCoverage(linesFor(qi), q)[i] : (picked[qi] ?? []).includes(q.correctIndices[i]!);
              return <li key={i}>{paired ? <label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={covered} onChange={(e) => setTicks((t) => ({ ...t, [`${qi}-${i}`]: e.target.checked }))} /><span>{k}</span></label> : <span className={submitted ? (covered ? 'text-sec-green' : 'text-destructive') : ''}>{submitted ? (covered ? '✓ ' : '✗ ') : '• '}{k}</span>}</li>; })}</ul>
            <p><b>Acceptable alternatives:</b> any wording that states the same clinical point. No other alternatives are recorded for this question.</p>
            <p><b>Critical omissions:</b> leaving out any expected answer above{format === 'select' ? ', or selecting more than the number asked' : ''}.</p>
            <p className="whitespace-pre-line"><b>Reasoning:</b> {q.explanation || 'No reasoning is recorded for this question.'}</p>
            <p><b>Marking:</b> {keyedAnswers(q).length} point{keyedAnswers(q).length === 1 ? '' : 's'}, equal weight.{submitted ? ` Score ${Math.round((scores[qi] ?? 0) * 100)}%.` : ''}</p>
          </div>}
        </div>}
        {current === 'Patient Summary' && <div className="overflow-x-auto"><table className="case-table" aria-label="Patient Summary"><tbody>{visibleSummary(c.scenario, review, c.title).map((r) => <tr key={r.label}><th scope="row" className="w-44 bg-secondary">{r.label}</th><td className={r.stated ? '' : 'text-muted-foreground'}>{r.stated && r.value.includes('\n') ? <ul className="list-disc space-y-0.5 pl-5">{r.value.split('\n').map((l, i) => <li key={i}>{l}</li>)}</ul> : r.value}</td></tr>)}</tbody></table></div>}
        {current === 'Case Materials' && <MaterialTable rows={rows} />}
      </div>
      {!submitted && <div className="flex flex-wrap justify-between gap-2 border-t pt-3">
        <button type="button" disabled={tabs.indexOf(current) === 0} onClick={() => setTab(tabs[tabs.indexOf(current) - 1]!)} className="rounded-md border px-4 py-2 disabled:opacity-40">← Back</button>
        <div className="flex gap-2">
          {tabs.indexOf(current) < tabs.length - 1 && <button type="button" onClick={() => setTab(tabs[tabs.indexOf(current) + 1]!)} className="rounded-md border px-4 py-2">Next →</button>}
          <button type="button" onClick={submit} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">{examiner ? 'End case and mark' : 'Submit case'}</button>
        </div>
      </div>}
      {review && <p className="text-xs text-muted-foreground">{c.questions.some((x) => x.added) ? 'Questions written for GP Atlas practice; not official CFPC questions and not yet checked against current Canadian guidance.' : 'Source clinical content has not been independently verified against current Canadian guidance.'}</p>}
    </>}
  </section>;
}
