import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Row = { id: string; months: number; note: string; created_at: string; cancelled_at: string | null; redeemed_by: string | null; redeemed_at: string | null };
const fmt = (d: string) => new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });

/** Owner tool: create, list and cancel single-use free-access codes. */
export function AccessCodes() {
  const qc = useQueryClient();
  const [months, setMonths] = useState(12);
  const [note, setNote] = useState("");
  const [made, setMade] = useState<string | null>(null);
  const list = useQuery({ queryKey: ["access-codes"], queryFn: async () => {
    const { data, error } = await (supabase as any).from("access_codes").select("id,months,note,created_at,cancelled_at,redeemed_by,redeemed_at").order("created_at", { ascending: false });
    if (error) throw new Error(error.message); return data as Row[];
  } });
  const create = useMutation({
    mutationFn: async () => { const { data, error } = await (supabase as any).rpc("create_access_code", { _months: months, _note: note }); if (error) throw new Error(error.message); return data as string; },
    onSuccess: (c) => { setMade(c); setNote(""); qc.invalidateQueries({ queryKey: ["access-codes"] }); },
  });
  const cancel = useMutation({
    mutationFn: async (id: string) => { const { error } = await (supabase as any).rpc("cancel_access_code", { _id: id }); if (error) throw new Error(error.message); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["access-codes"] }),
  });
  return (
    <section aria-label="Free access codes" className="mt-6 rounded-lg border bg-card p-4">
      <h2 className="font-display text-xl font-bold">Free access codes</h2>
      <p className="text-sm text-muted-foreground">Each code works once, for one account.</p>
      <div className="mt-3 flex flex-wrap items-end gap-2 text-sm">
        <label className="grid gap-1">Access length
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="rounded-md border bg-background px-2 py-1.5">
            <option value={1}>1 month</option><option value={6}>6 months</option><option value={12}>1 year</option>
          </select></label>
        <label className="grid min-w-0 flex-1 gap-1">Note (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Who it's for" className="min-w-0 rounded-md border bg-background px-2 py-1.5" /></label>
        <button onClick={() => create.mutate()} disabled={create.isPending} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Create code</button>
      </div>
      {create.error && <p role="alert" className="mt-2 text-sm text-red-700">{(create.error as Error).message}</p>}
      {made && <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md bg-secondary p-3">
        <span className="min-w-0"><span className="text-xs">New code (shown once):</span> <strong data-testid="new-code" className="font-mono text-lg">{made}</strong></span>
        <button onClick={() => navigator.clipboard.writeText(made)} className="shrink-0 rounded-md border px-3 py-1 text-sm">Copy</button>
      </div>}
      <ul className="mt-3 space-y-1 text-sm">{list.data?.map((r) => (
        <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b py-1">
          <span className="min-w-0">{fmt(r.created_at)} · {r.months === 12 ? "1 year" : `${r.months} month${r.months > 1 ? "s" : ""}`}{r.note && ` · ${r.note}`} · {r.cancelled_at ? "Cancelled" : r.redeemed_at ? `Used ${fmt(r.redeemed_at)}` : "Not used"}</span>
          {!r.cancelled_at && !r.redeemed_at && <button onClick={() => cancel.mutate(r.id)} className="shrink-0 underline">Cancel</button>}
        </li>))}</ul>
    </section>
  );
}
