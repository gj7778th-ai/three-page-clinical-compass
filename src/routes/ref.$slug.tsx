import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import pathology from "@/data/refs/pathology.html?raw";
import radiology from "@/data/refs/radiology.html?raw";
import fps from "@/data/refs/fps.html?raw";
import highRiskPresentations from "@/data/refs/high-risk-presentations.html?raw";
import developmentAttention from "@/data/refs/development-attention.html?raw";
import teleconsultation from "@/data/refs/teleconsultation.html?raw";
import domains from "@/data/refs/domains.html?raw";
import pccm from "@/data/refs/pccm.html?raw";
import driving from "@/data/refs/driving.html?raw";
import bariatrics from "@/data/refs/bariatrics.html?raw";
import centrelink from "@/data/refs/centrelink-ndis.html?raw";
import consultDomains from "@/data/refs/consult-domains.html?raw";
import posters from "@/data/refs/posters.html?raw";
import fitFly from "@/data/refs/fitness-to-fly.html?raw";
import examDomains from "@/data/refs/exam-domains.html?raw";
import cxrPneumonia from "@/assets/img-cxr-pneumonia.jpg";
import cxrPtx from "@/assets/img-cxr-pneumothorax.jpg";
import ctRing from "@/assets/img-ct-ring-lesion.jpg";
import usStones from "@/assets/img-us-gallstones.jpg";
import gram from "@/assets/img-micro-gram-cocci.jpg";
import bcc from "@/assets/img-biopsy-bcc.jpg";
import malaria from "@/assets/img-film-malaria.jpg";

type Pic = { src: string; title: string; findings: string };
const REFS: Record<string, { title: string; intro: string; html: string; pics: Pic[] }> = {
  "high-risk-presentations": { title: "Four High-Risk Clinical Presentations", intro: "Postoperative dyspnoea, weight loss and bloating, newly diagnosed diabetes, fatigue with drenching night sweats.", html: highRiskPresentations, pics: [] },
  "development-attention": { title: "Child Development and Attention", intro: "School inattention, study concentration, speech delay and social communication differences.", html: developmentAttention, pics: [] },
  pathology: {
    title: "Choosing & Interpreting Pathology",
    intro: "Combined Pathology Test Selection Guide (Australian Clinical Labs + Dorevitch), with microscopy and biopsy examples.",
    html: pathology,
    pics: [
      { src: gram, title: "Gram stain – gram-positive cocci in clusters", findings: "Purple cocci in grape-like clusters among neutrophils → Staphylococcus (e.g. S. aureus in abscess/cellulitis pus)." },
      { src: malaria, title: "Thin blood film – P. falciparum", findings: "Multiple delicate ring forms inside normal-sized red cells, some double chromatin dots → falciparum malaria: same-day referral." },
      { src: bcc, title: "Skin biopsy (H&E) – basal cell carcinoma", findings: "Nests of basaloid cells with peripheral palisading and retraction clefts from stroma → BCC." },
    ],
  },
  radiology: {
    title: "Choosing & Interpreting Imaging",
    intro: "Radiology findings by organ and modality, imaging indications by system, antenatal schedule and TNM examples.",
    html: radiology,
    pics: [
      { src: cxrPneumonia, title: "CXR – right lower lobe pneumonia", findings: "Dense consolidation at right base with air bronchograms; right hemidiaphragm silhouette lost." },
      { src: cxrPtx, title: "CXR – left tension pneumothorax", findings: "Absent lung markings on the left, collapsed lung, mediastinum shifted to the right → immediate decompression." },
      { src: ctRing, title: "CT brain (contrast) – ring-enhancing lesion", findings: "Ring enhancement with central necrosis and surrounding vasogenic oedema → abscess, glioblastoma or metastasis." },
      { src: usStones, title: "Ultrasound – gallstones", findings: "Echogenic foci in the gallbladder with posterior acoustic shadowing → cholelithiasis." },
    ],
  },
  fps: {
    title: "Focused Psychological Strategies – Process",
    intro: "Steps for providing Medicare Focused Psychological Strategies in general practice.",
    html: fps,
    pics: [],
  },
  teleconsultation: {
    title: "Teleconsultation in General Practice",
    intro: "Steps in a teleconsultation, calling the patient, greetings, sign posting, ICE, privacy and confidentiality, limitations, wrapping up and goodbye, and which presentations are suitable or not.",
    html: teleconsultation,
    pics: [],
  },
  domains: {
    title: "Domains of Australian General Practice",
    intro: "RACGP curriculum framework: the five domains plus the Aboriginal and Torres Strait Islander Health and Rural Health units, and how each maps to this book.",
    html: domains,
    pics: [],
  },
  pccm: {
    title: "Remote & Rural Emergency Care (PCCM)",
    intro: "Primary Clinical Care Manual 12th ed 2025: trauma transfer criteria, GCS/AVPU, anaphylaxis first steps, and every manual topic linked to its sheet in this book.",
    html: pccm,
    pics: [],
  },
  bariatrics: { title: "Bariatrics, Diet & Exercise", intro: "Obesity assessment, diets, exercise prescription, weight-loss medicines, bariatric surgery and post-op care.", html: bariatrics, pics: [] },
  driving: { title: "Fitness to Drive – Austroads 2022 Checklist", intro: "Private and commercial standards, GP reporting duties, condition-by-condition non-driving periods and documentation.", html: driving, pics: [] },
  "centrelink-ndis": { title: "Centrelink DSP & NDIS Documentation Guide", intro: "Medical certificates, DSP impairment tables and FDTS, NDIS access evidence and report-writing pitfalls.", html: centrelink, pics: [] },
  "consult-domains": { title: "30 Domains of a GP Consultation", intro: "Ideal consultation: triage, discriminating history, ICE, shared decisions, prevention, safety, safety-netting and closure – with the cascading approach and 10-point safety check.", html: consultDomains, pics: [] },
  "fitness-to-fly": { title: "Fitness to Fly – Qantas & IATA Guide", intro: "Cabin physiology, Qantas medical clearance, condition-by-condition waiting times, pregnancy, oxygen, VTE prevention and GP documentation.", html: fitFly, pics: [] },
  posters: { title: "System History & Examination Posters", intro: "History, systematic examination with pictures, findings and interpretation for each body system.", html: posters, pics: [] },
  "exam-domains": {
    title: "RACGP & ACRRM Domains in Exams and Consultations",
    intro: "The five RACGP and eight ACRRM domains, clinical areas tested in both fellowships, how AKT/KFP/CCE and FACRRM assessments examine them, and consultation frameworks for face-to-face, telehealth and examination stations.",
    html: examDomains,
    pics: [],
  },
};

export const Route = createFileRoute("/ref/$slug")({
  loader: ({ params }) => {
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
  const r = REFS[slug]!;
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/book" className="text-sm underline">← Back to book</Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-primary">{r.title}</h1>
      <p className="mb-6 text-muted-foreground">{r.intro}</p>
      {r.pics.length > 0 && (
        <section className="sec blue mb-6">
          <div className="sec-h">Picture examples (illustrative teaching images, AI-generated – not real patient images)</div>
          <div className="grid gap-4 p-3 sm:grid-cols-2 lg:grid-cols-4">
            {r.pics.map((p) => (
              <figure key={p.title} className="rounded-md border bg-card p-2">
                <img src={p.src} alt={p.title} loading="lazy" width={816} height={816} className="aspect-square w-full rounded object-cover" />
                <figcaption className="mt-2 text-sm"><b>{p.title}</b><br />{p.findings}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      <article className="ref-doc" dangerouslySetInnerHTML={{ __html: r.html }} />
    </main>
  );
}
