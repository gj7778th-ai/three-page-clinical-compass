import type { Presentation } from "@/lib/presentations";
import { complaintOf, otherWordings, patientWords, visitType, VISIT_LABEL } from "@/lib/sheetHeader";
import { classifyPresentation, CATEGORY_LABELS } from "@/lib/presentationClassification";
import { presentationChapters } from "@/lib/chapters";

const chapterOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, c.name] as const)));

/** Owner top-of-sheet template (14 Dec 2026): patient's words, clinical title, system, visit type, other wordings, triage, red flags. */
export function SheetOpening({ p, triage }: { p: Presentation; triage: boolean }) {
  const raw = (p.presentation ?? (p as any).title ?? "") as string;
  const v = visitType(raw);
  const title = ((p as any).shortTitle as string | undefined) || complaintOf(raw);
  const category = classifyPresentation(p);
  const nm = ((p as any).notToBeMissed as { condition: string }[] | undefined)?.map((x) => x.condition).slice(0, 5) ?? [];
  return (
    <section className="sec blue mb-[1.5mm]" aria-label="Presentation">
      <div className="grid gap-[0.8mm] p-[2mm]">
        <p className="text-[12pt] font-bold text-sec-purple">“{patientWords(raw)}”</p>
        <p><b className="text-navy">Clinical presentation:</b> {title}</p>
        <p className="flex flex-wrap gap-x-[4mm]">
          <span><b className="text-navy">System:</b> {chapterOf.get(p.number) ?? "General practice"}</span>
          <span><b className="text-navy">Visit type:</b> {VISIT_LABEL[v]} · Type {category} — {CATEGORY_LABELS[category]}</span>
          <span><b className="text-navy">Setting:</b> General practice / urgent care / telehealth</span>
        </p>
        <p><b className="text-navy">Patients may also say:</b> {otherWordings(raw).map((w) => `“${w}”`).join(" · ")}</p>
        {p.subtitle?.trim() && <p><b className="text-navy">Opening clinical information:</b> {p.subtitle}</p>}
        {triage && <p><b className="text-navy">First decision – well or unwell?</b> <span className="text-sec-red font-semibold">Unwell / unstable → ABCDE, immediate management, escalate (Step 1B).</span> <span className="text-sec-green font-semibold">Well / stable → check time-critical red flags even if apparently well; urgent pathway if indicated, otherwise Step 1A → Step 2.</span></p>}
        {!triage && <p><b className="text-navy">First decision:</b> Clarify the clinical concern, function and any urgent safety issue; use focused history and assessment.</p>}
        {nm.length > 0 && <p className="tight"><b className="text-sec-red">Red flags / not to miss:</b> {nm.join(" · ")}</p>}
      </div>
    </section>
  );
}
