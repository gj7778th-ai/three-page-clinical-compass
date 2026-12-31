import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useRole } from "@/lib/owner";
import { loadFormat, loadStudioIndex, type Item } from "@/lib/examStudio";
import { REVIEW_FORMATS, STATUS_LABEL, auditItem, humanReview, itemText, reviewStatus, type ReviewFormat, type Severity } from "@/lib/examReviewFlags";
import { EXAM_BANKS } from "@/lib/examBanks";
import { examFetch } from "@/lib/examVault";
import { ExamItemEditor } from "@/components/studio/ExamItemEditor";

type S = { f?: ReviewFormat | undefined; q?: string | undefined; flag?: string | undefined; kind?: Severity | undefined };
export const Route = createFileRoute("/exam-review")({
  validateSearch: (s: Record<string, unknown>): S => ({
    f: REVIEW_FORMATS.includes(s["f"] as ReviewFormat) ? (s["f"] as ReviewFormat) : undefined,
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
    flag: typeof s["flag"] === "string" && s["flag"] ? s["flag"] : undefined,
    kind: s["kind"] === "structural" || s["kind"] === "review" ? s["kind"] : undefined,
  }),
  head: () => ({ meta: [{ title: "Questions needing review – GP Atlas" }, { name: "robots", content: "noindex" }] }),
  component: ExamReview,
});
const LABEL: Record<ReviewFormat, string> = { mcq: "MCQ", emq: "EMQ", kfp: "KFP", cce: "CCE", osce: "OSCE", stamps: "StAMPS" };
type FormatSummary = { inspected: number; identicalHidden: number; status: Record<"structural" | "review" | "checks-passed", number>; pendingExpertReview: number; expertReviewed: number; profiles: Record<string, { exam: number; shared: number; structural: number }> };
type Summary = { generated: string; inspected: number; profileVersion: string; formats: Record<ReviewFormat, FormatSummary> };
const PAGE = 50;

