import { StationCaseTabs, MaterialTable, labelledRows, practicePrompts } from './StationCaseTabs';
import { ArrangementChoice, SideTabs, sideClass } from './ArrangementBar';
import type { Arrangement, Side } from '@/lib/examArrangement';
import { concealPrompt, concealTask } from '@/lib/concealDiagnosis';
import { StationExhibits } from './StationExhibits';
import { Points } from "@/components/studio/Points";
import { PictureBanner } from "@/components/PictureBanner";
import { useEffect, useState } from "react";
import { profileById, stationClock } from "@/lib/examProfiles";
import { stationForProfile } from "@/lib/stationProfile";
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Link2,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { debriefHits } from "@/lib/stationDebrief";
import { stationMaterial, caseMaterial } from "@/lib/stationMaterial";
import { domainScores } from "@/lib/examPractice";
import { progressiveSteps, stepPrompt, missedForStep, nextPromptCount, MAX_TASK_PROMPTS, taskJobs, joinJobAnswers } from "@/lib/stationWorkingPad";
import { stationModeChecks } from "@/lib/stationMode";
import { DictateButton } from "@/components/studio/DictateButton";
import { EMPTY_PAD_DRAFT, scoreStationChecklist } from "@/lib/exam-engine";
import { clearSaved } from "@/lib/answerAutosave";
import type { AttemptRecord, CceStation, OsceStation, WorkingPadDraft } from "@/lib/exam-types";

type CommonStationProps = {
  itemNumber: number;
  totalCount: number;
  onRecord: (rec: AttemptRecord) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenPairedCase?: (pairedCaseId: string) => void;
  profileId?: string | undefined;
  exhibitId?: string;
};

type StationProps =
  | ({ format: "cce"; item: CceStation } & CommonStationProps)
  | ({ format: "osce"; item: OsceStation } & CommonStationProps);

