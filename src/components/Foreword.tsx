import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

/** The owner's long foreword stays in a static document, outside the application bundle. */
export function Foreword() {
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch("/chat-guides/gp-atlas-foreword.html")
      .then((r) => { if (!r.ok) throw new Error("Foreword unavailable"); return r.text(); })
      .then((text) => { if (live) setHtml(text); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  return <section className="rounded-xl border bg-card p-5 text-left sm:p-8" aria-label="GP Atlas foreword">
    {!html && <p role="status">{failed ? "The foreword could not load. Please reload the page." : "Loading foreword…"}</p>}
    {html && <div className="chat-guide leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />}
    <Link to="/atlas" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Explore GP Atlas</Link>
  </section>;
}