function ExamReview() {
  const role = useRole();
  const { f = "mcq", q = "", flag = "", kind } = Route.useSearch();
  const nav = Route.useNavigate();
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [tick, setTick] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);
  useEffect(() => { if (role !== "owner" && role !== "editor") return; examFetch("/exam-studio/quality/summary.json").then((r) => (r.ok ? r.json() : null)).then(setSummary).catch(() => setSummary(null)); }, [role]);
  useEffect(() => {
    if (role !== "owner" && role !== "editor") return;
    setItems(null); setShown(PAGE);
    loadStudioIndex().then((ix) => loadFormat(f, ix.formats[f].chunks)).then(setItems).catch(() => setErr(true));
  }, [f, role]);
  const flagged = useMemo(() => (items ?? []).map((it) => ({ it, found: auditItem(f, it) })).filter((r) => r.found.length).map((r) => ({ ...r, flags: r.found.map((x) => x.label) })), [items, f, tick]);
  const kinds = useMemo(() => { const c = new Map<string, number>(); for (const r of flagged) for (const x of r.found) if (!kind || x.severity === kind) c.set(x.label, (c.get(x.label) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1]); }, [flagged, kind]);
  const list = useMemo(() => { const t = q.toLowerCase().trim(); return flagged.filter((r) => (!kind || reviewStatus(r.found) === kind) && (!flag || r.flags.includes(flag)) && (!t || itemText(r.it).includes(t))); }, [flagged, q, flag, kind]);
  if (role !== "owner" && role !== "editor") return <main className="mx-auto max-w-3xl px-4 py-16"><p>This page is for the owner and editors. <Link to="/owner" className="text-primary underline">Sign in</Link></p></main>;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 font-display text-3xl font-bold">Questions needing review</h1>
      <p className="mb-4 text-sm text-muted-foreground">Questions and stations flagged by the automated checks, in all six formats. Edit and save an item; it leaves this list once it passes. These checks find broken items and items a person must judge. They are not medical verification: every item stays pending expert review until a named reviewer signs it off.</p>
      {summary && <section aria-label="Bank quality summary" className="mb-5 overflow-x-auto rounded-lg border bg-card p-3">
        <h2 className="font-display text-lg font-bold">Packaged bank at {summary.generated}: {summary.inspected.toLocaleString()} items checked</h2>
        <table className="mt-2 w-full text-left text-sm"><thead><tr className="border-b"><th className="py-1 pr-3">Format</th><th className="pr-3">Checked</th><th className="pr-3">Broken</th><th className="pr-3">Needs a person</th><th className="pr-3">Checks passed</th><th className="pr-3">Expert reviewed</th><th>By exam (tagged / shared / broken)</th></tr></thead>
          <tbody>{REVIEW_FORMATS.map((id) => { const x = summary.formats[id]; return x ? <tr key={id} className="border-b align-top"><td className="py-1 pr-3 font-semibold">{LABEL[id]}</td><td className="pr-3">{x.inspected.toLocaleString()}</td><td className="pr-3 font-semibold text-red-700">{x.status.structural}</td><td className="pr-3">{x.status.review.toLocaleString()}</td><td className="pr-3">{x.status["checks-passed"].toLocaleString()}</td><td className="pr-3">{x.expertReviewed} of {x.inspected.toLocaleString()}</td><td className="text-xs">{Object.entries(x.profiles).map(([b, n]) => `${EXAM_BANKS.find((e) => e.id === b)?.name ?? b}: ${n.exam} / ${n.shared} / ${n.structural}`).join(" · ")}</td></tr> : null; })}</tbody></table>
        <p className="mt-2 text-xs text-muted-foreground">Counts are of the packaged files (edits saved here are applied live in the list below, not in this table). “Checks passed” means only that the automated checks found nothing. Exam profiles version {summary.profileVersion}.</p>
      </section>}
      <div className="mb-3 flex flex-wrap gap-2">
        {REVIEW_FORMATS.map((id) => <button key={id} onClick={() => nav({ search: { f: id, ...(kind ? { kind } : {}) } })} className={`rounded-md border px-3 py-1 font-semibold ${id === f ? "bg-primary text-primary-foreground" : "bg-card"}`}>{LABEL[id]}</button>)}
      </div>
      <div className="mb-3 flex flex-wrap gap-2 text-sm" role="group" aria-label="Kind of problem">
        {([[undefined, "All flagged"], ["structural", STATUS_LABEL.structural], ["review", STATUS_LABEL.review]] as const).map(([k, label]) => <button key={label} aria-pressed={kind === k} onClick={() => nav({ search: (p) => ({ ...p, kind: k, flag: undefined }) })} className={`rounded-full border px-3 py-1 ${kind === k ? "bg-primary text-primary-foreground" : "bg-card"}`}>{label}</button>)}
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <input aria-label="Search flagged questions" placeholder="Search by words, topic or ID" defaultValue={q} onChange={(e) => nav({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} className="rounded-md border px-3 py-2" />
        <select aria-label="Problem" value={flag} onChange={(e) => nav({ search: (p) => ({ ...p, flag: e.target.value || undefined }) })} className="rounded-md border px-3 py-2">
          <option value="">All problems</option>
          {kinds.map(([k, n]) => <option key={k} value={k}>{k} ({n})</option>)}
        </select>
      </div>
      {err && <p className="text-red-700">The questions could not be loaded. Please reload the page.</p>}
      {!items && !err && <p>Loading {LABEL[f]} items…</p>}
      {items && <p className="mb-3 font-semibold">{list.length.toLocaleString()} {LABEL[f]} item{list.length === 1 ? "" : "s"} found</p>}
      <ul className="space-y-3">
        {list.slice(0, shown).map(({ it, found }) => (
          <li key={it.sid} className="rounded-lg border bg-card p-3">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-sm"><b>{it.sid}</b><span>{String(it["topic"] ?? "")}</span>
              {found.map((x) => <span key={x.code} className={`rounded px-2 py-0.5 text-xs font-semibold ${x.severity === "structural" ? "bg-red-100 text-red-800" : "bg-secondary text-foreground"}`}>{x.label}</span>)}<span className="text-xs text-muted-foreground">{humanReview(it)}</span></div>
            <p className="text-sm">{String(it["theme"] ?? it["scenario"] ?? it["brief"] ?? it.title ?? "").slice(0, 400)}</p>
            <ExamItemEditor it={it} fmt={f} onSaved={() => setTick((n) => n + 1)} />
          </li>
        ))}
      </ul>
      {list.length > shown && <button onClick={() => setShown(shown + PAGE)} className="mt-4 rounded-md border px-4 py-2">Show more</button>}
    </main>
  );
}
