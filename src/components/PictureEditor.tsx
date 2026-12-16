import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useIsOwner } from "@/lib/owner";

export const PICTURE_ASPECTS: { id: string; label: string; hint: string }[] = [
  { id: "orientation", label: "Orientation", hint: "Which way up, left/right side, view (top, side, cross-section), patient position." },
  { id: "quality", label: "Quality", hint: "Accuracy of anatomy, realism, sharpness, colours, style (painted, book-style)." },
  { id: "labels", label: "Labels", hint: "Letters to add, move or remove, and what each one should point to." },
  { id: "size", label: "Size", hint: "Crop, zoom, full width or smaller, inset size." },
  { id: "markings", label: "Markings", hint: "Lines, arrows, margins, incision marks, measurements to draw." },
  { id: "other", label: "Other", hint: "Replace, remove, or anything else." },
];

type Req = { id: string; aspects: string[]; instruction: string; status: string; created_at: string };

/** Owner/editor-only picture change requests, stored for the next development pass. */
export function PictureEditor({ url, page }: { url: string; page: string }) {
  const show = useIsOwner();
  const [open, setOpen] = useState(false);
  if (!show) return null;
  return (
    <div className="mt-1 text-xs">
      <button type="button" onClick={() => setOpen((o) => !o)} className="rounded border px-2 py-0.5 font-semibold hover:bg-secondary">✎ Edit picture</button>
      {open && <PictureForm url={url} page={page} />}
    </div>
  );
}

export function PictureForm({ url, page }: { url: string; page: string }) {
  const qc = useQueryClient();
  const key = ["picture-requests", url];
  const [aspects, setAspects] = useState<string[]>([]);
  const [text, setText] = useState("");
  const list = useQuery({ queryKey: key, queryFn: async () => {
    const { data, error } = await supabase.from("picture_edit_requests").select("id,aspects,instruction,status,created_at").eq("picture_url", url).order("created_at", { ascending: false });
    if (error) throw error; return (data ?? []) as Req[];
  } });
  const add = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("picture_edit_requests").insert({ picture_url: url, page_path: page, aspects, instruction: text.trim() }); if (error) throw error; },
    onSuccess: () => { setText(""); setAspects([]); qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["picture-requests-all"] }); },
  });
  const done = useMutation({
    mutationFn: async (r: Req) => { const { error } = await supabase.from("picture_edit_requests").update({ status: r.status === "done" ? "open" : "done", updated_at: new Date().toISOString() }).eq("id", r.id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  return (
    <div className="mt-2 space-y-2 rounded-md border bg-card p-3">
      <p className="font-semibold">What should change in this picture?</p>
      <div className="grid gap-1 sm:grid-cols-2">
        {PICTURE_ASPECTS.map((a) => (
          <label key={a.id} className="flex items-start gap-2">
            <input type="checkbox" className="mt-0.5" checked={aspects.includes(a.id)} onChange={(e) => setAspects((s) => e.target.checked ? [...s, a.id] : s.filter((x) => x !== a.id))} />
            <span><span className="font-semibold">{a.label}</span> — <span className="text-muted-foreground">{a.hint}</span></span>
          </label>
        ))}
      </div>
      <label className="block">
        <span className="font-semibold">Instructions</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={4000} className="mt-1 w-full rounded border bg-background p-2 text-sm"
          placeholder="e.g. Turn so the toe tip points up. Move label B to the side nail fold. Granuloma must sit along the nail edge. Make the inset larger. Draw the 3 mm strip as a dashed line." />
      </label>
      <button type="button" disabled={text.trim().length < 3 || add.isPending} onClick={() => add.mutate()} className="rounded bg-primary px-3 py-1 font-semibold text-primary-foreground disabled:opacity-50">Save instructions</button>
      {add.isError && <p className="text-destructive">Could not save. Please try again.</p>}
      {(list.data ?? []).length > 0 && (
        <ul className="space-y-1 border-t pt-2">
          {list.data!.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <span className={r.status === "done" ? "line-through text-muted-foreground" : ""}>{r.aspects.length ? <b>{r.aspects.join(", ")}: </b> : null}{r.instruction}</span>
              <button type="button" onClick={() => done.mutate(r)} className="shrink-0 rounded border px-2">{r.status === "done" ? "Reopen" : "Mark done"}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Open picture change requests across the atlas, for the owner dashboard. */
export function PictureRequestsList() {
  const q = useQuery({ queryKey: ["picture-requests-all"], queryFn: async () => {
    const { data, error } = await supabase.from("picture_edit_requests").select("id,page_path,picture_url,aspects,instruction,created_at").eq("status", "open").order("created_at", { ascending: false }).limit(200);
    if (error) throw error; return data ?? [];
  } });
  return (
    <section className="mt-6 rounded-lg border bg-card p-4">
      <h3 className="font-display text-lg font-bold">🖼 Picture change requests ({q.data?.length ?? 0} open)</h3>
      <p className="text-sm text-muted-foreground">Use "✎ Edit picture" under any procedure picture to add instructions. Open requests are redrawn in the next update.</p>
      <ul className="mt-2 space-y-2 text-sm">
        {(q.data ?? []).map((r) => (
          <li key={r.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-2">
            <img src={r.picture_url} alt="" className="h-16 w-16 rounded border bg-white object-cover" loading="lazy" />
            <span><a href={r.page_path} className="font-semibold underline">{r.page_path}</a><br />{r.aspects.length ? <b>{r.aspects.join(", ")}: </b> : null}{r.instruction}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
