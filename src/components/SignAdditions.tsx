import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useIsOwner, useIsOwnerOnly } from "@/lib/owner";
import { imageKey } from "@/lib/pictureKeys";
import { additionsBySection, cleanSign, figureNeedsCaption, type SignAddition } from "@/lib/signAdditions";
import { Space } from "./PictureSpaces";

const btn = "rounded border bg-background px-2 py-1 text-xs font-semibold";
const field = "w-full rounded border bg-background p-2 text-sm";

/** Signs chapters: readers see signs the owner added; the owner and editors also get Add caption, a caption filter and Add a sign. */
export function SignAdditions({ slug, root, html }: { slug: string; root: HTMLElement | null; html: string }) {
  const editor = useIsOwner(), owner = useIsOwnerOnly();
  const page = `/guide/${slug}`;
  const qc = useQueryClient();
  const key = useMemo(() => ["sign-additions", slug], [slug]);
  const list = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("sign_additions").select("id,page_slug,section_id,name,appearance,meaning,hidden,created_at").eq("page_slug", slug).order("created_at").limit(1000);
      if (error) throw error;
      return (data ?? []) as SignAddition[];
    },
    staleTime: 300_000,
  });
  const grouped = useMemo(() => additionsBySection(list.data ?? [], editor), [list.data, editor]);
  const [hosts, setHosts] = useState<{ id: string; node: HTMLElement }[]>([]);
  const [left, setLeft] = useState(0);
  const [only, setOnly] = useState(false);
  const [error, setError] = useState("");

  const caption = useMutation({
    mutationFn: async ({ picture, text }: { picture: string; text: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const stamp = { caption: text, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() };
      // A caption never changes whether the picture is hidden, deleted or replaced.
      const found = await supabase.from("picture_overrides").select("picture_key").eq("page_path", page).eq("picture_key", picture).maybeSingle();
      if (found.error) throw found.error;
      const { error: failed } = found.data
        ? await supabase.from("picture_overrides").update(stamp).eq("page_path", page).eq("picture_key", picture)
        : await supabase.from("picture_overrides").insert({ page_path: page, picture_key: picture, action: "replace", object_path: null, ...stamp });
      if (failed) throw failed;
    },
    onSuccess: () => { setError(""); void qc.invalidateQueries({ queryKey: ["picture-overrides", page] }); },
    onError: () => setError("The caption did not save. Please try again."),
  });

  // One host per section for added signs, and (owner/editors) an Add caption button under each uncaptioned picture.
  useEffect(() => {
    if (!root || !html) return;
    let timer: ReturnType<typeof setTimeout> | undefined, signature = "", placed: { id: string; node: HTMLElement }[] = [];
    const scan = () => {
      if (root.querySelector('[contenteditable="true"]')) return;
      const sections = Array.from(root.querySelectorAll<HTMLElement>('section[id^="block-"]'));
      const next = sections.map((s) => s.id).join("|");
      if (next !== signature || placed.some((h) => !h.node.isConnected)) {
        signature = next;
        placed.forEach((h) => h.node.remove());
        placed = sections.map((section) => {
          const node = document.createElement("div"); node.dataset["signAdditions"] = section.id; node.dataset["noPictureTools"] = "1";
          section.append(node);
          return { id: section.id, node };
        });
        setHosts(placed);
      }
      if (!editor) return;
      let count = 0;
      root.querySelectorAll<HTMLElement>("section figure").forEach((figure) => {
        if (figure.closest("[data-sign-additions],[data-picture-space]")) return;
        const img = figure.querySelector("img"); const existing = figure.querySelector<HTMLElement>("[data-add-caption]");
        if (!img || !figureNeedsCaption(figure)) { existing?.remove(); delete figure.dataset["needsCaption"]; return; }
        count++; figure.dataset["needsCaption"] = "1";
        if (existing) return;
        const button = document.createElement("button"); button.type = "button"; button.dataset["addCaption"] = "1"; button.dataset["noPictureTools"] = "1";
        button.className = "no-print mt-1 block rounded border bg-background px-2 py-1 text-xs font-semibold";
        button.textContent = "＋ Add caption";
        button.onclick = () => {
          const picture = img.dataset["picKey"] ?? imageKey(img.dataset["origSrc"] || img.getAttribute("src") || img.src);
          const text = prompt("Caption for this picture (shown to all readers):", "");
          if (text !== null && text.trim()) caption.mutate({ picture, text: text.trim().slice(0, 500) });
        };
        figure.append(button);
      });
      setLeft(count);
    };
    const observer = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(scan, 300); });
    observer.observe(root, { childList: true, subtree: true });
    timer = setTimeout(scan, 100);
    return () => { observer.disconnect(); clearTimeout(timer); placed.forEach((h) => h.node.remove()); root.querySelectorAll("[data-add-caption]").forEach((b) => b.remove()); setHosts([]); };
  }, [root, html, editor]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { root?.classList.toggle("signs-only-uncaptioned", editor && only); return () => root?.classList.remove("signs-only-uncaptioned"); }, [root, editor, only]);

  return <>
    {editor && <div className="no-print my-2 flex flex-wrap items-center gap-3 rounded-md border bg-card p-2 text-sm" data-testid="sign-caption-filter">
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Show only pictures without a caption</label>
      <span>{left} picture{left === 1 ? "" : "s"} without a caption</span>
      {error && <span role="alert" className="text-destructive">{error}</span>}
    </div>}
    {hosts.map(({ id, node }) => createPortal(<SectionAdditions slug={slug} page={page} section={id} rows={grouped.get(id) ?? []} editor={editor} owner={owner} queryKey={key} />, node, id))}
  </>;
}

