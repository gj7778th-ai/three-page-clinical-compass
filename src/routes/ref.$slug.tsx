import { PageEditor } from "@/components/PageEditor";
import { SheetNav } from "@/components/SheetNav";
import { skills as NAV_S } from "@/lib/chapters";
const NAV_R = NAV_S.flatMap((c) => (c.ref ? [{ slug: c.ref.slug, title: c.name }] : []));
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride } from "@/lib/owner";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { chapterSlug } from "@/lib/chapterNav";
import { useEffect, useState } from "react";
import refFiles from "@/data/refs/ref-files.json";
import cxrPneumonia from "@/assets/img-cxr-pneumonia.jpg";
import cxrPtx from "@/assets/img-cxr-pneumothorax.jpg";
import ctRing from "@/assets/img-ct-ring-lesion.jpg";
import usStones from "@/assets/img-us-gallstones.jpg";
import gram from "@/assets/img-micro-gram-cocci.jpg";
import bcc from "@/assets/img-biopsy-bcc.jpg";
import malaria from "@/assets/img-film-malaria.jpg";

type Pic = { src: string; title: string; findings: string };
const REFS: Record<string, { title: string; intro: string; pics: Pic[] }> = {
  pathology: {
    title: "Choosing & Interpreting Pathology",
    intro: "Combined Pathology Test Selection Guide (Australian Clinical Labs + Dorevitch), with microscopy and biopsy examples.",
    pics: [
      { src: gram, title: "Gram stain – gram-positive cocci in clusters", findings: "Purple cocci in grape-like clusters among neutrophils → Staphylococcus (e.g. S. aureus in abscess/cellulitis pus)." },
      { src: malaria, title: "Thin blood film – P. falciparum", findings: "Multiple delicate ring forms inside normal-sized red cells, some double chromatin dots → falciparum malaria: same-day referral." },
      { src: bcc, title: "Skin biopsy (H&E) – basal cell carcinoma", findings: "Nests of basaloid cells with peripheral palisading and retraction clefts from stroma → BCC." },
    ],
  },
  radiology: {
    title: "Choosing & Interpreting Imaging",
    intro: "Radiology findings by organ and modality, imaging indications by system, antenatal schedule and TNM examples.",
    pics: [
      { src: cxrPneumonia, title: "CXR – right lower lobe pneumonia", findings: "Dense consolidation at right base with air bronchograms; right hemidiaphragm silhouette lost." },
      { src: cxrPtx, title: "CXR – left tension pneumothorax", findings: "Absent lung markings on the left, collapsed lung, mediastinum shifted to the right → immediate decompression." },
      { src: ctRing, title: "CT brain (contrast) – ring-enhancing lesion", findings: "Ring enhancement with central necrosis and surrounding vasogenic oedema → abscess, glioblastoma or metastasis." },
      { src: usStones, title: "Ultrasound – gallstones", findings: "Echogenic foci in the gallbladder with posterior acoustic shadowing → cholelithiasis." },
    ],
  },
  "dermatology-scheme": {
    title: "Systematic Approach to Skin Disease – Dermatology Consultation Scheme",
    intro: "Step-by-step skin consultation: triage, primary lesions, SCAR-EFUL secondary changes, pattern and distribution, focused history, diagnostic pathways, emergency red flags, biopsy choice and dermoscopy chaos and clues.",
    pics: [],
  },
  fps: {
    title: "Focused Psychological Strategies – Process",
    intro: "Steps for providing Medicare Focused Psychological Strategies in general practice.",
    pics: [],
  },
  teleconsultation: {
    title: "Teleconsultation in General Practice",
    intro: "Steps in a teleconsultation, calling the patient, greetings, sign posting, ICE, privacy and confidentiality, limitations, wrapping up and goodbye, and which presentations are suitable or not.",
    pics: [],
  },
  domains: {
    title: "Domains of Australian General Practice",
    intro: "RACGP curriculum framework: the five domains plus the Aboriginal and Torres Strait Islander Health and Rural Health units, and how each maps to this book.",
    pics: [],
  },
  pccm: {
    title: "Remote & Rural Emergency Care (PCCM)",
    intro: "Primary Clinical Care Manual 12th ed 2025: trauma transfer criteria, GCS/AVPU, anaphylaxis first steps, and every manual topic linked to its sheet in this book.",
    pics: [],
  },
  bariatrics: { title: "Bariatrics, Diet & Exercise", intro: "Obesity assessment, diets, exercise prescription, weight-loss medicines, bariatric surgery and post-op care.", pics: [] },
  driving: { title: "Fitness to Drive – Austroads 2022 Checklist", intro: "Private and commercial standards, GP reporting duties, condition-by-condition non-driving periods and documentation.", pics: [] },
  "centrelink-ndis": { title: "Centrelink DSP & NDIS Documentation Guide", intro: "Medical certificates, DSP impairment tables and FDTS, NDIS access evidence and report-writing pitfalls.", pics: [] },
  "consult-domains": { title: "30 Domains of a GP Consultation", intro: "Ideal consultation: triage, discriminating history, ICE, shared decisions, prevention, safety, safety-netting and closure – with the cascading approach and 10-point safety check.", pics: [] },
  "fitness-to-fly": { title: "Fitness to Fly – Qantas & IATA Guide", intro: "Cabin physiology, Qantas medical clearance, condition-by-condition waiting times, pregnancy, oxygen, VTE prevention and GP documentation.", pics: [] },
  posters: { title: "System History & Examination Posters", intro: "History, systematic examination with pictures, findings and interpretation for each body system.", pics: [] },
  "exam-domains": {
    title: "RACGP & ACRRM Domains in Exams and Consultations",
    intro: "The five RACGP and eight ACRRM domains, clinical areas tested in both fellowships, how AKT/KFP/CCE and FACRRM assessments examine them, and consultation frameworks for face-to-face, telehealth and examination stations.",
    pics: [],
  },
  "immunisations": { title: "Immunisations by Age Group", intro: "NIP schedule with Australian brand names, catch-up, special groups, side effects, contraindications and pre-vaccination checklist.", pics: [] },
  "therapeutics": { title: "Therapeutics", intro: "How drugs work, pharmacokinetics, drug classes by system with doses, side effects, contraindications and interactions.", pics: [] },
  "polypharmacy": { title: "Polypharmacy & Medication Review", intro: "Deprescribing, 10-step review, worked examples and review template.", pics: [] },
  "indigenous-health": { title: "Aboriginal & Torres Strait Islander Health", intro: "Cultural safety, MBS 715, key conditions and presentations, preventive extras.", pics: [] },
  "care-plans": { title: "Health Assessments & Care Plans", intro: "Health assessments by age/group, chronic condition plans, mental health plans and FPS worked examples.", pics: [] },
  "rural-medicine": { title: "Rural & Remote Medicine", intro: "Constraints, typical presentations, retrieval and packaging of casualties.", pics: [] },
  "trauma": { title: "Trauma & Initial Management", intro: "(C)ABCDE, secondary survey, specific injuries, tetanus prophylaxis and transfer.", pics: [] },
  "abuse": { title: "Domestic Violence, Child & Elder Abuse", intro: "Recognition, asking, safety planning, mandatory reporting and workplace abuse.", pics: [] },
  "sleep-medicine": { title: "Sleep Medicine", intro: "OSA, insomnia, microsleeps, narcolepsy, parasomnias, restless legs and paediatric sleep.", pics: [] },
  "older-adults": { title: "Older Adults, Capacity & Palliative Care", intro: "Geriatric presentations, memory testing, capacity, advance directives, DNR, palliative care, driving over 70.", pics: [] },
  "new-drugs": { title: "Latest Drug Releases & New Protocols", intro: "Recent medicines, procedures and screening programs.", pics: [] },
  "occupational": { title: "Occupational Medicine Essentials", intro: "Work-relatedness decisions, zoonoses, injection injuries, burns, falls, whiplash, work stress.", pics: [] },
  "ramadan-diabetes": { title: "Ramadan Fasting with Diabetes", intro: "Risk category, medicine and insulin changes, glucose testing, when to break the fast.", pics: [] },
  specialties: { title: "Specialty Quick Guides", intro: "Military, diving, wilderness and altitude, aviation, marine, HIV and BBV, regenerative, functional, metabolic, dietetics, sports, allergy and immunology.", pics: [] },
};

