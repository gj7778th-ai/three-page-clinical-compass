import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAllOverrides } from "@/lib/owner";
import { builtNumbers } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { useFollowUps } from "@/lib/reviewLog";
import { reviewState, nextReviewDue, type ReviewState } from "@/lib/citations";

const items = presentationChapters.flatMap((c) => c.items).filter((i) => builtNumbers.has(i.n));
const ORDER: Record<ReviewState, number> = { overdue: 0, "not-reviewed": 1, current: 2 };
const LABEL: Record<ReviewState, string> = { overdue: "Overdue", "not-reviewed": "Never reviewed", current: "Current" };

/** Owner-only list of presentation sheets by review status and flagged citations. */
export function ReviewStatus() {
  const { data: ovs } = useAllOverrides("presentation");
  const fu = useFollowUps(true);
  const seq = new Map(items.map((i) => [String(i.n), i]));
  const [flags, setFlags] = useState<Record<string, { refs: number; flagged: number }>>({});
  const [show, setShow] = useState<ReviewState | "flagged">("overdue");
  useEffect(() => { fetch("/data/citation-flags.json").then((r) => (r.ok ? r.json() : {})).then(setFlags).catch(() => setFlags({})); }, []);
  const rows = useMemo(() => {
    const by = new Map((ovs ?? []).map((o) => [o.key, o]));
    return items.map((i) => {
      const o = by.get(String(i.n));
      const at = o?.status === "reviewed" ? o.reviewed_at ?? o.updated_at : null;
      return { ...i, at, state: reviewState(at), flagged: flags[String(i.n)]?.flagged ?? 0 };
    }).sort((a, b) => ORDER[a.state] - ORDER[b.state] || b.flagged - a.flagged);
  }, [ovs, flags]);
  const count = (s: ReviewState) => rows.filter((r) => r.state === s).length;
  const shown = rows.filter((r) => (show === "flagged" ? r.flagged > 0 : r.state === show)).slice(0, 300);
  const tab = (id: typeof show, label: string) => <button key={id} onClick={() => setShow(id)} aria-pressed={show === id} className={`rounded-md border px-3 py-1.5 text-sm ${show === id ? "bg-primary text-primary-foreground" : "bg-card"}`}>{label}</button>;
  return (
    <section className="mt-8" aria-labelledby="rs-h">
      <h2 className="font-display text-2xl font-bold">Follow-ups due</h2>
      <p className="text-sm text-muted-foreground">Review-log follow-ups that are overdue or due in the next 30 days.</p>
      <ul className="mb-8 mt-3 divide-y rounded-md border bg-card text-sm" data-testid="followups">
        {fu.data?.map((e) => { const it = seq.get(e.presentation_number); return (
          <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 px-3 py-2">
            <span className="min-w-0"><Link to="/p/$num" params={{ num: e.presentation_number }} className="font-medium underline">P{it?.seq ?? e.presentation_number} {it?.t ?? ""}</Link>{e.follow_up && <span className="block truncate text-xs text-muted-foreground">{e.follow_up}</span>}</span>
            <span className="shrink-0 text-xs">{new Date(e.follow_up_due + "T00:00:00").toLocaleDateString("en-AU")}</span>
          </li>); })}
        {fu.data && !fu.data.length && <li className="px-3 py-2 text-muted-foreground">No follow-ups due.</li>}
      </ul>
      <h2 id="rs-h" className="font-display text-2xl font-bold">Review status</h2>
      <p className="text-sm text-muted-foreground">Sheets are due for review 2 years after they were last marked reviewed.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {tab("overdue", `${LABEL.overdue} (${count("overdue")})`)}{tab("not-reviewed", `${LABEL["not-reviewed"]} (${count("not-reviewed")})`)}{tab("current", `${LABEL.current} (${count("current")})`)}{tab("flagged", `Flagged citations (${rows.filter((r) => r.flagged).length})`)}
      </div>
      <ul className="mt-3 divide-y rounded-md border bg-card text-sm">
        {shown.map((r) => (
          <li key={r.n} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 px-3 py-2">
            <Link to="/p/$num" params={{ num: String(r.n) }} className="min-w-0 truncate font-medium underline">P{r.seq} {r.t}</Link>
            <span className="shrink-0 text-xs text-muted-foreground">{r.at ? `due ${nextReviewDue(r.at).toLocaleDateString("en-AU")}` : "never reviewed"}{r.flagged ? ` · ${r.flagged} flagged` : ""}</span>
          </li>
        ))}
        {!shown.length && <li className="px-3 py-2 text-muted-foreground">Nothing here.</li>}
      </ul>
      {shown.length === 300 && <p className="mt-1 text-xs text-muted-foreground">Showing the first 300.</p>}
    </section>
  );
}
