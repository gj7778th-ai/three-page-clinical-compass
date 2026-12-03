import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clinicalQuickLook, isMentalHealth, mentalHealthQuickLook, stepwiseQuickLook } from "@/lib/quickLook";
import type { AdminKind } from "@/lib/nonClinical";

const TONE: Record<string, string> = {
  blue: "border-blue-600", teal: "border-teal-600", purple: "border-purple-600",
  red: "border-red-600", green: "border-green-700", orange: "border-orange-600",
};

export function QuickLookCard({ p, kind, title, num }: { p: Record<string, unknown>; kind: AdminKind | null; title: string; num: number }) {
  const [open, setOpen] = useState(false);
  const review = typeof p["review"] === "string" ? (p["review"] as string) : "";
  const steps = kind ? stepwiseQuickLook(kind) : null;
  const mh = !kind && isMentalHealth(num, title);
  const rows = kind ? [] : mh ? mentalHealthQuickLook(p) : clinicalQuickLook(p);
  return (
    <>
      <button onClick={() => setOpen(true)} className="rounded bg-white/15 px-3 py-1 font-semibold">⚡ Quick look</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Quick look: {title}</DialogTitle>{mh && <p className="text-xs text-muted-foreground">Mental-health format</p>}</DialogHeader>
          {review && <p className="rounded bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">{review}</p>}
          {steps ? (
            <section>
              <h3 className="font-bold">Stepwise approach{steps.label ? ` — ${steps.label}` : ""}</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                {steps.steps.map((s) => <li key={s.title}><b>{s.title}.</b> {s.first}</li>)}
              </ol>
            </section>
          ) : rows.length ? rows.map((r) => (
            <section key={r.title} className={`border-l-4 pl-3 ${TONE[r.tone] ?? ""}`}>
              <h3 className="font-bold">{r.title}</h3>
              <ul className="mt-1 list-disc pl-5 text-sm">{r.items.map((i, k) => <li key={k}>{i}</li>)}</ul>
            </section>
          )) : <p className="text-sm">No summary available for this sheet yet.</p>}
        </DialogContent>
      </Dialog>
    </>
  );
}
