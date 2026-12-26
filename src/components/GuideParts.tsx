import { useEffect, useRef, useState } from "react";
import { PageEditor } from "@/components/PageEditor";
import { highlight } from "@/lib/highlight";
import { useIsOwner, useOverride } from "@/lib/owner";
import { chatGuide, type ChatGuide } from "@/lib/chatGuides";

export const partId = (slug: string) => `part-${slug}`;

/** Contents links to the handbooks that sit inside a chapter page (shown above the chapter text). */
export function GuidePartsContents({ parts }: { parts: ChatGuide[] }) {
  if (!parts.length) return null;
  return <nav aria-label="Handbooks inside this chapter" className="no-print my-3 rounded-md border bg-secondary p-3 text-sm">
    <p className="font-bold text-primary">Also inside this chapter</p>
    <ul className="mt-1 grid gap-1">{parts.map((p) => <li key={p.slug}><a className="font-semibold underline" href={`#${partId(p.slug)}`} onClick={(e) => { e.preventDefault(); document.getElementById(partId(p.slug))?.scrollIntoView({ block: "start" }); }}>{p.title} ↓</a></li>)}</ul>
  </nav>;
}

/** One handbook shown inside its home chapter: its own unchanged file fetched by HTTP, its own saved edits, its own editor. */
export function GuidePart({ slug }: { slug: string }) {
  const p = chatGuide(slug);
  const owner = useIsOwner();
  const { data: ov } = useOverride("guide", slug);
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    fetch(`/chat-guides/${slug}.html`).then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => live && setHtml(t)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [slug]);
  useEffect(() => { if (html && ref.current) highlight(ref.current); }, [html, ov?.body]);
  if (!p || (ov?.deleted && !owner)) return null;
  return <section id={partId(slug)} className="tab-card mb-3 scroll-mt-4 rounded-md border bg-card" data-guide-part={slug}>
    <h2 className="tab-head px-4 py-2 font-display text-xl font-bold">{p.title}</h2>
    <div ref={ref} className="exam-module chat-guide [&_h2]:[color:var(--tab-c)] [&_h3]:[color:var(--tab-c)] p-3 text-[0.95rem] leading-relaxed">
      {failed ? <p>This handbook could not load. Check your connection and reload the page.</p> : html === null ? <p className="text-muted-foreground">Loading…</p> : <PageEditor kind="guide" id={slug} html={ov?.body ?? html} original={html} />}
    </div>
  </section>;
}
