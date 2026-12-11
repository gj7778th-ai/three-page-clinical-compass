import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getPictureOverrides } from "@/lib/guidePictures.functions";
import { useIsOwnerOnly } from "@/lib/owner";
import { uploadProblem } from "@/lib/pictureKeys";

type Ov = { key: string; action: "hide" | "replace"; caption: string | null; url: string | null };

/** One saved picture slot (picture_overrides row) on a page: upload, caption edit and delete, owner only. */
export function usePictureSlot(page: string, key: string) {
  const fetchOv = useServerFn(getPictureOverrides);
  const qc = useQueryClient();
  const qk = ["picture-overrides", page];
  const ov = useQuery({ queryKey: qk, queryFn: () => fetchOv({ data: { page } }) as Promise<Ov[]>, staleTime: 300_000 });
  const row = (ov.data ?? []).find((o) => o.key === key);
  const save = async (r: { action: "hide" | "replace"; object_path?: string | null; caption?: string | null }) => {
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("picture_overrides").upsert({ page_path: page, picture_key: key, action: r.action, object_path: r.object_path ?? null, caption: r.caption ?? null, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() }, { onConflict: "page_path,picture_key" });
    if (error) throw error;
  };
  const done = { onSuccess: () => qc.invalidateQueries({ queryKey: qk }) };
  const upload = useMutation({ mutationFn: async (f: File) => {
    const bad = uploadProblem(f.type, f.size); if (bad) throw new Error(bad);
    const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
    const p = `teaching/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("guide-pictures").upload(p, f, { contentType: f.type || "image/jpeg" });
    if (error) throw error;
    await save({ action: "replace", object_path: p, caption: row?.caption ?? null });
  }, ...done });
  const caption = useMutation({ mutationFn: (c: string) => save({ action: row?.action ?? "replace", caption: c, object_path: null }).then(async () => { if (row?.url) await qc.invalidateQueries({ queryKey: qk }); }), ...done });
  const hide = useMutation({ mutationFn: () => save({ action: "hide" }), ...done });
  const reset = useMutation({ mutationFn: async () => { const { error } = await supabase.from("picture_overrides").delete().eq("page_path", page).eq("picture_key", key); if (error) throw error; }, ...done });
  return { row, upload, caption, hide, reset };
}

const btn = "rounded border bg-background px-2 py-1 text-xs font-semibold";

/** Owner-only Upload / Edit / Delete buttons for one picture slot. */
export function SlotButtons({ slot, hasPicture, canHide, noCaption }: { slot: ReturnType<typeof usePictureSlot>; hasPicture: boolean; canHide?: boolean; noCaption?: boolean }) {
  const [editing, setEditing] = useState(false), [text, setText] = useState("");
  const err = slot.upload.error ?? slot.caption.error ?? slot.hide.error ?? slot.reset.error;
  return <div data-no-picture-tools className="no-print mt-2 space-y-2 text-sm">
    <div className="flex flex-wrap gap-2">
      <label className={`${btn} cursor-pointer`}>{slot.upload.isPending ? "Uploading…" : hasPicture ? "⬆ Replace picture" : "⬆ Upload picture"}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) slot.upload.mutate(f); e.target.value = ""; }} /></label>
      {hasPicture && !noCaption && <button type="button" className={btn} onClick={() => { setText(slot.row?.caption ?? ""); setEditing(!editing); }}>✎ Edit caption</button>}
      {slot.row && <button type="button" className={`${btn} text-destructive`} onClick={() => { if (confirm("Delete this picture? You can upload another one afterwards.")) slot.reset.mutate(); }}>🗑 Delete</button>}
      {!slot.row && canHide && <button type="button" className={`${btn} text-destructive`} onClick={() => { if (confirm("Delete this picture for readers? You can upload a different one afterwards.")) slot.hide.mutate(); }}>🗑 Delete</button>}
    </div>
    {editing && <div className="flex flex-wrap gap-2"><input aria-label="Picture caption" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded border bg-background p-1" /><button type="button" className={btn} onClick={() => slot.caption.mutate(text.trim(), { onSuccess: () => setEditing(false) })}>Save</button></div>}
    {err && <p role="alert" className="text-destructive">{err instanceof Error ? err.message : "That did not save. Please try again."}</p>}
  </div>;
}

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** A picture space at the end of every section of presentations and articles: owner sees empty spaces with buttons; readers see only filled ones. */
export function HeadingPictureSpaces() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const owner = useIsOwnerOnly();
  const [targets, setTargets] = useState<{ key: string; node: HTMLDivElement }[]>([]);
  useEffect(() => {
    if (/^\/(owner|account|subscribe|exam-studio|picture-library|book|atlas|contents|symptoms|freebies)\b/.test(path) || path === "/") return;
    let sig = "", nodes: { key: string; node: HTMLDivElement }[] = [], t: ReturnType<typeof setTimeout> | undefined;
    const scan = () => {
      const skip = "nav,header,[data-no-picture-tools],[data-picture-space],dialog,[role=dialog]";
      // Presentation sheet sections (Step boxes) get a space at the end of their body; articles and history/examination chapters one per h2 section.
      const secs = Array.from(document.querySelectorAll<HTMLElement>("section.sec")).filter((x) => !x.closest(skip) && x.querySelector(":scope > .sec-b"));
      const hs = Array.from(document.querySelectorAll<HTMLElement>("main h2, article h2, .guide-html h2, .prose h2, section h2")).filter((h) => !h.closest(skip) && !h.closest("section.sec") && (h.textContent ?? "").trim());
      const title = (x: HTMLElement) => (x.matches("section.sec") ? x.querySelector(":scope > .sec-h")?.textContent : x.textContent) ?? "";
      const all = [...secs, ...hs];
      const s = all.map(title).join("|"); if (s === sig) return; sig = s;
      nodes.forEach(({ node }) => node.remove());
      const seen = new Map<string, number>();
      nodes = all.map((h) => {
        const base = slugify(title(h).replace(/[▾▸]/g, "")); const n = (seen.get(base) ?? 0) + 1; seen.set(base, n);
        const node = document.createElement("div"); node.dataset["pictureSpace"] = "1";
        if (h.matches("section.sec")) h.querySelector(":scope > .sec-b")?.append(node);
        else { let next = h.nextElementSibling; while (next && next.tagName !== "H2" && !next.querySelector?.("h2")) next = next.nextElementSibling; if (next) next.before(node); else h.parentElement?.append(node); }
        return { key: `space:${base}${n > 1 ? `-${n}` : ""}`, node };
      });
      setTargets(nodes);
    };
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); });
    mo.observe(document.body, { childList: true, subtree: true }); t = setTimeout(scan, 300);
    return () => { mo.disconnect(); clearTimeout(t); nodes.forEach(({ node }) => node.remove()); setTargets([]); };
  }, [path]);
  return <>{targets.map(({ key, node }) => createPortal(<Space page={path} k={key} owner={owner} />, node, key))}</>;
}

function Space({ page, k, owner }: { page: string; k: string; owner: boolean }) {
  const slot = usePictureSlot(page, k);
  const url = slot.row?.action === "replace" ? slot.row.url : null;
  if (!url && !owner) return null;
  return <figure data-no-picture-tools className={`my-3 rounded-md ${url ? "" : "no-print border-2 border-dashed bg-muted p-3"}`}>
    {url ? <img src={url} alt={slot.row?.caption ?? "Teaching picture"} loading="lazy" className="h-auto max-h-[600px] w-full rounded object-contain" /> : <p className="text-sm text-muted-foreground">Empty picture space (only you can see this)</p>}
    {url && slot.row?.caption && <figcaption className="mt-1 text-sm">{slot.row.caption}</figcaption>}
    {owner && <SlotButtons slot={slot} hasPicture={!!url} />}
  </figure>;
}
