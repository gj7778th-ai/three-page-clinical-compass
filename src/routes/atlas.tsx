import { GoodiesNames } from "@/components/GoodiesGrid";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowRight, GraduationCap, LifeBuoy, Search, Stethoscope } from "lucide-react";
import { SearchSuggestions } from "@/components/SearchSuggestions";
import { catalogueItems } from "@/lib/chapters";
import logoAsset from "@/assets/sea-green-vce-emblem.png.asset.json";
import { useIsOwner } from "@/lib/owner";

const PATHWAYS: [string, string, string][] = [
  ["🇦🇺", "Australia", "From AMC 1 to Fellowship, and everyday practice"],
  ["🇬🇧", "United Kingdom", "From PLAB / UKMLA to Membership, and everyday practice"],
  ["🇨🇦", "Canada", "From MCCQE to CCFP, and everyday practice"],
  ["🇳🇿", "New Zealand", "From NZREX to Fellowship, and everyday practice"],
  ["🇲🇾", "Malaysia & Hong Kong", "From family medicine training (MAFP / HKCFP) to icFRACGP, and everyday practice"],
  ["🌐", "International", "From family medicine training to MRCGP [INT], and everyday practice"],
];
import { useShowConditions, useShowProcedures } from "@/lib/devPreview";
import { useExamAccess } from "@/lib/examAccess";

