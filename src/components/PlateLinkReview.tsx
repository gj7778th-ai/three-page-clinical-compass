import { useState } from "react";
import { useAllOverrides } from "@/lib/owner";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { PLATE_LINKS, plateLinkKey } from "@/lib/presentationPictures";

/** Owner list of automatic picture links with Remove / Put back (content_overrides kind "plate-link"). */
export function PlateLinkReview() {
  const ov = useAllOverrides("plate-link"); const qc = useQueryClient();
  const removed = new Set((ov.data ?? []).filter((o) => o.deleted).map((o) => o.key));
  const [open, setOpen] = useState(false);
  const rows = Object.entries(PLATE_LINKS).flatMap(([n, list]) => list.map((a) => ({ n, a, key: plateLinkKey(n, a.sha256) })));
  const toggle = async (key: string, del: boolean) => {
    await supabase.from("content_overrides").upsert({ kind: "plate-link", key, deleted: del, updated_at: new Date().toISOString() });
    qc.invalidateQueries({ queryKey: ["overrides", "plate-link"] });
  };
  return (
    <section className="rounded-lg border p-4">
      <h2 className="text-lg font-bold text-primary">Automatic picture links ({rows.length} on {Object.keys(PLATE_LINKS).length} sheets)</h2>
      <p className="text-sm text-muted-foreground">Your pictures placed on matching sheets by topic word. Remove any that don't belong.</p>
      <button className="mt-2 text-sm underline" onClick={() => setOpen(!open)}>{open ? "Hide list" : "Show list"}</button>
      {open && <ul className="mt-3 grid gap-2">{rows.map(({ n, a, key }) => (
        <li key={key} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3">
          <img src={a.url} alt={a.title} className="h-12 w-16 rounded object-cover" loading="lazy" />
          <div className="min-w-0 text-sm"><a href={`/p/${n}`} className="font-semibold underline">P{n}</a> · {a.title} <span className="text-muted-foreground">(matched: {a.word}; {a.section})</span></div>
          {removed.has(key) ? <button className="shrink-0 text-sm text-primary underline" onClick={() => toggle(key, false)}>Put back</button>
            : <button className="shrink-0 text-sm text-destructive underline" onClick={() => toggle(key, true)}>Remove</button>}
        </li>))}</ul>}
    </section>
  );
}
