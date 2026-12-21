import { useEffect, useState } from "react";
import { PictureBanner } from "@/components/PictureBanner";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getPictureOverrides } from "@/lib/guidePictures.functions";
import { useIsOwnerOnly } from "@/lib/owner";
import { uploadProblem, visibleSpacePictures, canSwapPictures } from "@/lib/pictureKeys";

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
  const caption = useMutation({ mutationFn: async (c: string) => {
    if (!row) return save({ action: "replace", caption: c });
    const { error } = await supabase.from("picture_overrides").update({ caption: c, updated_at: new Date().toISOString() }).eq("page_path", page).eq("picture_key", key);
    if (error) throw error;
  }, ...done });
  const visibility = async (action: "hide" | "replace") => {
    if (!row) return save({ action });
    // Update only visibility: replacing this row would discard the uploaded file and caption.
    const { error } = await supabase.from("picture_overrides").update({ action, updated_at: new Date().toISOString() }).eq("page_path", page).eq("picture_key", key);
    if (error) throw error;
  };
  const hide = useMutation({ mutationFn: () => visibility("hide"), ...done });
  const show = useMutation({ mutationFn: () => visibility("replace"), ...done });
  const reset = useMutation({ mutationFn: async () => { const { error } = await supabase.from("picture_overrides").delete().eq("page_path", page).eq("picture_key", key); if (error) throw error; }, ...done });
  return { row, upload, caption, hide, show, reset };
}

const btn = "rounded border bg-background px-2 py-1 text-xs font-semibold";

/** Owner-only Upload / Edit / Delete buttons for one picture slot. */
export function SlotButtons({ slot, hasPicture, canHide, noCaption }: { slot: ReturnType<typeof usePictureSlot>; hasPicture: boolean; canHide?: boolean; noCaption?: boolean }) {
  const [editing, setEditing] = useState(false), [text, setText] = useState("");
  const err = slot.upload.error ?? slot.caption.error ?? slot.hide.error ?? slot.show.error ?? slot.reset.error;
  return <div data-no-picture-tools className="no-print mt-2 space-y-2 text-sm">
    <div className="flex flex-wrap gap-2">
      <label className={`${btn} cursor-pointer`}>{slot.upload.isPending ? "Uploading…" : hasPicture ? "⬆ Replace picture" : "⬆ Upload picture"}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) slot.upload.mutate(f); e.target.value = ""; }} /></label>
      {hasPicture && !noCaption && <button type="button" className={btn} onClick={() => { setText(slot.row?.caption ?? ""); setEditing(!editing); }}>✎ Edit caption</button>}
      {(slot.row || canHide) && <button type="button" className={`${btn} text-destructive`} disabled={slot.hide.isPending || slot.show.isPending} onClick={() => { if (slot.row?.action === "hide") slot.show.mutate(); else if (confirm("Hide this picture from readers? Its file, caption and replacement are preserved.")) slot.hide.mutate(); }}>{slot.row?.action === "hide" ? "Show" : "Hide"}</button>}
      {slot.row && <button type="button" className={`${btn} text-destructive`} onClick={() => { if (confirm("Delete this picture? You can upload another one afterwards.")) slot.reset.mutate(); }}>🗑 Delete</button>}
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
      const secs = Array.from(document.querySelectorAll<HTMLElement>("section.sec")).filter((x) => !x.closest(skip) && !x.closest('[data-sheet-hydrated="false"]') && x.querySelector(":scope > .sec-b"));
      const hs = Array.from(document.querySelectorAll<HTMLElement>("main h2, article h2, .guide-html h2, .prose h2, section h2")).filter((h) => !h.closest(skip) && !h.closest("section.sec") && (h.textContent ?? "").trim());
      const title = (x: HTMLElement) => (x.matches("section.sec") ? x.querySelector(":scope > .sec-h")?.textContent : x.textContent) ?? "";
      // Presentation sheets (owner 14 Dec 2026): spaces only in Physical Examination and Investigations, plus one owner plate at the end.
      const sheet = /^\/p\//.test(path);
      const all = sheet ? secs.filter((x) => /history|examination|investigation/i.test(title(x)) || x.dataset["step"] === "5") : [...secs, ...hs];
      const s = all.map(title).join("|"); if (s === sig) return; sig = s;
      nodes.forEach(({ node }) => node.remove());
      const seen = new Map<string, number>();
      nodes = all.map((h) => {
        const base = sheet ? (h.dataset["step"] === "5" ? "office-tests" : /investigation/i.test(title(h)) ? "investigations" : /examination/i.test(title(h)) ? "examination" : "history") : slugify(title(h).replace(/[▾▸]/g, "")); const n = (seen.get(base) ?? 0) + 1; seen.set(base, n);
        const node = document.createElement("div"); node.dataset["pictureSpace"] = "1";
        if (h.matches("section.sec")) h.querySelector(":scope > .sec-b")?.append(node);
        else { let next = h.nextElementSibling; while (next && next.tagName !== "H2" && !next.querySelector?.("h2")) next = next.nextElementSibling; if (next) next.before(node); else h.parentElement?.append(node); }
        return { key: `space:${base}${n > 1 ? `-${n}` : ""}`, node };
      });
      if (!sheet) { const host = document.querySelector("main"); if (host) { const node = document.createElement("div"); node.dataset["pictureSpace"] = "1"; host.append(node); nodes.push({ key: "space:bulk", node }); } }
      if (sheet && owner) { const host = document.querySelector("main"); if (host) { const node = document.createElement("div"); node.dataset["pictureSpace"] = "1"; host.append(node); nodes.push({ key: "space:owner-plate", node }); } }
      setTargets(nodes);
    };
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-sheet-hydrated"] }); t = setTimeout(scan, 300);
    return () => { mo.disconnect(); clearTimeout(t); nodes.forEach(({ node }) => node.remove()); setTargets([]); };
  }, [path, owner]);
  return <>{targets.map(({ key, node }) => createPortal(<Space page={path} k={key} owner={owner} />, node, key))}</>;
}