export function StationPlayer({ format, item: sourceItem, itemNumber, totalCount, onRecord, onPrev, onNext, onOpenPairedCase, profileId, exhibitId }: StationProps) {
  const [draft, setDraft] = useState<WorkingPadDraft>({ ...EMPTY_PAD_DRAFT });
  const [revealedPrompts, setRevealedPrompts] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [criticalFlag, setCriticalFlag] = useState(false);
  const [saved, setSaved] = useState(false);
  const [taskDraft, setTaskDraft] = useState<Record<string, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [arrangement, setArrangement] = useState<Arrangement>('solo');
  const [side, setSide] = useState<Side>('candidate');
  // Two-person exam: the examiner's ticks are the mark. `examiner` is what the person on the Examiner tab may see.
  const paired = arrangement === 'paired';
  const examiner = paired && side === 'examiner';
  const fmt = String(format).toLowerCase();
  const sourceIsStamps = fmt.includes("stamp") || sourceItem.exams.some((e) => /stamps/i.test(e));
  const effectiveProfileId = profileId ?? (sourceIsStamps ? "facrrm-stamps" : fmt === "osce" ? "amc-clinical" : "fracgp-cce");
  const profile = profileById(effectiveProfileId);
  const item = stationForProfile(sourceItem, effectiveProfileId);
  const isStamps = fmt.includes("stamp") || item.exams.some((e) => /stamps/i.test(e));
  const WRAP_Q = "Is there anything else you would like to do, tell the patient or ask before the station ends? (e.g. health assessment, vaccines, screening, lifestyle, follow-up, safety-netting)";
  const steps = progressiveSteps(item).map((s, i, a) => (i === a.length - 1 ? { ...s, task: [s.task, WRAP_Q].filter(Boolean).join("\n") } : s))
    // Before submission a candidate never sees the diagnosis in a task or prompt; examiner mode and results keep the original words.
    .map((s) => (submitted || examiner ? s : { ...s, task: concealTask(s.task, item.title), prompt: concealPrompt(s.prompt, item.title) }));
  // Reading and station minutes follow the selected verified profile; an unverified selection falls back to practice timing.
  const clock = stationClock(isStamps ? "stamps" : fmt === "osce" ? "osce" : "cce", effectiveProfileId);
  const TIMES = { reading: clock.readingMinutes, consult: clock.stationMinutes };
  const readingMin = TIMES.reading;
  const consultMin = TIMES.consult;
  const totalMin = readingMin + consultMin;
  const started = taskDraft["__started"] === "1";
  const phase = left === null ? null : left > consultMin * 60 ? "Reading time" : isStamps ? "Viva time" : "Consultation time";
  const markingMin = isStamps ? 3 : 0;
  const startStation = () => { updateMany({ __started: "1", __intro: "0" }); setLeft(totalMin * 60); };
  const intro = Number(taskDraft["__intro"] ?? 0) || 0;
  const step = Math.min(steps.length - 1, Number(taskDraft["__step"] ?? 0) || 0);
  const promptShown = (key: string) => taskDraft[`${key}-promptShown`] === "1";
  const allAnswers = () => Object.entries(taskDraft).filter(([k]) => !k.startsWith("__") && !k.endsWith("-prompted") && !k.endsWith("-promptAns") && !k.endsWith("-promptShown") && !/-mat-\d+$/.test(k) && !k.endsWith("-matShown") && !k.endsWith("-tab")).map(([, v]) => v).join(" ") + " " + Object.values(draft).join(" ");
  useEffect(() => {
    setTaskDraft({}); clearSaved(`gp_atlas_task_pad_v1_${item.id}`); clearSaved(`gp_atlas_pad_v1_${item.id}`);
    setLeft(null);
  }, [item.id]);
  useEffect(() => {
    if (left === null || left <= 0 || submitted) return;
    const timer = setInterval(() => setLeft((v) => v === null ? null : Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [left, submitted]);
  const updateMany = (patch: Record<string, string>) => {
    setTaskDraft((prev) => {
      const next = { ...prev, ...patch };
      return next;
    });
  };
  const updateTask = (key: string, value: string) => updateMany({ [key]: value });
  const finish = () => { const found = stationModeChecks(item, allAnswers(), paired, checked); window.__lovableEvents?.track?.("project.station_submitted", { format, station_id: item.id, source: item.caseSummary ? "generated" : "original", timed_out: left === 0 }); setChecked(found); setCriticalFlag(item.checklist.some((c, i) => c.group === "Critical safety steps" && !found.includes(i))); setRevealedPrompts(promptTotal); setSubmitted(true); };
  useEffect(() => { if (left === 0 && !submitted) finish(); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const advance = () => {
    const cur = steps[step];
    if (!cur) return finish();
    // A crowded task is worked one job at a time: Next moves to its next job before anything else.
    const jobs = taskJobs(cur.task), job = Number(taskDraft[`${cur.key}-job`] ?? 0);
    if (jobs && job < jobs.length - 1) { updateMany({ [`${cur.key}-job`]: String(job + 1) }); return; }
    if (!paired && taskDraft["__prompts"] !== "off" && cur.key !== "wrap") {
      const answer = taskDraft[cur.key] ?? "", given = Number(taskDraft[`${cur.key}-prompted`] ?? 0);
      const count = nextPromptCount(given, stepPrompt(cur, answer) !== null, answer !== (taskDraft[`${cur.key}-promptAns`] ?? ""));
      // The bubble appears on this task; pressing Next again without changing the answer always moves on.
      if (count) { updateMany({ [`${cur.key}-prompted`]: String(count), [`${cur.key}-promptAns`]: answer }); return; }
    }
    if (step >= steps.length - 1) return finish();
    updateMany({ __step: String(step + 1) });
  };
  useEffect(() => { if (started && step > 0) document.getElementById(`task-${item.id}-${step}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const restart = () => { window.__lovableEvents?.track?.("project.station_retried", { format, station_id: item.id }); setTaskDraft({}); try { localStorage.removeItem(`gp_atlas_task_pad_v1_${item.id}`); } catch { /* ignore */ } setSubmitted(false); setChecked([]); setLeft(null); setSide('candidate'); };

  useEffect(() => {
    setDraft({ ...EMPTY_PAD_DRAFT });
    setRevealedPrompts(0);
    setSubmitted(false);
    setChecked([]);
    setCriticalFlag(false);
    setSaved(false);
    setSide('candidate');
  }, [item.id, format]);

  const toggleCheck = (idx: number) => {
    setSaved(false);
    setChecked((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const passThreshold = item.passThreshold ?? 65;
  const score = scoreStationChecklist(item.checklist, checked, criticalFlag, passThreshold);

  const handleSaveSelfMark = () => {
    setSaved(true);
    window.__lovableEvents?.track?.("project.station_scored", { format, station_id: item.id, source: item.caseSummary ? "generated" : "original", score_pct: Math.round((score.earned / Math.max(1, score.possible)) * 100), passed: score.passed, critical_error: criticalFlag });
    onRecord({
      id: item.id,
      format,
      earned: score.earned,
      possible: score.possible,
      criticalError: criticalFlag,
      completedAt: new Date().toISOString(),
      domains: domainScores(item.checklist, checked),
    });
  };

  const briefText = "brief" in item ? item.brief : item.scenario;
  const materialFor = (st: { disclosure: string }, i: number) => { const m = stationMaterial(st.disclosure); return i === 0 ? [...caseMaterial(briefText, m), ...m] : m; };
  const prompts = "patientPrompts" in item ? item.patientPrompts : item.actorPrompts;
  const tasks = "candidateTasks" in item ? item.candidateTasks : item.candidateTask ? [item.candidateTask] : [];
  const cceModeLabel = isStamps ? "StAMPS viva" : profile?.id === "mrcgp-sca" ? "SCA simulated consultation" : "mode" in item ? (item.mode === "discussion" ? "Case discussion" : "Clinical encounter") : null;
  const promptTotal = item.stages?.length ?? prompts.length;
  const checklistGroups = Array.from(new Set(item.checklist.map((criterion) => criterion.group ?? "Competency checklist")));

  return (
    <article className={`clinical-panel p-5 sm:p-6 space-y-5 ${sideClass(side)}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
              #{itemNumber} · {item.id}
            </span>
            {cceModeLabel && (
              <span className="clinical-pill bg-primary/10 text-primary">{cceModeLabel}</span>
            )}
            <span className="clinical-pill bg-secondary text-secondary-foreground">{item.difficulty}</span>
            {submitted ? (
              <>
                <span className="clinical-pill bg-muted text-muted-foreground">{item.domain}</span>
                {item.subtopics?.map((st) => (
                  <span key={st} className="clinical-pill bg-secondary text-secondary-foreground">
                    {st}
                  </span>
                ))}
              </>
            ) : (
              <span className="clinical-pill bg-muted text-muted-foreground">Specialty hidden until submitted</span>
            )}
          </div>
          <h2 className="text-2xl font-semibold text-foreground leading-snug">
            {submitted ? item.title : `Station ${itemNumber.toLocaleString()} of ${totalCount.toLocaleString()}`}
          </h2>
          <p className="text-xs text-muted-foreground">
            Aligned: {item.exams.join(" · ")}
            {"timing" in item && item.timing ? ` · ${item.timing}` : ""}
            {""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {left !== null && !submitted && <span role="timer" className="font-mono text-primary">{phase} · {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}
          {started && !submitted && Object.values(taskDraft).some(Boolean) && <Button type="button" variant="outline" onClick={() => { if (window.confirm("Clear all your answers for this station and start again?")) restart(); }}>↺ Clear answers</Button>}
          {started && !submitted && <Button type="button" variant="destructive" onClick={finish}>End &amp; submit</Button>}
          {submitted && <Button type="button" onClick={() => document.getElementById(`results-${item.id}`)?.scrollIntoView({ behavior: "smooth" })}>View results &amp; comments</Button>}
          <Button variant="outline" type="button" onClick={onPrev} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <Button variant="outline" type="button" onClick={onNext} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      <SideTabs arrangement={arrangement} side={side} onChange={setSide} />
      {!submitted && started && <p role="status" className="rounded-md border border-primary/40 bg-secondary p-3 text-sm">{examiner ? "Examiner: follow the instructions, give a prompt only when a point is missed, and tick each step the candidate performs under Marking & Assessment. Your ticks are the mark." : paired ? "Candidate: answer each task aloud or in the boxes. Prompts, marking and model answers are held by the examiner." : "Self-practice: answer each task. A help prompt appears only if a saved answer misses a step; marking and model answers open after you submit."}</p>}

      {!submitted && !started && (
        <section className="rounded-md border-2 border-primary/40 bg-background p-5 space-y-3" aria-label="Station timing">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Before you start</h3>
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md bg-secondary p-3"><dt className="text-xs text-muted-foreground">Reading time</dt><dd className="text-xl font-semibold">{readingMin} min</dd></div>
            <div className="rounded-md bg-secondary p-3"><dt className="text-xs text-muted-foreground">{isStamps ? "Viva time" : "Consultation time"}</dt><dd className="text-xl font-semibold">{consultMin} min</dd></div>
            {markingMin > 0 && <div className="rounded-md bg-secondary p-3"><dt className="text-xs text-muted-foreground">Self-marking (practice only, not part of the exam)</dt><dd className="text-xl font-semibold">{markingMin} min</dd></div>}
            <div className="rounded-md bg-primary/10 p-3"><dt className="text-xs text-muted-foreground">Total time</dt><dd className="text-xl font-semibold text-primary">{totalMin + markingMin} min</dd></div>
          </dl>
          {profile?.domains && <p className="text-sm text-muted-foreground"><b>{profile.label} feedback areas:</b> {profile.domains.join(" · ")}. Case steps are grouped under these areas for GP Atlas practice only; this is not official college marking.</p>}
          <p className="text-sm text-muted-foreground">{steps.length} tasks. The clock starts when you press Start; the station submits itself when time runs out. You can press End &amp; submit at any time.</p>
          <ArrangementChoice value={arrangement} onChange={(a) => { setArrangement(a); setSide('candidate'); }} />
          <Button type="button" onClick={startStation}>Start station <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {!submitted && !examiner && started && intro === 0 && (
        <section className="rounded-md border-2 border-primary/40 bg-background p-5 space-y-3" aria-label="Patient details">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Page 1 · Patient information</h3>
          {patientDetails(briefText).map((l, i) => <p key={i} className="text-base text-foreground">{l}</p>)}
          <p className="text-xs text-muted-foreground">Examination findings are given only when you ask for them during the tasks.</p>
          <Button type="button" onClick={() => updateMany({ __intro: "1" })}>Proceed to case <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {!submitted && !examiner && started && intro === 1 && (
        <section className="rounded-md border-2 border-primary/40 bg-background p-5 space-y-3" aria-label="Case and tasks">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Page 2 · Case and your tasks</h3>
          <p className="text-base leading-relaxed whitespace-pre-line">{briefText}</p>
          <ol className="list-decimal space-y-1 pl-5 text-base">
            {steps.map((st, i) => <li key={st.key}>{st.key === "wrap" ? "Anything else you would like to do, tell or ask" : (st.task.split("\n")[0] || st.label.replace(/^\d+\.\s*/, "")) } <span className="text-xs text-muted-foreground">(task {i + 1} of {steps.length})</span></li>)}
          </ol>
          <Button type="button" onClick={() => updateMany({ __intro: "2" })}>Start task 1 <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {(submitted || examiner || (started && intro >= 2)) && <>
      {submitted && <div className="rounded-md bg-muted p-4 border border-border space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Patient Scenario</h3>
        <p className="text-base leading-relaxed text-foreground whitespace-pre-line">{briefText}</p>
        {"patientOpening" in item && item.patientOpening && (
          <p className="text-sm italic text-muted-foreground border-l-2 border-primary pl-3">
            Simulated patient opening: “{item.patientOpening}”
          </p>
        )}
      </div>}

      {submitted && "illustration" in item && item.illustration && (
        <figure className="rounded-md border border-border bg-background p-3 max-w-md">
          <PictureBanner title={item.title} hideTitle={!submitted} /><img src={item.illustration.src} alt={submitted ? item.title : `Station ${itemNumber} image`} className="w-full rounded object-contain max-h-64" />
          <figcaption className="mt-2 text-xs text-muted-foreground">{item.illustration.caption}</figcaption>
        </figure>
      )}
      {submitted && <StationExhibits stationId={exhibitId ?? item.id} reviewed />}

      <StationCaseTabs scenario={briefText} title={item.title} examiner={examiner} submitted={submitted}
        overview={[{ label: 'Station', value: `${itemNumber.toLocaleString()} of ${totalCount.toLocaleString()}` }, { label: 'Exam type', value: profile?.label ?? format.toUpperCase() }, { label: 'Time allowed', value: `${readingMin} min reading · ${consultMin} min ${isStamps ? 'viva' : 'consultation'}` }]}
        examinerOverview={[...(cceModeLabel ? [{ label: 'Format', value: cceModeLabel }] : []), { label: 'Assessment domains', value: checklistGroups.join(' · ') }]}
        tasks={steps.map((s) => s.task || s.label)}
        material={caseMaterial(briefText).map((m) => `${m.label}: ${m.text}`)}
        narrative={[item.caseSummary, "patientOpening" in item && item.patientOpening ? `Role-player opening: “${item.patientOpening}”` : '', steps.filter((s) => s.disclosure).map((s, i) => `Task ${i + 1} findings to release: ${s.disclosure}`).join('\n')].filter(Boolean).join('\n\n')}
        patientScript={prompts.join('\n')}
        prompts={steps.filter((s) => s.key !== 'wrap').map((s) => ({ prompt: s.prompt, tests: s.checks.map((c) => c.criterion).join('\n') }))}
        expected={[item.modelAnswer, item.criticalErrors ? `Critical errors: ${item.criticalErrors}` : ''].filter(Boolean).join('\n\n')}
        marking={item.checklist.length > 0 ? <div>
          <h4 className="mb-2 font-bold text-primary">{submitted ? 'Marking points' : 'Tick each step the candidate performs'}</h4>
          <ul className="grid gap-1 sm:grid-cols-2">{item.checklist.map((c, idx) => (
            <li key={idx}><label className="flex items-start gap-2"><input type="checkbox" checked={checked.includes(idx)} onChange={() => toggleCheck(idx)} className="mt-1" /><span><Points text={c.criterion} />{c.marks ? ` (${c.marks})` : ""}</span></label></li>
          ))}</ul>
          <p className="mt-2 text-xs text-muted-foreground">{paired ? 'The final score uses these ticks.' : 'Adjust the ticks in the marking schedule below before recording your mark.'}</p>
        </div> : undefined} />
      {examiner && !submitted && !started && <p className="text-sm text-muted-foreground">Press Start station on this screen when the candidate is ready; the clock runs for both tabs.</p>}

      {(submitted || !examiner) && <section className="space-y-4 border-t border-border pt-4" aria-label="Station tasks">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
            {submitted ? "Your responses" : `Task ${step + 1} of ${steps.length}`}
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Save className="h-3.5 w-3.5" /> Saves automatically as you type
          </span>
        </div>
        {!submitted && steps.length > 1 && (
          <nav aria-label="Tasks" className="flex flex-wrap gap-2">
            {steps.map((st, i) => <Button key={st.key} type="button" size="sm" variant={i === step ? "default" : "outline"} aria-current={i === step ? "step" : undefined} onClick={() => updateMany({ __step: String(i) })}>Task {i + 1}</Button>)}
          </nav>
        )}
        {steps.slice(0, submitted ? steps.length : step + 1).map((st, idx) => {
          const current = !submitted && idx === step;
          const promptCount = Number(taskDraft[`${st.key}-prompted`] ?? 0), prompted = promptCount > 0;
          const hints = practicePrompts(st.prompt);
          return current ? (
            <section key={st.key} id={`task-${item.id}-${idx}`} className="space-y-3 rounded-md border-2 border-primary/50 bg-background p-4" aria-label={`Task ${idx + 1}`}>
              <h4 className="text-base font-bold text-primary">{st.label.replace(/^\d+\.\s*/, `Task ${idx + 1}: `)}</h4>
              {(() => {
                const jobs = taskJobs(st.task);
                const box = "w-full rounded-md border border-input bg-background p-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring";
                if (!jobs) return <>
                  {st.task && <Points text={st.task} className="text-base text-foreground" />}
                  <textarea rows={6} value={taskDraft[st.key] ?? ""} onChange={(e) => updateTask(st.key, e.target.value)} placeholder="Write or dictate your response or approach…" aria-label={`Task ${idx + 1} response`} className={`${box} min-h-40`} />
                  <DictateButton onText={(t) => updateTask(st.key, `${taskDraft[st.key] ?? ""} ${t}`.trim())} />
                </>;
                const job = Math.min(jobs.length - 1, Number(taskDraft[`${st.key}-job`] ?? 0));
                const jobKey = (k: number) => `${st.key}-j${k}`;
                const setJob = (value: string) => updateMany({ [jobKey(job)]: value, [st.key]: joinJobAnswers(jobs.map((_, k) => (k === job ? value : taskDraft[jobKey(k)] ?? ""))) });
                return <>
                  {jobs.slice(0, job).map((text, k) => <div key={k} className="rounded-md border bg-secondary p-2 text-sm"><p className="font-semibold text-foreground">Part {k + 1}: {text}</p><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{taskDraft[jobKey(k)] || "No answer given."}</p></div>)}
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">Part {job + 1} of {jobs.length}</p>
                  <p className="text-base text-foreground">{jobs[job]}</p>
                  <textarea rows={4} value={taskDraft[jobKey(job)] ?? ""} onChange={(e) => setJob(e.target.value)} placeholder="Write or dictate your response to this part…" aria-label={`Task ${idx + 1} part ${job + 1} response`} className={`${box} min-h-28`} />
                  <div className="flex flex-wrap items-center gap-2">
                    <DictateButton onText={(t) => setJob(`${taskDraft[jobKey(job)] ?? ""} ${t}`.trim())} />
                    {job > 0 && <Button type="button" size="sm" variant="outline" onClick={() => updateMany({ [`${st.key}-job`]: String(job - 1) })}>← Previous part</Button>}
                  </div>
                </>;
              })()}
              {(() => { const mats = materialFor(st, idx); const tk = `${st.key}-tab`; const tab = taskDraft[tk] ?? ""; const setTab = (t: string) => updateMany({ [tk]: tab === t ? "" : t, ...(t === "prompt" ? { [`${st.key}-promptShown`]: "1" } : {}), ...(t === "material" ? Object.fromEntries(mats.map((_, mi) => [`${st.key}-mat-${mi}`, "seen"])) : {}) }); return (
                <div className="space-y-2">
                  <div role="tablist" aria-label={`Task ${idx + 1} resources`} className="flex gap-2">
                    <Button type="button" size="sm" role="tab" aria-selected={tab === "material"} variant={tab === "material" ? "default" : "outline"} onClick={() => setTab("material")}>Case Materials ({mats.length})</Button>
                  </div>
                  {tab === "material" && (
                    <div role="tabpanel" className="space-y-2 rounded-md border border-border bg-secondary p-3">
                      {idx === 0 && <StationExhibits stationId={exhibitId ?? item.id} />}
                      {mats.length ? <MaterialTable rows={labelledRows(mats)} /> : <p className="text-sm text-muted-foreground">No case materials for this task — ask the examiner or patient if you need more information.</p>}
                    </div>
                  )}
                </div>
              ); })()}
              {prompted && <div role="status" aria-label="Examiner prompt" className="relative ml-4 max-w-xl rounded-2xl rounded-tl-none border-2 border-primary bg-secondary p-3 shadow-sm before:absolute before:-left-2 before:top-0 before:h-3 before:w-3 before:-skew-x-[40deg] before:border-l-2 before:border-t-2 before:border-primary before:bg-secondary">
                <p className="text-xs font-semibold text-primary">Help prompt {promptCount} of {MAX_TASK_PROMPTS}</p>
                <p className="mt-1 whitespace-pre-line text-base text-foreground">{hints[Math.min(promptCount, hints.length) - 1]}</p>
                <p className="mt-1 text-xs text-muted-foreground">Add to your answer above, or press {step >= steps.length - 1 ? "Submit station" : "Next task"} again to move on.</p>
              </div>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                {!paired && <Button type="button" size="sm" variant={taskDraft["__prompts"] !== "off" ? "secondary" : "outline"} role="switch" aria-checked={taskDraft["__prompts"] !== "off"} onClick={() => updateMany({ __prompts: taskDraft["__prompts"] !== "off" ? "off" : "on" })}>
                  Help prompts: {taskDraft["__prompts"] !== "off" ? "On" : "Off"}
                </Button>}
                <div className="ml-auto flex gap-2">
                  {step > 0 && <Button type="button" variant="outline" onClick={() => updateMany({ __step: String(step - 1) })}><ChevronLeft className="h-4 w-4" /> Back</Button>}
                  <Button type="button" onClick={advance}>
                    {(() => { const cur = steps[step]; const jobs = cur ? taskJobs(cur.task) : null; return jobs && Number(taskDraft[`${cur!.key}-job`] ?? 0) < jobs.length - 1 ? "Next part" : step >= steps.length - 1 ? "Submit station" : "Next task"; })()}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </section>
          ) : (
            <details key={st.key} className="rounded-md border border-border bg-muted p-3 text-sm">
              <summary className="cursor-pointer font-medium text-foreground">Task {idx + 1}: {st.label.replace(/^\d+\.\s*/, "")}</summary>
              {st.task && <p className="mt-2 text-muted-foreground whitespace-pre-line">{st.task}</p>}
              {submitted && st.disclosure && <p className="mt-1 text-muted-foreground whitespace-pre-line">Findings: {st.disclosure}</p>}
              <p className="mt-2 whitespace-pre-line text-foreground">{taskDraft[st.key] || "— no response —"}</p>
              {submitted && prompted && <p className="mt-2 border-l-2 border-primary pl-3 italic text-muted-foreground">Examiner prompt: {st.prompt}</p>}
              {taskDraft[`${st.key}-prompt`] && <p className="mt-1 whitespace-pre-line text-foreground">{taskDraft[`${st.key}-prompt`]}</p>}
            </details>
          );
        })}
      </section>}
      </>}

      {submitted && (
        <div id={`results-${item.id}`} className="space-y-4 border-t border-border pt-4">
          <section className="rounded-md border border-border bg-background p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Task-by-task performance & what was required</h3>
              <Button variant="outline" type="button" onClick={restart}>Retry station</Button>
            </div>
            {steps.map((st, idx) => {
              const ans = `${taskDraft[st.key] ?? ""} ${taskDraft[`${st.key}-prompt`] ?? ""}`;
              const missed = paired ? st.checks.filter((c) => !checked.includes(item.checklist.indexOf(c))) : missedForStep(st, ans);
              return (
                <div key={st.key} className="space-y-1 border-t border-border pt-2 first:border-0 first:pt-0">
                  <p className="text-sm font-semibold text-foreground">
                    Task {idx + 1}: {st.label.replace(/^\d+\.\s*/, "")}
                    {st.checks.length > 0 && <span className="ml-2 font-mono text-xs text-muted-foreground">{st.checks.length - missed.length}/{st.checks.length} covered</span>}
                    {Number(taskDraft[`${st.key}-prompted`] ?? 0) > 0 && <span className="ml-2 text-xs text-destructive">prompted</span>}
                  </p>
                  {st.checks.length > 0 && (
                    <ul className="space-y-0.5 text-sm">
                      {st.checks.map((c, i) => (
                        <li key={i} className={missed.includes(c) ? "text-destructive" : "text-sec-green"}>{missed.includes(c) ? "✗" : "✓"} {c.criterion}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground">{paired ? "Ticks below are the examiner’s recorded observations — adjust them before recording the mark." : "Ticks below are pre-filled from words found in your answers — adjust them honestly before recording your mark."}</p>
          </section>
          <section className="rounded-md border border-border bg-background p-4 space-y-2" aria-label="Consultation quality checks">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Consultation quality checks</h3>
            <ul className="space-y-1 text-sm">
              {debriefHits(allAnswers()).map((h) => <li key={h.area} className={h.hit ? "text-sec-green" : "text-muted-foreground"}>{h.hit ? "✓" : "○"} <span className="font-medium">{h.area}:</span> {h.ask}</li>)}
            </ul>
            <p className="text-xs text-muted-foreground">Based on Murtagh's PROMPT model, managing uncertainty, cultural safety, medicolegal and telehealth guidance.</p>
          </section>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Marking schedule — {paired ? "examiner marked" : "auto-marked from your answers"} (tap a row to adjust)
            </span>
            <span className="font-mono text-xs text-foreground">
              Practice {score.passed ? "PASS" : "FAIL"} · {paired ? "Examiner mark" : "Auto-mark"}: {score.earned}/{score.possible} · {Math.round(score.earned / Math.max(1, score.possible) * 100)}% (target {passThreshold}%)
            </span>
          </div>

          {steps.some((st, i) => materialFor(st, i).length) && (
            <p className="text-sm text-muted-foreground">Material viewed: {steps.flatMap((st, i) => materialFor(st, i).map((m, mi) => `${m.label}${taskDraft[`${st.key}-mat-${mi}`] ? " ✓" : " (not opened)"}`)).join(" · ")}</p>
          )}
          <ul className="grid gap-1 rounded-md border border-border bg-background p-3 text-sm sm:grid-cols-2" aria-label="Domain scores">
            {checklistGroups.map((g) => { const rows = item.checklist.map((c, i) => ({ c, i })).filter(({ c }) => (c.group ?? "Competency checklist") === g); const got = rows.filter(({ i }) => checked.includes(i)).reduce((a, { c }) => a + c.marks, 0); const tot = rows.reduce((a, { c }) => a + c.marks, 0); return <li key={g} className="flex justify-between gap-2"><span>{g}</span><span className="font-mono">{got}/{tot}</span></li>; })}
          </ul>
          {item.criticalErrors && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                <div className="space-y-0.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-destructive">
                    Critical Safety Errors (Automatic Fail Gate)
                  </h3>
                  <p className="text-sm text-foreground whitespace-pre-line">{item.criticalErrors}</p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-destructive cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={criticalFlag}
                  onChange={(e) => {
                    setSaved(false);
                    setCriticalFlag(e.target.checked);
                  }}
                  className="rounded border-destructive"
                />
                Flag: critical safety error occurred during this attempt
              </label>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <CheckSquare className="h-3.5 w-3.5 text-primary" />
              {item.stages ? "Case-specific practice rubric" : profile?.domains ? `${profile.label} practice feedback` : "Practice competency rubric"}
            </h3>
            <div className="space-y-4">
              {checklistGroups.map((group) => (
                <section key={group} className="space-y-2">
                  {(item.stages || checklistGroups.length > 1) && <h4 className="border-b border-border pb-1 text-xs font-semibold text-primary">{group}</h4>}
                  {item.checklist.map((c, idx) => {
                    if ((c.group ?? "Competency checklist") !== group) return null;
                    const isChecked = checked.includes(idx);
                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 rounded-md border p-3 cursor-pointer transition-colors ${
                          isChecked ? "border-sec-green bg-sec-green/10" : "border-border bg-background hover:bg-muted"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCheck(idx)}
                          className="mt-1 rounded border-input"
                        />
                        <div className="flex-1 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-foreground"><Points text={c.criterion} /></span>
                            <span className="font-mono text-xs text-muted-foreground">{c.marks} pts</span>
                          </div>
                          {c.detail && <p className="text-xs text-muted-foreground mt-1">{c.detail}</p>}
                        </div>
                      </label>
                    );
                  })}
                </section>
              ))}
            </div>
          </div>

          {item.noMarkingGuide && <p className="rounded-md border border-border bg-muted p-3 text-sm">Marking guide not yet available for this station.</p>}
          {item.caseSummary && (
            <div className="rounded-md border border-primary/30 bg-secondary/40 p-4 space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Case Summary — What Was Required</h3>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{item.caseSummary}</p>
            </div>
          )}
          {item.modelAnswer && (
            <div className="rounded-md border border-border bg-muted p-4 space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                Examiner Model Answer & Essentials
              </h3>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{item.modelAnswer}</p>
            </div>
          )}

          {item.pairedCaseId && onOpenPairedCase && (
            <Button variant="outline"
              type="button"
              onClick={() => { if (item.pairedCaseId) onOpenPairedCase(item.pairedCaseId); }}
              className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-secondary/60 px-3.5 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary cursor-pointer"
            >
              <Link2 className="h-4 w-4" />
              Open matched {format === "cce" ? "OSCE" : "CCE"} station
            </Button>
          )}

          {(item.references?.length || item.reviewNote) && (
            <details className="rounded-md border border-border bg-background p-3 text-xs">
              <summary className="cursor-pointer font-medium text-foreground">References & educational review note</summary>
              {item.references && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  {item.references.map((reference) => (
                    <li key={reference}>{reference}</li>
                  ))}
                </ul>
              )}
              {item.reviewNote && <p className="mt-2 leading-relaxed text-muted-foreground">{item.reviewNote}</p>}
            </details>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button variant="outline"
              type="button"
              onClick={handleSaveSelfMark}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95 cursor-pointer"
            >
              {saved ? "Score Recorded ✓" : "Record Station Self-Mark"}
            </Button>
            <Button variant="outline"
              type="button"
              onClick={onNext}
              className="rounded-md border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted cursor-pointer"
            >
              Next Station →
            </Button>
          </div>
        </div>
      )}

    </article>
  );
}

/** Page 1: demographics and record lines (health summary, medicines, observations, results) from the station brief. */
function patientDetails(brief: string): string[] {
  const lines = brief.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const rec = lines.filter((l) => /^(name|age|sex|gender|patient|occupation|medications?|medicines|allergies|past|health summary|history|observations|vitals|results|social|family|immunis)/i.test(l));
  if (rec.length) return rec;
  const first = (lines[0] ?? brief).split(/(?<=\.)\s+/);
  return first.slice(0, 2);
}
