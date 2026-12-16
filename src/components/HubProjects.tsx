import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useHubProjects, type HubProject } from "@/lib/hubProjects";

const blank = { title: "", description: "", url: "", image_url: "", coming_soon: false, hidden: false };

export function HubProjects() {
  const qc = useQueryClient();
  const { data } = useHubProjects();
  const [err, setErr] = useState("");
  const [draft, setDraft] = useState(blank);
  const list = data ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ["hub_projects"] });
  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    setErr(error ? error.message : "");
    refresh();
  };
  const update = (p: HubProject, patch: Partial<HubProject>) => run(supabase.from("hub_projects").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", p.id));
  const move = async (i: number, d: number) => {
    const a = list[i], b = list[i + d];
    if (!a || !b) return;
    await update(a, { sort_order: b.sort_order === a.sort_order ? a.sort_order + d : b.sort_order });
    await update(b, { sort_order: a.sort_order });
  };
  const field = "w-full rounded border px-2 py-1 text-sm";
  return (
    <section className="rounded-xl border p-5" data-testid="hub-projects-editor">
      <h2 className="text-xl font-semibold">Front page projects</h2>
      <p className="text-sm text-muted-foreground">Cards shown on the Vita Clinical Education front page. Links starting with / open inside this app.</p>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      <ul className="mt-4 space-y-3">
        {list.map((p, i) => (
          <li key={p.id} className="space-y-2 rounded-lg border p-3">
            <input className={field} defaultValue={p.title} aria-label="Name" onBlur={(e) => e.target.value !== p.title && update(p, { title: e.target.value })} />
            <textarea className={field} defaultValue={p.description} aria-label="Description" onBlur={(e) => e.target.value !== p.description && update(p, { description: e.target.value })} />
            <input className={field} defaultValue={p.url} placeholder="Link" aria-label="Link" onBlur={(e) => e.target.value !== p.url && update(p, { url: e.target.value })} />
            <input className={field} defaultValue={p.image_url} placeholder="Picture link (optional)" aria-label="Picture link" onBlur={(e) => e.target.value !== p.image_url && update(p, { image_url: e.target.value })} />
            <div className="flex flex-wrap gap-3 text-sm">
              <label><input type="checkbox" checked={p.coming_soon} onChange={(e) => update(p, { coming_soon: e.target.checked })} /> Coming soon</label>
              <label><input type="checkbox" checked={p.hidden} onChange={(e) => update(p, { hidden: e.target.checked })} /> Hidden</label>
              <button className="underline" onClick={() => move(i, -1)} disabled={i === 0}>Move up</button>
              <button className="underline" onClick={() => move(i, 1)} disabled={i === list.length - 1}>Move down</button>
              <button className="text-destructive underline" onClick={() => confirm(`Remove ${p.title}?`) && run(supabase.from("hub_projects").delete().eq("id", p.id))}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-2 rounded-lg border border-dashed p-3">
        <input className={field} placeholder="New project name" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <input className={field} placeholder="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        <input className={field} placeholder="Link (e.g. https://…)" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
        <button className="rounded bg-navy px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50" disabled={!draft.title.trim()}
          onClick={async () => { await run(supabase.from("hub_projects").insert({ ...draft, sort_order: (list.at(-1)?.sort_order ?? 0) + 1 })); setDraft(blank); }}>
          Add project
        </button>
      </div>
    </section>
  );
}
