import { useState } from "react";

// Candidate-facing exhibits are intentionally separate from answers and marking guides.
// New images must have a reviewed clinical match and provenance before publication.
type Table = { kind: "table"; title: string; columns: string[]; rows: string[][]; phase?: "question" | "review" };
type Report = { kind: "report"; title: string; text: string; phase?: "question" | "review" };
type Picture = { kind: "image"; title: string; src: string; alt: string; caption?: string; source?: string; phase?: "question" | "review" };
type Exhibit = Table | Report | Picture;
const isRecord = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const strings = (x: unknown): x is string[] => Array.isArray(x) && x.every(v => typeof v === "string");
const localImage = (x: unknown): x is string => typeof x === "string" && /^\/(?:exam\/images|exam-studio\/images)\/[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp|svg)$/i.test(x);
export function clinicalExhibits(value: unknown, review = false): Exhibit[] {
  if (!Array.isArray(value)) return [];
  return value.filter((e): e is Exhibit => {
    if (!isRecord(e) || typeof e.title !== "string" || (e.phase !== undefined && e.phase !== "question" && e.phase !== "review")) return false;
    if (e.phase === "review" && !review) return false;
    if (e.kind === "table") {
      const cols = e.columns;
      return strings(cols) && cols.length > 0 && Array.isArray(e.rows) && e.rows.length > 0 && e.rows.every(r => strings(r) && r.length === cols.length);
    }
    if (e.kind === "report") return typeof e.text === "string" && e.text.trim().length > 0;
    if (e.kind === "image") return localImage(e.src) && typeof e.alt === "string" && typeof e.source === "string";
    return false;
  });
}
function ExhibitImage({ e, review }: { e: Picture; review: boolean }) {
  const [large, setLarge] = useState(false);
  const [failed, setFailed] = useState(false);
  return <figure className="mt-2">
    {failed ? <p role="status" className="text-sm">Image unavailable. Refer to the supplied clinical findings or report.</p> :
      <><button type="button" aria-expanded={large} aria-label={large ? "Reduce image" : "Enlarge image"} onClick={() => setLarge(!large)} className="block w-full rounded border bg-black">
        <img src={e.src} alt={e.alt} loading="lazy" onError={() => setFailed(true)} className={`mx-auto w-full object-contain ${large ? "max-h-none" : "max-h-96"}`} />
      </button><p className="mt-1 text-xs text-muted-foreground">Select image to {large ? "reduce" : "enlarge"}.</p></>}
    {e.caption && <figcaption className="text-sm">{e.caption}</figcaption>}
    {review && e.source && <p className="mt-1 text-xs text-muted-foreground">Source: {e.source}</p>}
  </figure>;
}
export function ClinicalExhibits({ value, review = false, legacy }: { value?: unknown; review?: boolean; legacy?: unknown }) {
  const items = clinicalExhibits(value, review);
  const old = isRecord(legacy) && typeof legacy.src === "string" && typeof legacy.caption === "string" ? { src: legacy.src, caption: legacy.caption } : null;
  if (!items.length && !old) return null;
  return <section aria-label="Clinical exhibits" className="my-3 space-y-3">
    {items.map((e, i) => <section key={i} className="rounded-md border bg-card p-3">
      <h3 className="font-semibold text-sm">{e.title}</h3>
      {e.kind === "table" && <div className="mt-2 overflow-x-auto"><table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{e.title}</caption><thead><tr>{e.columns.map((c, j) => <th scope="col" key={j} className="border-b bg-muted px-2 py-2">{c}</th>)}</tr></thead>
        <tbody>{e.rows.map((r, j) => <tr key={j} className="border-b last:border-0">{r.map((c, k) => k === 0 ? <th scope="row" key={k} className="px-2 py-2 font-medium">{c}</th> : <td key={k} className="px-2 py-2 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table></div>}
      {e.kind === "report" && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{e.text}</p>}
      {e.kind === "image" && <ExhibitImage e={e} review={review} />}
    </section>)}
    {old && <figure className="mt-3"><img src={old.src} alt={old.caption} loading="lazy" className="w-full h-auto" /><figcaption className="text-sm text-muted-foreground">{old.caption}</figcaption></figure>}
  </section>;
}
