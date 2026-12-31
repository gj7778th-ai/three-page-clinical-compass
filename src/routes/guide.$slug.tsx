import { sizeGuidePictures, NO_ENLARGE_GUIDES } from "@/lib/pictureSize";
import { PageEditor } from "@/components/PageEditor";
import { bannerImages } from "@/lib/pictureBanner";
import { GuideDownloads } from "@/components/GuideDownloads";
import { GuidePictureSlots } from "@/components/GuidePictureSlots";
import { SheetNav } from "@/components/SheetNav";
import { GUIDE_READING_ORDER as NAV_G } from "@/lib/chatGuides";
import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride } from "@/lib/owner";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { highlight } from "@/lib/highlight";
import { tabFor } from "@/lib/tabColors";
import { CHAT_GUIDES } from "@/lib/chatGuides";
import { chatGuide, guideParts } from "@/lib/chatGuides";
import { GuidePart, GuidePartsContents } from "@/components/GuideParts";
import { AtlasViewer } from "@/components/AtlasViewer";
import { EbmTermIndex } from "@/components/EbmTermIndex";
import { ClinicalPlates } from "@/components/ClinicalPlates";
import { SignAdditions } from "@/components/SignAdditions";
import { SIGN_PAGES, ROW_PICTURE_PAGES } from "@/lib/signAdditions";
import { RowPictureSpaces } from "@/components/RowPictureSpaces";

export const Route = createFileRoute("/guide/$slug")({
  loader: ({ params }) => {
    const p = chatGuide(params.slug);
    if (!p) throw notFound();
    return { title: p.title };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.title ?? "Clinical guide"} – GP Atlas`;
    const description = `${loaderData?.title ?? "Clinical guide"}: an Australian general practice reference.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  notFoundComponent: () => <main className="p-6">Guide not found. <Link to="/guide" className="underline">All clinical guides</Link></main>,
  errorComponent: () => <main className="p-6">This sheet could not be shown. <Link to="/guide" className="underline">All clinical guides</Link></main>,
  component: GuideSheet,
});

