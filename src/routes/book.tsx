import { READING_HOME } from "@/lib/readingNavigation";
import { rememberChapter } from "@/lib/lastChapter";
import { searchMatch } from "@/lib/termMatch";
import { CLINICAL_PLATE_GROUPS, groupsByHome } from "@/lib/clinicalPlateGroups";
import { ClinicalPlates } from "@/components/ClinicalPlates";
import { CHAT_GUIDES } from "@/lib/chatGuides";
import { useIsOwner } from "@/lib/owner";
import { ContentListItem } from "@/components/ContentListItem";
import { SearchResults } from "@/components/SearchResults";
import { SearchSuggestions } from "@/components/SearchSuggestions";
import { matchesSearch } from "@/lib/searchSuggestions";
import NAV_DATA from "@/data/refs/contents.json";
import TYPES from "@/data/refs/presentation-types.json";
import emblem from "@/assets/sea-green-vce-emblem.png.asset.json";
import { topicIds } from "@/lib/topics";
import { titleKeyword } from "@/lib/highlight";
import { PART4_CHAPTERS } from "@/lib/procedureCatalogue";
import { EXAM_TOPIC, EXAM_MODULES } from "@/lib/examModules";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { chapterSlug } from "@/lib/chapterNav";
import { useAllOverrides } from "@/lib/owner";
import { Button } from "@/components/ui/button";
import { builtNumbers } from "@/lib/presentations";
import { builtConditions } from "@/lib/conditionSheets";
import { useConditionCatalog, groupConditions } from "@/lib/conditionCatalog";
import { aidsForTopic, GP_AIDS } from "@/lib/gpAids";
import { useShowConditions, useShowProcedures } from "@/lib/devPreview";
import { presentationChapters, skills, catalogueItems, guideFor, guidesByChapter, GUIDE_HOME, chapterLabel } from "@/lib/chapters";

