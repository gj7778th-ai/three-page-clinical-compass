import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Link2,
  MessageSquarePlus,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { workingTasks, missedTaskPrompt } from "@/lib/stationWorkingPad";
import { EMPTY_PAD_DRAFT, loadPadDraft, scoreStationChecklist } from "@/lib/exam-engine";
import type { AttemptRecord, CceStation, OsceStation, WorkingPadDraft } from "@/lib/exam-types";

type CommonStationProps = {
  itemNumber: number;
  totalCount: number;
  onRecord: (rec: AttemptRecord) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenPairedCase?: (pairedCaseId: string) => void;
};

type StationProps =
  | ({ format: "cce"; item: CceStation } & CommonStationProps)
  | ({ format: "osce"; item: OsceStation } & CommonStationProps);

export function StationPlayer({ format, item, itemNumber, totalCount, onRecord, onPrev, onNext, onOpenPairedCase }: StationProps) {
  const [draft, setDraft] = useState<WorkingPadDraft>({ ...EMPTY_PAD_DRAFT });
  const [revealedPrompts, setRevealedPrompts] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [criticalFlag, setCriticalFlag] = useState(false);
  const [saved, setSaved] = useState(false);
  const [taskDraft, setTaskDraft] = useState<Record<string, string>>({});
  const [nudge, setNudge] = useState<string | null>(null);
  const [prompted, setPrompted] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const fields = workingTasks(item);
  useEffect(() => {
    try { setTaskDraft(JSON.parse(localStorage.getItem(`gp_atlas_task_pad_v1_${item.id}`) ?? "{}")); } catch { setTaskDraft({}); }
    setNudge(null); setPrompted(false); setLeft(null);
  }, [item.id]);
  useEffect(() => {
    if (left === null || left <= 0 || submitted) return;
    const timer = setInterval(() => setLeft((v) => v === null ? null : Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [left, submitted]);
  useEffect(() => { if (left === 0) setSubmitted(true); }, [left]);
  const updateTask = (key: string, value: string) => {
    const next = { ...taskDraft, [key]: value }; setTaskDraft(next);
    try { localStorage.setItem(`gp_atlas_task_pad_v1_${item.id}`, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const submitStation = () => {
    const prompt = missedTaskPrompt(item, Object.values(taskDraft).join(" ") + Object.values(draft).join(" "));
    if (prompt && !prompted) { setNudge(prompt); setPrompted(true); return; }
    setRevealedPrompts(promptTotal); setSubmitted(true);
  };

  useEffect(() => {
    setDraft(loadPadDraft(item.id));
    setRevealedPrompts(0);
    setSubmitted(false);
    setChecked([]);
    setCriticalFlag(false);
    setSaved(false);
  }, [item.id, format]);

  const toggleCheck = (idx: number) => {
    setSaved(false);
    setChecked((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const passThreshold = item.passThreshold ?? 65;
  const score = scoreStationChecklist(item.checklist, checked, criticalFlag, passThreshold);

  const handleSaveSelfMark = () => {
    setSaved(true);
    onRecord({
      id: item.id,
      format,
      earned: score.earned,
      possible: score.possible,
      criticalError: criticalFlag,
      completedAt: new Date().toISOString(),
    });
  };

  const briefText = format === "cce" ? item.brief : item.scenario;
  const prompts = format === "cce" ? item.patientPrompts : item.actorPrompts;
  const tasks = format === "cce" ? item.candidateTasks : item.candidateTask ? [item.candidateTask] : [];
  const cceModeLabel = format === "cce" ? (item.mode === "discussion" ? "Case-Based Discussion" : "Clinical Encounter") : null;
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
            {format === "osce" && item.timing ? ` · ${item.timing}` : ""}
            {format === "cce" && item.durationMinutes ? ` · ${item.durationMinutes} min case discussion` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="outline" onClick={() => setLeft((item.durationMinutes ?? 10) * 60)} disabled={left !== null || submitted}>Start timer</Button>
          {left !== null && <span role="timer" className="font-mono text-primary">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}
          <Button variant="outline" type="button" onClick={onPrev} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <Button variant="outline" type="button" onClick={onNext} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      <div className="rounded-md bg-muted p-4 border border-border space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Patient Scenario</h3>
        <p className="text-base leading-relaxed text-foreground whitespace-pre-line">{briefText}</p>
        {format === "osce" && item.patientOpening && (
          <p className="text-sm italic text-muted-foreground border-l-2 border-primary pl-3">
            Simulated patient opening: “{item.patientOpening}”
          </p>
        )}
      </div>

      {"illustration" in item && item.illustration && (
        <figure className="rounded-md border border-border bg-background p-3 max-w-md">
          <img src={item.illustration.src} alt={submitted ? item.title : `Station ${itemNumber} image`} className="w-full rounded object-contain max-h-64" />
          <figcaption className="mt-2 text-xs text-muted-foreground">{item.illustration.caption}</figcaption>
        </figure>
      )}

      {tasks.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Candidate Tasks
          </h3>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-foreground">
            {tasks.map((t, idx) => (
              <li key={idx} className="leading-relaxed">
                {t}
              </li>
            ))}
          </ol>
        </div>
      )}

      <section className="space-y-3 border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
            Candidate Working Pad (Open-Ended)
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Save className="h-3.5 w-3.5" />
            {Object.keys(taskDraft).length ? "Auto-saved in browser" : "Saves automatically as you type"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <label key={f.key} className="block space-y-1">
              <span className="text-xs font-medium text-foreground">{f.label}</span>
              {f.task && <p className="text-sm text-muted-foreground whitespace-pre-line">{f.task}</p>}
              <textarea
                rows={4}
                value={taskDraft[f.key] ?? ""}
                disabled={submitted}
                onChange={(e) => updateTask(f.key, e.target.value)}
                placeholder="Your answer or approach plan…"
                aria-label={f.label}
                className="w-full min-h-36 rounded-md border border-input bg-background p-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          ))}
        </div>
      </section>

      {promptTotal > 0 && (
        <section className="space-y-2.5 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {item.stages ? "Progressive Examiner Stages" : "Examiner / Patient Prompts"} ({Math.min(revealedPrompts, promptTotal)} of {promptTotal} revealed)
            </h3>
            {revealedPrompts < promptTotal && (
              <Button variant="outline"
                type="button"
                onClick={() => setRevealedPrompts((n) => Math.min(promptTotal, n + 1))}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-secondary/60 px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-secondary cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                {item.stages
                  ? revealedPrompts === 0
                    ? "Reveal First Stage"
                    : `Reveal Stage ${revealedPrompts + 1}`
                  : revealedPrompts === 0
                    ? "Reveal First Prompt"
                    : `Reveal Prompt ${revealedPrompts + 1}`}
              </Button>
            )}
          </div>
          {item.stages ? (
            <div className="space-y-3">
              {item.stages.slice(0, revealedPrompts).map((stage, index) => (
                <section key={stage.id} className="rounded-md border border-border bg-muted p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-foreground">Stage {index + 1}: {stage.title}</h4>
                    {stage.maximumMarks !== undefined && (
                      <span className="font-mono text-xs text-muted-foreground">Up to {stage.maximumMarks} marks</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground">{stage.question}</p>
                  {stage.disclosure && (
                    <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                      <span className="font-medium text-foreground">Findings disclosed: </span>{stage.disclosure}
                    </p>
                  )}
                  {stage.prompt && (
                    <p className="border-l-2 border-primary pl-3 text-sm italic text-muted-foreground">Conditional prompt: {stage.prompt}</p>
                  )}
                </section>
              ))}
            </div>
          ) : revealedPrompts > 0 ? (
            <ol className="list-decimal list-inside space-y-1.5 rounded-md border border-border bg-muted p-3.5 text-sm text-foreground">
              {prompts.slice(0, revealedPrompts).map((prompt, index) => (
                <li key={index} className="leading-relaxed">{prompt}</li>
              ))}
            </ol>
          ) : null}
        </section>
      )}

      {nudge && !submitted && <p role="status" className="border-l-4 border-primary bg-secondary p-3">{nudge}</p>}
      {!submitted ? (
        <div className="border-t border-border pt-4 flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline"
            type="button"
            onClick={submitStation}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95 cursor-pointer"
          >
            {prompted ? "Submit final station & reveal marking" : "Submit Station & Reveal Marking Schedule"}
          </Button>
          <span className="text-xs text-muted-foreground">
            Specialty, model answer and examiner rubric appear after submitting
          </span>
        </div>
      ) : (
        <div className="space-y-4 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Detailed Examiner Self-Marking Schedule
            </span>
            <span className="font-mono text-xs text-foreground">
              Practice {score.passed ? "PASS" : "FAIL"} · Self-mark: {score.earned}/{score.possible} · {Math.round(score.earned / Math.max(1, score.possible) * 100)}% (target {passThreshold}%)
            </span>
          </div>

          {item.criticalErrors && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                <div className="space-y-0.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-destructive">
                    Critical Safety Errors (Automatic Fail Gate)
                  </h3>
                  <p className="text-sm text-foreground">{item.criticalErrors}</p>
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
              {item.stages ? "Stage-Based Competency Rubric" : "4-Domain Competency Rubric"}
            </h3>
            <div className="space-y-4">
              {checklistGroups.map((group) => (
                <section key={group} className="space-y-2">
                  {item.stages && <h4 className="border-b border-border pb-1 text-xs font-semibold text-primary">{group}</h4>}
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
                            <span className="font-medium text-foreground">{c.criterion}</span>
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
