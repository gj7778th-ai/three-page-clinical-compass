import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getQueue, getDraft, setDraftStatus, runLoad } from "@/lib/review.functions";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review queue – GP Atlas" },
      { name: "description", content: "Owner review of recovered draft sheets and exam questions before they enter the atlas." },
      { property: "og:title", content: "Review queue – GP Atlas" },
      { property: "og:description", content: "Approve or reject recovered drafts, then load approved batches." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Review,
});

const TYPES = ["all", "presentation", "condition", "exam"] as const;
const STATUSES = ["all", "unreviewed", "approved", "rejected"] as const;

function Review() {
  const qc = useQueryClient();
  const fetchQueue = useServerFn(getQueue), fetchDraft = useServerFn(getDraft);
  const mark = useServerFn(setDraftStatus), load = useServerFn(runLoad);
  const queue = useQuery({ queryKey: ["review-queue"], queryFn: () => fetchQueue() });
  const [type, setType] = useState<(typeof TYPES)[number]>("all");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("unreviewed");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const draft = useQuery({ queryKey: ["draft", open], queryFn: () => fetchDraft({ data: { file: open ?? "" } }), enabled: open !== null });
  const statusMut = useMutation({ mutationFn: (v: { id: string; status: "unreviewed" | "approved" | "rejected" }) => mark({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["review-queue"] }) });
  const loadMut = useMutation({ mutationFn: (write: boolean) => load({ data: { write } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["review-queue"] }) });
  const rows = useMemo(() => (queue.data ?? []).filter((i) =>
    (type === "all" || i.type === type) && (status === "all" || i.status === status) &&
    `${i.label} ${i.title}`.toLowerCase().includes(query.toLowerCase())), [queue.data, type, status, query]);
  const approved = (queue.data ?? []).filter((i) => i.status === "approved");

  return (
    <main className="mx-auto max-w-6xl p-4 space-y-4">
      <Link to="/atlas" className="inline-flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Home</Link>
      <h1 className="text-2xl font-semibold">Review queue</h1>
      <p className="text-sm text-muted-foreground">Recovered drafts are unreviewed. Only items you approve, and that pass the sheet checks, are loaded into the atlas.</p>
      {queue.isPending && <p>Loading drafts…</p>}
      {queue.isError && <p role="alert" className="text-destructive">{queue.error.message}</p>}
      {queue.data && (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <select aria-label="Type" className="border rounded px-2 py-1 bg-background" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select aria-label="Status" className="border rounded px-2 py-1 bg-background" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Input aria-label="Search drafts" placeholder="Search number or title" className="max-w-xs" value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="text-sm">{rows.length} shown · {approved.length} approved</span>
          </div>
          <div className="flex flex-wrap gap-2 items-center rounded border p-3">
            <Button variant="outline" onClick={() => loadMut.mutate(false)} disabled={loadMut.isPending}>Check approved batch</Button>
            <Button onClick={() => loadMut.mutate(true)} disabled={loadMut.isPending || approved.length === 0}>Load approved batch</Button>
            {loadMut.isError && <span role="alert" className="text-destructive text-sm">{loadMut.error.message}</span>}
            {loadMut.data && <span className="text-sm" data-testid="load-result">
              Ready: {loadMut.data.loadable.length} · Blocked: {loadMut.data.blocked.length} · Loaded: {loadMut.data.written}</span>}
          </div>
          {rows.length === 0 ? <p>No drafts match these filters.</p> : (
            <ul className="divide-y border rounded">
              {rows.slice(0, 200).map((i) => (
                <li key={i.id} className="p-3 space-y-2">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-start">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{i.label} · {i.title}</p>
                      <p className="text-xs text-muted-foreground">{i.type} · {i.status} · {i.ready ? "passes sheet checks" : i.problems[0]}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="sm" variant="ghost" onClick={() => setOpen(open === i.file ? null : i.file)}>{open === i.file ? "Hide" : "Read"}</Button>
                      <Button size="sm" variant="outline" onClick={() => statusMut.mutate({ id: i.id, status: "approved" })}>Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => statusMut.mutate({ id: i.id, status: "rejected" })}>Reject</Button>
                    </div>
                  </div>
                  {open === i.file && (
                    <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-xs bg-muted p-2 rounded">
                      {draft.isPending ? "Loading…" : draft.isError ? draft.error.message : draft.data}
                    </pre>
                  )}
                </li>
              ))}
            </ul>
          )}
          {rows.length > 200 && <p className="text-sm">Showing the first 200; narrow with search or filters.</p>}
        </>
      )}
    </main>
  );
}
