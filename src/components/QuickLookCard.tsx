import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { onePageSummary, clinicalQuickLook, isMentalHealth, mentalHealthQuickLook, stepwiseQuickLook } from "@/lib/quickLook";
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
  const allRows = kind ? [] : mh ? mentalHealthQuickLook(p) : clinicalQuickLook(p);
  const one = onePageSummary(p);
  const table = !kind && !mh && (one.causes.common.length + one.causes.rare.length + one.causes.veryRare.length) > 0;
  const rows = table ? allRows.filter((r) => r.title !== "Common causes" && r.title !== "Rarer causes") : allRows;
  const maxN = Math.max(one.causes.common.length, one.causes.rare.length, one.causes.veryRare.length);
  return (
    <>
      <button onClick={() => setOpen(true)} className="rounded bg-white/15 px-3 py-1 font-semibold">⚡ One-page summary</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Quick look: {title}</DialogTitle>{mh && <p className="text-xs text-muted-foreground">Mental-health format</p>}</DialogHeader>
          {one.wording.length > 0 && <p className="rounded bg-muted px-3 py-2 text-sm italic">{one.wording.map((w, i) => <span key={i} className="block">{i === 0 ? `“${w}”` : w}</span>)}</p>}
          {review && <p className="rounded bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">{review}</p>}
          {steps ? (
            <section>
              <h3 className="font-bold">Stepwise approach{steps.label ? ` — ${steps.label}` : ""}</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                {steps.steps.map((s) => <li key={s.title}><b>{s.title}.</b> {s.first}</li>)}
              </ol>
            </section>
          ) : rows.length || table ? <>{rows.filter((r) => r.title === "Key questions to ask").map((r) => (
            <section key={r.title} className={`border-l-4 pl-3 ${TONE[r.tone] ?? ""}`}>
              <h3 className="font-bold">{r.title}</h3>
              <ul className="mt-1 list-disc pl-5 text-sm">{r.items.map((i, k) => <li key={k}>{i}</li>)}</ul>
            </section>
          ))}{table && (
            <section className="border-l-4 border-blue-600 pl-3">
              <h3 className="font-bold">Differential diagnosis</h3>
              <div className="mt-1 overflow-x-auto"><table className="w-full border-collapse text-sm">
                <thead><tr className="bg-muted text-left"><th className="border p-1">Common</th><th className="border p-1">Rare</th><th className="border p-1">Very rare</th></tr></thead>
                <tbody>{Array.from({ length: maxN }, (_, i) => <tr key={i}>{[one.causes.common, one.causes.rare, one.causes.veryRare].map((c, j) => <td key={j} className="border p-1 align-top">{c[i] ?? ""}</td>)}</tr>)}</tbody>
              </table></div>
            </section>)}{rows.filter((r) => r.title !== "Key questions to ask").map((r) => (
            <section key={r.title} className={`border-l-4 pl-3 ${TONE[r.tone] ?? ""}`}>
              <h3 className="font-bold">{r.title}</h3>
              <ul className="mt-1 list-disc pl-5 text-sm">{r.items.map((i, k) => <li key={k}>{i}</li>)}</ul>
            </section>
          ))}</> : <p className="text-sm">No summary available for this sheet yet.</p>}
          {one.tips.length > 0 && (
            <section className="border-l-4 border-emerald-700 pl-3">
              <h3 className="font-bold">{kind ? "Important tips and management advice" : "Management and disposal tips"}</h3>
              <ul className="mt-1 list-disc pl-5 text-sm">{one.tips.map((t, k) => <li key={k}>{t}</li>)}</ul>
            </section>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