export const Route = createFileRoute("/ref/$slug")({
  loader: ({ params }) => {
    // Merged into the main Pathology & Imaging chapter (owner 23 Dec 2026): old links open that chapter instead of "page not found".
    if (params.slug === "imaging-results" || params.slug === "pathology-results") throw redirect({ to: "/book", hash: `chapter-${chapterSlug("Choosing & Interpreting Pathology")}` });
    const r = REFS[params.slug];
    if (!r) throw notFound();
    return { title: r.title, intro: r.intro };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Reference"} – GP Desktop Reference` },
      { name: "description", content: loaderData?.intro ?? "" },
      { property: "og:title", content: `${loaderData?.title ?? "Reference"} – GP Desktop Reference` },
      { property: "og:description", content: loaderData?.intro ?? "" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RefPage,
});

function RefPage() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov } = useOverride("reference", slug);
  const r = REFS[slug]!;
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const file = (refFiles as Record<string, string>)[slug];
  const blocked = Boolean(ov?.deleted && !owner);
  useEffect(() => {
    setHtml(null); setFailed(false);
    if (blocked || !file) return;
    let live = true;
    fetch(`/refs/${file}`).then((x) => (x.ok ? x.text() : Promise.reject())).then((t) => live && setHtml(t)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [file, blocked]);
  if (blocked) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <SheetNav items={NAV_R} slug={slug} route="/ref/$slug" back="/book" backLabel="Back to Book" />
      <OwnerToolbar kind="reference" id={slug} source={html ?? ""} format="html" />
      <h1 className="mt-2 font-display text-3xl font-bold text-primary">{r.title}</h1>
      <p className="mb-6 text-muted-foreground">{r.intro}</p>
      {r.pics.length > 0 && (
        <section className="sec blue mb-6">
          <div className="sec-h">Picture examples (illustrative teaching images, AI-generated – not real patient images)</div>
          <div className="grid grid-cols-2 gap-3 p-3">
            {r.pics.map((p) => (
              <figure key={p.title} className="rounded-md border bg-card p-2">
                <img src={p.src} alt={p.title} loading="lazy" width={816} height={816} className="atlas-thumbnail" />
                <figcaption className="mt-2 text-sm"><b>{p.title}</b><br />{p.findings}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {slug === "therapeutics" && (
        <Link to="/guide/$slug" params={{ slug: "drug-safety" }} className="mb-6 block rounded-md border-2 border-sec-red bg-card p-4 hover:bg-secondary">
          <span className="font-bold text-sec-red">💊 Drug Safety chapter</span>
          <span className="block text-sm text-muted-foreground">Pregnancy, children, breastfeeding, drug–drug and drug–food interactions, timing with meals, blood dyscrasias, movement disorders, cognition, organ toxicities, monitoring and 33 parts in all.</span>
        </Link>
      )}
      {slug === "therapeutics" && (
        <Link to="/guide/$slug" params={{ slug: "lifestyle-diet-exercise" }} className="mb-6 block rounded-md border-2 border-sec-green bg-card p-4 hover:bg-secondary">
          <span className="font-bold text-sec-green">🥗 Lifestyle, Diet & Exercise chapter</span>
          <span className="block text-sm text-muted-foreground">Balanced eating and portions, therapeutic diets, weight loss, fitness, and rehabilitation exercises for neck, shoulder, elbow, wrist, hand, TMJ, back, knee and ankle, after surgery and after heart attack.</span>
        </Link>
      )}
      {ov?.body || html ? <PageEditor kind="reference" id={slug} html={ov?.body ?? html ?? ""} original={html ?? ""} className="ref-doc" /> : <p className="text-muted-foreground">{failed ? "This page could not be loaded. Please try again." : "Loading…"}</p>}
      <OwnerToolbar kind="reference" id={slug} source={html ?? ""} format="html" />
      <SheetNav items={NAV_R} slug={slug} route="/ref/$slug" back="/book" backLabel="Back to Book" />
    </main>
  );
}
