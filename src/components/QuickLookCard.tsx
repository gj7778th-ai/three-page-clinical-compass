import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { onePageSummary, clinicalQuickLook, isMentalHealth, mentalHealthQuickLook, stepwiseQuickLook } from "@/lib/quickLook";
import type { AdminKind } from "@/lib/nonClinical";
import { TEST_TERMS } from "@/lib/highlight";
import { Button } from "@/components/ui/button";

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
  const medicines = (Array.isArray(p["medications"]) ? p["medications"] : []).flatMap((m: unknown) => {
    if (!m || typeof m !== "object") return [];
    const drug = (m as Record<string, unknown>)["drug"];
    return typeof drug === "string" ? [drug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")] : [];
  });
  const terms = new RegExp(`\\b(${[...TEST_TERMS, ...medicines, "physio(?:therapy)?", "paracetamol", "surgery", "refer(?:ral)?", "safety[- ]net", "follow[- ]up", "monitor(?:ing)?", "reassur(?:ance|e)", "counsell?ing", "treatment", "management", "screening"].join("|")})\\b`, "gi");
  const marked = (text: string) => text.split(terms).map((part, i) => i % 2 ? <span key={i} className="ql-kw">{part}</span> : part);
  const Sec = ({ title: t, tone, items, wide }: { title: string; tone: string; items: string[]; wide?: boolean }) => (
    <section className={`ql-sec ${tone}${wide ? " md:col-span-2" : ""}`}>
      <h3>{t}</h3>
      <div className="ql-body"><ul>{items.map((i, k) => <li key={k}>{marked(i)}</li>)}</ul></div>
    </section>
  );
  const keyQ = rows.filter((r) => r.title === "Key questions to ask");
  const rest = rows.filter((r) => r.title !== "Key questions to ask");
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>⚡ One-page summary</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="quick-look max-h-[88vh] max-w-4xl overflow-y-auto">
          <DialogHeader><DialogTitle className="ql-title">{title}</DialogTitle><p className="text-xs text-muted-foreground">One-page summary{mh ? " · mental-health format" : ""}</p></DialogHeader>
          {one.wording.length > 0 && <p className="summary-opening rounded-lg px-3 py-2 text-base font-semibold italic">{one.wording.map((w, i) => <span key={i} className="block">{i === 0 ? `“${w}”` : w}</span>)}</p>}
          {review && <p className="rounded bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">{review}</p>}
          <div className="grid gap-2 md:grid-cols-2">
          {steps ? (
            <section className="ql-sec teal md:col-span-2">
              <h3>Stepwise approach{steps.label ? ` — ${steps.label}` : ""}</h3>
              <div className="ql-body"><ol className="list-decimal space-y-1 pl-5">
                {steps.steps.map((s) => <li key={s.title} className="!pl-0 before:!hidden"><b>{s.title}.</b> {marked(s.first)}</li>)}
              </ol></div>
            </section>
          ) : rows.length || table ? <>
            {keyQ.map((r) => <Sec key={r.title} title={r.title} tone={r.tone} items={r.items} wide />)}
            {table && (
              <section className="ql-sec blue md:col-span-2">
                <h3>Differential diagnosis</h3>
                <div className="overflow-x-auto"><table className="ql-ddx w-full border-collapse">
                  <thead><tr><th className="c1">Common</th><th className="c2">Rare</th><th className="c3">Very rare</th></tr></thead>
                  <tbody>{Array.from({ length: maxN }, (_, i) => <tr key={i}>{[one.causes.common, one.causes.rare, one.causes.veryRare].map((c, j) => <td key={j}>{c[i] ?? ""}</td>)}</tr>)}</tbody>
                </table></div>
              </section>)}
            {rest.map((r, i) => <Sec key={r.title} title={r.title} tone={r.tone} items={r.items} wide={rest.length % 2 === 1 && i === rest.length - 1} />)}
          </> : <p className="text-sm">No summary available for this sheet yet.</p>}
          {one.tips.length > 0 && <Sec title={kind ? "Important tips and management advice" : "Management and disposal tips"} tone="green" items={one.tips} wide />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
