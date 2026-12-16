import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { chatGuide } from "@/lib/chatGuides";
import { builtNumbers } from "@/lib/presentations";
import { EMERGENCY_MODULES, emergencyItems } from "@/lib/emergencies";
import { emergencySearch, RESUS_SHORTCUTS, type EmgEntry } from "@/lib/emergencySearch";
import { EcgChapterLinks } from "@/components/EcgChapterLinks";

export const Route = createFileRoute("/emergencies")({
  // q = search text, cat = chosen category; both optional so the page can be linked and returned to with its filter kept.
  validateSearch: (search: Record<string, unknown>): { q?: string; cat?: string } => {
    const q = typeof search["q"] === "string" ? search["q"].slice(0, 80) : "";
    const cat = typeof search["cat"] === "string" ? search["cat"].slice(0, 80) : "";
    return { ...(q ? { q } : {}), ...(cat ? { cat } : {}) };
  },
  head: () => ({
    meta: [
      { title: "Emergencies in Primary Care – GP Atlas" },
      { name: "description", content: "Primary survey, life support, airway, emergency medicines, handover and urgent presentations for general practice." },
      { property: "og:title", content: "Emergencies in Primary Care – GP Atlas" },
      { property: "og:description", content: "Recognise and manage the sick adult and child in general practice." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Emergencies,
});

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const H2 = "font-display text-xl font-bold";


// Original clinical photographs and radiographs; no generated images. Source and licence checked against the individual Commons pages.
const DISLOCATION_IMAGES = [
  {
    "region": "Shoulder",
    "title": "Anterior shoulder dislocation — before reduction",
    "caption": "AP radiograph: humeral head displaced from the glenoid.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/3/34/Shoulder_dislocation,_anteroposterior_before_reduction.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Shoulder_dislocation,_anteroposterior_before_reduction.jpg",
    "author": "Mikael Häggström, MD",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    "region": "Shoulder",
    "title": "Shoulder after reduction",
    "caption": "Scapular Y view, same published case as the preceding image.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/f/f8/Shoulder_dislocation,_Y-projection_after_reduction.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Shoulder_dislocation,_Y-projection_after_reduction.jpg",
    "author": "Mikael Häggström, MD",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    "region": "Hip",
    "title": "Traumatic hip dislocation",
    "caption": "Pelvic radiograph: femoral head lies superior to its acetabulum.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/e/e2/HipdisX.png",
    "source": "https://commons.wikimedia.org/wiki/File:HipdisX.png",
    "author": "James Heilman, MD",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "region": "Knee",
    "title": "Posterior tibiofemoral dislocation",
    "caption": "Lateral left knee radiograph; posterior displacement of the tibia relative to the femur.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/9/97/PosteriorKneeDIsclocation.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:PosteriorKneeDIsclocation.jpg",
    "author": "Kael Duprey and Michelle Lin; arrow added by Doc James",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  },
  {
    "region": "Knee",
    "title": "Patellar dislocation — clinical photograph",
    "caption": "Published photograph of displaced patella following sports injury; separate case from tibiofemoral radiograph.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/20/Delokalisierte_Kniescheibe.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Delokalisierte_Kniescheibe.jpg",
    "author": "Lukania31",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    "region": "Elbow",
    "title": "Posterior elbow dislocation",
    "caption": "Lateral right elbow radiograph showing loss of joint congruity.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Elbow1.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Elbow1.jpg",
    "author": "James Heilman, MD",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "region": "Hand",
    "title": "Right little finger dislocation — clinical photograph",
    "caption": "Visible digit deformity; source identifies fifth digit.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/f/fd/Dislocated_Finger.JPG",
    "source": "https://commons.wikimedia.org/wiki/File:Dislocated_Finger.JPG",
    "author": "Mdumont01",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "region": "Hand",
    "title": "Right little finger PIP dislocation",
    "caption": "Radiograph with arrow showing loss of proximal interphalangeal joint congruity. Do not assume same patient as adjacent photograph.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/a/ae/Dislocated_Finger_XRay.png",
    "source": "https://commons.wikimedia.org/wiki/File:Dislocated_Finger_XRay.png",
    "author": "Mdumont01; crop and arrow by Doc James",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "region": "Hand",
    "title": "Left index finger dislocation — clinical photograph",
    "caption": "Visible deviation at the finger joint; separate example.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/3/32/Dislocated_finger.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Dislocated_finger.jpg",
    "author": "Rbmoore",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "region": "Ankle",
    "title": "Ankle fracture-dislocation",
    "caption": "Lateral right ankle radiograph: tibiotalar dislocation with distal fibular fracture.",
    "src": "https://upload.wikimedia.org/wikipedia/commons/3/39/Ankledislocation.JPG",
    "source": "https://commons.wikimedia.org/wiki/File:Ankledislocation.JPG",
    "author": "James Heilman, MD",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  }
] as const;

function Emergencies() {
  const presentations = emergencyItems();
  const { q = "", cat = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: emg = [], isPending, isError, refetch } = useQuery({ queryKey: ["emergency-index"], queryFn: async () => { const r = await fetch("/emergency/index.json"); if (!r.ok) throw new Error("Emergency index unavailable"); return (await r.json()) as EmgEntry[]; } });
  const [showRelated, setShowRelated] = useState(false);

  const setFilter = (next: { q?: string; cat?: string }) => {
    const nq = next.q ?? q; const nc = next.cat ?? cat;
    void navigate({ to: ".", search: { ...(nq ? { q: nq } : {}), ...(nc ? { cat: nc } : {}) }, replace: true, resetScroll: false });
  };
  const groups = [...new Set([...presentations.map((c) => c.name), ...emg.map((e) => e.category)])];
  const category = groups.includes(cat) ? cat : "";
  const filtering = q.trim() !== "" || category !== "";
  const results = emergencySearch(emg, q, category);
  const written = emg.filter((e) => e.written).length;
  const ready = !isPending && !isError;
  const SheetLink = ({ e }: { e: EmgEntry }) => e.written
    ? <Link to="/emergency/$id" params={{ id: e.id }} className={`grid grid-cols-[4.6rem_minmax(0,1fr)] gap-2 rounded px-2 py-2 hover:bg-secondary ${FOCUS}`}><span className="font-mono text-sm font-bold text-destructive">{e.id}</span><span className="font-semibold text-primary">{e.title}</span></Link>
    : <span className="grid grid-cols-[4.6rem_minmax(0,1fr)] gap-2 px-2 py-2 text-muted-foreground"><span className="font-mono text-sm">{e.id}</span><span>{e.title} (not yet available)</span></span>;

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <Link to="/book" className={`text-sm text-muted-foreground hover:underline ${FOCUS}`}>← Contents</Link>
      <p className="mt-2 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Part 2</p>
      <h1 className="font-display text-3xl font-bold">🚑 Emergencies in Primary Care</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">Start here when a patient is unwell: assess with the primary survey, resuscitate if needed, then open the matching emergency sheet.</p>

      <aside data-testid="emergency-review-status" aria-label="Clinical review status" className="mt-4 rounded-md border-l-4 border-sec-orange bg-card p-3 text-sm">
        <p><b>Clinical review status: AI-drafted, unreviewed.</b> {ready ? `All ${written} emergency sheets` : "The emergency sheets"} are drafts that have not been reviewed or approved by a clinician. They are an educational reference only: follow current local emergency protocols and clinical judgement. In a life-threatening emergency call 000.</p>
      </aside>

      <nav aria-label="Emergency chapter sections" className="no-print mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        {[["#resus-shortcuts", "Resuscitation"], ["#emergency-finder", "Find a sheet"], ["#emergency-categories", "Categories"], ["#core-modules", "Core modules"], ["#dislocation-gallery", "Dislocation images"], ["#emergency-resources", "Retrieval & toxicology"], ["#emergency-catalogue", "Full catalogue"]].map(([h, t]) => <a key={h} href={h} className={`rounded-full border bg-card px-3 py-1.5 text-primary hover:bg-secondary ${FOCUS}`}>{t}</a>)}
      </nav>

      <section id="resus-shortcuts" aria-labelledby="resus-h" className="mt-5 scroll-mt-24 rounded-lg border-2 border-sec-red p-3 sm:p-4">
        <h2 id="resus-h" className={`${H2} text-sec-red`}>Resuscitation shortcuts</h2>
        <p className="mt-1 text-sm text-muted-foreground">One tap to the time-critical sheets. Call 000 early.</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {RESUS_SHORTCUTS.map((s) => <li key={s.id}><Link to="/emergency/$id" params={{ id: s.id }} className={`flex h-full min-h-14 flex-col justify-center rounded-md bg-sec-red px-3 py-2 text-sm font-bold leading-snug text-white hover:opacity-90 ${FOCUS}`}>{s.label}<span className="font-mono text-xs font-normal opacity-90">{s.id}</span></Link></li>)}
        </ul>
      </section>

      <section id="emergency-finder" aria-labelledby="finder-h" className="mt-5 scroll-mt-24 rounded-lg border bg-card p-3 sm:p-4">
        <h2 id="finder-h" className={H2}>Find an emergency sheet</h2>
        <label htmlFor="emg-search" className="mt-2 block text-sm font-semibold">Search by sheet number, title or common term</label>
        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <input id="emg-search" type="search" value={q} onChange={(e) => setFilter({ q: e.target.value })} placeholder="e.g. EMG-005, anaphylaxis, heart attack, fit, overdose" className={`w-full rounded-md border bg-background p-3 ${FOCUS}`} />
          <button type="button" onClick={() => { setShowRelated(false); void navigate({ to: ".", search: {}, replace: true, resetScroll: false }); }} disabled={!filtering} className={`rounded-md border px-3 text-sm font-semibold disabled:opacity-50 ${FOCUS}`}>Clear</button>
        </div>
        {isPending ? <p role="status" className="mt-3 text-sm">Loading emergency sheets…</p>
          : isError ? <p role="alert" className="mt-3 text-sm">Emergency index unavailable. <button type="button" onClick={() => void refetch()} className={`underline ${FOCUS}`}>Retry</button></p>
          : <p role="status" data-testid="emergency-count" className="mt-3 text-sm text-muted-foreground">{filtering ? `${results.length} of ${emg.length} sheets match${category ? ` in ${category}` : ""}` : `${written} emergency sheets in ${groups.length} categories`}</p>}

        <h3 id="emergency-categories" className="mt-4 scroll-mt-24 text-sm font-bold uppercase tracking-wide text-muted-foreground">Categories</h3>
        <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {groups.map((g) => { const n = emg.filter((e) => e.category === g && e.written).length; const on = category === g; return (
            <li key={g}><button type="button" aria-pressed={on} onClick={() => { const nc = on ? "" : g; void navigate({ to: ".", search: { ...(q ? { q } : {}), ...(nc ? { cat: nc } : {}) }, replace: true, resetScroll: false }); }} className={`grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-secondary"} ${FOCUS}`}><span className="min-w-0">{g}</span><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${on ? "bg-primary-foreground text-primary" : "bg-secondary"}`}>{ready ? n : "–"}</span></button></li>
          ); })}
        </ul>

        {ready && filtering && <div data-testid="emergency-results" className="mt-4 border-t pt-3">
          <h3 className="font-bold">{category || "Search results"}</h3>
          <ul className="mt-1 divide-y">{results.map((e) => <li key={e.id}><SheetLink e={e} /></li>)}{results.length === 0 && <li className="py-2 text-sm">No emergency sheet matches. Try a broader term or clear the category.</li>}</ul>
        </div>}
      </section>

      <section id="core-modules" aria-labelledby="core-h" className="mt-8 scroll-mt-24">
        <h2 id="core-h" className={H2}>Core modules</h2>
        <p className="mt-1 text-sm text-muted-foreground">Read-ahead teaching chapters: survey, life support, airway, medicines, handover and drills.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EMERGENCY_MODULES.map((slug, i) => <Link key={slug} to="/guide/$slug" params={{ slug }} className={`tab-1 tab-head rounded-md p-3 font-semibold shadow hover:opacity-90 ${FOCUS}`}>{i + 1}. {chatGuide(slug)?.title ?? slug}</Link>)}
        </div>
      </section>

      <section id="emergency-resources" className="mt-6 scroll-mt-24 rounded-md border bg-card p-4"><h2 className={`${H2} text-destructive`}>Rural, remote and toxicology resources</h2><p className="my-2 text-sm">Full source chapters remain intact; emergency and retrieval resources are collected here rather than buried in Clinical Guides.</p><div className="grid gap-2 sm:grid-cols-2">{["rural-remote-medicine", "drug-overdose-antidotes"].map((slug) => <Link key={slug} to="/guide/$slug" params={{ slug }} className={`rounded border p-3 font-bold text-primary hover:bg-secondary ${FOCUS}`}>{chatGuide(slug)?.title}</Link>)}</div></section>
      <EcgChapterLinks emergenciesOnly />
      <Link to="/ecg" className={`mt-3 inline-block font-semibold text-primary underline ${FOCUS}`}>Browse all twelve core rhythm chapters</Link>

      <section id="dislocation-gallery" aria-labelledby="dislocation-gallery-h" className="mt-8 scroll-mt-24 rounded-lg border bg-card p-4">
        <h2 id="dislocation-gallery-h" className={H2}>Dislocations — clinical photographs and X-rays</h2>
        <p className="mt-2 text-sm text-muted-foreground">Real published clinical images. Educational captions are not clinician-approved. Images are separate cases unless explicitly identified as the same case. Open each image for full resolution. Images are served from Wikimedia Commons; each source is linked below.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DISLOCATION_IMAGES.map((im) => <figure key={im.src} className="overflow-hidden rounded-lg border bg-background p-3">
            <a href={im.src} target="_blank" rel="noreferrer" className={FOCUS}><img src={im.src} alt={im.title} loading="lazy" referrerPolicy="no-referrer" className="h-60 w-full rounded border bg-neutral-900 object-contain" /></a>
            <figcaption className="mt-2 space-y-1 text-sm"><p className="text-xs font-semibold uppercase text-muted-foreground">{im.region}</p><p className="font-semibold">{im.title}</p><p>{im.caption}</p><p className="text-xs text-muted-foreground">{im.author} · <a className="underline" href={im.licenseUrl} target="_blank" rel="noreferrer">{im.license}</a> · <a className="underline" href={im.source} target="_blank" rel="noreferrer">Original source / image fallback</a>. Displayed unchanged.</p></figcaption>
          </figure>)}
        </div>
        <p className="mt-4 text-sm"><b>Further case images (external reference):</b> <a className="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2925850/" target="_blank" rel="noreferrer">TMJ dislocation</a> · <a className="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11017046/" target="_blank" rel="noreferrer">Subtalar dislocation</a> · <a className="underline" href="https://commons.wikimedia.org/wiki/Category:X-rays_of_luxations" target="_blank" rel="noreferrer">More radiographs</a>. These external collections have not been imported.</p>
      </section>

      <section id="emergency-catalogue" aria-labelledby="cat-h" className="mt-8 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="cat-h" className={H2}>Full catalogue by category</h2>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showRelated} onChange={(e) => setShowRelated(e.target.checked)} /> Show related Part 1 presentations</label>
        </div>
        <div className="mt-3 space-y-2">
          {groups.map((name, ci) => ({ name, ci, sheets: emg.filter((e) => e.category === name), items: presentations.find((c) => c.name === name)?.items ?? [] })).map((c) => (
            <details key={c.name} className="rounded-md border bg-card p-3">
              <summary className={`cursor-pointer font-semibold ${FOCUS}`}>{EMERGENCY_MODULES.length + c.ci + 1}. {c.name} <span className="text-sm font-normal text-muted-foreground">({c.sheets.filter((e) => e.written).length} emergency sheets · {c.items.length} related presentations)</span></summary>
              <ul className="mt-2 divide-y">{c.sheets.map((e) => <li key={e.id}><SheetLink e={e} /></li>)}</ul>
              {showRelated && c.items.length ? (
                <><h3 className="mt-3 text-sm font-bold text-muted-foreground">Related Part 1 presentations</h3>
                <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
                  {c.items.map((p) => <li key={p.n}>{builtNumbers.has(p.n) ? <Link to="/p/$num" params={{ num: String(p.n) }} className={`text-primary hover:underline ${FOCUS}`}>{p.t}</Link> : <span className="text-muted-foreground">{p.t} (not yet written)</span>}</li>)}
                </ul></>
              ) : null}
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
