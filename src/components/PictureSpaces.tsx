import { useEffect, useState } from "react";
import { PictureBanner } from "@/components/PictureBanner";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getPictureOverrides } from "@/lib/guidePictures.functions";
import { useIsOwnerOnly } from "@/lib/owner";
import { uploadProblem, visibleSpacePictures, canSwapPictures, movedPictureKey, spaceBase } from "@/lib/pictureKeys";
import { DrawCanvas } from "@/components/DrawCanvas";

type Ov = { key: string; action: "hide" | "replace" | "delete"; caption: string | null; url: string | null };

/** One saved picture slot (picture_overrides row) on a page: upload, caption edit and delete, owner only. */
export function usePictureSlot(page: string, key: string) {
  const fetchOv = useServerFn(getPictureOverrides);
  const qc = useQueryClient();
  const qk = ["picture-overrides", page];
  const ov = useQuery({ queryKey: qk, queryFn: () => fetchOv({ data: { page } }) as Promise<Ov[]>, staleTime: 300_000 });
  const row = (ov.data ?? []).find((o) => o.key === key);
  const save = async (r: { action: "hide" | "replace" | "delete"; object_path?: string | null; caption?: string | null }) => {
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
  const visibility = async (action: "hide" | "replace" | "delete") => {
    if (!row) return save({ action });
    // Update only visibility: replacing this row would discard the uploaded file and caption.
    const { error } = await supabase.from("picture_overrides").update({ action, updated_at: new Date().toISOString() }).eq("page_path", page).eq("picture_key", key);
    if (error) throw error;
  };
  const hide = useMutation({ mutationFn: () => visibility("hide"), ...done });
  const show = useMutation({ mutationFn: () => visibility("replace"), ...done });
  const reset = useMutation({ mutationFn: async () => { const { error } = await supabase.from("picture_overrides").delete().eq("page_path", page).eq("picture_key", key); if (error) throw error; }, ...done });
  const remove = useMutation({ mutationFn: () => save({ action: "delete" }), ...done });
  return { row, upload, caption, hide, show, reset, remove, page, key };
}

const btn = "rounded border bg-background px-2 py-1 text-xs font-semibold";

/** "Create with Lovable": saves a picture request for one exact picture place; the picture is made at the next update, never by the app. */
export function CreateWithLovable({ page, target, label = "✨ Create with Lovable" }: { page: string; target: string; label?: string }) {
  const [open, setOpen] = useState(false), [text, setText] = useState(""), [state, setState] = useState<"" | "saving" | "sent" | "failed">("");
  const send = async () => {
    setState("saving");
    const { error } = await supabase.from("picture_edit_requests").insert({ picture_url: target, page_path: page, aspects: ["build-by-lovable"], instruction: text.trim() });
    setState(error ? "failed" : "sent"); if (!error) setText("");
  };
  return <>
    <button type="button" data-testid="create-with-lovable" className={btn} onClick={() => { setOpen(!open); setState(""); }}>{label}</button>
    {open && <div data-no-picture-tools className="no-print mt-1 w-full space-y-2 rounded border bg-card p-2 text-left text-sm">
      <p className="text-muted-foreground">Describe what the picture should show, its style, labels and colours. Lovable makes it at the next update and places it here.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={4000} aria-label="Picture description" className="w-full rounded border bg-background p-2" />
      <div className="flex flex-wrap gap-2"><button type="button" disabled={text.trim().length < 5 || state === "saving"} onClick={() => void send()} className="rounded bg-primary px-3 py-1 font-semibold text-primary-foreground disabled:opacity-50">Send to Lovable</button><button type="button" className={btn} onClick={() => setOpen(false)}>Close</button></div>
      {state === "sent" && <p role="status">Request saved. It is listed under Picture change requests on the owner page.</p>}
      {state === "failed" && <p role="alert" className="text-destructive">That request did not save. Please try again.</p>}
    </div>}
  </>;
}

/** Owner-only Upload / Edit / Delete buttons for one picture slot. */
export function SlotButtons({ slot, hasPicture: suppliedPicture, canHide, noCaption, manageVisibility = true, onEdit, noCreate }: { slot: ReturnType<typeof usePictureSlot>; hasPicture: boolean; canHide?: boolean; noCaption?: boolean; manageVisibility?: boolean; onEdit?: () => void; noCreate?: boolean }) {
  const hasPicture = suppliedPicture && slot.row?.action !== "delete";
  const [editing, setEditing] = useState(false), [text, setText] = useState("");
  const err = slot.upload.error ?? slot.caption.error ?? slot.hide.error ?? slot.show.error ?? slot.reset.error ?? slot.remove.error;
  return <div data-no-picture-tools className="no-print mt-2 space-y-2 text-sm">
    <div className="flex flex-wrap gap-2">
      {onEdit && <button type="button" className={btn} onClick={onEdit}>✎ Edit picture</button>}
      <label className={`${btn} cursor-pointer`}>{slot.upload.isPending ? "Uploading…" : hasPicture ? "⬆ Replace picture" : "⬆ Upload picture"}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) slot.upload.mutate(f); e.target.value = ""; }} /></label>
      {hasPicture && !noCaption && <button type="button" className={btn} onClick={() => { setText(slot.row?.caption ?? ""); setEditing(!editing); }}>✎ Edit caption</button>}
      {manageVisibility && slot.row?.action !== "delete" && (slot.row || canHide) && <button type="button" className={`${btn} text-destructive`} disabled={slot.hide.isPending || slot.show.isPending} onClick={() => { if (slot.row?.action === "hide") slot.show.mutate(); else if (confirm("Hide this picture from readers? Its file, caption and replacement are preserved.")) slot.hide.mutate(); }}>{slot.row?.action === "hide" ? "Show" : "Hide"}</button>}
      {manageVisibility && slot.row?.action !== "delete" && (slot.row || hasPicture || canHide) && <button type="button" className={`${btn} text-destructive`} onClick={() => { if (confirm("Delete this picture? It will disappear and the slot will be ready for a new upload.")) slot.remove.mutate(); }}>🗑 Delete</button>}
      {manageVisibility && slot.row && slot.row.action !== "delete" && <button type="button" className={btn} onClick={() => { if (confirm("Remove the saved replacement and return to the original picture?")) slot.reset.mutate(); }}>↺ Original</button>}
      {!noCreate && <CreateWithLovable page={slot.page} target={slot.key} />}
    </div>
    {editing && <div className="flex flex-wrap gap-2"><input aria-label="Picture caption" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded border bg-background p-1" /><button type="button" className={btn} onClick={() => slot.caption.mutate(text.trim(), { onSuccess: () => setEditing(false) })}>Save</button></div>}
    {err && <p role="alert" className="text-destructive">{err instanceof Error ? err.message : "That did not save. Please try again."}</p>}
  </div>;
}

