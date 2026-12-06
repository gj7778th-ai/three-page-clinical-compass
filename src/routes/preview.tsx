import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/preview")({
  head: () => ({
    meta: [
      { title: "Preview – GP Atlas" },
      { name: "description", content: "Look inside GP Atlas with sample presentation sheets." },
      { property: "og:title", content: "Preview – GP Atlas" },
      { property: "og:description", content: "Sample GP Atlas presentation sheets for general practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Preview,
});

const SAMPLES = [
  { n: 399, t: "Chest pain", d: "First look, history, exam, ECG, treatment and safety-netting" },
  { n: 251, t: "Blurred vision", d: "Discriminating questions with positive answers and their importance" },
  { n: 997, t: "Recently written sheet", d: "The full 5-page layout" },
];

const EMERGENCIES = [
  { id: "EMG-001", t: "Sudden collapse in the waiting room", d: "Step-by-step first minutes, team roles and handover" },
  { id: "EMG-002", t: "Adult cardiac arrest (VF/pulseless VT)", d: "Shockable rhythm algorithm, drugs and doses" },
  { id: "EMG-010", t: "Severe acute asthma in a child", d: "Severity grading, weight-based treatment and transfer" },
];

const EXAMS = [
  { to: "/exam-studio", t: "Question bank", d: "MCQ, EMQ, KFP, CCE, OSCE and StAMPS practice with explanations" },
  { to: "/exam-studio/kfp", t: "KFP practice", d: "Key-feature cases with multiple answers and partial marks" },
  { to: "/exam-studio/mock", t: "Timed mock exam", d: "A full timed paper with scoring and review" },
] as const;

function Card({ t, d }: { t: string; d: string }) {
  return (
    <>
      <div className="font-display text-xl font-bold">{t}</div>
      <div className="mt-2 text-sm text-muted-foreground">{d}</div>
      <div className="mt-3 font-semibold text-primary">Open →</div>
    </>
  );
}

function Preview() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link to="/" className="text-sm underline">← GP Atlas</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Preview</h1>
      <p className="mt-2 text-muted-foreground">Open a few sample sheets, emergencies and exam practice to see how GP Atlas works.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {SAMPLES.map((s) => (
          <Link key={s.n} to="/p/$num" params={{ num: String(s.n) }} className="rounded-lg border bg-card p-5 hover:border-primary">
            <div className="font-display text-xl font-bold">{s.t}</div>
            <div className="mt-2 text-sm text-muted-foreground">{s.d}</div>
            <div className="mt-3 font-semibold text-primary">Open →</div>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 font-display text-2xl font-bold text-destructive">Emergencies in Primary Care</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {EMERGENCIES.map((s) => (
          <Link key={s.id} to="/emergency/$id" params={{ id: s.id }} className="rounded-lg border bg-card p-5 hover:border-destructive"><Card t={s.t} d={s.d} /></Link>
        ))}
      </div>
      <h2 className="mt-10 font-display text-2xl font-bold text-navy">Exam Studio</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {EXAMS.map((s) => (
          <Link key={s.to} to={s.to} className="rounded-lg border bg-card p-5 hover:border-primary"><Card t={s.t} d={s.d} /></Link>
        ))}
      </div>
      <Link to="/subscribe" className="mt-8 inline-block rounded-md bg-destructive px-5 py-2 font-semibold text-destructive-foreground">Subscribe for full access</Link>
    </div>
  );
}