const LIFESTYLE_CHAPTERS = ["Preventive Care: Health Checks, Care Plans, Immunisation & Screening", "Musculoskeletal System & Spine"];
import { ECG_CHAPTER, ecgTopics, ecgSlug } from "@/lib/ecgTopics";
export const Route = createFileRoute("/book")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => (typeof s["q"] === "string" ? { q: s["q"] } : {}),
  head: () => ({
    meta: [
      { title: "GP Atlas – Contents: Presentations, Conditions, Skills & Procedures" },
      { name: "description", content: "Australian GP reference: patient presentations, skills and guides, Exam Studio, and procedures." },
      { property: "og:title", content: "GP Atlas – Contents: Presentations, Conditions, Skills & Procedures" },
      { property: "og:description", content: "Clinical skills, patient presentations, guides and exam practice for Australian general practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const built = builtNumbers;
const COLORS = ["red", "blue", "green", "orange", "purple", "teal"];
// Part 1 = presentations plus the former Part 4 skill chapters: these lead, care plans close, the rest follow presentations.
const LEAD_NAMES = ["History Taking", "Physical Examination", "GP Aids: Calculators, Questionnaires & Scores"];
const CARE = "Health Assessments & Care Plans";
const unhomed = skills.filter((c) => !GUIDE_HOME[c.name]);
const LEAD = LEAD_NAMES.map((n) => skills.find((c) => c.name === n)).filter((c): c is (typeof skills)[number] => !!c);
// The 30 consultation domains guide stays reachable at /ref/consult-domains but is left out of the Domains chapters list (owner, 1 Dec 2026).
// Specialty Quick Guides now sit in Clinical Guides (owner change order, 6 Dec 2026).
const HIDDEN_SKILLS = ["30 Domains of a GP Consultation", "Specialty Quick Guides"];
// Imaging is shown inside the Pathology chapter (pathology first, radiology second).
const IMAGING = "Choosing & Interpreting Imaging", PATHOLOGY = "Choosing & Interpreting Pathology";
// Standalone chapters without a /ref page open the app page that holds their content (owner: chapter 67 did not open).
const ALT_PAGE = { "symptom-navigation": "/symptoms", "presentation-index": "/contents", "gp-domain-practice": "/gp-domains", "physical-signs": "/signs", "clinical-library": "/guide", "diagnostic-panels": "/panels", "pathology-results": "/guide/pathology-results", "imaging-results": "/guide/imaging-results" } as const;
const altOf = (slug?: string) => (slug && slug in ALT_PAGE ? ALT_PAGE[slug as keyof typeof ALT_PAGE] : undefined);
// Old index chapters 3–4 removed from the Book (owner 9 Dec 2026); their presentations live in their system chapters; /symptoms and /contents stay.
const REMOVED_INDEX = ["Symptom Assessment & Presentation Navigation", "Body-System Assessment & Presentations Index"];
// Results chapters that never had their own text are merged into the main Pathology & Imaging chapter (owner 23 Dec 2026); their old links open that chapter.
const MERGED_RESULTS = ["Imaging Results: Patient-Friendly Interpretation & GP Action", "Pathology & Serology Results: Patient-Friendly Interpretation & GP Action"];
const TAIL = unhomed.filter((c) => !LEAD_NAMES.includes(c.name) && !REMOVED_INDEX.includes(c.name) && !MERGED_RESULTS.includes(c.name) && !HIDDEN_SKILLS.includes(c.name) && c.name !== IMAGING);
const EBM = GP_AIDS.filter((a) => a.slug.startsWith("ebm-"));

function Placeholder({ label, t }: { label: string; t: string }) {
  const editor = useIsOwner();
  if (topicIds.has(label)) return (
    <ContentListItem kind="reference" id={`topic:${label}`}><Link to="/t/$id" params={{ id: label }} className="flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">
      <span className="letter">{label}</span><span><KeywordTitle t={t} /></span>
    </Link></ContentListItem>
  );
  const g = label.startsWith("P") && !label.startsWith("PR") ? guideFor(t) : undefined;
  if (g) return (
    <ContentListItem kind="reference" id={String(g)}><Link to="/ref/$slug" params={{ slug: g }} className="flex gap-3 rounded-md border border-dashed bg-card p-3 opacity-80 hover:border-primary hover:bg-secondary hover:opacity-100">
      <span className="letter">{label}</span><span><KeywordTitle t={t} /> <span className="ml-1 rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">Guide only</span></span>
    </Link></ContentListItem>
  );
  // Owner: unwritten topics are hidden from readers; owner/editors still see them.
  if (!editor) return null;
  return (
    <div aria-disabled="true" title="Not yet written" className="flex cursor-not-allowed select-none gap-3 rounded-md border border-dashed bg-muted p-3 text-muted-foreground opacity-50">
      <span className="letter grayscale">{label}</span><span><KeywordTitle t={t} /> <span className="ml-1 rounded border px-1.5 py-0.5 text-xs">Not yet written</span></span>
    </div>
  );
}

function Index() {
  const { q } = Route.useSearch();
  const qp = q ?? "";
  const navigate = Route.useNavigate();
  const setQp = (value: string) => { void navigate({ search: (prev) => ({ ...prev, q: value || undefined }), replace: true }); };
  const [qc, setQc] = useState("");
  const [rv, setRv] = useState<"all" | "ai" | "reviewed">("all");
  const [drafted, setDrafted] = useState<Set<number>>(new Set());
  useEffect(() => { fetch("/data/citation-flags.json").then((r) => (r.ok ? r.json() : {})).then((f: Record<string, { drafted?: 1 }>) => setDrafted(new Set(Object.entries(f).filter(([, v]) => v.drafted).map(([k]) => Number(k))))).catch(() => {}); }, []);
  const { data: ovs } = useAllOverrides("presentation");
  const reviewedSet = new Set((ovs ?? []).filter((o) => o.status === "reviewed").map((o) => Number(o.key)));
  // AI-drafted = carries the unreviewed flag and not yet marked reviewed by the owner.
  const reviewOk = (n: number) => rv === "all" || (built.has(n) && (rv === "reviewed" ? reviewedSet.has(n) : drafted.has(n) && !reviewedSet.has(n)));
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h.startsWith("chapter-")) return;
    const c = presentationChapters.find((x) => chapterSlug(x.name) === h.slice(8));
    const s = skills.find((x) => chapterSlug(x.name) === h.slice(8));
    if (!c && !s) return;
    setOpen(c ? "p:" + c.name : "s:" + s!.name);
    requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView());
  }, []);
  const showCond = useShowConditions();
  const showProc = useShowProcedures();
  const conditions = useConditionCatalog(showCond);
  const conditionSystems = useMemo(() => groupConditions(conditions), [conditions]);

  const toggle = (k: string) => {
    // Keep the clicked chapter header where it is, so the chapter opens downwards like a dropdown.
    const el = document.activeElement as HTMLElement | null;
    const before = el?.getBoundingClientRect().top ?? 0;
    setOpen(open === k ? null : k);
    requestAnimationFrame(() => { if (el) window.scrollBy(0, el.getBoundingClientRect().top - before); });
  };
  const has = (t: string, q: string) => searchMatch(t, q);

  const renderSkill = (c: (typeof skills)[number], num: number, sub?: boolean) => {
        const items = c.topics;
        const relatedPresentations = presentationChapters.find((chapter) => chapter.name === c.name)?.items ?? [];
        const nestedGuides = guidesByChapter(c.name);
        const k = "s:" + c.name, isOpen = open === k;
        return (
          <ContentListItem key={k} kind="reference" id={`chapter:${chapterSlug(c.name)}`}><section id={sub ? undefined : `chapter-${chapterSlug(c.name)}`} className={`scroll-mt-4 sec ${COLORS[num % 6]} ${sub ? "mx-3 mb-3" : "mb-3"}`}>
            <Button variant="ghost" onClick={() => toggle(k)} aria-expanded={isOpen} className="sec-h h-auto w-full justify-start whitespace-normal rounded-none text-left text-lg hover:bg-secondary">
              <span className="flex-1">{sub ? "" : `${num}. `}{sub ? (c.name === PATHOLOGY ? "A. Pathology" : "B. Radiology & Imaging") : chapterLabel(c.name)}</span>
              <span className="shrink-0 text-sm font-normal">S{c.topics[0]?.seq}{c.topics.length > 1 ? `–S${c.topics.at(-1)?.seq}` : ""}</span>
            </Button>
            {isOpen && c.name === "History Taking" && <ContentListItem kind="guide" id={String("medical-pronunciation")}><Link to="/guide/$slug" params={{ slug: "medical-pronunciation" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🗣️ Medical Pronunciation Handbook (difficult terms, eponyms and patient names)</Link></ContentListItem>}
            {isOpen && c.name.startsWith("Adolescent Health") && <ContentListItem kind="guide" id={String("adolescent-gender-health")}><Link to="/guide/$slug" params={{ slug: "adolescent-gender-health" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧑 Adolescent Health and Gender Dysphoria – full guide</Link></ContentListItem>}
            {isOpen && c.name === "Genes, Chromosomes & Patterns of Inheritance" && <ContentListItem kind="guide" id={String("genetics-master")}><Link to="/guide/$slug" params={{ slug: "genetics-master" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧬 Genetics, Genomics &amp; Genetic Counselling chapter (full reading)</Link></ContentListItem>}
            {isOpen && c.name === "Genes, Chromosomes & Patterns of Inheritance" && <ContentListItem kind="guide" id="genetics-consultation-referral"><Link to="/guide/$slug" params={{ slug: "genetics-consultation-referral" }} className="mx-3 mt-2 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🩺 How to conduct a genetic consultation and referral</Link></ContentListItem>}
            {isOpen && nestedGuides.map((g) => g.ref && altOf(g.ref.slug) ? <Link key={g.name} to={altOf(g.ref.slug)!} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📋 {g.name} · S{g.topics[0]?.seq}</Link> : g.ref ? <ContentListItem key={g.name} kind="reference" id={String(g.ref.slug)}><Link key={g.name} to="/ref/$slug" params={{ slug: g.ref.slug }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">{g.name} · S{g.topics[0]?.seq}</Link></ContentListItem> : null)}
            {isOpen && relatedPresentations.length > 0 && <ul className="grid gap-2 p-3 sm:grid-cols-2">{relatedPresentations.map((p) => <li key={p.n}>{built.has(p.n) ? <ContentListItem kind="presentation" id={String(String(p.n))}><Link to="/p/$num" params={{ num: String(p.n) }} className="block rounded-md border bg-card p-3 hover:bg-secondary">P{p.seq} · {p.t} <TypeBadge n={p.n} /></Link></ContentListItem> : <Placeholder label={`P${p.seq}`} t={p.t} />}</li>)}</ul>}
            {isOpen && c.name === "Choosing & Interpreting Pathology" && <ContentListItem kind="guide" id={String("pathology-test-selection")}><Link to="/guide/$slug" params={{ slug: "pathology-test-selection" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">Pathology test selection &amp; interpretation guide</Link></ContentListItem>}
            {isOpen && c.name === "Choosing & Interpreting Pathology" && <ContentListItem kind="guide" id="neurophysiology-reading"><Link to="/guide/$slug" params={{ slug: "neurophysiology-reading" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">How to read EEG, ECG, EMG and NCS</Link></ContentListItem>}
            {isOpen && c.name === PATHOLOGY && <div className="grid gap-2 p-3 sm:grid-cols-2">{CHAT_GUIDES.filter((g) => ["illustrated-pathology", "electrophysiology-illustrated"].includes(g.slug)).map((g) => <ContentListItem key={g.slug} kind="guide" id={g.slug}><Link to="/guide/$slug" params={{ slug: g.slug }} className="block rounded-md border bg-card p-3 font-medium hover:bg-secondary">{g.title}</Link></ContentListItem>)}</div>}
            {isOpen && c.ref?.slug === "physical-signs" && <ContentListItem kind="guide" id="clinical-syndromes"><Link to="/guide/$slug" params={{ slug: "clinical-syndromes" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">Illustrated Atlas of Clinical Syndromes</Link></ContentListItem>}
            {isOpen && c.ref?.slug === "physical-signs" && <ContentListItem kind="guide" id="clinical-signs-compendium"><Link to="/guide/$slug" params={{ slug: "clinical-signs-compendium" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">Clinical Signs — comprehensive chapter, uploaded catalogues and pictures</Link></ContentListItem>}
            {isOpen && c.ref?.slug === "physical-signs" && <div className="mx-3 mt-2 grid gap-2 sm:grid-cols-3">
              <ContentListItem kind="guide" id="clinical-signs-physical"><Link to="/guide/$slug" params={{ slug: "clinical-signs-physical" }} className="block rounded-md border bg-card p-3 text-sm font-medium hover:bg-secondary">Physical &amp; clinical signs</Link></ContentListItem>
              <ContentListItem kind="guide" id="clinical-signs-radiology"><Link to="/guide/$slug" params={{ slug: "clinical-signs-radiology" }} className="block rounded-md border bg-card p-3 text-sm font-medium hover:bg-secondary">Radiological signs</Link></ContentListItem>
              <ContentListItem kind="guide" id="clinical-signs-pathology"><Link to="/guide/$slug" params={{ slug: "clinical-signs-pathology" }} className="block rounded-md border bg-card p-3 text-sm font-medium hover:bg-secondary">Pathology &amp; microscopy signs</Link></ContentListItem>
            </div>}
            {isOpen && /Sports Medicine/.test(c.name) && <ContentListItem kind="guide" id={String("anti-doping-drug-testing")}><Link to="/guide/$slug" params={{ slug: "anti-doping-drug-testing" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🏅 Anti-doping, drug testing &amp; therapeutic use exemptions guide</Link></ContentListItem>}
            {isOpen && /Forensic|^Miscellaneous$/.test(c.name) && <ContentListItem kind="guide" id={String("police-blood-alcohol-testing")}><Link to="/guide/$slug" params={{ slug: "police-blood-alcohol-testing" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🚔 Police and patient-requested blood alcohol testing guide</Link></ContentListItem>}
            {isOpen && c.name === "Cannabis Medicine" && <ContentListItem kind="guide" id={String("cannabis-medicine")}><Link to="/guide/$slug" params={{ slug: "cannabis-medicine" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🌿 Cannabis Medicine guide – plants, products and prescribing</Link></ContentListItem>}
            {isOpen && c.name === "Choosing & Interpreting Imaging" && <div className="grid gap-2 p-3 sm:grid-cols-2">{["diagnostic-imaging", "imaging-pathways", "radiology-album"].map((slug) => <ContentListItem key={slug} kind="guide" id={slug}><Link key={slug} to="/guide/$slug" params={{ slug }} className="rounded-md border bg-card p-3 font-medium hover:bg-secondary">{slug === "diagnostic-imaging" ? "Diagnostic imaging illustrated handbook" : slug === "imaging-pathways" ? "Imaging pathways – which test first" : "Radiology Album"}</Link></ContentListItem>)}</div>}
            {isOpen && c.name === IMAGING && <ContentListItem kind="guide" id="radiology-interpretation"><Link to="/guide/$slug" params={{ slug: "radiology-interpretation" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">How to Interpret Radiology – complete illustrated chapter</Link></ContentListItem>}
            {isOpen && c.name.startsWith("GP Aids") && <div className="grid gap-2 p-3 sm:grid-cols-2">{["autism-spectrum", "developmental-delay"].map((slug) => <ContentListItem key={slug} kind="guide" id={slug}><Link key={slug} to="/guide/$slug" params={{ slug }} className="rounded-md border bg-card p-3 font-medium hover:bg-secondary">{slug === "autism-spectrum" ? "Autism assessment" : slug === "developmental-delay" ? "Developmental delay assessment" : "Medical Statistics & Evidence-Based Medicine"}</Link></ContentListItem>)}</div>}
            {isOpen && c.name === "Choosing & Interpreting Imaging" && <ContentListItem kind="guide" id={String("imaging-test-selection")}><Link to="/guide/$slug" params={{ slug: "imaging-test-selection" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🩻 Imaging Test Selection &amp; Interpretation Guide</Link></ContentListItem>}
            {isOpen && (c.ref?.slug === "symptom-navigation" || c.ref?.slug === "presentation-index") && <NavChapter mode={c.ref.slug === "symptom-navigation" ? "az" : "sys"} />}
            {isOpen && altOf(c.ref?.slug) && c.topics.length > 1 && <Link to={altOf(c.ref?.slug)!} className="mx-3 mt-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📖 Open {c.name}</Link>}
            {isOpen && c.ref && !altOf(c.ref.slug) && (
              <ContentListItem kind="reference" id={String(c.ref.slug)}><Link to="/ref/$slug" params={{ slug: c.ref.slug }} className="mx-3 mt-3 flex gap-3 rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📖 {c.ref.label}</Link></ContentListItem>
            )}
            {isOpen && c.name.startsWith("GP Aids") && <Link to="/gp-aids" className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧮 Open all GP Aids calculators and scores</Link>}
            {isOpen && c.name === CARE && <Link to="/care-plan" className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📋 Open all care plan and health assessment sheets</Link>}
            {isOpen && <ul className="grid gap-2 p-3 sm:grid-cols-2">{items.map((t) => <li key={t.seq}>{c.name === "Genes, Chromosomes & Patterns of Inheritance" ? <ContentListItem kind="guide" id={String(`genetics-core-${String(items.indexOf(t) + 1).padStart(2, "0")}`)}><Link to="/guide/$slug" params={{ slug: `genetics-core-${String(items.indexOf(t) + 1).padStart(2, "0")}` }} className="flex gap-3 rounded-md border bg-card p-3 hover:bg-secondary"><span className="letter">S{t.seq}</span><span>{t.t}</span></Link></ContentListItem> : (c.name === "Physical Examination" && t.t === "Remote (telehealth) examination") ? <div className="grid gap-1"><ContentListItem kind="guide" id={String("teleconsultation")}><Link to="/guide/$slug" params={{ slug: "teleconsultation" }} hash="chapter-4-remote-examination-lookmovemeasuretestverify" className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t} – patient-assisted LOOK–MOVE–MEASURE–TEST–VERIFY</span></Link></ContentListItem><ContentListItem kind="presentation" id={String("2619")}><Link to="/p/$num" params={{ num: "2619" }} className="pl-3 text-sm text-primary underline">See also: Remote physical exam techniques on video</Link></ContentListItem></div> : (c.name === "Physical Examination" && t.t === "General inspection and vital signs") ? <div className="grid gap-1"><Link to="/exam/$slug" params={{ slug: EXAM_TOPIC[t.t]! }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link><div className="pl-3"><Link to="/exam/$slug" params={{ slug: "amc-physical-exam-cards" }} className="text-sm font-semibold text-primary underline">AMC Physical Examination – 30+ rapid short cards</Link></div></div> : (c.name === "Physical Examination" && EXAM_TOPIC[t.t]) ? (EXAM_MODULES.find((m) => m.slug === EXAM_TOPIC[t.t])?.group === "Musculoskeletal" || /^Musculoskeletal/.test(t.t)) ? <div className="grid gap-1"><Link to="/exam/$slug" params={{ slug: EXAM_TOPIC[t.t]! }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link><ul aria-label="Joint examinations" className="grid gap-1 pl-3">{EXAM_MODULES.filter((m) => m.group === EXAM_MODULES.find((x) => x.slug === "shoulder")?.group).map((m) => <li key={m.slug}><ContentListItem kind="exam" id={m.slug}><Link to="/exam/$slug" params={{ slug: m.slug }} className="text-sm text-primary underline">{m.title}{m.slug === "shoulder" ? " – examination and special tests" : ""}</Link></ContentListItem></li>)}</ul></div> : <Link to="/exam/$slug" params={{ slug: EXAM_TOPIC[t.t]! }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link> : (c.name.startsWith("GP Aids") && aidsForTopic(t.t)[0]) ? <Link to="/gp-aids/$slug" params={{ slug: aidsForTopic(t.t)[0]!.slug }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link> : (c.name === ECG_CHAPTER && ecgTopics.some((e) => e.t === t.t)) ? <Link to="/ecg/$slug" params={{ slug: ecgSlug(t.t) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link> : c.name.startsWith("Adolescent Health") ? <ContentListItem kind="guide" id={String("adolescent-gender-health")}><Link to="/guide/$slug" params={{ slug: "adolescent-gender-health" }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link></ContentListItem> : c.name === "History Taking" ? <Link to="/exam/$slug" params={{ slug: "history" }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link> : c.ref?.slug === "physical-signs" ? <div className="grid gap-1"><Link to="/guide/$slug" params={{ slug: "clinical-picture-atlas" }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">Atlas</span></Link><div className="pl-3 text-sm font-semibold">Clinical plates</div><ul aria-label="Clinical plate groups" className="grid gap-1 pl-3">{CLINICAL_PLATE_GROUPS.map((g) => <li key={g.key}><Link to="/clinical-plates" search={{ group: g.key }} className="text-sm text-primary underline">{g.title}</Link></li>)}</ul></div> : altOf(c.ref?.slug) ? <Link to={altOf(c.ref?.slug)!} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}{c.topics.length === 1 ? " – full guide" : ""}</span></Link> : c.ref ? <ContentListItem kind="reference" id={String(c.ref.slug)}><Link to="/ref/$slug" params={{ slug: c.ref.slug }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">S{t.seq}</span><span className="min-w-0 break-words">{t.t}</span></Link></ContentListItem> : <Placeholder label={`S${t.seq}`} t={t.t} />}</li>)}</ul>}
            {isOpen && c.name === "Physical Examination" && <div className="px-3"><h3 className="mt-2 font-semibold">Physical signs plates by system</h3>{groupsByHome("exam").map((k) => <div key={k}><h4 className="mt-3 text-sm font-semibold text-primary">{CLINICAL_PLATE_GROUPS.find((g) => g.key === k)?.title}</h4><ClinicalPlates groups={[k]} /></div>)}</div>}
            {isOpen && c.name === "Physical Examination" && <div className="px-3 pb-3"><h3 className="mb-2 font-semibold">Surgical examinations</h3><ul className="grid gap-2 sm:grid-cols-2">{EXAM_MODULES.filter((m) => m.group === "Surgical").map((m) => <li key={m.slug}><ContentListItem kind="exam" id={m.slug}><Link to="/exam/$slug" params={{ slug: m.slug }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="min-w-0 break-words">{m.title}</span></Link></ContentListItem></li>)}</ul><h3 className="mb-2 mt-4 font-semibold">Miscellaneous examination stations <Link to="/amc-topics" className="ml-2 text-sm font-normal underline">All misc topics →</Link></h3><ul className="grid gap-2 sm:grid-cols-2">{EXAM_MODULES.filter((m) => m.group === "Misc").map((m) => <li key={m.slug}><ContentListItem kind="exam" id={m.slug}><Link to="/exam/$slug" params={{ slug: m.slug }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="min-w-0 break-words">{m.title}</span></Link></ContentListItem></li>)}</ul></div>}
          </section></ContentListItem>
        );
  };
  let no = 0; // chapter numbers follow what is shown, with no gaps
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" onClickCapture={(e) => { const sec = (e.target as HTMLElement).closest?.("section[id^='chapter-']"); if (sec && (e.target as HTMLElement).closest("a")) rememberChapter(sec.id); }}>
      <header className="sheet-header mb-6">
        <img src={emblem.url} alt="Vita Clinical Education" width={96} height={96} style={{ width: "12mm", height: "12mm" }} className="shrink-0 object-contain" draggable={false} />
        <div>
          <h1 className="sheet-title text-4xl">GP Desktop Reference</h1>
          <p className="font-display text-lg">
            Part 1 {catalogueItems.length} Presentations, Skills & Tools · Part 2 Emergencies · Part 3 Exam Studio{showProc ? " · Part 4 Procedures & Skin Surgery" : ""}{showCond ? ` · Part 5 ${conditions.length} Conditions by Specialty` : ""}
          </p>
          <p className="text-sm text-muted-foreground">
            Written so far: {builtNumbers.size} of {catalogueItems.length} presentations{showCond ? ` · ${builtConditions.size} of ${conditions.length} conditions` : ""}
          </p>
        </div>
      </header>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <input value={qp} onChange={(e) => setQp(e.target.value)} placeholder="🔎 Search a presentation…" aria-label="Search a presentation"
          className="w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
        <select aria-label="Review status" value={rv} onChange={(e) => setRv(e.target.value as typeof rv)} className="w-full rounded-lg border bg-card px-4 py-3 text-base">
          <option value="all">All presentation sheets</option>
          <option value="ai">For clinical review</option>
          <option value="reviewed">Reviewed by the clinical team</option>
        </select>
        {showCond && <input value={qc} onChange={(e) => setQc(e.target.value)} placeholder="🔎 Search a condition…" aria-label="Search a condition"
          className="w-full rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />}
      </div>

      <SearchSuggestions onChoose={setQp} />
      <SearchResults q={qp} />
      <Link to="/atlas" hash="how-to-use" className="mb-3 block rounded-md border bg-card p-4 font-medium hover:border-primary hover:bg-secondary">How to Use GP Atlas</Link>
      <Link to="/foreword" className="mb-4 block rounded-md border bg-card p-4 font-medium hover:border-primary hover:bg-secondary">📜 About GP Atlas &amp; Foreword, clinical disclaimer &amp; copyright</Link>
      <section id="presentations" className="part1-panel mb-4 mt-8 scroll-mt-4 rounded-lg p-5 shadow-md">
        <h2 className="font-display text-3xl font-bold">Part 1 – Patient Presentations &amp; Clinical Aids</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-base">
          {["Presentations", "History Taking", "Physical Examination", "GP Aids", "Clinical Guides", "Decision Pathways", "Care Plans", "and more"].map((t) => <span key={t} className="part1-chip rounded-md px-3 py-1.5 font-semibold">{t}</span>)}
        </div>
      </section>
      <ContentListItem kind="guide" id={String("shuttlecock-approach")}><Link to="/guide/$slug" params={{ slug: "shuttlecock-approach" }} className="mb-3 block rounded-md border-2 border-sec-purple bg-card p-4 text-sec-purple text-lg font-semibold hover:border-primary hover:bg-secondary">Introduction · The Shuttlecock Approach to Symptom Analysis</Link></ContentListItem>
      <ContentListItem kind="guide" id={String("art-of-consultation")}><Link to="/guide/$slug" params={{ slug: "art-of-consultation" }} className="mb-3 block rounded-md border-2 border-sec-purple bg-card p-4 text-sec-purple text-lg font-semibold hover:border-primary hover:bg-secondary">Opening chapter · The Art of Consultation in Medicine</Link></ContentListItem>
      {LEAD.map((c) => renderSkill(c, ++no))}
      {presentationChapters.map((c) => {
        if (skills.some((s) => s.name === c.name && !GUIDE_HOME[s.name])) return null;
        const items = c.items.filter((p) => matchesSearch(`${p.t} P${p.seq} ${c.name}`, qp) && reviewOk(p.n));
        const guides = guidesByChapter(c.name);
        if ((qp || rv !== "all") && !items.length) return null;
        if (!c.items.length && !guides.length) return null;
        const ci = no++;
        const k = "p:" + c.name, isOpen = !!qp || rv !== "all" || open === k;
        const done = c.items.filter((p) => built.has(p.n)).length;
        return (
          <ContentListItem key={k} kind="reference" id={`chapter:${chapterSlug(c.name)}`}><section id={`chapter-${chapterSlug(c.name)}`} className={`scroll-mt-4 sec ${COLORS[ci % 6]} mb-3 ${done === 0 && !guides.length ? "opacity-60 grayscale" : ""}`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{ci + 1}. {chapterLabel(c.name)}</span>
              <span className="text-sm font-normal">{done === 0 && !guides.length ? <span className="mr-2 rounded bg-secondary px-1.5 py-0.5 text-xs">Coming soon</span> : null}{done} / {c.items.length} written</span>
            </button>
            {isOpen && c.name === "Local Anaesthesia & Procedures" && <ContentListItem kind="guide" id={String("local-anaesthesia")}><Link to="/guide/$slug" params={{ slug: "local-anaesthesia" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">💉 Local, Regional &amp; Topical Anaesthesia chapter (field and nerve blocks, Bier's block, EMLA, sucrose)</Link></ContentListItem>}
            {isOpen && c.name === "Rural & Remote Medicine" && <ContentListItem kind="guide" id={String("rural-remote-medicine")}><Link to="/guide/$slug" params={{ slug: "rural-remote-medicine" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🚁 Rural &amp; Remote Medicine reading chapter (17 areas, 170 cases)</Link></ContentListItem>}
            {isOpen && LIFESTYLE_CHAPTERS.includes(c.name) && <ContentListItem kind="guide" id={String("lifestyle-diet-exercise")}><Link to="/guide/$slug" params={{ slug: "lifestyle-diet-exercise" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🥗 Lifestyle, Diet &amp; Exercise chapter</Link></ContentListItem>}
            {isOpen && guides.some((g) => g.name === CARE) && <Link to="/care-plan" className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📋 Health assessments &amp; care plans – open all sheets</Link>}
            {isOpen && guides.length > 0 && (
              <div className="mx-3 mt-3 flex flex-wrap gap-2">
                {guides.map((g) => g.ref
                  ? <ContentListItem key={g.name} kind="reference" id={String(g.ref.slug)}><Link key={g.name} to="/ref/$slug" params={{ slug: g.ref.slug }} className="rounded-md border bg-card px-3 py-2 text-sm font-medium hover:border-primary hover:bg-secondary">📖 {g.name} <span className="font-mono text-muted-foreground">S{g.topics[0]?.seq}{g.topics.length > 1 ? `–S${g.topics.at(-1)?.seq}` : ""}</span></Link></ContentListItem>
                  : <span key={g.name} className="rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground">📖 {g.name} (S{g.topics[0]?.seq}–S{g.topics.at(-1)?.seq})</span>)}
                {guides.some((g) => g.name === "Focused Psychological Strategies") && <ContentListItem kind="guide" id={String("fps-stations")}><Link to="/guide/$slug" params={{ slug: "fps-stations" }} className="rounded-md border bg-card px-3 py-2 text-sm font-medium hover:border-primary hover:bg-secondary">🧠 FPS example dialogues</Link></ContentListItem>}
              </div>
            )}
            {isOpen && readingFor(c.name).length > 0 && (
              <div className="mx-3 mt-3 rounded-md border bg-card p-3">
                <p className="mb-2 text-sm font-bold text-primary">📖 Reading</p>
                <ul className="grid gap-1 sm:grid-cols-2">{readingFor(c.name).map((g) => <li key={g.slug}><ContentListItem kind="guide" id={g.slug}><Link to="/guide/$slug" params={{ slug: g.slug }} className="block rounded px-2 py-1 text-sm font-medium hover:bg-secondary">{g.title}</Link></ContentListItem></li>)}</ul>
                <p className="mt-3 text-sm font-bold text-primary">🩺 Presentations</p>
              </div>
            )}
            {isOpen && (
              <ul className="grid gap-2 p-3 sm:grid-cols-2">
                {items.map((p) => (
                  <li key={p.n}>
                    {built.has(p.n) ? (
                      <ContentListItem kind="presentation" id={String(String(p.n))}><Link to="/p/$num" params={{ num: String(p.n) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary">
                        <span className="letter">P{p.seq}</span><span className="font-medium"><KeywordTitle t={p.t} /></span><span className="shrink-0 self-start"><TypeBadge n={p.n} /></span>
                        
                        {reviewedSet.has(p.n) && <span className="ml-auto shrink-0 self-start rounded bg-emerald-100 px-1.5 py-0.5 text-xs text-emerald-900">Reviewed</span>}
                      </Link></ContentListItem>
                    ) : <Placeholder label={`P${p.seq}`} t={p.t} />}
                  </li>
                ))}
              </ul>
            )}
          </section></ContentListItem>
        );
      })}

      {TAIL.map((c) => c.name !== PATHOLOGY ? renderSkill(c, ++no) : (() => { const n = ++no; const img = skills.find((x) => x.name === IMAGING); return (
        <ContentListItem key="merged-path-img" kind="reference" id="chapter:pathology-imaging"><section id="chapter-pathology-imaging" className={`sec ${COLORS[n % 6]} mb-3 scroll-mt-4`}>
          <div className="sec-h text-lg"><span className="flex-1">{n}. Pathology and Imaging – Test Selection &amp; Interpretation</span></div>
          <div className="pt-3">{renderSkill(c, n, true)}{img && renderSkill(img, n + 1, true)}</div>
        </section></ContentListItem>); })())}
      {(() => { const n = ++no; const k = "ebm", isOpen = open === k; return (
        <ContentListItem key={k} kind="reference" id="chapter:evidence-based-medicine"><section id="chapter-evidence-based-medicine" className={`sec ${COLORS[n % 6]} mb-3 scroll-mt-4`}>
          <Button variant="ghost" onClick={() => toggle(k)} aria-expanded={isOpen} className="sec-h h-auto w-full justify-start whitespace-normal rounded-none text-left text-lg hover:bg-secondary"><span className="flex-1">{n}. Medical Statistics &amp; Evidence-Based Medicine</span><span className="shrink-0 text-sm font-normal">EBM 1–{EBM.length}</span></Button>
          {isOpen && <ContentListItem kind="guide" id={String("medical-statistics")}><Link to="/guide/$slug" params={{ slug: "medical-statistics" }} className="mx-3 mt-3 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">📊 Medical Statistics &amp; Evidence-Based Medicine – full chapter with diagrams</Link></ContentListItem>}
          {isOpen && <div className="grid gap-2 p-3 sm:grid-cols-2">{CHAT_GUIDES.filter((g) => g.group === "GP Aids & Evidence-Based Medicine" && g.slug.startsWith("ebm-")).map((g) => <ContentListItem key={g.slug} kind="guide" id={g.slug}><Link to="/guide/$slug" params={{ slug: g.slug }} className="block rounded-md border bg-card p-3 font-medium hover:bg-secondary">{g.title}</Link></ContentListItem>)}</div>}
          {isOpen && <a href="/tools/ebm-atlas.html" target="_blank" rel="noopener" className="mx-3 mt-2 block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">🧮 EBM &amp; Statistics Atlas – calculators and practice (2×2 tables, likelihood ratios, NNT/NNH, pre/post-test probability)</a>}
          {isOpen && <ul className="grid gap-2 p-3 sm:grid-cols-2">{EBM.map((a) => <li key={a.slug}><ContentListItem kind="gp-aid" id={a.slug}><Link to="/gp-aids/$slug" params={{ slug: a.slug }} className="block rounded-md border bg-card p-3 font-medium hover:border-primary hover:bg-secondary">{a.title}</Link></ContentListItem></li>)}</ul>}
        </section></ContentListItem>); })()}

      <Link to="/guide" className="tab-3 tab-head mb-3 block rounded-md p-4 text-lg font-bold shadow hover:opacity-90">{++no}. 📖 Clinical Guides and Resources</Link>
      <Link to="/pathways" className="tab-8 tab-head mb-3 block rounded-md p-4 text-lg font-bold shadow hover:opacity-90">{++no}. 🧭 Clinical Decision Pathways</Link>

      <section id="emergencies" className="part1-panel mb-3 mt-8 scroll-mt-4 rounded-lg p-5 shadow-md">
        <h2 className="mb-2 font-display text-3xl font-bold">Part 2 – Emergencies in Primary Care</h2>
        <p className="mb-3 font-display text-lg font-semibold">Primary survey · Life support · Airway · Emergency drugs · ECG · Emergency sheets</p>
        <Link to="/emergencies" className="tab-1 tab-head inline-block rounded-md px-6 py-3 text-lg font-bold shadow hover:opacity-90">🚑 Open Emergencies</Link>
      </section>

      <section id="exam-studio" className="part1-panel mb-3 mt-8 scroll-mt-4 rounded-lg p-5 shadow-md">
        <h2 className="mb-2 font-display text-3xl font-bold">Part 3 – Exam Studio</h2>
        <p className="mb-3 font-display text-lg font-semibold">MCQ · EMQ · KFP · StAMPS · CCE · OSCE</p>
        <Link to="/exam-studio" className="studio-btn inline-block rounded-md px-6 py-3 text-lg font-bold shadow">🎓 Open Exam Studio</Link>
        <div className="mt-4 flex flex-wrap gap-2"><Link to="/exam-studio/mock" className="studio-chip rounded-md px-4 py-2">⏱ Timed mock exams</Link><Link to="/exam-studio/progress" className="studio-chip rounded-md px-4 py-2">📈 My progress</Link><Link to="/freebies" className="studio-chip rounded-md px-4 py-2">🎁 Freebies</Link></div>
      </section>

      {showProc && <>
      <h2 id="procedures" className="part1-panel mb-4 mt-8 scroll-mt-4 rounded-lg p-5 font-display text-3xl font-bold shadow-md">Part 4 – Practical Procedures and Skin Surgery and Treatments in General Family Practice</h2>
      <Link to="/procedures" className="studio-btn mb-4 inline-block rounded-md px-6 py-3 text-lg font-bold shadow">🩺 Open the Procedures & Skin Surgery Atlas</Link>
      <div className="grid gap-2 sm:grid-cols-2">
        {PART4_CHAPTERS.map((c, ci) => (
          <Link key={c.id} to="/procedures" hash={`cat-${c.id}`} className={`sec ${COLORS[ci % 6]} block hover:opacity-90`}>
            <div className="sec-h text-lg">4.{ci + 1} {c.label}</div>
            <p className="p-3 text-sm">{c.sub.join(" · ")}</p>
          </Link>
        ))}
      </div>
      </>}
      {!showProc && <SoonPart id="procedures" title="Part 4 – Practical Procedures and Skin Surgery and Treatments in General Family Practice" />}
      {!showCond && <SoonPart id="conditions" title="Part 5 – Conditions by Specialty" />}
      {showCond && <>
      <h2 id="conditions" className="part1-panel mb-4 mt-8 scroll-mt-4 rounded-lg p-5 font-display text-3xl font-bold shadow-md">Part 5 – Conditions by Specialty</h2>
      {conditionSystems.map((sys, si) => {
        const subs = sys.subs.map((s) => ({ ...s, items: s.items.filter((c) => has(c.t, qc)) })).filter((s) => s.items.length);
        if (qc && !subs.length) return null;
        const all = sys.subs.flatMap((s) => s.items);
        const k = "c:" + sys.name, isOpen = qc.length > 2 || open === k;
        const done = all.filter((c) => builtConditions.has(c.n)).length;
        return (
          <section key={k} className={`sec ${COLORS[si % 6]} mb-3 ${done === 0 ? "opacity-60 grayscale" : ""}`}>
            <button onClick={() => toggle(k)} className="sec-h w-full text-left text-lg">
              <span className="flex-1">{si + 1}. {sys.name}</span>
              <span className="text-sm font-normal">C{all[0]?.n}–C{all.at(-1)?.n} · {done === 0 ? <span className="mx-1 rounded bg-secondary px-1.5 py-0.5 text-xs">Coming soon</span> : null}{done} / {all.length} written</span>
            </button>
            {isOpen && (
              <div className="p-3">
                {subs.map((s) => (
                  <div key={s.name} className="mb-4">
                    <h3 className="font-display mb-2 text-base font-bold">{s.name}</h3>
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {s.items.map((c) => (
                        <li key={c.n} className="text-sm">
                          {builtConditions.has(c.n) ? (
                            <ContentListItem kind="condition" id={String(c.n)}><Link to="/c/$num" params={{ num: String(c.n) }} className="flex gap-2 font-medium hover:underline">
                              <span className="w-14 shrink-0 font-mono">C{c.n}</span><span>{c.t}</span>
                            </Link></ContentListItem>
                          ) : (
                            <span aria-disabled="true" title="Not yet written" className="flex cursor-not-allowed gap-2 text-muted-foreground opacity-50"><span className="w-14 shrink-0 font-mono">C{c.n}</span><span>{c.t}</span></span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
      </>}


    </main>
  );
}

function SoonPart({ id, title }: { id: string; title: string }) {
  return (
    <section id={id} aria-disabled="true" className="part1-panel mb-4 mt-8 scroll-mt-4 cursor-not-allowed rounded-lg p-5 opacity-60 grayscale shadow-md">
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      <span className="mt-2 inline-block rounded bg-secondary px-2 py-1 text-xs font-semibold uppercase tracking-widest">Coming soon</span>
    </section>
  );
}

const TYPE_STYLE: Record<string, string> = { A: "bg-emerald-700", B: "bg-sky-700", C: "bg-purple-700" };
type NavGroup = { sys: string; items: { t: string; p: [number, string][] }[] };
const SEQ = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, i.seq] as const)));
/** Old chapters 61/62 shown as presentation-chapter cards from contents.json (no new text, S/P numbers unchanged). */
function NavChapter({ mode }: { mode: "az" | "sys" }) {
  const groups = NAV_DATA as unknown as NavGroup[];
  const card = (n: number, t: string, sub?: string) => built.has(n)
    ? <ContentListItem kind="presentation" id={String(String(n))}><Link to="/p/$num" params={{ num: String(n) }} className="flex gap-3 rounded-md border bg-card p-3 hover:border-primary hover:bg-secondary"><span className="letter">P{SEQ.get(n) ?? n}</span><span className="min-w-0 break-words font-medium"><KeywordTitle t={t} />{sub ? <span className="block text-xs font-normal text-muted-foreground">{sub}</span> : null}</span><span className="ml-auto shrink-0 self-start"><TypeBadge n={n} /></span></Link></ContentListItem>
    : <span className="flex gap-3 rounded-md border bg-card p-3 opacity-60" title="Coming soon"><span className="letter">P{SEQ.get(n) ?? n}</span><span className="min-w-0 break-words">{t}<span className="block text-xs">Coming soon</span></span></span>;
  if (mode === "az") {
    const rows = groups.flatMap((g) => g.items.filter((i) => i.p[0]).map((i) => ({ t: i.t, n: i.p[0]![0], sys: g.sys }))).sort((a, b) => a.t.localeCompare(b.t));
    const letters = [...new Set(rows.map((r) => r.t[0]!.toUpperCase()))];
    return <div className="p-3">{letters.map((L) => <div key={L} className="mb-3"><h3 className="mb-2 font-display text-lg font-bold text-primary">{L}</h3><ul className="grid gap-2 sm:grid-cols-2">{rows.filter((r) => r.t[0]!.toUpperCase() === L).map((r) => <li key={r.sys + r.t}>{card(r.n, r.t, r.sys)}</li>)}</ul></div>)}</div>;
  }
  return <div className="p-3">{groups.map((g) => <div key={g.sys} className="mb-3"><h3 className="mb-2 font-display text-lg font-bold text-primary">{g.sys}</h3><ul className="grid gap-2 sm:grid-cols-2">{g.items.flatMap((i) => i.p.map(([n, t]) => <li key={g.sys + i.t + n}>{card(n, t, i.t)}</li>))}</ul></div>)}</div>;
}

function KeywordTitle({ t }: { t: string }) {
  const [a, k, b] = titleKeyword(t);
  return k ? <>{a}<strong className="font-bold text-(--c)">{k}</strong>{b}</> : <>{t}</>;
}

function TypeBadge({ n }: { n: number }) {
  const t = (TYPES as Record<string, string>)[String(n)];
  return t ? <span className={`ml-1 inline-block rounded px-1.5 text-xs font-bold text-white ${TYPE_STYLE[t]}`}>Type {t}</span> : null;
}

/** Chat-guide groups that belong inside a Part 1 chapter: articles show above that chapter's presentations. */

function readingFor(chapter: string) { return CHAT_GUIDES.filter((g) => !g.hidden && !g.partOf && READING_HOME[g.group] === chapter); }