export const Route = createFileRoute("/atlas")({
  head: () => ({
    meta: [
      { title: "GP Atlas (gpatlas) | VitaClinEd – General Practice & Exam Reference" },
      { name: "description", content: "GP Atlas by VitaClinEd: for practising family physicians, general practitioners, trainee GPs and family physicians, and licensing exam candidates. RCGP, MRCGP, MRCGP INT, icFRACGP, ABFM, CCFP, RNZCGP, MCCQE and NZREX interests." },
      { property: "og:title", content: "GP Atlas (gpatlas) | VitaClinEd" },
      { property: "og:description", content: "Patient presentations, guides and exam practice for general practice, by Vita Clinical Education." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://vitaclined.com/atlas" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": "https://vitaclined.com/atlas#webpage", name: "GP Atlas", alternateName: ["gpatlas", "GPAtlas"], url: "https://vitaclined.com/atlas", isPartOf: { "@id": "https://vitaclined.com/#website" }, publisher: { "@id": "https://vitaclined.com/#organization" }, about: ["General practice", "Family medicine", "Medical education"], keywords: "RCGP, MRCGP, MRCGP INT, icFRACGP, ABFM, CCFP, RNZCGP, MCCQE, NZREX, RACGP, ACRRM, AMC, PLAB, AKT, KFP, CCE, StAMPS, PESCI" }) }],
  }),
  component: Title,
});

const focus = "outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const card = `group flex h-full flex-col rounded-xl border bg-card p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${focus}`;
const quiet = `font-semibold text-navy underline underline-offset-4 hover:text-sec-teal ${focus} rounded-sm`;

/** One part of the book: the same card whether it is open, locked or still to come. */
function PartCard({ part, title, text, accent, children, soon }: { part: string; title: string; text: string; accent: string; children?: ReactNode; soon?: boolean }) {
  return (
    <div className={`flex h-full flex-col rounded-xl border border-t-4 bg-card p-5 text-left shadow-xs ${accent} ${soon ? "opacity-70" : ""}`} aria-disabled={soon ? "true" : undefined}>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{part}</p>
      <h3 className="mt-1 font-display text-2xl font-bold text-navy">{title}</h3>
      <p className="mt-2 flex-1 text-sm text-muted-foreground">{text}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">{soon ? <span className="rounded-md bg-secondary px-2 py-1 text-xs font-semibold uppercase tracking-widest text-navy">Coming soon</span> : children}</div>
    </div>
  );
}
const open = `inline-flex items-center gap-1 rounded-md bg-navy px-3 py-2 font-semibold text-primary-foreground hover:opacity-90 ${focus}`;
const openAlt = `inline-flex items-center gap-1 rounded-md border border-navy px-3 py-2 font-semibold text-navy hover:bg-secondary ${focus}`;

function Title() {
  const examOpen = useExamAccess().allowed;
  const showProc = useShowProcedures();
  const showCond = useShowConditions();
  const owner = useIsOwner();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const search = (value: string) => { const v = value.trim(); if (v) void navigate({ to: "/book", search: { q: v } }); };
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 sm:px-6">
        <section aria-labelledby="atlas-title" className="grid items-center gap-8 py-10 md:grid-cols-[minmax(0,1fr)_auto] md:py-14">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-widest text-sec-teal">Vita Clinical Education</p>
            <h1 id="atlas-title" className="mt-2 font-display text-5xl font-bold tracking-tight text-navy sm:text-6xl">GP Atlas</h1>
            <p className="mt-3 max-w-2xl font-display text-xl font-semibold text-navy sm:text-2xl">A step-by-step guide to attending to your everyday presentations in general / family practice.</p>
            <p className="mt-2 max-w-2xl text-base text-muted-foreground">For practising family physicians and general practitioners, trainee GPs and family physicians, and licensing exam candidates alike.</p>
            <form role="search" aria-label="Search presentations" className="mt-6 max-w-2xl" onSubmit={(e) => { e.preventDefault(); search(q); }}>
              <label htmlFor="atlas-search" className="text-sm font-semibold text-navy">Search the presentation sheets</label>
              <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div className="relative min-w-0">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <input id="atlas-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Symptom, problem or request" autoComplete="off"
                    className={`w-full rounded-lg border-2 border-navy/30 bg-card py-3 pl-11 pr-3 text-base text-foreground placeholder:text-muted-foreground focus:border-navy ${focus}`} />
                </div>
                <button type="submit" className={`shrink-0 rounded-lg bg-navy px-5 py-3 font-semibold text-primary-foreground hover:opacity-90 ${focus}`}>Search</button>
              </div>
            </form>
            <div className="max-w-2xl"><SearchSuggestions onChoose={search} /></div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <Link to="/preview" className={openAlt}>Preview</Link>
              {owner && <Link to="/reference-updates" className={openAlt}>Update the app</Link>}
            </div>
          </div>
          <div className="hidden justify-self-end rounded-2xl bg-card p-2 shadow-xs ring-1 ring-border/70 md:block">
            <img src={logoAsset.url} alt="Vita Clinical Education" width={96} height={96} style={{ width: "12mm", height: "12mm" }} className="shrink-0 object-contain" draggable={false} />
          </div>
        </section>

        <section aria-labelledby="start-h">
          <h2 id="start-h" className="font-display text-2xl font-bold text-navy">Start here</h2>
          <a href="#how-to-use" className={`${quiet} mt-2 inline-block text-sm`}>How to Use GP Atlas</a>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            <Link to="/book" hash="presentations" className={`${card} border-l-4 border-l-navy`}>
              <Stethoscope aria-hidden="true" className="h-7 w-7 text-navy" />
              <h3 className="mt-3 font-display text-2xl font-bold text-navy">Clinical sheets</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{catalogueItems.length.toLocaleString()} presentations, from first look to safety-netting.</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sec-teal">Open presentations <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
            <Link to={examOpen ? "/exam-studio" : "/exam-studio/mock"} className={`${card} border-l-4 border-l-sec-teal`}>
              <GraduationCap aria-hidden="true" className="h-7 w-7 text-sec-teal" />
              <h3 className="mt-3 font-display text-2xl font-bold text-navy">Exam Studio</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">MCQ, EMQ, KFP, StAMPS, CCE and OSCE practice and timed mock exams.{examOpen ? "" : " The practice exam is free; the full studio is for subscribers."}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sec-teal">{examOpen ? "Open Exam Studio" : "Free practice exam"} <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
            <Link to="/gp-aids" className={`${card} border-l-4 border-l-navy`}>
              <LifeBuoy aria-hidden="true" className="h-7 w-7 text-navy" />
              <h3 className="mt-3 font-display text-2xl font-bold text-navy">GP Aids</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">Quick clinical aids and supplementary apps for the consulting room.</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sec-teal">Open GP Aids <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="parts-h" className="mt-10">
          <h2 id="parts-h" className="font-display text-2xl font-bold text-navy">The book in five parts</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <PartCard part="Part 1" title="Patient Presentations" text={`${catalogueItems.length.toLocaleString()} presentations, from first look to safety-netting`} accent="border-t-navy">
              <Link to="/book" hash="presentations" className={open}>Open Part 1</Link>
            </PartCard>
            <PartCard part="Part 2" title="Emergencies" text="Primary survey, life support, airway, ECG and emergency sheets" accent="border-t-sec-teal">
              <Link to="/emergencies" className={open}>Open Part 2</Link>
            </PartCard>
            <PartCard part="Part 3" title={examOpen ? "Exam Studio" : "Exam Studio (subscribers)"} text="MCQ, EMQ, KFP, StAMPS, CCE and OSCE practice and timed mock exams" accent="border-t-destructive">
              {examOpen ? <Link to="/exam-studio" className={open}>Open Exam Studio</Link> : <><Link to="/exam-studio/mock" className={open}>Free practice exam</Link><Link to="/subscribe" className={openAlt}>Subscribe</Link></>}
            </PartCard>
            <PartCard part="Part 4" title="Procedures" text="Practical procedures, skin surgery and treatments" accent="border-t-navy" soon={!showProc}>
              <Link to="/book" hash="procedures" className={open}>Open Part 4</Link>
            </PartCard>
            <PartCard part="Part 5" title="Conditions by Specialty" text="Conditions grouped by medical specialty" accent="border-t-sec-teal" soon={!showCond}>
              <Link to="/book" hash="conditions" className={open}>Open Part 5</Link>
            </PartCard>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Exam Studio is suitable for postgraduate primary-care and family-medicine exams worldwide (RACGP, ACRRM, AMC, MRCGP, CCFP, ABFM, RNZCGP, MCPS/FCPS and similar).</p>
        </section>

        <article id="how-to-use" aria-labelledby="how-to-use-h" className="mt-10 scroll-mt-6 rounded-xl border bg-card p-5 text-base leading-relaxed sm:p-8">
          <h2 id="how-to-use-h" className="font-display text-3xl font-bold text-navy">How to Use GP Atlas</h2>
          <p className="mt-3">GP Atlas is designed to be read, explored and practised, not simply consulted. Whether you are a practising general practitioner, family physician, trainee, medical student or examination candidate, the different parts of the resource complement one another.</p>
          <div className="mt-5 space-y-5">
            <section>
              <h3 className="font-display text-xl font-bold text-navy">1. Develop your clinical approach</h3>
              <p className="mt-1">Begin with <Link to="/book" hash="presentations" className={quiet}>Part 1 – Patient Presentations</Link>. Work through the presenting complaint, relevant history, physical examination, differential diagnoses, investigations, management and safety-netting. Read the <Link to="/guide" className={quiet}>clinical guides</Link> and decision pathways alongside the presentation sheets to consolidate your clinical reasoning and consultation skills.</p>
            </section>
            <section>
              <h3 className="font-display text-xl font-bold text-navy">2. Train your eyes to recognise clinical signs</h3>
              <p className="mt-1">Explore the <Link to="/signs" className={quiet}>illustrated medical atlases</Link>, <Link to="/guide/$slug" params={{ slug: "clinical-picture-atlas" }} className={quiet}>clinical picture atlas</Link> and <Link to="/guide/$slug" params={{ slug: "radiology-album" }} className={quiet}>radiology album</Link>. Observe normal and abnormal findings, describe each image before reading its explanation, and learn to recognise clinical signs, skin lesions, syndromes, ECG patterns, imaging and pathology findings. Compare similar appearances and identify their distinguishing features.</p>
            </section>
            <section>
              <h3 className="font-display text-xl font-bold text-navy">3. Practise examination questions, alone or in a group</h3>
              <p className="mt-1">Use <Link to={examOpen ? "/exam-studio" : "/exam-studio/mock"} className={quiet}>Part 3 – Exam Studio</Link> to practise MCQs, EMQs, KFPs and clinical examination scenarios. Attempt each question before looking at the answer, review the explanations and revisit topics where you are less confident. In a study group, take turns as candidate, patient and examiner; practise consultations, clinical examinations and case discussions under timed conditions, then give each other constructive feedback.</p>
            </section>
            <section>
              <h3 className="font-display text-xl font-bold text-navy">4. Deepen your knowledge of conditions</h3>
              <p className="mt-1">When you need more in-depth knowledge, turn to {showCond ? <Link to="/book" hash="conditions" className={quiet}>Part 5 – Conditions by Specialty</Link> : <strong>Part 5 – Conditions by Specialty</strong>}. Study the clinical features, underlying mechanisms, differential diagnoses, investigations and management of each condition. Reinforce your understanding with topic-related MCQs, and return to the relevant presentation sheet to apply what you have learned.</p>
            </section>
            <section>
              <h3 className="font-display text-xl font-bold text-navy">5. Polish your practical and procedural skills</h3>
              <p className="mt-1">Use {showProc ? <Link to="/book" hash="procedures" className={quiet}>Part 4 – Practical Procedures</Link> : <strong>Part 4 – Practical Procedures</strong>} to revise indications, contraindications, equipment, anatomical landmarks, step-by-step techniques, complications, pitfalls and aftercare. Study the illustrations, rehearse with suitable simulation equipment and consolidate hands-on skills through supervised clinical practice.</p>
            </section>
            <section>
              <h3 className="font-display text-xl font-bold text-navy">6. Stay prepared for emergencies</h3>
              <p className="mt-1">Revisit <Link to="/emergencies" className={quiet}>Part 2 – Emergencies</Link> regularly and use <Link to="/gp-aids" className={quiet}>GP Aids</Link> as supplementary learning and consultation resources. Rehearse emergency scenarios with colleagues and keep your practical training up to date.</p>
            </section>
          </div>
          <div className="mt-6 rounded-lg border bg-secondary p-4">
            <h3 className="font-semibold text-navy">A suggested learning cycle</h3>
            <p className="mt-1 font-medium text-navy">Read → Recognise → Reason → Practise → Review → Apply</p>
            <p className="mt-2 text-sm">Choose a presentation, review its pictures and guides, study the associated conditions, attempt questions and rehearse relevant procedures. Revisit difficult topics at regular intervals.</p>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Use GP Atlas as an educational and clinical reference alongside current local guidelines, professional judgement and appropriate supervised training. Some sections may require a subscription or may not yet be available.</p>
        </article>

        <section aria-labelledby="pathways-h" className="mt-10">
          <h2 id="pathways-h" className="font-display text-2xl font-bold text-navy">Career pathways</h2>
          <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {PATHWAYS.map(([flag, country, text]) => (
              <li key={country} className="rounded-xl border bg-card p-4 shadow-xs">
                <div className="flex items-center gap-2 font-semibold text-navy"><span aria-hidden="true" className="text-lg">{flag}</span>{country}</div>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10 rounded-xl border bg-card p-5 text-base leading-relaxed sm:p-6" aria-labelledby="about-h">
          <h2 id="about-h" className="font-display text-2xl font-bold text-navy">Built around everyday general practice</h2>
          <div className="mt-2 max-w-3xl space-y-2 text-sm sm:text-base">
            <p>GP Atlas draws on common everyday consultations encountered by its writers and editors over decades of practice. It is designed to broadly align with modern general practice and family medicine curricula, and to help clinicians approach tricky presentations, situations and requests in keeping with accepted clinical and medicolegal standards.</p>
            <p>The ultimate aim is correct and timely diagnosis and patient safety. Practising family physicians and general practitioners, trainee GPs and family physicians, licensing exam candidates, and medical students on clinical rotations can all use this resource.</p>
            <p>Learning interests include RCGP, MRCGP, MRCGP INT, icFRACGP, FRACGP, ABFM, CCFP, RNZCGP, MCCQE and NZREX, alongside RACGP, ACRRM, AMC and PLAB. This is independent educational material, not college endorsement or a guarantee of examination coverage.</p>
            <p className="font-semibold text-navy">Please submit your feedback so we can improve the project: <a href="mailto:contact@vitaclined.com" className={quiet}>contact@vitaclined.com</a>.</p>
          </div>
        </section>

        <nav aria-label="More in GP Atlas" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link to="/book" className={quiet}>Full contents &amp; skills</Link>
          <Link to="/foreword" className={quiet}>Foreword</Link>
          <Link to="/cce-stations" className={quiet}>CCE Objective Stations</Link>
          <Link to="/signs" hash="volume-vi" className={quiet}>Grand Illustrated Medical Atlas of Signs — Volume VI</Link>
          <Link to="/atlas-dashboard" className={quiet}>Sheet coverage</Link>
          <Link to="/freebies" className={quiet}>Freebies: free supplementary apps</Link>
        </nav>
        <div className="mt-6"><GoodiesNames /></div>
      </main>
      <footer className="border-t p-4 text-center text-sm text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved. · <Link to="/refund-policy" className="underline">Refund policy</Link> · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link></footer>
    </div>
  );
}