function GuideSheet() {
  const { slug } = Route.useParams();
  const owner = useIsOwner();
  const { data: ov } = useOverride("guide", slug);
  const p = chatGuide(slug);
  const [html, setHtml] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "failed" | "ok">("loading");
  useEffect(() => {
    let live = true;
    setHtml(null); setState("loading");
    fetch(`/chat-guides/${slug}.html`)
      .then((r) => (r.status === 404 ? (live && setState("missing"), null) : r.ok ? r.text() : Promise.reject()))
      .then((t) => { if (live && t !== null) { setHtml(t); setState("ok"); } })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [slug]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (html && ref.current) { highlight(ref.current); bannerImages(ref.current); } }, [html]);
  // The chapter body can be re-drawn after it loads (saved edits, owner tools), so pictures are sized again whenever it changes.
  useEffect(() => {
    const box = ref.current;
    if (!html || !box) return;
    sizeGuidePictures(box, !NO_ENLARGE_GUIDES.has(slug));
    const observer = new MutationObserver(() => sizeGuidePictures(box, !NO_ENLARGE_GUIDES.has(slug)));
    observer.observe(box, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [html, ov?.body]);
  // A link such as /guide/<slug>#section arrives before the guide text has loaded, so move to the section once it is on the page.
  useEffect(() => {
    if (!html || !ref.current || window.location.hash.length < 2) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 50);
    return () => window.clearTimeout(timer);
  }, [html]);
  // The guide body is fetched HTML, so inline scripts would not run through PageEditor.
  // Load only the fixed, first-party EBM runtime when its chapter is displayed.
  useEffect(() => {
    if (slug !== "medical-statistics" || !html || !ref.current) return;
    const container = ref.current;
    let runtime: HTMLScriptElement | null = null;
    const initialise = () => {
      const chapter = container.querySelector<HTMLElement & { __gpAtlasEbmBound?: boolean }>("#ebm25-chapter");
      if (!chapter || chapter.closest('[contenteditable="true"]') || chapter.__gpAtlasEbmBound || runtime) return;
      runtime = document.createElement("script");
      runtime.src = "/tools/medical-statistics-ebm-chapter.js";
      runtime.async = true;
      runtime.onload = runtime.onerror = () => { runtime?.remove(); runtime = null; };
      document.body.appendChild(runtime);
    };
    initialise();
    const observer = new MutationObserver(initialise);
    observer.observe(container, { childList: true, subtree: true });
    return () => { observer.disconnect(); runtime?.remove(); };
  }, [slug, html, ov?.body]);
  if (!p) return null;
  const groups = [...new Set(CHAT_GUIDES.map((g) => g.group))], gi = groups.indexOf(p.group), gn = CHAT_GUIDES.indexOf(p) + 1;
  const atlas = ["clinical-picture-atlas", "diagnostic-imaging", "radiology-album"].includes(slug);
  if (ov?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-[1200px] px-3 py-4">
      <SheetNav items={NAV_G.filter((g) => !g.hidden)} slug={slug} route="/guide/$slug" back={["cbd-marking-guide", "exam-masterclass"].includes(slug) ? "/exam-studio" : p.group === "Emergencies in Primary Care" || slug === "rural-remote-medicine" ? "/emergencies" : "/guide"} backLabel={["cbd-marking-guide", "exam-masterclass"].includes(slug) ? "Exam Studio" : p.group === "Emergencies in Primary Care" || slug === "rural-remote-medicine" ? "Emergencies" : "Clinical Guides"} />
      {atlas && (
        <Link to="/clinical-plates" search={{ group: "01_Radiology_and_Ultrasound" }} className="my-3 block rounded-md border-l-4 border-sec-red bg-card p-3 font-semibold shadow-sm hover:bg-secondary">
          Diagnostic imaging – Radiology and ultrasound picture gallery (X-ray, CT, MRI, ultrasound and radiology signs posters) ›
        </Link>
      )}
      {(slug === "clinical-picture-atlas" || slug === "diagnostic-imaging") && (
        <Link to="/guide/$slug" params={{ slug: "radiology-album" }} className="my-3 block rounded-md border bg-card p-3 text-sm font-semibold">
          Family Medicine Radiology Album — illustrated album with pictures ›
        </Link>
      )}
      <OwnerToolbar kind={"guide"} id={slug} source={html ?? ""} format="html" ownerOnly={p.group === "Genetics, Genomics & Genetic Counselling"} />
      <div className={`${tabFor(gi)} my-2 overflow-hidden rounded-md`}>
        <p className="tab-head px-4 pt-2 text-sm font-semibold">{["cbd-marking-guide", "exam-masterclass"].includes(slug) ? "Part 3. Exam Studio" : `Chapter ${gi + 1}. ${p.group}`} · G{gn}</p>
        <h1 className="tab-head px-4 pb-2 font-display text-2xl font-bold">{p.title}</h1>
        {slug === "medical-statistics" && <a href="/tools/medical-statistics-ebm-chapter.html" target="_blank" rel="noopener" className="mx-4 mb-3 inline-block rounded-md border bg-card px-3 py-2 text-sm font-semibold hover:bg-secondary">Open complete illustrated chapter</a>}
        {slug === "medical-statistics" && <a href="/tools/ebm-atlas.html" target="_blank" rel="noopener" className="mx-4 mb-3 inline-block rounded-md border bg-card px-3 py-2 text-sm font-semibold hover:bg-secondary">🧮 Open the EBM &amp; Statistics Atlas (calculators and practice)</a>}
      </div>
      <GuideDownloads slug={slug} />
      <GuidePartsContents parts={guideParts(slug)} />
      {state === "ok" && slug === "medical-statistics" && <EbmTermIndex />}
      <section className={`${tabFor(gi)} tab-card mb-3 rounded-md border bg-card`}>
        <div ref={ref} className="exam-module chat-guide [&_h2]:[color:var(--tab-c)] [&_h3]:[color:var(--tab-c)] p-3 text-[0.95rem] leading-relaxed">
          {state === "loading" && <p className="text-muted-foreground">Loading…</p>}
          {state === "missing" && <p>This guide is not available yet.</p>}
          {state === "failed" && <p>This sheet could not load. Check your connection and reload the page.</p>}
          {(ov?.body ?? html) && (atlas ? <AtlasViewer slug={slug} html={ov?.body ?? html ?? ""} /> : <PageEditor kind="guide" id={slug} html={ov?.body ?? html ?? ""} original={html ?? ""} />)}
        </div>
      </section>
      {state === "ok" && <div className={tabFor(gi)}>{guideParts(slug).map((g) => <GuidePart key={g.slug} slug={g.slug} />)}</div>}
      {state === "ok" && slug === "clinical-picture-atlas" && <Link to="/signs" className="my-3 block rounded-md border bg-card p-3 font-medium hover:bg-secondary">S254 Physical Signs: Recognition &amp; Interpretation – picture cards (part of this atlas)</Link>}
      {state === "ok" && SIGN_PAGES.has(slug) && <SignAdditions slug={slug} root={ref.current} html={ov?.body ?? html ?? ""} />}
      {state === "ok" && ROW_PICTURE_PAGES.has(slug) && <RowPictureSpaces slug={slug} root={ref.current} html={ov?.body ?? html ?? ""} />}
      {state === "ok" && <GuidePictureSlots slug={slug} root={ref.current} html={ov?.body ?? html ?? ""} />}
      {state === "ok" && <ClinicalPlates key={slug} guide={slug} />}
      <OwnerToolbar kind="guide" id={slug} source={html ?? ""} format="html" ownerOnly={p.group === "Genetics, Genomics & Genetic Counselling"} />
      <SheetNav items={NAV_G.filter((g) => !g.hidden)} slug={slug} route="/guide/$slug" back={["cbd-marking-guide", "exam-masterclass"].includes(slug) ? "/exam-studio" : p.group === "Emergencies in Primary Care" || slug === "rural-remote-medicine" ? "/emergencies" : "/guide"} backLabel={["cbd-marking-guide", "exam-masterclass"].includes(slug) ? "Exam Studio" : p.group === "Emergencies in Primary Care" || slug === "rural-remote-medicine" ? "Emergencies" : "Clinical Guides"} />
    </main>
  );
}
