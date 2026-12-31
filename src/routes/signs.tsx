import { BackToChapter } from "@/components/BackToChapter";
import { PictureBanner } from "@/components/PictureBanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { VolumeVIAtlas } from "@/components/VolumeVIAtlas";
import { SIGN_IMAGES } from "@/lib/signs";
import { useIsOwner } from "@/lib/owner";
import { Space } from "@/components/PictureSpaces";
import { signCardKey } from "@/lib/signAdditions";
import { SYSTEMS, MODALITIES, filterSigns, type SignItem } from "@/lib/signFilter";
import { PictureLightbox } from "@/components/PictureLightbox";

export const Route = createFileRoute("/signs")({
  head: () => {
    const t = "Physical Signs Atlas – GP Reference";
    const d = "Illustrative teaching pictures of classic physical signs — splinter haemorrhages, Osler nodes, Janeway lesions, clubbing, pallor, icterus, acanthosis nigricans and more — with what each one points to.";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
});

function Page() {
  useEffect(() => {
    if (window.location.hash === "#volume-vi") {
      const details = document.getElementById("volume-vi") as HTMLDetailsElement | null;
      if (details) { details.open = true; details.scrollIntoView({ block: "start" }); }
    }
  }, []);
  const editor = useIsOwner();
  const [picture, setPicture] = useState<{ src: string; title: string } | null>(null);
  const [q, setQ] = useState(""); const [system, setSystem] = useState(""); const [modality, setModality] = useState("");
  const [ent, setEnt] = useState<SignItem[]>([]);
  useEffect(() => { fetch("/signs/ent-oral.json").then((r) => (r.ok ? r.json() : null)).then((d: Ent | null) => d && setEnt(d.sections.flatMap((s) => s.entries.map((e) => ({ key: "ent-" + (e.num ?? e.title), title: e.title, text: s.title + " " + e.findings.join(" "), image: e.image, num: e.num, alerts: e.alerts }))))).catch(() => {}); }, []);
  const all: SignItem[] = [...SIGN_IMAGES.map((s) => ({ key: s.src, title: s.sign, text: s.caption, image: s.src })), ...ent];
  const filtering = !!(q.trim() || system || modality);
  const hits = filtering ? filterSigns(all, q, system, modality) : [];
  return (
    <main className="mx-auto max-w-6xl px-4 py-6" onClick={(e) => { if (e.target instanceof HTMLImageElement) setPicture({ src: e.target.src, title: e.target.alt }); }}>
      <PictureLightbox src={picture?.src ?? ''} caption={picture?.title ?? ''} open={!!picture} onClose={() => setPicture(null)} />
      <nav className="no-print mb-4 flex gap-4">
        <BackToChapter className="underline" />
        <Link to="/exam" className="ml-auto rounded bg-sec-red px-3 py-1 font-semibold text-primary-foreground">Next › Physical examination</Link>
      </nav>

      <header className="sheet-header mb-4">
        <span className="letter">👁</span>
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">Clinical skills · Physical examination</p>
          <h1 className="sheet-title text-3xl">Physical Signs Atlas</h1>
          <p className="text-sm text-muted-foreground">
            Illustrative teaching pictures (AI-generated, not patient photographs). Each appears automatically beside a matching
            exam finding on the presentation and condition pages.
          </p>
        </div>
      </header>

      <Link to="/guide/$slug" params={{ slug: "clinical-picture-atlas" }} className="mb-6 block rounded-lg border-l-4 border-sec-red bg-card p-4 font-semibold shadow-sm">
        🖼️ Disease pictures: Atlas (head to toe, 340+ pictures) ›
      </Link>
      <a href="/signs/radiology-album.html" className="mb-6 block rounded-lg border-l-4 border-sec-red bg-card p-4 shadow-sm">
        <span className="block font-semibold">Family Medicine Radiology Album — X-ray, CT, MRI, ultrasound &amp; nuclear medicine ›</span>
        <span className="block text-sm text-muted-foreground">352 clinical image targets, 12 source-checked examples and a separate normal CT anatomy appendix. Online source-linked edition; original images are not bundled.</span>
      </a>
      <nav aria-label="Signs reference catalogues" className="mb-6 grid gap-2 sm:grid-cols-2">
        {[
          ["Clinical signs compendium", "clinical-signs-compendium"],
          ["Radiological signs", "clinical-signs-radiology"],
          ["Pathological signs", "clinical-signs-pathology"],
          ["Master signs catalogue", "clinical-signs-master-catalogue"],
        ].map(([title, slug]) => (
          <a key={slug} href={`/chat-guides/${slug}.html`} className="rounded-lg border bg-card p-3 font-semibold underline">{title}</a>
        ))}
      </nav>
      <details id="volume-vi" className="mb-6 scroll-mt-4 rounded-lg border bg-card p-3">
        <summary className="cursor-pointer rounded-md bg-primary px-4 py-3 font-display text-lg font-bold text-primary-foreground">
          Grand Illustrated Medical Atlas of Signs — Volume VI · Chapters 126–150
        </summary>
        <div className="mt-4">
          <VolumeVIAtlas />
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a href="#volume-vi" className="font-semibold underline">Back to Volume VI heading</a>
            <Link to="/book" className="font-semibold underline">Back to book</Link>
          </div>
        </div>
      </details>
      <section aria-label="Find a sign" className="mb-6 grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-3">
        <div className="sm:col-span-3"><label htmlFor="sign-q" className="text-sm font-medium">Search physical and ENT signs or associated conditions</label><input id="sign-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. endocarditis, lupus, tympanic membrane" className="mt-1 w-full rounded-md border bg-background px-3 py-2" /></div>
        <div><label htmlFor="sign-sys" className="text-sm font-medium">Body system</label><select id="sign-sys" value={system} onChange={(e) => setSystem(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2"><option value="">All systems</option>{SYSTEMS.map(([n]) => <option key={n}>{n}</option>)}</select></div>
        <div><label htmlFor="sign-mod" className="text-sm font-medium">Imaging / modality</label><select id="sign-mod" value={modality} onChange={(e) => setModality(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2"><option value="">All modalities</option>{MODALITIES.map(([n]) => <option key={n}>{n}</option>)}</select></div>
        <div className="flex items-end gap-2">{filtering && <button onClick={() => { setQ(""); setSystem(""); setModality(""); }} className="rounded-md border px-3 py-2 text-sm">Clear filters</button>}<Link to="/guide/$slug" params={{ slug: "diagnostic-imaging" }} className="text-sm underline">X-ray, CT, MRI &amp; ultrasound pictures ›</Link></div>
      </section>
      {filtering && (
        <section aria-label="Search results" className="mb-8">
          <p className="mb-3 font-semibold">{hits.length} sign{hits.length === 1 ? "" : "s"} found</p>
          {!hits.length && <p className="text-sm text-muted-foreground">No matches in the physical and ENT sign index. The separate clinical, radiology and pathology catalogues may contain additional signs.</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{hits.map((h) => (
            <figure key={h.key} className="sec teal">
              {h.image ? <><PictureBanner title={h.title} /><img src={h.image} alt={h.title} loading="lazy" className="atlas-thumbnail" /></> : <div className="m-3" data-picture-space="1"><Space page="/signs" k={signCardKey(h.num, h.title)} owner={editor} addLabel="＋ Add picture to this sign" /></div>}
              <figcaption className="p-3 text-sm"><span className="font-semibold">{h.num ? `${h.num} · ` : ""}{h.title}</span><span className="block text-muted-foreground">{h.text}</span>{h.alerts?.map((a) => <span key={a} className="mt-1 block font-semibold text-destructive">⚠ {a}</span>)}</figcaption>
            </figure>))}</div>
        </section>
      )}
      <div className={filtering ? "hidden" : "grid grid-cols-1 gap-3 sm:grid-cols-2"}>
        {SIGN_IMAGES.map((s) => (
          <figure key={s.src} className="sec teal">
            <PictureBanner title={s.sign ?? ""} /><img src={s.src} alt={s.sign} loading="lazy" width={928} height={720} className="atlas-thumbnail" />
            <figcaption className="p-3 text-sm">
              <span className="font-semibold">{s.sign}</span>
              <span className="block text-muted-foreground">{s.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {!filtering && <EntAtlas />}
    </main>
  );
}

type Entry = { num: string | null; title: string; findings: string[]; alerts: string[]; image: string | null };
type Ent = { title: string; range: string; note: string; sections: { n: number; title: string; entries: Entry[] }[]; comparison: { head: string[]; rows: string[][] }; references: string[][] };

/** ENT & oral signs 0122–0171 from public/signs/ent-oral.json (built by scripts/build-ent-signs.py). */
function EntAtlas() {
  const editor = useIsOwner();
  const [d, setD] = useState<Ent | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { fetch("/signs/ent-oral.json").then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setErr(true)); }, []);
  if (err) return <p className="mt-8 text-sm">The ENT and oral signs could not be loaded. Reload the page to try again.</p>;
  if (!d) return <p className="mt-8 text-sm text-muted-foreground">Loading ENT and oral signs…</p>;
  return (
    <section id="ent-oral" className="mt-10 scroll-mt-4">
      <h2 className="part1-panel rounded-lg p-4 font-display text-2xl font-bold">ENT &amp; Oral Signs {d.range}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{d.title}. {d.note}</p>
      <nav aria-label="ENT sections" className="my-3 flex flex-wrap gap-2">{d.sections.map((s) => <a key={s.n} href={`#ent-${s.n}`} className={`tab-${s.n} tab-chip rounded-full px-3 py-1 text-sm font-semibold`}>{s.n}. {s.title}</a>)}<a href="#ent-compare" className="tab-8 tab-chip rounded-full px-3 py-1 text-sm font-semibold">8. Diagnostic comparisons</a></nav>
      {d.sections.map((s) => (
        <div key={s.n} id={`ent-${s.n}`} className={`tab-${s.n} mb-6 scroll-mt-4 overflow-hidden rounded-lg border`}>
          <h3 className="tab-head px-4 py-2 font-display text-lg font-bold">{s.n}. {s.title}</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 p-3">
            {s.entries.map((e) => (
              <article key={e.num ?? e.title} className="rounded-md border bg-card p-3">
                <h4 className="font-bold"><span className="tab-chip mr-2 rounded px-1.5 py-0.5 font-mono text-xs">{e.num ?? "Plate"}</span>{e.title}</h4>
                {e.image ? <><PictureBanner title={e.title} /><img src={e.image} alt={e.title} loading="lazy" className="atlas-thumbnail" /></>
                  : <div className="mt-2" data-picture-space="1"><Space page="/signs" k={signCardKey(e.num, e.title)} owner={editor} addLabel="＋ Add picture to this sign" /></div>}
                <p className="mt-2 text-sm"><b>Characteristic findings:</b> {e.findings.join(" ")}</p>
                {e.alerts.map((a) => <p key={a} className="mt-2 rounded-md border-l-4 border-destructive bg-destructive/10 p-2 text-sm font-semibold">⚠ {a}</p>)}
              </article>
            ))}
          </div>
          <div className="overflow-x-auto px-3 pb-3">
            <table className="w-full text-sm"><caption className="mb-1 text-left font-semibold">Compare at a glance</caption>
              <thead><tr className="tab-head text-left"><th className="p-2">No.</th><th className="p-2">Sign</th><th className="p-2">Key findings</th><th className="p-2">Act now?</th></tr></thead>
              <tbody>{s.entries.map((e) => <tr key={e.num ?? e.title} className="border-t align-top"><td className="p-2 font-mono">{e.num ?? "–"}</td><td className="p-2 font-medium">{e.title}</td><td className="p-2">{e.findings[0]}</td><td className="p-2">{e.alerts.length ? "⚠ Yes" : "–"}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      ))}
      <div id="ent-compare" className="tab-8 mb-6 scroll-mt-4 overflow-x-auto rounded-lg border">
        <h3 className="tab-head px-4 py-2 font-display text-lg font-bold">8. Important diagnostic comparisons</h3>
        <table className="w-full text-sm"><thead><tr className="text-left">{d.comparison.head.map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{d.comparison.rows.map((r) => <tr key={r[0]} className="border-t"><td className="p-2 font-medium">{r[0]}</td><td className="p-2">{r[1]}</td></tr>)}</tbody></table>
      </div>
      <p className="text-xs text-muted-foreground"><b>Sources:</b> {d.references.map((r) => `${r[0]} (${r[1]})`).join(" · ")}</p>
    </section>
  );
}
