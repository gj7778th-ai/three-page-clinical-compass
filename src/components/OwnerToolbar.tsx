import { useEffect, useRef, useState } from "react";
import { SourceBookReview } from "@/components/SourceBookReview";
import { REVIEW_KINDS, type ReviewKind } from "@/lib/sourceBookReview";
import { useIsOwner, useIsOwnerOnly, useOverride, useSaveOverride, type OverrideKind } from "@/lib/owner";

/** Owner-only Review / Edit / Save / Delete bar. Visitors see only a withdrawn notice or a reviewed badge. */
export function OwnerToolbar({ kind, id, source, format = "json", ownerOnly = false }: { kind: OverrideKind; id: string; source: unknown; format?: "json" | "html"; ownerOnly?: boolean }) {
  const owner = useIsOwner();
  const realOwner = useIsOwnerOnly();
  const { data: o } = useOverride(kind, id);
  const save = useSaveOverride(kind, id);
  const [editing, setEditing] = useState(false);
  const [bookReviewOpen, setBookReviewOpen] = useState(false);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  // Arriving from an "Edit" button in a list (address ends in #edit): sheets without an on-page editor open this editor once.
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!owner || format !== "json" || !source || o === undefined || (ownerOnly && !realOwner) || window.location.hash !== "#edit") return;
    history.replaceState(null, "", window.location.pathname + window.location.search);
    setText(o?.body ?? JSON.stringify(source, null, 2)); setNote(o?.review_note ?? ""); setErr(null); setEditing(true);
    bar.current?.scrollIntoView({ block: "start" });
  }, [owner, realOwner, ownerOnly, format, source, o]);
  if (ownerOnly && !realOwner) return null;
  if (!owner) {
    if (o?.status === "reviewed") return <p className="no-print mx-auto my-2 max-w-5xl rounded-md border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-900">✔ Reviewed by the GP Atlas clinical team</p>;
    return null;
  }
  const original = format === "json" ? (JSON.stringify(source, null, 2) ?? "") : String(source ?? "");
  const openEdit = () => { setText(o?.body ?? original); setNote(o?.review_note ?? ""); setErr(null); setEditing(true); };
  const doSave = () => {
    if (format === "json") { try { JSON.parse(text); } catch { setErr("The text is not valid sheet data — check brackets and quotes."); return; } }
    save.mutate({ body: text === original ? null : text, review_note: note || null }, { onSuccess: () => setEditing(false), onError: (e) => setErr(e.message) });
  };
  const btn = "rounded-md px-3 py-1.5 text-sm font-semibold shadow-sm";
  return (
    <div ref={bar} className="no-print mx-auto my-3 max-w-5xl rounded-lg border-2 border-[oklch(0.42_0.1_160)] bg-card p-3" data-testid="owner-toolbar">
      {save.error && <p role="alert" className="text-destructive">Could not save: {save.error.message}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 font-bold text-[oklch(0.42_0.1_160)]">{realOwner ? "Owner tools" : "Editor tools"}</span>
        {(o?.deleted || (o?.status && o.status !== "unreviewed")) && <span className="rounded bg-secondary px-2 py-0.5 text-xs">Status: {o?.deleted ? "hidden from readers" : o?.status}{o?.body ? " · edited" : ""}</span>}
        <button className={`${btn} bg-emerald-700 text-white`} onClick={() => save.mutate({ status: "reviewed", reviewed_at: new Date().toISOString() })}>✔ Mark reviewed</button>
        <button className={`${btn} bg-orange-700 text-white`} onClick={() => save.mutate({ status: "needs-work" })}>⚑ Needs work</button>
        <button className={`${btn} border bg-background`} onClick={openEdit}>✎ Edit</button>
        {realOwner && REVIEW_KINDS.includes(kind as ReviewKind) && <button type="button" className={`${btn} border bg-background`} aria-expanded={bookReviewOpen} disabled={!original || o === undefined || !!o?.deleted} onClick={() => setBookReviewOpen(x => !x)}>📚 Verify with book</button>}
        {realOwner && (o?.deleted
          ? <button className={`${btn} border bg-background`} disabled={save.isPending} onClick={() => save.mutate({ deleted: false })}>Show</button>
          : <button className={`${btn} border bg-secondary text-secondary-foreground`} onClick={() => { if (confirm("Delete this page for readers? Your content and edits stay saved; use Show to bring it back.")) save.mutate({ deleted: true }); }} disabled={save.isPending}>🗑 Delete</button>)}
        {o?.body && <button className={`${btn} border bg-background`} onClick={() => save.mutate({ body: null })}>Revert to original</button>}
      </div>
      {bookReviewOpen && realOwner && <SourceBookReview key={`${kind}:${id}`} kind={kind as ReviewKind} id={id} original={original} override={o} format={format} />}
      {o?.review_note && !editing && <p className="mt-2 text-sm"><b>Note:</b> {o.review_note}</p>}
      {editing && (
        <div className="mt-3 space-y-2">
          <label className="block text-sm font-semibold">Review note<input value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded border px-2 py-1 font-normal" /></label>
          <label className="block text-sm font-semibold">Page content<textarea value={text} onChange={(e) => setText(e.target.value)} rows={18} className="mt-1 w-full rounded border p-2 font-mono text-xs font-normal" /></label>
          {err && <p className="text-sm text-red-700">{err}</p>}
          <div className="flex gap-2"><button className={`${btn} bg-emerald-700 text-white`} onClick={doSave} disabled={save.isPending}>💾 Save</button><button className={`${btn} border`} onClick={() => setEditing(false)}>Cancel</button></div>
        </div>
      )}
    </div>
  );
}

/** Shown to visitors in place of a page the owner deleted. */
export function Withdrawn() {
  return <main className="mx-auto max-w-2xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Coming soon</h1><p className="mt-2 text-muted-foreground">This page is being revised by the clinical team.</p></main>;
}
