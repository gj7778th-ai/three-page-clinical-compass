import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useRole } from "@/lib/owner";
import { loadFormat, loadStudioIndex, type Item } from "@/lib/examStudio";
import { REVIEW_FORMATS, itemText, reviewFlags, type ReviewFormat } from "@/lib/examReviewFlags";
import { ExamItemEditor } from "@/components/studio/ExamItemEditor";

type S = { f?: ReviewFormat | undefined; q?: string | undefined; flag?: string | undefined };
export const Route = createFileRoute("/exam-review")({
  validateSearch: (s: Record<string, unknown>): S => ({
    f: REVIEW_FORMATS.includes(s["f"] as ReviewFormat) ? (s["f"] as ReviewFormat) : undefined,
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
    flag: typeof s["flag"] === "string" && s["flag"] ? s["flag"] : undefined,
  }),
  head: () => ({ meta: [{ title: "Questions needing review – GP Atlas" }, { name: "robots", content: "noindex" }] }),
  component: ExamReview,
});
const LABEL: Record<ReviewFormat, string> = { mcq: "MCQ", emq: "EMQ", kfp: "KFP" };
const PAGE = 50;

function ExamReview() {
  const role = useRole();
  const { f = "mcq", q = "", flag = "" } = Route.useSearch();
  const nav = Route.useNavigate();
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (role !== "owner" && role !== "editor") return;
    setItems(null); setShown(PAGE);
    loadStudioIndex().then((ix) => loadFormat(f, ix.formats[f].chunks)).then(setItems).catch(() => setErr(true));
  }, [f, role]);
  const flagged = useMemo(() => (items ?? []).map((it) => ({ it, flags: reviewFlags(f, it) })).filter((r) => r.flags.length), [items, f, tick]);
  const kinds = useMemo(() => { const c = new Map<string, number>(); for (const r of flagged) for (const k of r.flags) c.set(k, (c.get(k) ?? 0) + 1); return [...c]; }, [flagged]);
  const list = useMemo(() => { const t = q.toLowerCase().trim(); return flagged.filter((r) => (!flag || r.flags.includes(flag)) && (!t || itemText(r.it).includes(t))); }, [flagged, q, flag]);
  if (role !== "owner" && role !== "editor") return <main className="mx-auto max-w-3xl px-4 py-16"><p>This page is for the owner and editors. <Link to="/owner" className="text-primary underline">Sign in</Link></p></main>;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 font-display text-3xl font-bold">Questions needing review</h1>
      <p className="mb-4 text-sm text-muted-foreground">MCQs, EMQs and KFPs flagged by the quality checks. Edit and save a question; it leaves this list once it passes.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {REVIEW_FORMATS.map((id) => <button key={id} onClick={() => nav({ search: { f: id } })} className={`rounded-md border px-3 py-1 font-semibold ${id === f ? "bg-primary text-primary-foreground" : "bg-card"}`}>{LABEL[id]}</button>)}
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <input aria-label="Search flagged questions" placeholder="Search by words, topic or ID" defaultValue={q} onChange={(e) => nav({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} className="rounded-md border px-3 py-2" />
        <select aria-label="Problem" value={flag} onChange={(e) => nav({ search: (p) => ({ ...p, flag: e.target.value || undefined }) })} className="rounded-md border px-3 py-2">
          <option value="">All problems ({flagged.length})</option>
          {kinds.map(([k, n]) => <option key={k} value={k}>{k} ({n})</option>)}
        </select>
      </div>
      {err && <p className="text-red-700">The questions could not be loaded. Please reload the page.</p>}
      {!items && !err && <p>Loading {LABEL[f]} questions…</p>}
      {items && <p className="mb-3 font-semibold">{list.length} {LABEL[f]} question{list.length === 1 ? "" : "s"} found</p>}
      <ul className="space-y-3">
        {list.slice(0, shown).map(({ it, flags }) => (
          <li key={it.sid} className="rounded-lg border bg-card p-3">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-sm"><b>{it.sid}</b><span>{String(it["topic"] ?? "")}</span>
              {flags.map((k) => <span key={k} className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">{k}</span>)}</div>
            <p className="text-sm">{String(it["theme"] ?? it["scenario"] ?? "").slice(0, 400)}</p>
            <ExamItemEditor it={it} fmt={f} onSaved={() => setTick((n) => n + 1)} />
          </li>
        ))}
      </ul>
      {list.length > shown && <button onClick={() => setShown(shown + PAGE)} className="mt-4 rounded-md border px-4 py-2">Show more</button>}
    </main>
  );
}
