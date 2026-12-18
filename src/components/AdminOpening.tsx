import type { Presentation } from "@/lib/presentations";
import { patientWords } from "@/lib/sheetHeader";
import { SheetBanner } from "@/components/SheetBanner";
import { adminKind, type AdminKind } from "@/lib/nonClinical";

/** Owner 15 Dec 2026: non-clinical sheets get a top block adapted to the scenario (no ABCDE, no well/unwell triage). */
const FOCUS: Record<AdminKind, { type: string; rows: [string, string][]; alert?: string }> = {
  certificate: { type: "Certificate or letter request", rows: [["What is requested", "Which document, for whom, for what period or purpose"], ["Evidence needed", "Your own findings and records; only certify what you can verify"], ["Outcome", "Issue, modify or decline, and explain why"]] },
  forms: { type: "Form, report or claim", rows: [["Who it is for", "Agency or third party, and their exact questions"], ["Evidence needed", "Diagnoses, function, treatment and prognosis from your records"], ["Consent", "Written consent to release information"]] },
  complaint: { type: "Complaint or difficult request", rows: [["What the person wants", "The request, concern or expectation in their words"], ["Boundaries", "What is safe, legal and clinically justified"], ["Outcome", "Agree, offer alternatives or decline; document and follow practice policy"]] },
  ethical: { type: "Ethical or medicolegal dilemma", rows: [["The dilemma", "Which duties or principles conflict"], ["Framework", "Autonomy, beneficence, non-maleficence, justice; law and AHPRA/RACGP standards"], ["Support", "Defence organisation, colleagues, ethics advice"]] },
  planning: { type: "Future care planning", rows: [["Decision-maker", "Capacity now; substitute decision-maker if needed"], ["Values and wishes", "Goals of care, treatments wanted or refused"], ["Documents", "Advance care directive, power of attorney, state forms"]] },
  work: { type: "Work and fitness assessment", rows: [["Job demands", "Duties, hours, safety-critical tasks"], ["Function", "What the person can and cannot do now"], ["Outcome", "Fit, fit with restrictions, unfit; review date"]] },
  safeguarding: { type: "Safeguarding concern", alert: "Safety first: is anyone in immediate danger? Call 000 or police if so.", rows: [["Who is at risk", "Patient, children or other dependants"], ["Duties", "Mandatory reporting and information-sharing laws in your state"], ["Support", "Safety plan, services, documentation"]] },
};

export function AdminOpening({ p, kind }: { p: Presentation; kind?: AdminKind | null }) {
  const raw = (p.presentation ?? "") as string;
  const f = FOCUS[kind ?? adminKind(p.number, raw) ?? "ethical"];
  return (
    <div className="mx-auto mb-[1.5mm] w-full max-w-5xl">
      <SheetBanner level="p" eyebrow="GP ATLAS · THREE PAGE CLINICAL COMPASS · NON-CLINICAL CONSULTATION" title={f.type} quote={patientWords(raw)}>
        {f.alert && <span className="sheet-banner-alert"><b>{f.alert}</b></span>}
        {f.rows.map(([k, v]) => <span key={k}><b>{k}:</b> {v}</span>)}
      </SheetBanner>
    </div>
  );
}
