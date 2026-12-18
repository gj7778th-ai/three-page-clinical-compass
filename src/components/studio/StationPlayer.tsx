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
import { progressiveSteps, stepPrompt, missedForStep } from "@/lib/stationWorkingPad";
import { stationModeChecks } from "@/lib/stationMode";
import { DictateButton } from "@/components/studio/DictateButton";
import { EMPTY_PAD_DRAFT, loadPadDraft, scoreStationChecklist } from "@/lib/exam-engine";
import type { AttemptRecord, CceStation, OsceStation, WorkingPadDraft } from "@/lib/exam-types";

type CommonStationProps = {
  itemNumber: number;
  totalCount: number;
  onRecord: (rec: AttemptRecord) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenPairedCase?: (pairedCaseId: string) => void;
  profileId?: string | undefined;
};

type StationProps =
  | ({ format: "cce"; item: CceStation } & CommonStationProps)
  | ({ format: "osce"; item: OsceStation } & CommonStationProps);

export function StationPlayer({ format, item: sourceItem, itemNumber, totalCount, onRecord, onPrev, onNext, onOpenPairedCase, profileId }: StationProps) {
  const [draft, setDraft] = useState<WorkingPadDraft>({ ...EMPTY_PAD_DRAFT });
  const [revealedPrompts, setRevealedPrompts] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [criticalFlag, setCriticalFlag] = useState(false);
  const [saved, setSaved] = useState(false);
  const [taskDraft, setTaskDraft] = useState<Record<string, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [examiner, setExaminer] = useState(false);
  const [activeTab, setActiveTab] = useState<"Scenario" | "Patient Health Summary" | "Student Material" | "Examiner Prompts">("Scenario");
  const fmt = String(format).toLowerCase();
  const sourceIsStamps = fmt.includes("stamp") || sourceItem.exams.some((e) => /stamps/i.test(e));
  const effectiveProfileId = profileId ?? (sourceIsStamps ? "facrrm-stamps" : fmt === "osce" ? "amc-clinical" : "fracgp-cce");
  const profile = profileById(effectiveProfileId);
  const item = stationForProfile(sourceItem, effectiveProfileId);
  const isStamps = fmt.includes("stamp") || item.exams.some((e) => /stamps/i.test(e));
  const WRAP_Q = "Is there anything else you would like to do, tell the patient or ask before the station ends? (e.g. health assessment, vaccines, screening, lifestyle, follow-up, safety-netting)";
  const steps = progressiveSteps(item).map((s, i, a) => (i === a.length - 1 ? { ...s, task: [s.task, WRAP_Q].filter(Boolean).join("\n") } : s));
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
  const promptOpen = taskDraft[`${steps[step]?.key}-prompted`] === "1";
  const allAnswers = () => Object.entries(taskDraft).filter(([k]) => !k.startsWith("__") && !k.endsWith("-prompted") && !k.endsWith("-promptShown") && !/-mat-\d+$/.test(k) && !k.endsWith("-matShown")).map(([, v]) => v).join(" ") + " " + Object.values(draft).join(" ");
  useEffect(() => {
    try { setTaskDraft(JSON.parse(localStorage.getItem(`gp_atlas_task_pad_v1_${item.id}`) ?? "{}")); } catch { setTaskDraft({}); }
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
      try { localStorage.setItem(`gp_atlas_task_pad_v1_${item.id}`, JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  };
  const updateTask = (key: string, value: string) => updateMany({ [key]: value });
  const finish = () => { const found = stationModeChecks(item, allAnswers(), examiner, checked); window.__lovableEvents?.track?.("project.station_submitted", { format, station_id: item.id, source: item.caseSummary ? "generated" : "original", timed_out: left === 0 }); setChecked(found); setCriticalFlag(item.checklist.some((c, i) => c.group === "Critical safety steps" && !found.includes(i))); setRevealedPrompts(promptTotal); setSubmitted(true); };
  useEffect(() => { if (left === 0 && !submitted) finish(); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const advance = () => {
    const cur = steps[step];
    if (!cur) return finish();
    if (!promptOpen && taskDraft["__prompts"] !== "off") {
      const prompt = cur.key === "wrap" ? null : stepPrompt(cur, taskDraft[cur.key] ?? "");
      if (prompt && step < steps.length - 1) { updateMany({ [`${cur.key}-prompted`]: "1", __step: String(step + 1) }); return; }
      if (prompt) { updateMany({ [`${cur.key}-prompted`]: "1" }); return finish(); }
    }
    if (step >= steps.length - 1) return finish();
    updateMany({ __step: String(step + 1) });
  };
  useEffect(() => { if (started && step > 0) document.getElementById(`task-${item.id}-${step}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const restart = () => { window.__lovableEvents?.track?.("project.station_retried", { format, station_id: item.id }); setTaskDraft({}); try { localStorage.removeItem(`gp_atlas_task_pad_v1_${item.id}`); } catch { /* ignore */ } setSubmitted(false); setChecked([]); setLeft(null); };

  useEffect(() => {
    setDraft(loadPadDraft(item.id));
    setRevealedPrompts(0);
    setSubmitted(false);
    setChecked([]);
    setCriticalFlag(false);
    setSaved(false);
    setActiveTab("Scenario");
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
    <article className="clinical-panel p-5 sm:p-6 space-y-5">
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
          {!submitted && <Button type="button" size="sm" variant={examiner ? "default" : "outline"} role="switch" aria-checked={examiner} onClick={() => setExaminer((v) => !v)}>{examiner ? "Examiner mode" : "Candidate mode"}</Button>}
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

      {item.review && <p className="rounded-md border-l-4 border-amber-500 bg-amber-50 p-3 text-sm text-amber-950"><b>{item.review}.</b> {item.reviewNote ?? "Educational practice material; verify against current local guidance."}</p>}
      <nav role="tablist" aria-label="Station sections" className="flex flex-wrap gap-2 border-b border-border pb-3">
        {(["Scenario", "Patient Health Summary", "Student Material", "Examiner Prompts"] as const).map((tab) => <Button key={tab} type="button" size="sm" role="tab" aria-selected={activeTab === tab} variant={activeTab === tab ? "default" : "outline"} onClick={() => setActiveTab(tab)}>{tab}</Button>)}
      </nav>
      {activeTab === "Scenario" && <section role="tabpanel" className="rounded-md border bg-card p-4 space-y-2"><h3 className="font-semibold text-primary">Clinical scenario</h3><p className="whitespace-pre-line text-sm">{briefText}</p>{"patientOpening" in item && item.patientOpening && <p className="text-sm italic text-muted-foreground">{item.patientOpening}</p>}</section>}
      {activeTab === "Patient Health Summary" && <section role="tabpanel" className="rounded-md border bg-card p-4 space-y-2"><h3 className="font-semibold text-primary">Patient Health Summary</h3>{patientDetails(briefText).map((line, i) => <p key={i} className="text-sm">{line}</p>)}<p className="whitespace-pre-line border-t pt-2 text-sm">{briefText}</p><p className="text-xs text-muted-foreground">Only information supplied in this station is displayed; unprovided history and examination findings remain unknown.</p></section>}
      {activeTab === "Examiner Prompts" && <section role="tabpanel" className="rounded-md border bg-card p-4 space-y-3"><h3 className="font-semibold text-primary">Examiner Prompts</h3>{steps.map((st, i) => <div key={st.key} className="border-t pt-2 first:border-0"><h4 className="text-sm font-semibold">Task {i+1}: {st.label.replace(/^\d+\.\s*/, "")}</h4><p className="whitespace-pre-line text-sm">{st.prompt || "No separate examiner prompt supplied for this task."}</p></div>)}</section>}
      {activeTab === "Student Material" && <>
      {!submitted && <p role="status" className="rounded-md border bg-secondary p-3 text-sm">{examiner ? "Examiner mode: review the marking checklist and tick the steps the candidate performs. Submission uses your ticks, not automatic word matching." : "Candidate mode: answer each task without seeing the marking checklist. After submission, suggested ticks come from your written answers and can be adjusted."}</p>}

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
          <Button type="button" onClick={startStation}>Start station <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {examiner && !submitted && item.checklist.length > 0 && (
        <section aria-label="Examiner checklist" className="rounded-md border-2 border-primary bg-card p-3">
          <h3 className="mb-2 font-bold text-primary">Examiner checklist – tick each step the candidate performs</h3>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">{item.checklist.map((c, idx) => (
            <li key={idx}><label className="flex items-start gap-2"><input type="checkbox" checked={checked.includes(idx)} onChange={() => toggleCheck(idx)} className="mt-1" /><span><Points text={c.criterion} />{c.marks ? ` (${c.marks})` : ""}</span></label></li>
          ))}</ul>
          <p className="mt-2 text-xs text-muted-foreground">The final score uses these ticks.</p>
        </section>
      )}
      {!submitted && started && intro === 0 && (
        <section className="rounded-md border-2 border-primary/40 bg-background p-5 space-y-3" aria-label="Patient details">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Page 1 · Patient information</h3>
          {patientDetails(briefText).map((l, i) => <p key={i} className="text-base text-foreground">{l}</p>)}
          <p className="text-xs text-muted-foreground">Examination findings are given only when you ask for them during the tasks.</p>
          <Button type="button" onClick={() => updateMany({ __intro: "1" })}>Proceed to case <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {!submitted && started && intro === 1 && (
        <section className="rounded-md border-2 border-primary/40 bg-background p-5 space-y-3" aria-label="Case and tasks">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Page 2 · Case and your tasks</h3>
          <p className="text-base leading-relaxed whitespace-pre-line">{briefText}</p>
          <ol className="list-decimal space-y-1 pl-5 text-base">
            {steps.map((st, i) => <li key={st.key}>{st.key === "wrap" ? "Anything else you would like to do, tell or ask" : (st.task.split("\n")[0] || st.label.replace(/^\d+\.\s*/, "")) } <span className="text-xs text-muted-foreground">(task {i + 1} of {steps.length})</span></li>)}
          </ol>
          <Button type="button" onClick={() => updateMany({ __intro: "2" })}>Start task 1 <ChevronRight className="h-4 w-4" /></Button>
        </section>
      )}
      {(submitted || (started && intro >= 2)) && <>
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

      {!submitted && (
        <details open className="rounded-md border border-border bg-muted p-4 [&[open]>div]:mt-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-primary">Patient information and case (tap to hide/show)</summary>
          <div className="space-y-2">
            {patientDetails(briefText).map((l, i) => <p key={i} className="text-sm text-foreground">{l}</p>)}
            <p className="border-t border-border pt-2 text-base leading-relaxed text-foreground whitespace-pre-line">{briefText}</p>
          </div>
        </details>
      )}

      <section className="space-y-4 border-t border-border pt-4" aria-label="Station tasks">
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
          const prompted = taskDraft[`${st.key}-prompted`] === "1";
          return current ? (
            <section key={st.key} id={`task-${item.id}-${idx}`} className="space-y-3 rounded-md border-2 border-primary/50 bg-background p-4" aria-label={`Task ${idx + 1}`}>
              <h4 className="text-base font-bold text-primary">{st.label.replace(/^\d+\.\s*/, `Task ${idx + 1}: `)}</h4>
              {st.task && <Points text={st.task} className="text-base text-foreground" />}
              <textarea
                rows={6}
                value={taskDraft[st.key] ?? ""}
                onChange={(e) => updateTask(st.key, e.target.value)}
                placeholder="Write or dictate your response or approach…"
                aria-label={`Task ${idx + 1} response`}
                className="w-full min-h-40 rounded-md border border-input bg-background p-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              />
              <DictateButton onText={(t) => updateTask(st.key, `${taskDraft[st.key] ?? ""} ${t}`.trim())} />
              {(() => { const mats = materialFor(st, idx); const tk = `${st.key}-tab`; const tab = taskDraft[tk] ?? ""; const setTab = (t: string) => updateMany({ [tk]: tab === t ? "" : t, ...(t === "prompt" ? { [`${st.key}-promptShown`]: "1" } : {}), ...(t === "material" ? Object.fromEntries(mats.map((_, mi) => [`${st.key}-mat-${mi}`, "seen"])) : {}) }); return (
                <div className="space-y-2">
                  <div role="tablist" aria-label={`Task ${idx + 1} resources`} className="flex gap-2">
                    <Button type="button" size="sm" role="tab" aria-selected={tab === "prompt"} variant={tab === "prompt" ? "default" : "outline"} onClick={() => setTab("prompt")}>Prompt{prompted ? " •" : ""}</Button>
                    {mats.length > 0 && <Button type="button" size="sm" role="tab" aria-selected={tab === "material"} variant={tab === "material" ? "default" : "outline"} onClick={() => setTab("material")}>Exam Material ({mats.length})</Button>}
                  </div>
                  {tab === "prompt" && (
                    <div role="tabpanel" className="space-y-2 rounded-md border-l-4 border-primary bg-secondary p-3">
                      {st.prompt ? <>
                        <Points text={st.prompt} className="text-sm font-medium text-foreground" />
                        <textarea rows={4} value={taskDraft[`${st.key}-prompt`] ?? ""} onChange={(e) => updateTask(`${st.key}-prompt`, e.target.value)} placeholder="Your follow-up answer or further questions…" aria-label={`Task ${idx + 1} follow-up`} className="w-full min-h-28 rounded-md border border-input bg-background p-3 text-base text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring" />
                      </> : <p className="text-sm text-muted-foreground">No examiner prompt for this task.</p>}
                    </div>
                  )}
                  {tab === "material" && (
                    <div role="tabpanel" className="space-y-2 rounded-md border border-border bg-secondary p-3">
                      {mats.length ? <>
                        {mats.map((m, mi) => <div key={mi}><h4 className="text-sm font-semibold text-foreground">{m.label}</h4><pre className="whitespace-pre-wrap rounded-md bg-background p-3 font-sans text-sm text-foreground">{m.text}</pre></div>)}
                      </> : <p className="text-sm text-muted-foreground">No exam material for this task — ask the examiner or patient if you need more information.</p>}
                    </div>
                  )}
                </div>
              ); })()}
              {prompted && <p role="status" className="text-xs text-muted-foreground">A vital step may be missing — the examiner has a prompt waiting in the Prompt tab.</p>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <Button type="button" size="sm" variant={taskDraft["__prompts"] !== "off" ? "secondary" : "outline"} role="switch" aria-checked={taskDraft["__prompts"] !== "off"} onClick={() => updateMany({ __prompts: taskDraft["__prompts"] !== "off" ? "off" : "on" })}>
                  Examiner prompts: {taskDraft["__prompts"] !== "off" ? "On" : "Off"}
                </Button>
                <div className="ml-auto flex gap-2">
                  {step > 0 && <Button type="button" variant="outline" onClick={() => updateMany({ __step: String(step - 1) })}><ChevronLeft className="h-4 w-4" /> Back</Button>}
                  <Button type="button" onClick={advance}>
                    {step >= steps.length - 1 ? "Submit station" : "Next task"}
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
      </section>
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
              const missed = examiner ? st.checks.filter((c) => !checked.includes(item.checklist.indexOf(c))) : missedForStep(st, ans);
              return (
                <div key={st.key} className="space-y-1 border-t border-border pt-2 first:border-0 first:pt-0">
                  <p className="text-sm font-semibold text-foreground">
                    Task {idx + 1}: {st.label.replace(/^\d+\.\s*/, "")}
                    {st.checks.length > 0 && <span className="ml-2 font-mono text-xs text-muted-foreground">{st.checks.length - missed.length}/{st.checks.length} covered</span>}
                    {taskDraft[`${st.key}-prompted`] === "1" && <span className="ml-2 text-xs text-destructive">prompted</span>}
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
            <p className="text-xs text-muted-foreground">{examiner ? "Ticks below are the examiner’s recorded observations — adjust them before recording the mark." : "Ticks below are pre-filled from words found in your answers — adjust them honestly before recording your mark."}</p>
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
              Marking schedule — {examiner ? "examiner marked" : "auto-marked from your answers"} (tap a row to adjust)
            </span>
            <span className="font-mono text-xs text-foreground">
              Practice {score.passed ? "PASS" : "FAIL"} · {examiner ? "Examiner mark" : "Auto-mark"}: {score.earned}/{score.possible} · {Math.round(score.earned / Math.max(1, score.possible) * 100)}% (target {passThreshold}%)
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


      </>}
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
