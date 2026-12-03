import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

/** Owner-only list of editors with add-by-email and remove. Database functions refuse non-owners. */
export function EditorsPanel() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ["editors"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_editors");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const add = useMutation({
    mutationFn: async (e: string) => { const { error } = await supabase.rpc("add_editor", { _email: e }); if (error) throw new Error(error.message); },
    onSuccess: () => { setEmail(""); setMsg("Editor added."); qc.invalidateQueries({ queryKey: ["editors"] }); },
    onError: (e: Error) => setMsg(e.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("remove_editor", { _uid: id }); if (error) throw new Error(error.message); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["editors"] }),
  });
  return (
    <section aria-label="Editors" className="mt-6 rounded-lg border bg-card p-4">
      <h3 className="font-display text-xl font-bold">Editors</h3>
      <p className="mb-3 text-sm text-muted-foreground">Editors can edit, review, highlight and add review notes. Only you can delete sheets or manage editors. They must create an account first.</p>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (email.trim()) add.mutate(email.trim()); }}>
        <input type="email" required aria-label="Editor email" placeholder="editor@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1 rounded-md border px-3 py-2" />
        <Button type="submit" disabled={add.isPending}>Add editor</Button>
      </form>
      {msg && <p className="mt-2 text-sm">{msg}</p>}
      <ul className="mt-3 space-y-1">
        {list.data?.map((r) => (
          <li key={r.user_id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded border px-3 py-2">
            <span className="min-w-0 truncate">{r.email}</span>
            <button className="shrink-0 text-destructive underline" onClick={() => { if (confirm(`Remove ${r.email} as editor?`)) remove.mutate(r.user_id); }}>Remove</button>
          </li>
        ))}
        {list.data && !list.data.length && <li className="text-sm text-muted-foreground">No editors yet.</li>}
      </ul>
    </section>
  );
}
