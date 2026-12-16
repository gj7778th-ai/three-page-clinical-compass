import { useState } from "react";
import { useRole, useSaveOverride } from "@/lib/owner";
import { itemEditKey, mergeItemEdit, type Format, type Item } from "@/lib/examStudio";

type Val = string | number | string[] | Record<string, unknown>[];
const SKIP = new Set(["id", "sid", "generatedSource", "hard", "source", "illustration"]);
const editable = (v: unknown) => typeof v === "string" || typeof v === "number" || (Array.isArray(v) && v.every((x) => typeof x === "string" || typeof x === "number" || (x && typeof x === "object")));

/** Owner/editor Edit + Save for one exam item; saves changed fields to content_overrides (kind "exam-item"). */
export function ExamItemEditor({ it, fmt, onSaved }: { it: Item; fmt: Format; onSaved: () => void }) {
  const role = useRole();
  const save = useSaveOverride("exam-item", itemEditKey(fmt, it));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, Val>>({});
  if (role !== "owner" && role !== "editor") return null;
  const fields = Object.entries(it).filter(([k, v]) => !SKIP.has(k) && editable(v)) as [string, Val][];
  const start = () => { setDraft(JSON.parse(JSON.stringify(Object.fromEntries(fields)))); setOpen(true); };
  const label = (k: string) => k.replace(/_/g, " ");
  const set = (k: string, v: Val) => setDraft({ ...draft, [k]: v });
  const submit = () => {
    const changed: Record<string, Val> = {};
    for (const [k, v] of Object.entries(draft)) if (JSON.stringify(v) !== JSON.stringify(it[k])) changed[k] = v;
    const body = JSON.stringify(changed);
    save.mutate({ body, status: "reviewed", reviewed_at: new Date().toISOString() }, { onSuccess: () => { mergeItemEdit(it, body); setOpen(false); onSaved(); } });
  };
  if (!open) return <button onClick={start} className="mt-1 rounded-md border px-3 py-1 text-sm">Edit question</button>;
  return (
    <div className="mt-2 space-y-3 rounded-md border-2 border-primary bg-card p-3 text-sm" aria-label="Edit question">
      {Object.entries(draft).map(([k, v]) => (
        <label key={k} className="grid gap-1"><span className="font-semibold capitalize">{label(k)}{Array.isArray(v) && typeof v[0] !== "object" ? " (one per line)" : ""}</span>
          {typeof v === "number" ? <input type="number" value={v} onChange={(e) => set(k, Number(e.target.value))} className="w-32 rounded border bg-background px-2 py-1" />
            : typeof v === "string" ? <textarea value={v} onChange={(e) => set(k, e.target.value)} rows={Math.min(10, Math.max(2, Math.ceil(v.length / 90)))} className="rounded border bg-background px-2 py-1" />
            : v.length && typeof v[0] === "object" ? <div className="space-y-2">{(v as Record<string, unknown>[]).map((o, i) => (
                <fieldset key={i} className="rounded border p-2"><legend className="px-1 text-xs">{label(k)} {i + 1}</legend>
                  {Object.entries(o).filter(([, x]) => typeof x === "string" || typeof x === "number").map(([ok, ov]) => (
                    <label key={ok} className="mt-1 grid gap-1"><span className="text-xs capitalize">{label(ok)}</span>
                      {typeof ov === "number" ? <input type="number" value={ov} onChange={(e) => { const n = [...(v as Record<string, unknown>[])]; n[i] = { ...o, [ok]: Number(e.target.value) }; set(k, n); }} className="w-32 rounded border bg-background px-2 py-1" />
                        : <textarea value={String(ov)} onChange={(e) => { const n = [...(v as Record<string, unknown>[])]; n[i] = { ...o, [ok]: e.target.value }; set(k, n); }} rows={Math.min(8, Math.max(2, Math.ceil(String(ov).length / 90)))} className="rounded border bg-background px-2 py-1" />}
                    </label>))}
                </fieldset>))}</div>
            : <textarea value={(v as (string | number)[]).join("\n")} onChange={(e) => set(k, e.target.value.split("\n").map((x) => (typeof (v as unknown[])[0] === "number" && x.trim() !== "" && !isNaN(Number(x)) ? Number(x) as unknown as string : x)))} rows={Math.min(16, Math.max(3, (v as unknown[]).length + 1))} className="rounded border bg-background px-2 py-1" />}
        </label>))}
      <p className="text-xs text-muted-foreground">Answer numbers count from 0 (0 = A, 1 = B …).</p>
      <div className="flex gap-2">
        <button onClick={submit} disabled={save.isPending} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">{save.isPending ? "Saving…" : "Save"}</button>
        <button onClick={() => setOpen(false)} className="rounded-md border px-4 py-2">Cancel</button>
      </div>
      {save.error && <p role="alert" className="text-red-700">{(save.error as Error).message}</p>}
    </div>
  );
}