/** The same tap-friendly editor works on original, replaced, hidden and empty picture slots. */
export function PictureSlotControls({ slot, src, owner, noCaption = false }: { slot: ReturnType<typeof usePictureSlot>; src: string | null; owner: boolean; noCaption?: boolean }) {
  const [editing, setEditing] = useState(false);
  return <>
    <SlotButtons slot={slot} hasPicture={!!src && slot.row?.action !== "delete"} canHide noCaption={noCaption} manageVisibility={owner} {...(slot.row?.action !== "delete" ? { onEdit: () => setEditing(true) } : {})} />
    {editing && createPortal(<div data-picture-tools role="dialog" aria-label="Edit picture" className="no-print fixed inset-0 z-[70] flex items-start justify-center overflow-auto bg-black/60 p-1 sm:p-4" onClick={() => setEditing(false)}>
      <div className="w-full max-w-4xl rounded-lg bg-background p-2 text-left shadow-xl sm:p-4" onClick={e => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Edit picture</h2><button type="button" aria-label="Close picture editor" className="text-2xl" onClick={() => setEditing(false)}>×</button></div>
        <DrawCanvas background={src} busy={slot.upload.isPending} onClose={() => setEditing(false)} onSave={b => slot.upload.mutate(new File([b], "picture.png", { type: "image/png" }), { onSuccess: () => setEditing(false) })} />
        {slot.upload.error && <p role="alert">The picture could not be saved. Please try again.</p>}
      </div>
    </div>, document.body)}
  </>;
}

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** A picture space at the end of every section of presentations and articles: the owner sees a small "+ Add picture" button; readers see only filled ones. */
export function HeadingPictureSpaces() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const owner = useIsOwnerOnly();
  const [targets, setTargets] = useState<{ key: string; node: HTMLDivElement }[]>([]);
  useEffect(() => {
    if (/^\/(owner|account|subscribe|exam-studio|picture-library)\b/.test(path) || path === "/") return;
    let sig = "", nodes: { key: string; node: HTMLDivElement }[] = [], t: ReturnType<typeof setTimeout> | undefined;
    const scan = () => {
      const skip = "nav,header,[data-no-picture-tools],[data-picture-space],dialog,[role=dialog]";
      // Presentation sheet sections (Step boxes) get a space at the end of their body; articles and history/examination chapters one per h2 section.
      // History Taking and Physical Examination open at a presentation address but are chapters: one space per numbered section, like articles.
      const sheet = /^\/p\//.test(path) && !document.querySelector('[data-testid="reference-chapter"]');
      const secs = Array.from(document.querySelectorAll<HTMLElement>("section.sec")).filter((x) => !x.closest(skip) && !x.closest('[data-sheet-hydrated="false"]') && (sheet ? !!x.querySelector(":scope > .sec-b") : !x.parentElement?.closest("section.sec")));
      const hs = Array.from(document.querySelectorAll<HTMLElement>("main h2, article h2, .guide-html h2, .prose h2, section h2")).filter((h) => !h.closest(skip) && !h.closest("section.sec") && (h.textContent ?? "").trim());
      const title = (x: HTMLElement) => (x.matches("section.sec") ? x.querySelector(":scope > .sec-h")?.textContent : x.textContent) ?? "";
      // Presentation sheets (owner 26 Dec 2026): a small space in every step, plus one owner plate at the end; saved keys for history, examination and investigations are unchanged.
      // Chapters written with third-level headings only still get a space per section.
      const h3s = hs.length ? [] : Array.from(document.querySelectorAll<HTMLElement>(".chat-guide h3, article h3, .guide-html h3, .prose h3")).filter((h) => !h.closest(skip) && !h.closest("section.sec") && (h.textContent ?? "").trim());
      const all = sheet ? secs : [...secs, ...hs, ...h3s];
      // Re-place the spaces when the headings change, and also when a page re-renders its text and drops the spaces already placed.
      const s = `${all.length}:` + all.map(title).join("|"); if (s === sig && nodes.every(({ node }) => node.isConnected)) return; sig = s;
      nodes.forEach(({ node }) => node.remove());
      const seen = new Map<string, number>();
      nodes = all.flatMap((h) => {
        const base = sheet ? spaceBase(title(h), h.dataset["pictureStep"] ?? h.dataset["step"]) : slugify(title(h).replace(/[▾▸]/g, "")); const n = (seen.get(base) ?? 0) + 1; seen.set(base, n);
        const node = document.createElement("div"); node.dataset["pictureSpace"] = "1";
        if (h.matches("section.sec")) (h.querySelector(":scope > .sec-b") ?? h).append(node);
        else { let next = h.nextElementSibling; const tag = h.tagName.toLowerCase(); while (next && next.tagName !== h.tagName && next.tagName !== "H2" && !next.querySelector?.(tag)) next = next.nextElementSibling; if (next) next.before(node); else h.parentElement?.append(node); }
        const targets = [{ key: `space:${base}${n > 1 ? `-${n}` : ""}`, node }];
        const extra = h.dataset["extraPictureStep"];
        if (sheet && extra) { const legacy = document.createElement("div"); legacy.dataset["pictureSpace"] = "1"; (h.querySelector(":scope > .sec-b") ?? h).append(legacy); targets.push({ key: `space:${spaceBase("Treatment and management", extra)}`, node: legacy }); }
        return targets;
      });
      // Pages without section headings also get a space at the top of the content.
      if (!sheet && !all.length) { const host = document.querySelector("main"); const h1 = host?.querySelector("h1"); if (host) { const node = document.createElement("div"); node.dataset["pictureSpace"] = "1"; if (h1 && !h1.closest(skip)) h1.after(node); else host.prepend(node); nodes.push({ key: "space:top", node }); } }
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

/** One picture space: readers see its saved pictures; the owner also gets a small button that opens the picture editor. */
export function Space({ page, k, owner, addLabel, find, noAdd, moveTo }: { page: string; k: string; owner: boolean; addLabel?: string; find?: string; noAdd?: boolean; moveTo?: { page: string; k: string } }) {
  const { rows, nextKey } = useSpaceKeys(page, k);
  const shown = visibleSpacePictures(rows, owner);
  const q = (find ?? "").trim().toLowerCase();
  const pics = q ? shown.filter((r) => (r.caption ?? "").toLowerCase().includes(q)) : shown;
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [big, setBig] = useState<Ov | null>(null);
  const [editor, setEditor] = useState(false), [ask, setAsk] = useState(""), [sent, setSent] = useState(false);
  const request = async () => {
    setErr("");
    const { error } = await supabase.from("picture_edit_requests").insert({ picture_url: k, page_path: page, aspects: ["build-by-lovable"], instruction: ask.trim() });
    if (error) { setErr("That request did not save. Please try again."); return; }
    setSent(true); setAsk("");
  };
  if (!pics.length && (!owner || noAdd)) return null;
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
  return <figure data-no-picture-tools data-testid="picture-space" data-picture-space-key={k} className={pics.length ? "my-3 rounded-md" : "no-print my-1"}>
    {pics.length > 0 && <div className={`grid gap-3 ${pics.length > 1 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
      {pics.map((r, i) => <SpacePicture key={r.key} page={page} row={r} owner={owner} onOpen={() => setBig(r)} prev={pics[i - 1]} next={pics[i + 1]} {...(moveTo ? { moveTo } : {})} />)}
    </div>}
    {owner && !noAdd && <div className="no-print mt-1 flex flex-wrap items-center gap-2">
      <button type="button" className={btn} onClick={() => { setEditor(true); setSent(false); }}>{addLabel ?? (pics.length ? "+ Add another picture" : "+ Add picture")}</button>
      {input(busy ? "Uploading…" : "⬆ Upload several")}
      <CreateWithLovable page={page} target={k} />
    </div>}
    {editor && createPortal(<div data-picture-tools role="dialog" aria-label="Add a picture" className="no-print fixed inset-0 z-[70] flex items-start justify-center overflow-auto bg-black/60 p-4" onClick={() => setEditor(false)}>
      <div className="w-full max-w-4xl space-y-4 rounded-lg bg-background p-4 text-left shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Add a picture</h2><button type="button" aria-label="Close" className="text-2xl" onClick={() => setEditor(false)}>×</button></div>
        <DrawCanvas background={null} busy={busy} onClose={() => setEditor(false)} saveLabel="💾 Save picture here"
          onSave={(b) => { void addMany([new File([b], "picture.png", { type: "image/png" })]).then(() => setEditor(false)); }} />
        <section className="space-y-2 border-t pt-3 text-sm">
          <h3 className="font-bold">✨ Or have Lovable make the picture</h3>
          <p className="text-muted-foreground">Describe what it should show, the style, labels and colours. It is made at the next update and placed in this space; the app itself makes no pictures.</p>
          <textarea value={ask} onChange={(e) => setAsk(e.target.value)} rows={3} maxLength={4000} aria-label="Picture description" className="w-full rounded border bg-background p-2" placeholder="e.g. Realistic book-style drawing of the shoulder from the front, labels for the acromion, supraspinatus and long head of biceps." />
          <button type="button" disabled={ask.trim().length < 5} onClick={() => void request()} className="rounded bg-primary px-3 py-1 font-semibold text-primary-foreground disabled:opacity-50">Send to Lovable</button>
          {sent && <p role="status">Request saved for this space. It is listed under Picture change requests on the owner page.</p>}
        </section>
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      </div>
    </div>, document.body)}
    {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
    {big?.url && <div role="dialog" aria-label="Enlarged picture" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4" onClick={() => setBig(null)}>
      <PictureBanner title={big.caption ?? "Teaching picture"} /><img src={big.url} alt={big.caption ?? "Teaching picture"} className="max-h-[85vh] max-w-full object-contain" />
      {big.caption && <p className="mt-2 text-sm text-white">{big.caption}</p>}
      <button type="button" className="mt-3 rounded bg-white px-3 py-1 text-sm font-semibold text-black">Close</button>
    </div>}
  </figure>;
}

function SpacePicture({ page, row, owner, onOpen, prev, next, moveTo }: { page: string; row: Ov; owner: boolean; onOpen: () => void; prev?: Ov | undefined; next?: Ov | undefined; moveTo?: { page: string; k: string } }) {
  const slot = usePictureSlot(page, row.key);
  const qc = useQueryClient();
  const [drawing, setDrawing] = useState(false);
  // Swap this picture's saved file and caption with a neighbour's row.
  const swap = async (other: Ov) => {
    if (!canSwapPictures(row, other)) return;
    const { data } = await supabase.from("picture_overrides").select("picture_key,object_path,caption").eq("page_path", page).in("picture_key", [row.key, other.key]);
    const a = data?.find((d) => d.picture_key === row.key), b = data?.find((d) => d.picture_key === other.key); if (!a || !b) return;
    await supabase.from("picture_overrides").update({ object_path: b.object_path, caption: b.caption }).eq("page_path", page).eq("picture_key", row.key);
    await supabase.from("picture_overrides").update({ object_path: a.object_path, caption: a.caption }).eq("page_path", page).eq("picture_key", other.key);
    qc.invalidateQueries({ queryKey: ["picture-overrides", page] });
  };
  // Take a shared-collection picture out of the collection and keep it on one sheet only (same file and caption, re-keyed).
  const [moveErr, setMoveErr] = useState("");
  const move = async () => {
    if (!moveTo || !confirm("Keep this picture on this sheet only? It will no longer show on the other sheets that share this collection.")) return;
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("picture_overrides").update({ page_path: moveTo.page, picture_key: movedPictureKey(moveTo.k, Date.now()), updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() }).eq("page_path", page).eq("picture_key", row.key);
    if (error) { setMoveErr("That did not move. Please try again."); return; }
    qc.invalidateQueries({ queryKey: ["picture-overrides", page] }); qc.invalidateQueries({ queryKey: ["picture-overrides", moveTo.page] });
  };
  return <div className={`min-w-0 ${row.action === 'hide' ? 'opacity-50' : ''}`}>
    {owner && row.action === 'hide' && <p className="text-xs font-semibold">Hidden from readers</p>}
    <PictureBanner title={row.caption ?? "Teaching picture"} /><button type="button" className="block w-full" onClick={onOpen} aria-label="Enlarge picture"><img src={row.url ?? ""} alt={row.caption ?? "Teaching picture"} loading="lazy" className={`h-auto w-full rounded object-contain ${/^\/p\//.test(page) ? "max-h-48" : "max-h-[600px]"}`} /></button>
    {row.caption && <figcaption className="mt-1 text-sm">{row.caption}</figcaption>}
    {owner && <>
      {(prev || next) && <div className="no-print mt-2 flex gap-2">
        {prev && <button type="button" className={btn} aria-label="Move picture left" disabled={!canSwapPictures(row, prev)} onClick={() => void swap(prev)}>←</button>}
        {next && <button type="button" className={btn} aria-label="Move picture right" disabled={!canSwapPictures(row, next)} onClick={() => void swap(next)}>→</button>}
      </div>}
      <SlotButtons slot={slot} hasPicture />
      <button type="button" className={`${btn} no-print mt-2`} onClick={() => setDrawing(true)}>✏️ Edit, label or draw</button>
      {moveTo && <button type="button" className={`${btn} no-print ml-2 mt-2`} onClick={() => void move()}>↧ Move to this sheet only</button>}
      {moveErr && <p role="alert" className="text-sm text-destructive">{moveErr}</p>}
      {drawing && createPortal(<div data-picture-tools role="dialog" aria-label="Edit picture" className="no-print fixed inset-0 z-[70] flex items-start justify-center overflow-auto bg-black/60 p-4" onClick={() => setDrawing(false)}>
        <div className="w-full max-w-4xl rounded-lg bg-background p-4 text-left shadow-xl" onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Edit picture</h2><button type="button" aria-label="Close" className="text-2xl" onClick={() => setDrawing(false)}>×</button></div>
          <DrawCanvas background={row.url} busy={slot.upload.isPending} onClose={() => setDrawing(false)}
            onSave={(b) => slot.upload.mutate(new File([b], "picture.png", { type: "image/png" }), { onSuccess: () => setDrawing(false) })} />
        </div>
      </div>, document.body)}
    </>}
  </div>;
}
