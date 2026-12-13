import { GoodiesNames } from "@/components/GoodiesGrid";
import { createFileRoute, Link } from "@tanstack/react-router";
import { catalogueItems } from "@/lib/chapters";
import logoAsset from "@/assets/vita-clinical-education-emblem.png.asset.json";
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

function Title() {
  const examOpen = useExamAccess().allowed;
  const showProc = useShowProcedures();
  const showCond = useShowConditions();
  const owner = useIsOwner();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <nav className="flex justify-end gap-2 p-4">
        {owner && <Link to="/reference-updates" className="rounded-md bg-navy px-4 py-2 font-semibold text-primary-foreground hover:opacity-90">🔄 Update the app</Link>}
        <Link to="/preview" className="rounded-md border border-primary px-4 py-2 font-semibold text-primary hover:bg-secondary">Preview</Link>
        <Link to={owner ? "/owner" : "/account"} className="rounded-md border border-navy px-4 py-2 font-semibold text-navy hover:bg-secondary">{owner ? "Owner dashboard" : "My account"}</Link>
        <Link to="/subscribe" className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:opacity-90">Subscribe</Link>
      </nav>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-border/70 sm:p-5">
            <img
              src={logoAsset.url}
              alt="Vita Clinical Education"
              className="h-36 w-36 object-contain sm:h-44 sm:w-44"
              draggable={false}
            />
          </div>
        </div>
        <h1 className="font-display text-6xl font-bold tracking-tight text-navy sm:text-7xl">GP Atlas</h1>
        <p className="mt-4 max-w-2xl font-display text-xl font-semibold text-navy sm:text-2xl">A step-by-step guide to attending to your everyday presentations in general / family practice.</p>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">For practising family physicians and general practitioners, trainee GPs and family physicians, and licensing exam candidates alike.</p>
        <ul aria-label="Career pathways" className="mt-6 grid w-full max-w-3xl gap-3 text-left text-sm sm:grid-cols-2 lg:grid-cols-3">
          {PATHWAYS.map(([flag, country, text]) => (
            <li key={country} className="rounded-xl border border-l-4 border-l-primary bg-card p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-2 font-semibold text-navy"><span aria-hidden="true" className="text-lg">{flag}</span>{country}</div>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <section className="mt-5 max-w-3xl rounded-xl border bg-card p-5 text-left text-sm leading-relaxed" aria-label="About GP Atlas">
          <h2 className="font-display text-xl font-bold text-primary">Built around everyday general practice</h2>
          <p className="mt-2">GP Atlas draws on common everyday consultations encountered by its writers and editors over decades of practice. It is designed to broadly align with modern general practice and family medicine curricula, and to help clinicians approach tricky presentations, situations and requests in keeping with accepted clinical and medicolegal standards.</p>
          <p className="mt-2">The ultimate aim is correct and timely diagnosis and patient safety. Practising family physicians and general practitioners, trainee GPs and family physicians, licensing exam candidates, and medical students on clinical rotations can all use this resource.</p>
          <p className="mt-2">Learning interests include RCGP, MRCGP, MRCGP INT, icFRACGP, FRACGP, ABFM, CCFP, RNZCGP, MCCQE and NZREX, alongside RACGP, ACRRM, AMC and PLAB. This is independent educational material, not college endorsement or a guarantee of examination coverage.</p>
          <p className="mt-2 font-semibold text-primary">Please submit your feedback so we can improve the project: <a href="mailto:contact@vitaclined.com" className="underline">contact@vitaclined.com</a>.</p>
        </section>
        <div className="mt-10 grid w-full gap-4 sm:grid-cols-3">
          <Link to="/book" hash="presentations" className="rounded-xl bg-navy p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 1</div>
            <div className="mt-1 font-display text-2xl font-bold">Patient Presentations</div>
            <div className="mt-2 text-sm opacity-80">{catalogueItems.length.toLocaleString()} presentations, from first look to safety-netting</div>
          </Link>
          <Link to="/emergencies" className="rounded-xl bg-primary p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 2</div>
            <div className="mt-1 font-display text-2xl font-bold">Emergencies</div>
            <div className="mt-2 text-sm opacity-80">Primary survey, life support, airway, ECG and emergency sheets</div>
          </Link>
          {examOpen ? (<Link to="/exam-studio" className="rounded-xl bg-destructive p-8 text-left text-destructive-foreground shadow-lg transition hover:-translate-y-0.5">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 3</div>
            <div className="mt-1 font-display text-2xl font-bold">Exam Studio</div>
            <div className="mt-2 text-sm opacity-80">MCQ, EMQ, KFP, StAMPS, CCE and OSCE practice and timed mock exams</div>
          </Link>) : (<div className="rounded-xl bg-destructive p-8 text-left text-destructive-foreground shadow-lg">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 3</div>
            <div className="mt-1 font-display text-2xl font-bold">Exam Studio 🔒</div>
            <div className="mt-2 inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-widest">Subscribers only</div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm"><Link to="/exam-studio/mock" className="rounded-md bg-white/20 px-3 py-1 font-semibold underline">Free practice exam</Link><Link to="/subscribe" className="rounded-md bg-white/20 px-3 py-1 font-semibold underline">Subscribe</Link></div>
          </div>)}
          {showProc ? (<Link to="/book" hash="procedures" className="rounded-xl bg-navy p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 4</div>
            <div className="mt-1 font-display text-2xl font-bold">Procedures</div>
            <div className="mt-2 text-sm opacity-80">Practical procedures, skin surgery and treatments</div>
          </Link>) : (<div aria-disabled="true" className="cursor-not-allowed opacity-60 grayscale rounded-xl bg-navy p-8 text-left text-primary-foreground shadow-lg">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 4</div>
            <div className="mt-1 font-display text-2xl font-bold">Procedures</div>
            <div className="mt-2 inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-widest">Coming soon</div>
            <div className="mt-2 text-sm opacity-80">Practical procedures, skin surgery and treatments</div>
          </div>)}
          {showCond ? (<Link to="/book" hash="conditions" className="rounded-xl bg-primary p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 5</div>
            <div className="mt-1 font-display text-2xl font-bold">Conditions by Specialty</div>
            <div className="mt-2 text-sm opacity-80">Conditions grouped by medical specialty</div>
          </Link>) : (<div aria-disabled="true" className="cursor-not-allowed opacity-60 grayscale rounded-xl bg-primary p-8 text-left text-primary-foreground shadow-lg">
            <div className="text-sm uppercase tracking-widest opacity-80">Part 5</div>
            <div className="mt-1 font-display text-2xl font-bold">Conditions by Specialty</div>
            <div className="mt-2 inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-widest">Coming soon</div>
            <div className="mt-2 text-sm opacity-80">Conditions grouped by medical specialty</div>
          </div>)}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
          <p className="basis-full text-center text-sm text-muted-foreground">Exam Studio is suitable for postgraduate primary-care and family-medicine exams worldwide (RACGP, ACRRM, AMC, MRCGP, CCFP, ABFM, RNZCGP, MCPS/FCPS and similar).</p>
          <Link to="/book" className="underline text-muted-foreground">Full contents &amp; skills</Link>{" · "}<Link to="/foreword" className="underline text-muted-foreground">Foreword</Link>
          {examOpen ? <Link to="/exam-studio" className="font-semibold underline text-navy">Exam Studio — MCQ, EMQ, KFP, StAMPS, CCE & OSCE</Link> : <Link to="/exam-studio/mock" className="font-semibold underline text-navy">Free practice exam</Link>}
          <Link to="/cce-stations" className="font-semibold underline text-navy">CCE Objective Stations</Link>
          <Link to="/atlas-dashboard" className="font-semibold underline text-navy">Sheet coverage</Link>
          <Link to="/freebies" className="font-semibold underline text-navy">🎁 Freebies — free supplementary apps</Link>
        </div>
        <div className="mx-auto mt-6 max-w-5xl text-left"><GoodiesNames /></div>
      </main>
      <footer className="border-t p-4 text-center text-sm text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved. · <Link to="/refund-policy" className="underline">Refund policy</Link> · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link></footer>
    </div>
  );
}
