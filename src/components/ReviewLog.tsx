import { useState } from "react";
import { useIsOwner, useIsOwnerOnly } from "@/lib/owner";
import { useReviewLog, useSaveReview, isFollowUpDue, type ReviewInput } from "@/lib/reviewLog";

const today = () => new Date().toISOString().slice(0, 10);
const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
const blank = (): ReviewInput => ({ reviewed_on: today(), changes: "", follow_up: "", follow_up_due: null });

/** Owner-only dated review history with clinical changes and follow-up checks. */
export function ReviewLog({ num }: { num: number }) {
  const owner = useIsOwner();
  const realOwner = useIsOwnerOnly();
  const key = String(num);
  const log = useReviewLog(key, owner);
  const { save, remove } = useSaveReview(key);
  const [form, setForm] = useState<ReviewInput | null>(null);
  const [mark, setMark] = useState(true);
  if (!owner) return null;
  const set = (p: Partial<ReviewInput>) => setForm((f) => ({ ...(f ?? blank()), ...p }));
  const field = "mt-1 w-full rounded border bg-background px-2 py-1 font-normal";
  return (
    <section className="no-print mx-auto mt-3 max-w-5xl rounded-md border-2 border-emerald-700 bg-card p-3 text-sm" aria-labelledby="rl-h">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 id="rl-h" className="font-display text-base font-bold">Review log <span className="font-normal text-muted-foreground">(only you can see this)</span></h2>
        {!form && <button className="rounded bg-emerald-700 px-3 py-1.5 text-white" onClick={() => { setForm(blank()); setMark(true); }}>+ Add review entry</button>}
      </div>
      {form && (
        <form className="mt-3 grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate({ entry: form, markReviewed: mark }, { onSuccess: () => setForm(null) }); }}>
          <label className="font-semibold">Review date<input type="date" required value={form.reviewed_on} max={today()} onChange={(e) => set({ reviewed_on: e.target.value })} className={field} /></label>
          <label className="font-semibold">Follow-up due date (optional)<input type="date" value={form.follow_up_due ?? ""} onChange={(e) => set({ follow_up_due: e.target.value || null })} className={field} /></label>
          <label className="font-semibold sm:col-span-2">Clinical changes made<textarea rows={3} value={form.changes} onChange={(e) => set({ changes: e.target.value })} className={field} /></label>
          <label className="font-semibold sm:col-span-2">Follow-up checks needed<textarea rows={2} value={form.follow_up} onChange={(e) => set({ follow_up: e.target.value })} className={field} /></label>
          <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={mark} onChange={(e) => setMark(e.target.checked)} />Mark sheet as reviewed</label>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={save.isPending} className="rounded bg-emerald-700 px-3 py-1.5 text-white disabled:opacity-50">{save.isPending ? "Saving…" : "Save entry"}</button>
            <button type="button" className="rounded border px-3 py-1.5" onClick={() => setForm(null)}>Cancel</button>
          </div>
          {save.isError && <p role="alert" className="text-destructive sm:col-span-2">Could not save: {save.error.message}</p>}
        </form>
      )}
      {log.isPending && <p className="mt-2 text-muted-foreground">Loading review log…</p>}
      {log.data && !log.data.length && !form && <p className="mt-2 text-muted-foreground">No review entries yet.</p>}
      <ol className="mt-2 space-y-2">
        {log.data?.map((e) => (
          <li key={e.id} className="rounded border p-2">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <p className="min-w-0 font-semibold">Reviewed {fmt(e.reviewed_on)}{e.follow_up_due && <span className={`ml-2 rounded px-1.5 py-0.5 text-xs ${isFollowUpDue(e.follow_up_due) ? "bg-red-100 text-red-900" : "bg-secondary"}`}>Follow-up {fmt(e.follow_up_due)}</span>}</p>
              <span className="flex shrink-0 gap-2">
                <button className="underline" onClick={() => { setForm({ id: e.id, reviewed_on: e.reviewed_on, changes: e.changes, follow_up: e.follow_up, follow_up_due: e.follow_up_due }); setMark(false); }}>Edit</button>
                {realOwner && <button className="text-destructive underline" onClick={() => { if (confirm("Delete this review entry?")) remove.mutate(e.id); }}>Delete</button>}
              </span>
            </div>
            {e.changes && <p className="mt-1 whitespace-pre-line"><b>Changes:</b> {e.changes}</p>}
            {e.follow_up && <p className="mt-1 whitespace-pre-line"><b>Follow-up:</b> {e.follow_up}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
