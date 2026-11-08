import type { Presentation } from "@/lib/presentations";
import { isNonClinical } from "@/lib/nonClinical";

const CASCADE = ["Immediate safety", "Clinical assessment", "Patient perspective (ICE)", "Background & comorbidities", "Opportunistic prevention", "Management & shared decisions", "Safety-netting & continuity"];
const CHECK = [
  "Excluded immediate danger and red flags?", "Clarified agenda, ideas, concerns, expectations?", "Discriminating history and exam done?",
  "Common, serious and easily missed causes considered?", "Investigations necessary and evidence-based?", "Comorbidities, medicines, psychosocial considered?",
  "Prevention, screening, immunisation relevant?", "Shared plan agreed and understood (teach-back)?", "Safety-net, follow-up and results plan clear?", "Documented decisions, certificates, legal duties?",
];

export function ConsultDomains({ p }: { p: Presentation }) {
  const nc = isNonClinical(p.number, p.presentation);
  const first = (a?: string[]) => a?.slice(0, 2).join("; ");
  const ref = p.referral?.slice(0, 2).map((r) => `${r.specialist} – ${r.when}`).join("; ");
  const g = p.gpDomains;
  const gd = ([["Health checks", g?.healthChecks], ["Care plan", g?.carePlan], ["Immunisation", g?.immunisations], ["Screening", g?.screening], ["Population health & recall", g?.populationHealth], ["Depression screening", g?.depressionScreening]] as [string, string[] | undefined][])
    .filter(([, v]) => v?.length).map(([k, v]) => [k, v!.join("; ")] as [string, string]);
  const groups: [string, [string, string][]][] = [
    ["A. Clinical assessment", nc ? [] : [["Triage", "Well vs unwell, ABCDE, vitals"], ["Discriminating history & red flags", "See page 1 questions and masquerades"], ["Exam, ddx, tests", "Positive and negative findings; probability-ranked ddx; tests that change management"], ["Diagnostic uncertainty", "Working diagnosis, observe, re-examine, escalate"]]],
    ["B. Patient-centred care", [["ICE", "“What do you think is causing this? What worries you? What were you hoping for today?”"], ["Shared decision-making", "Options, benefits, risks, preferences; teach-back"], ["Psychosocial & mental health", "Work, family, finances, mood, substances; suicide risk if indicated"], ["Cultural safety", "Interpreter, health literacy, Aboriginal and Torres Strait Islander health worker"]]],
    ["C. Prevention & long-term", nc ? [] : gd.length ? gd : [["Opportunistic prevention", "Smoking, alcohol, activity, weight, CVD/diabetes risk"], ["Screening & immunisation", "Red Book age-based screening; check AIR"], ["Chronic disease & polypharmacy", "Care plan (GPMP/TCA), deprescribe, function"]]],
    ["D. Safety, ethics, legal", [["Prescribing safety", "Allergies, interactions, renal dose, monitoring"], ["Consent, capacity, confidentiality", "Decision-specific capacity; privacy"], ["Safeguarding", "Family violence, child or elder abuse"], ["Medicolegal", "Certificates, notifications, fitness to drive (Austroads)"]]],
    ["E. Coordination & continuity", [["Referral", ref || "Specialist, allied health, community services as indicated"], ["Follow-up & results", first(p.followUp) || "Review date, pending results, recall"], ["Safety-netting", first(p.safetyNet) || "Expected course, warning signs, when and where to seek help, 000"]]],
    ["F. Closure & GP aids", [["Summarise & document", "Summarise, confirm understanding, agree actions, record decisions and advice given"], ...(g?.gpAids?.length ? [["Calculators & scores", g.gpAids.join("; ")] as [string, string]] : [])]],
  ];
  return (
    <section className="sec teal">
      <h3 className="sec-h">13. GP Domains & Consultation Checklist</h3>
      <div className="sec-b">
        {!nc && <div className="mb-[0.8mm] flex flex-wrap items-center gap-[0.8mm] font-semibold">
          {CASCADE.map((c, i) => <span key={c} className="pill bg-secondary text-secondary-foreground">{i + 1}. {c}</span>)}
        </div>}
        <div className="grid grid-cols-3 gap-x-[2mm]">
          {groups.filter(([, r]) => r.length).map(([g, rows]) => (
            <div key={g} className="mb-[0.6mm]"><b className="text-navy">{g}</b>
              {rows.map(([k, v]) => <div key={k}><b>{k}:</b> {v}</div>)}
            </div>
          ))}
        </div>
        <div className="mt-[0.6mm] flex flex-wrap items-baseline gap-x-[2mm]"><b className="text-navy">10-point safety check:</b>{CHECK.map((c) => <span key={c} className="whitespace-nowrap">☐ {c}</span>)}</div>
      </div>
    </section>
  );
}
