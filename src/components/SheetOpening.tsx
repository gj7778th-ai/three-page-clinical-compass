import type { Presentation } from "@/lib/presentations";
import { visitType, VISIT_LABEL } from "@/lib/sheetHeader";
import { PresentationBanner } from "./PresentationBanner";
import { consultTemplate, TEMPLATE_LABEL } from "@/lib/nonClinical";

/** Owner top-of-sheet template (14 Dec 2026): patient's words, clinical title, system, visit type, other wordings, triage, red flags. */
export function SheetOpening({ p, triage }: { p: Presentation; triage: boolean }) {
  const raw = (p.presentation ?? (p as any).title ?? "") as string;
  const v = visitType(raw);
  const nm = ((p as any).notToBeMissed as { condition: string }[] | undefined)?.map((x) => x.condition).slice(0, 5) ?? [];
  return (
    <div className="mb-[1.5mm]" aria-label="Presentation">
      <PresentationBanner p={p} visit={`${VISIT_LABEL[v]} · ${TEMPLATE_LABEL[consultTemplate(p.number, raw)]}`}>
        <span><b>Setting:</b> General practice · urgent care · telehealth</span>
        {triage && <span className="basis-full"><b>First decision – well or unwell?</b> Unwell / unstable → ABCDE, immediate management, escalate (Step 1B). Well / stable → focused assessment (Step 1A → Step 2A).</span>}
        {nm.length > 0 && <span className="basis-full"><b>Red flags / not to miss:</b> {nm.join(" · ")}</span>}
      </PresentationBanner>
    </div>
  );
}
