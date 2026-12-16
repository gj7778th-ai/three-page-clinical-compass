import { BackToChapter } from "@/components/BackToChapter";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/telehealth-note")({
  head: () => ({ meta: [{ title: "Teleconsultation Note Template – GP Atlas" }, { name: "description", content: "Clinician-ready telehealth consultation note template." }] }),
  component: NotePage,
});

type F = { k: string; label: string; ph?: string; rows?: number };
const SECTIONS: { title: string; fields: F[] }[] = [
  { title: "1. Consultation details & consent", fields: [
    { k: "mode", label: "Mode", ph: "Video / telephone (state why video not used if phone)" },
    { k: "consent", label: "Consent", ph: "Patient consented to telehealth; informed of limits of remote assessment and option to attend in person" },
    { k: "recording", label: "Privacy, recording and communication needs", ph: "Private setting, interpreter/access needs; separate consent and secure storage if recording/images clinically required", rows: 2 },
    { k: "present", label: "Others present", ph: "Name and relationship; patient agreed to their presence; sensitive questions asked privately" },
  ] },
  { title: "2. Identity, location & contact checks", fields: [
    { k: "id", label: "Identity confirmed (3 approved identifiers)", ph: "Full name, DOB and usual address (or another approved identifier); match to correct record" },
    { k: "loc", label: "Patient's current location", ph: "Full street address (for emergency dispatch); private, safe to talk" },
    { k: "callback", label: "Callback number", ph: "Agreed callback plan; if emergency and contact lost, activate emergency services at known location" },
    { k: "ec", label: "Emergency contact / nearest support person", ph: "Name, relationship, number" },
  ] },
  { title: "3. History", fields: [
    { k: "pc", label: "Presenting problem", ph: "In the patient's words; ICE (ideas, concerns, expectations)", rows: 2 },
    { k: "hpi", label: "History of presenting problem (SOCRATES)", ph: "Site, onset, character, radiation, associated, time course, exacerbating/relieving, severity", rows: 3 },
    { k: "disc", label: "Discriminating questions & systems review", rows: 2 },
    { k: "rf", label: "Red flags asked (and answers)", ph: "e.g. chest pain, breathlessness, confusion, bleeding, suicidality", rows: 2 },
    { k: "bg", label: "Past history, medicines, allergies, social", rows: 2 },
  ] },
  { title: "4. Remote examination & its limits", fields: [
    { k: "obs", label: "Observed on video", ph: "General appearance, speech, work of breathing, colour, gait, MSE", rows: 2 },
    { k: "self", label: "Patient-reported findings / safe active movement", ph: "Symptoms reported; comfortable active ROM only if safe; no deep self-palpation or provocative manoeuvres", rows: 2 },
    { k: "devices", label: "Home device measurements", ph: "Value, units, time, device/source, technique and reliability (BP, HR, SpO₂, temp, glucose, weight as indicated)", rows: 2 },
    { k: "assisted", label: "Clinician-assisted examination", ph: "Clinician name/role, examination actually performed and findings", rows: 2 },
    { k: "lim", label: "Examination NOT possible remotely", ph: "e.g. auscultation, abdominal palpation, otoscopy; impact on assessment", rows: 2 },
  ] },
  { title: "5. Assessment", fields: [
    { k: "imp", label: "Working diagnosis / impression", rows: 2 },
    { k: "ddx", label: "Differentials incl. not-to-be-missed", rows: 2 },
    { k: "suit", label: "Telehealth suitability", ph: "Safe to continue remotely / needs in-person review / emergency referral (reason)" },
  ] },
  { title: "6. Management", fields: [
    { k: "plan", label: "Plan agreed with patient", rows: 2 },
    { k: "rx", label: "Prescriptions (eScript token sent to)", rows: 2 },
    { k: "ix", label: "Investigations & referrals", ph: "Indication, destination, urgency, ordered tests and expected completion", rows: 2 },
    { k: "handover", label: "ED / urgent referral and ISBAR handover (if needed)", ph: "Reason, destination, urgency, transport, receiving clinician/service, time, receipt confirmed; do not delay emergency care for paperwork", rows: 3 },
  ] },
  { title: "7. Safety-netting", fields: [
    { k: "sn", label: "Specific warning signs given", ph: "If X happens, call 000 / attend ED; if Y within 24–48 h, call the practice", rows: 2 },
    { k: "tb", label: "Teach-back", ph: "Patient repeated plan and warning signs correctly" },
  ] },
  { title: "8. Follow-up", fields: [
    { k: "fu", label: "Follow-up booked", ph: "Date/time and mode; confirm arrangements with patient" },
    { k: "results", label: "Results tracking and responsible clinician", ph: "Expected result date; named reviewer/cover; task or recall; communication method and action; escalate missing/critical results", rows: 3 },
    { k: "f2f", label: "Must be seen in person if / by", rows: 2 },
    { k: "admin", label: "MBS item, call duration, technical issues", ph: "Item number; start–end time; connection problems" },
  ] },
];

function NotePage() {
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const text = () => ["TELECONSULTATION NOTE — " + new Date().toLocaleString("en-AU"), ...SECTIONS.map((s) => `\n${s.title.toUpperCase()}\n` + s.fields.map((f) => `${f.label}: ${v[f.k]?.trim() || "—"}`).join("\n"))].join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setMsg("Note copied — paste into your clinical software."); } catch { setMsg("Copy failed — select the preview text below and copy manually."); } };
  return (
    <main className="mx-auto max-w-4xl px-4 py-6"><BackToChapter className="no-print mb-2 inline-block rounded-md bg-navy px-3 py-1.5 text-sm font-bold text-primary-foreground" />
      <Link to="/guide" className="text-sm underline">← Clinical Guides</Link>
      <h1 className="my-2 rounded-md bg-primary px-4 py-2 font-display text-2xl font-bold text-primary-foreground">Teleconsultation Note Template</h1>
      <p className="mb-3 text-sm"><Link to="/guide/$slug" params={{ slug: "video-consultation-remote-examination" }} className="font-semibold underline">Safe remote examination, video consultation steps, ED handover and results guide →</Link></p>
      <p className="mb-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900">Nothing you type is saved or sent; it stays on this page until you leave.</p>
      {SECTIONS.map((s) => (
        <fieldset key={s.title} className="mb-4 rounded-md border bg-card p-3">
          <legend className="px-1 font-display text-lg font-bold text-primary">{s.title}</legend>
          {s.fields.map((f) => (
            <label key={f.k} className="mb-2 block text-sm font-semibold">{f.label}
              <textarea rows={f.rows ?? 1} placeholder={f.ph} value={v[f.k] ?? ""} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} className="mt-1 block w-full rounded border bg-background p-2 font-normal" />
            </label>
          ))}
        </fieldset>
      ))}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t bg-background py-3">
        <button type="button" onClick={copy} className="rounded bg-primary px-4 py-2 font-semibold text-primary-foreground">Copy note</button>
        <button type="button" onClick={() => { setV({}); setMsg(""); }} className="rounded border px-4 py-2">Clear</button>
        <span role="status" className="text-sm">{msg}</span>
      </div>
    </main>
  );
}