function SectionAdditions({ slug, page, section, rows, editor, owner, queryKey }: { slug: string; page: string; section: string; rows: SignAddition[]; editor: boolean; owner: boolean; queryKey: readonly string[] }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<{ id: string | null; name: string; appearance: string; meaning: string } | null>(null);
  const done = { onSuccess: () => { setForm(null); void qc.invalidateQueries({ queryKey }); } };
  const save = useMutation({
    mutationFn: async () => {
      const clean = form ? cleanSign(form) : null; if (!form || !clean) throw new Error("Give the sign a name.");
      if (form.id) { const { error } = await supabase.from("sign_additions").update({ ...clean, updated_at: new Date().toISOString() }).eq("id", form.id); if (error) throw error; return; }
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("sign_additions").insert({ page_slug: slug, section_id: section, ...clean, created_by: u.user?.id ?? "" });
      if (error) throw error;
    }, ...done,
  });
  const setHidden = useMutation({ mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => { const { error } = await supabase.from("sign_additions").update({ hidden, updated_at: new Date().toISOString() }).eq("id", id); if (error) throw error; }, ...done });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("sign_additions").delete().eq("id", id); if (error) throw error; }, ...done });
  if (!rows.length && !editor) return null;
  return <div className="my-3 space-y-3">
    {rows.map((row) => <div key={row.id} data-testid="added-sign" className={`rounded-md border p-3 ${row.hidden ? "opacity-50" : ""}`}>
      <h3 className="font-bold">{row.name}{row.hidden ? " (hidden from readers)" : ""}</h3>
      {row.appearance && <p><strong>What it looks like:</strong> {row.appearance}</p>}
      {row.meaning && <p><strong>What it means:</strong> {row.meaning}</p>}
      <Space page={page} k={`space:sign-${row.id}`} owner={editor} addLabel="＋ Add picture to this sign" />
      {editor && <div className="no-print mt-2 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => setForm({ id: row.id, name: row.name, appearance: row.appearance, meaning: row.meaning })}>✎ Edit sign</button>
        <button type="button" className={btn} onClick={() => setHidden.mutate({ id: row.id, hidden: !row.hidden })}>{row.hidden ? "Show" : "Hide"}</button>
        {owner && <button type="button" className={`${btn} text-red-700`} onClick={() => { if (confirm(`Delete the sign "${row.name}"? Remove its pictures first if you no longer want them.`)) remove.mutate(row.id); }}>🗑 Delete sign</button>}
      </div>}
    </div>)}
    {editor && !form && <button type="button" data-testid="add-sign" className={`no-print ${btn}`} onClick={() => setForm({ id: null, name: "", appearance: "", meaning: "" })}>＋ Add a sign to this section</button>}
    {editor && form && <form className="no-print space-y-2 rounded-md border bg-card p-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <p className="font-bold">{form.id ? "Edit sign" : "Add a sign to this section"}</p>
      <label className="block text-sm font-semibold">Sign name<input className={field} value={form.name} maxLength={200} required onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label className="block text-sm font-semibold">What it looks like<textarea className={field} rows={3} maxLength={4000} value={form.appearance} onChange={(e) => setForm({ ...form, appearance: e.target.value })} /></label>
      <label className="block text-sm font-semibold">What it means<textarea className={field} rows={3} maxLength={4000} value={form.meaning} onChange={(e) => setForm({ ...form, meaning: e.target.value })} /></label>
      <p className="text-xs text-muted-foreground">Save the sign first; the picture button then appears under it.</p>
      <div className="flex gap-2">
        <button type="submit" disabled={save.isPending || !form.name.trim()} className="rounded bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground disabled:opacity-50">{save.isPending ? "Saving…" : "Save sign"}</button>
        <button type="button" className={btn} onClick={() => setForm(null)}>Cancel</button>
      </div>
      {save.isError && <p role="alert" className="text-sm text-destructive">The sign did not save. Please try again.</p>}
    </form>}
    {(setHidden.isError || remove.isError) && <p role="alert" className="text-sm text-destructive">That change did not save. Please try again.</p>}
  </div>;
}