/** Rows saved for one space: key, key#1, key#2 … in number order. */
function useSpaceKeys(page: string, k: string) {
  const fetchOv = useServerFn(getPictureOverrides);
  const ov = useQuery({ queryKey: ["picture-overrides", page], queryFn: () => fetchOv({ data: { page } }) as Promise<Ov[]>, staleTime: 300_000 });
  const num = (key: string) => (key === k ? 0 : Number(key.slice(k.length + 1)));
  const rows = (ov.data ?? []).filter((o) => o.key === k || (o.key.startsWith(k + "#") && /^\d+$/.test(o.key.slice(k.length + 1)))).sort((a, b) => num(a.key) - num(b.key));
  const next = rows.length ? Math.max(...rows.map((r) => num(r.key))) + 1 : 0;
  return { rows, nextKey: (n: number) => (next + n === 0 ? k : `${k}#${next + n}`) };
}

function Space({ page, k, owner }: { page: string; k: string; owner: boolean }) {
  const { rows, nextKey } = useSpaceKeys(page, k);
  const pics = visibleSpacePictures(rows, owner);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [big, setBig] = useState<Ov | null>(null);
  if (!pics.length && !owner) return null;
  const addMany = async (files: File[]) => {
    setBusy(true); setErr("");
    try {
      const { data: u } = await supabase.auth.getUser();
      for (const [n, f] of files.entries()) {
        const bad = uploadProblem(f.type, f.size); if (bad) throw new Error(`${f.name}: ${bad}`);
        const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
        const path = `teaching/${crypto.randomUUID()}.${ext}`;
        const up = await supabase.storage.from("guide-pictures").upload(path, f, { contentType: f.type || "image/jpeg" }); if (up.error) throw up.error;
        const { error } = await supabase.from("picture_overrides").upsert({ page_path: page, picture_key: nextKey(n), action: "replace", object_path: path, caption: null, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() }, { onConflict: "page_path,picture_key" });
        if (error) throw error;
      }
    } catch (e) { setErr(e instanceof Error ? e.message : "That did not save. Please try again."); }
    setBusy(false); qc.invalidateQueries({ queryKey: ["picture-overrides", page] });
  };
  const input = (label: string) => <label className={`${btn} cursor-pointer`}>{busy ? "Uploading…" : label}
    <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = Array.from(e.target.files ?? []); if (f.length) void addMany(f); e.target.value = ""; }} /></label>;
  return <figure data-no-picture-tools className={`my-3 rounded-md ${pics.length ? "" : "no-print border-2 border-dashed bg-muted p-3"}`}>
    {pics.length ? <div className={`grid gap-3 ${pics.length > 1 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
      {pics.map((r, i) => <SpacePicture key={r.key} page={page} row={r} owner={owner} onOpen={() => setBig(r)} prev={pics[i - 1]} next={pics[i + 1]} />)}
    </div> : <p className="text-sm text-muted-foreground">Empty picture space (only you can see this)</p>}
    {owner && <div className="no-print mt-2 flex flex-wrap gap-2">{input(pics.length ? "+ Add another picture" : "⬆ Upload pictures")}</div>}
    {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
    {big?.url && <div role="dialog" aria-label="Enlarged picture" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4" onClick={() => setBig(null)}>
      <PictureBanner title={big.caption ?? "Teaching picture"} /><img src={big.url} alt={big.caption ?? "Teaching picture"} className="max-h-[85vh] max-w-full object-contain" />
      {big.caption && <p className="mt-2 text-sm text-white">{big.caption}</p>}
      <button type="button" className="mt-3 rounded bg-white px-3 py-1 text-sm font-semibold text-black">Close</button>
    </div>}
  </figure>;
}

function SpacePicture({ page, row, owner, onOpen, prev, next }: { page: string; row: Ov; owner: boolean; onOpen: () => void; prev?: Ov | undefined; next?: Ov | undefined }) {
  const slot = usePictureSlot(page, row.key);
  const qc = useQueryClient();
  // Swap this picture's saved file and caption with a neighbour's row.
  const swap = async (other: Ov) => {
    if (!canSwapPictures(row, other)) return;
    const { data } = await supabase.from("picture_overrides").select("picture_key,object_path,caption").eq("page_path", page).in("picture_key", [row.key, other.key]);
    const a = data?.find((d) => d.picture_key === row.key), b = data?.find((d) => d.picture_key === other.key); if (!a || !b) return;
    await supabase.from("picture_overrides").update({ object_path: b.object_path, caption: b.caption }).eq("page_path", page).eq("picture_key", row.key);
    await supabase.from("picture_overrides").update({ object_path: a.object_path, caption: a.caption }).eq("page_path", page).eq("picture_key", other.key);
    qc.invalidateQueries({ queryKey: ["picture-overrides", page] });
  };
  return <div className={`min-w-0 ${row.action === 'hide' ? 'opacity-50' : ''}`}>
    {owner && row.action === 'hide' && <p className="text-xs font-semibold">Hidden from readers</p>}
    <PictureBanner title={row.caption ?? "Teaching picture"} /><button type="button" className="block w-full" onClick={onOpen} aria-label="Enlarge picture"><img src={row.url ?? ""} alt={row.caption ?? "Teaching picture"} loading="lazy" className="h-auto max-h-[600px] w-full rounded object-contain" /></button>
    {row.caption && <figcaption className="mt-1 text-sm">{row.caption}</figcaption>}
    {owner && <>
      {(prev || next) && <div className="no-print mt-2 flex gap-2">
        {prev && <button type="button" className={btn} aria-label="Move picture left" disabled={!canSwapPictures(row, prev)} onClick={() => void swap(prev)}>←</button>}
        {next && <button type="button" className={btn} aria-label="Move picture right" disabled={!canSwapPictures(row, next)} onClick={() => void swap(next)}>→</button>}
      </div>}
      <SlotButtons slot={slot} hasPicture />
    </>}
  </div>;
}
