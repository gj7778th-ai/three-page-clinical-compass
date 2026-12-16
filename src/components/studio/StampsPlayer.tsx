import { useEffect, useState } from "react";
import { PictureBanner } from "@/components/PictureBanner";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, MapPin, XCircle } from "lucide-react";
import { scoreStampsParts } from "@/lib/exam-engine";
import type { AttemptRecord, StampsStation } from "@/lib/exam-types";

interface StampsPlayerProps {
  item: StampsStation;
  itemNumber: number;
  totalCount: number;
  onRecord: (rec: AttemptRecord) => void;
  onPrev: () => void;
  onNext: () => void;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function StampsPlayer({ item, itemNumber, totalCount, onRecord, onPrev, onNext }: StampsPlayerProps) {
  const parts = item.parts ?? [];
  const [activePart, setActivePart] = useState(0);
  const [selections, setSelections] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setActivePart(0);
    setSelections({});
    setSubmitted(false);
  }, [item.id]);

  const answeredCount = Object.keys(selections).length;
  const score = submitted ? scoreStampsParts(parts, selections, item.passThreshold ?? 65) : null;
  const currentPart = parts[activePart];

  const handleSubmit = () => {
    if (submitted || parts.length === 0) return;
    setSubmitted(true);
    const res = scoreStampsParts(parts, selections, item.passThreshold ?? 65);
    onRecord({
      id: item.id,
      format: "stamps",
      earned: res.earned,
      possible: res.possible,
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <article className="clinical-panel p-5 sm:p-6 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
              #{itemNumber} · {item.id}
            </span>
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
          <p className="text-xs text-muted-foreground">Aligned: {item.exams.join(" · ")} · {parts.length} sequential parts</p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="outline" type="button" onClick={onPrev} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <Button variant="outline" type="button" onClick={onNext} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer">
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      <div className="rounded-md bg-muted p-4 border border-border space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Rural Scenario</h3>
        <p className="text-base leading-relaxed text-foreground whitespace-pre-line">{item.scenario}</p>
        {item.ruralContext && (
          <div className="flex items-start gap-2 rounded bg-background p-2.5 text-xs text-muted-foreground border border-border">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
            <span>{item.ruralContext}</span>
          </div>
        )}
      </div>

      {item.illustration && (
        <figure className="rounded-md border border-border bg-background p-3 max-w-md">
          <PictureBanner title={item.title} hideTitle={!submitted} /><img src={item.illustration.src} alt={submitted ? item.title : `Station ${itemNumber} image`} className="w-full rounded object-contain max-h-64" />
          <figcaption className="mt-2 text-xs text-muted-foreground">{item.illustration.caption}</figcaption>
        </figure>
      )}

      {!submitted && currentPart && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="StAMPS sequential parts">
            {parts.map((p, idx) => {
              const isCurrent = idx === activePart;
              const isAnswered = selections[idx] !== undefined;
              return (
                <Button variant="outline"
                  key={p.partNumber}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setActivePart(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    isCurrent
                      ? "border-primary bg-primary text-primary-foreground"
                      : isAnswered
                        ? "border-sec-green/50 bg-sec-green/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <span>Part {p.partNumber}</span>
                  {isAnswered && <CheckCircle2 className="h-3 w-3" />}
                </Button>
              );
            })}
          </div>

          <div className="space-y-3 rounded-md border border-border bg-background p-4">
            <p className="text-xs font-mono uppercase tracking-wider text-primary">
              Part {currentPart.partNumber} of {parts.length}
            </p>
            <p className="font-medium text-foreground">{currentPart.prompt}</p>
            <div className="space-y-2">
              {currentPart.options.map((opt, optIdx) => {
                const selected = selections[activePart] === optIdx;
                return (
                  <Button variant="outline"
                    key={optIdx}
                    type="button"
                    onClick={() => setSelections((prev) => ({ ...prev, [activePart]: optIdx }))}
                    className={`w-full text-left rounded-md border p-3 transition-colors cursor-pointer ${
                      selected ? "border-primary bg-secondary/70" : "border-border bg-card hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-semibold mt-0.5 px-1.5 py-0.5 rounded bg-muted text-foreground">
                        {LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="text-sm text-foreground">{opt}</span>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            <div className="flex items-center gap-2">
              <Button variant="outline"
                type="button"
                disabled={activePart === 0}
                onClick={() => setActivePart((p) => Math.max(0, p - 1))}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Previous Part
              </Button>
              {activePart < parts.length - 1 && (
                <Button variant="outline"
                  type="button"
                  onClick={() => setActivePart((p) => Math.min(parts.length - 1, p + 1))}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted cursor-pointer"
                >
                  Next Part →
                </Button>
              )}
            </div>

            <Button variant="outline"
              type="button"
              disabled={answeredCount === 0}
              onClick={handleSubmit}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Submit All Parts ({answeredCount}/{parts.length})
            </Button>
          </div>
        </div>
      )}

      {submitted && score && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted px-4 py-3">
            <span className="font-mono text-sm font-semibold text-foreground">
              StAMPS Score: {score.earned}/{score.possible} parts ({score.passed ? "Pass threshold met" : "Below pass threshold"})
            </span>
            <Button variant="outline"
              type="button"
              onClick={onNext}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95 cursor-pointer"
            >
              Next Station →
            </Button>
          </div>

          <div className="space-y-3">
            {parts.map((part, idx) => {
              const chosen = selections[idx];
              const correct = chosen === part.correctIndex;
              return (
                <div key={part.partNumber} className="rounded-md border border-border bg-background p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      <span className="font-mono text-xs text-primary mr-2">Part {part.partNumber}</span>
                      {part.prompt}
                    </p>
                    {correct ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-sec-green" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your choice: {chosen !== undefined ? `${LETTERS[chosen]}. ${part.options[chosen]}` : "Not answered"}
                  </p>
                  <p className="text-xs font-medium text-foreground">
                    Best rural action: {LETTERS[part.correctIndex]}. {part.options[part.correctIndex]}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-2">
                    {part.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          {item.criticalErrors && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-destructive">Critical Safety Errors</h3>
                <p className="text-sm text-foreground">{item.criticalErrors}</p>
              </div>
            </div>
          )}

          {item.modelAnswer && (
            <div className="rounded-md border border-border bg-muted p-4 space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Examiner Model Answer</h3>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{item.modelAnswer}</p>
            </div>
          )}

          {(item.references?.length || item.reviewNote) && (
            <details className="rounded-md border border-border bg-background p-3 text-xs">
              <summary className="cursor-pointer font-medium text-foreground">References & educational review note</summary>
              {item.references && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  {item.references.map((reference) => (
                    <li key={reference}>{/^https:\/\//i.test(reference) ? <a href={reference} target="_blank" rel="noopener noreferrer" className="break-all underline">{reference}</a> : reference}</li>
                  ))}
                </ul>
              )}
              {item.reviewNote && <p className="mt-2 leading-relaxed text-muted-foreground">{item.reviewNote}</p>}
            </details>
          )}
        </div>
      )}
    </article>
  );
}