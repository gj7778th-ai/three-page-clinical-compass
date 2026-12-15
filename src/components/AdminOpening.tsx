import type { Presentation } from "@/lib/presentations";
import { patientWords } from "@/lib/sheetHeader";
import { adminKind, type AdminKind } from "@/lib/nonClinical";
import { classifyPresentation, CATEGORY_LABELS, presentationModules } from "@/lib/presentationClassification";
import { presentationChapters } from "@/lib/chapters";
const chapterOf = new Map(presentationChapters.flatMap(c => c.items.map(i => [i.n,c.name] as const)));

/** Owner 15 Dec 2026: non-clinical sheets get a top block adapted to the scenario (no ABCDE, no well/unwell triage). */
const FOCUS: Record<AdminKind, { type: string; rows: [string, string][]; alert?: string }> = {
  certificate: { type: "Certificate or letter request", rows: [["What is requested", "Which document, for whom, for what period or purpose"], ["Evidence needed", "Your own findings and records; only certify what you can verify"], ["Outcome", "Issue, modify or decline, and explain why"]] },
  forms: { type: "Form, report or claim", rows: [["Who it is for", "Agency or third party, and their exact questions"], ["Evidence needed", "Diagnoses, function, treatment and prognosis from your records"], ["Consent", "Check identity, authority and lawful basis for disclosure; obtain specific consent where required and share only necessary information."]] },
  complaint: { type: "Complaint or difficult request", rows: [["What the person wants", "The request, concern or expectation in their words"], ["Boundaries", "What is safe, legal and clinically justified"], ["Outcome", "Agree, offer alternatives or decline; document and follow practice policy"]] },
  ethical: { type: "Ethical or medicolegal dilemma", rows: [["The dilemma", "Which duties or principles conflict"], ["Framework", "Autonomy, beneficence, non-maleficence, justice; law and AHPRA/RACGP standards"], ["Support", "Defence organisation, colleagues, ethics advice"]] },
  planning: { type: "Future care planning", rows: [["Decision-maker", "Capacity now; substitute decision-maker if needed"], ["Values and wishes", "Goals of care, treatments wanted or refused"], ["Documents", "Advance care directive, power of attorney, state forms"]] },
  work: { type: "Work and fitness assessment", rows: [["Job demands", "Duties, hours, safety-critical tasks"], ["Function", "What the person can and cannot do now"], ["Outcome", "Fit, fit with restrictions, unfit; review date"]] },
  safeguarding: { type: "Safeguarding concern", alert: "Safety first: is anyone in immediate danger? Call 000 or police if so.", rows: [["Who is at risk", "Patient, children or other dependants"], ["Duties", "Mandatory reporting and information-sharing laws in your state"], ["Support", "Safety plan, services, documentation"]] },
};

export function AdminOpening({ p, kind }: { p: Presentation; kind?: AdminKind | null }) {
  const raw = (p.presentation ?? "") as string;
  const category = classifyPresentation(p);
  const modules = presentationModules(p);
  const selected = kind ?? adminKind(p.number, raw) ?? "ethical";
  const f = FOCUS[selected];
  return (
    <section className="sec blue mx-auto mb-[1.5mm] w-full max-w-5xl" aria-label="Presentation">
      <div className="grid gap-[0.8mm] p-[2mm]">
        <p className="text-[12pt] font-bold text-sec-purple">“{patientWords(raw)}”</p>
        <p><b className="text-navy">Consultation:</b> {p.shortTitle || f.type}</p>
        <p><b className="text-navy">System / domain:</b> {chapterOf.get(p.number) ?? "General practice"} · <b>Type {category} — {CATEGORY_LABELS[category]}</b></p>
        <p><b className="text-navy">Visit type:</b> {f.type}</p>
        {p.subtitle?.trim() && <p><b className="text-navy">Opening information:</b> {p.subtitle}</p>}
        <p><b className="text-navy">Key objective:</b> {p.objectives?.[0] || "Clarify the request, determine the appropriate professional response and agree the next step."}</p>
        <p><b className="text-navy">First decision — what does the person need?</b> Clarify the purpose, who is involved, consent and authority, urgency and the expected outcome.</p>
        <p><b className="text-navy">Assessment pathway:</b> {category === "B" || modules.includes("clinical") ? "Use only clinically indicated history, examination or investigations; escalate urgent clinical or safeguarding concerns." : "Proceed with the relevant professional, ethical, administrative or counselling assessment. No routine physical examination, pathology, disease differential or prescribing unless a separate clinical need is identified."}</p>
        {f.alert && <p className="tight"><b className="text-sec-red">{f.alert}</b></p>}
        {f.rows.map(([k, v]) => <p key={k} className="tight"><b className="text-navy">{k}:</b> {v}</p>)}
      </div>
    </section>
  );
}
