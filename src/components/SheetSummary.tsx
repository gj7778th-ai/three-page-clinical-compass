import { useEffect, useRef, useState } from "react";
import { highlight } from "@/lib/highlight";

export type SummaryBlock = { h?: string; items: string[] };
export type SummaryDoc = { title: string; sources?: { title: string; url: string }[]; parts: { title: string; sections: { no: string; title: string; blocks: SummaryBlock[] }[] }[] };
const TONES = ["purple", "blue", "green"] as const;

/** Short summary panel (owner 31 Dec 2026): closed by default; absent when no summary file exists. */
export function SheetSummary({ kind, id }: { kind: "exam" | "pres" | "teleconsult"; id: string }) {
  const [doc, setDoc] = useState<SummaryDoc | null>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true; setDoc(null);
    fetch(`/summaries/${kind}/index.json`)
      .then(r => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : null))
      .then((ids: unknown) => {
        if (!Array.isArray(ids) || !ids.some(value => String(value) === id)) return null;
        return fetch(`/summaries/${kind}/${id}.json`).then(r => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : null));
      })
      .then(d => { if (live && d?.parts) setDoc(d as SummaryDoc); }).catch(() => undefined);
    return () => { live = false; };
  }, [kind, id]);
  useEffect(() => { if (doc && body.current) highlight(body.current); }, [doc]);
  if (!doc) return null;
  const print = () => {
    const panel = body.current?.closest("details");
    panel?.classList.add("summary-print-active");
    document.body.classList.add("print-summary-only");
    const done = () => { panel?.classList.remove("summary-print-active"); document.body.classList.remove("print-summary-only"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  };
  return (
    <details className="sheet-summary sec purple mb-3" data-testid="sheet-summary">
      <summary className="sec-h cursor-pointer select-none">{kind === "teleconsult" ? "Teleconsultation revision" : "Summary"} – {doc.title}</summary>
      <div ref={body} className="p-3 text-[0.95rem] leading-relaxed">
        <p className="no-print mb-2"><button type="button" onClick={print} className="rounded border border-primary px-3 py-1.5 text-sm font-semibold text-primary">Print summary</button></p>
        <div className="grid gap-3">
          {doc.parts.map((part, index) => (
            <section key={part.title + index} className={`sec ${TONES[index % TONES.length] ?? "blue"} summary-part`}>
              <h3 className="sec-h">{index + 1}. {part.title}</h3>
              <div className="grid gap-2 p-3">
                {part.sections.map(section => (
                  <div key={section.no + section.title} className="min-w-0">
                    <h4 className="font-bold text-[var(--sec-purple)]"><span className="mr-2 inline-block rounded bg-primary px-1.5 text-primary-foreground">{section.no}</span>{section.title}</h4>
                    {section.blocks.map((block, n) => (
                      <div key={(block.h ?? "") + n} className="mt-1">
                        {block.h && <h5 className="font-semibold text-primary">{block.h}</h5>}
                        <ul className="list-disc pl-5">{block.items.map((item, k) => <li key={k} className="break-words">{item}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        {doc.sources?.length ? <p className="mt-3 text-sm">Sources: {doc.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="mr-2 underline">{source.title}</a>)}</p> : null}
      </div>
    </details>
  );
}
