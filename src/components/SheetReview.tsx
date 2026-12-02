import { useOverride, type OverrideKind } from "@/lib/owner";
import { parseCitation, FLAG_LABEL, nextReviewDue, reviewState } from "@/lib/citations";

const fmt = (d: string | Date) => new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });

/** Review box shown above each presentation sheet: last reviewed, reviewer and next review due. */
export function ReviewBox({ num, kind = "presentation", id }: { num?: number; kind?: OverrideKind; id?: string }) {
  const { data: o } = useOverride(kind, id ?? String(num));
  const at = o?.status === "reviewed" ? o.reviewed_at ?? o.updated_at : null;
  const state = reviewState(at);
  const tone = state === "current" ? "border-emerald-600 bg-emerald-50 text-emerald-950" : state === "overdue" ? "border-red-600 bg-red-50 text-red-950" : "border-border bg-muted text-foreground";
  return (
    <div className={`no-print mx-auto mt-3 max-w-5xl rounded-md border px-3 py-2 text-sm ${tone}`} data-testid="review-box">
      {at ? <><b>Last reviewed:</b> {fmt(at)} · <b>Reviewed by:</b> GP Atlas clinical team · <b>Next review due:</b> {fmt(nextReviewDue(at))}{state === "overdue" && " — overdue"}</>
        : <><b>Not yet reviewed</b> by the GP Atlas clinical team. Check the citations below against current guidance before clinical use.</>}
    </div>
  );
}

/** Numbered citations with publisher links and currency flags. */
export function CitationList({ refs }: { refs?: string[] }) {
  if (!refs?.length) return null;
  const cites = refs.map((r) => parseCitation(String(r)));
  return (
    <section className="no-print mx-auto mb-8 max-w-5xl rounded-lg border bg-card p-3" aria-labelledby="cites-h">
      <h2 id="cites-h" className="font-display text-sm font-bold text-primary">Sources &amp; citations</h2>
      <p className="text-xs text-muted-foreground">Verify guidance at the source. Flags mark references with no year, an impossible year, or more than five years old.</p>
      <ol className="mt-2 space-y-0.5 text-[11px] leading-snug text-muted-foreground">
        {cites.map((c, i) => (
          <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-1">
            <span className="font-mono text-muted-foreground">[{i + 1}]</span>
            <span className="min-w-0">
              {c.text}
              {c.url && <> · <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Check at {c.publisher}</a></>}
              {c.flag && <span className={`ml-2 rounded px-1 py-0 text-[10px] font-semibold ${c.flag === "may-be-superseded" ? "bg-orange-100 text-orange-900" : "bg-red-100 text-red-900"}`}>{FLAG_LABEL[c.flag]}</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
