import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getPictureOverrides } from "@/lib/guidePictures.functions";
import { useIsOwner, useIsOwnerOnly } from "@/lib/owner";
import { imageKey, svgKey, isPictureSize, uploadProblem } from "@/lib/pictureKeys";
import { PictureForm } from "./PictureEditor";
import { DrawCanvas } from "./DrawCanvas";

type Ov = { key: string; action: "hide" | "replace" | "delete"; caption: string | null; url: string | null };
type El = HTMLElement | SVGSVGElement;
type Pic = { el: El; key: string; src: string | null };
type Mode = "edit" | "upload" | "draw" | "build" | null;

const SKIP = "nav,header,[data-picture-tools],[data-no-picture-tools],a[role=button]";
/** The key a picture had before any replacement, so changes stay attached to the original. */
function keyOf(el: Element): string | null {
  const saved = (el as El).dataset["picKey"]; if (saved) return saved;
  if (el instanceof HTMLImageElement) return el.currentSrc || el.src ? imageKey(el.getAttribute("src") ?? el.src) : null;
  if (el instanceof SVGSVGElement) return svgKey(el.outerHTML);
  return null;
}
function pictures(): El[] {
  const out: El[] = [];
  document.querySelectorAll<El>("main img, main svg, article img, article svg, .guide-html img, .guide-html svg, img[data-pic-key]").forEach((el) => {
    if (el.closest(SKIP) || (el instanceof SVGSVGElement && el.parentElement?.closest("svg"))) return;
    if (el instanceof SVGSVGElement && !(el.classList.contains("diagram") || el.closest("figure") || el.getBoundingClientRect().width >= 160)) return;
    if (!out.includes(el)) out.push(el);
  });
  return out;
}

/** Owner/editor tools on every picture (edit, upload, draw, build by Lovable, delete) plus applying saved changes for all readers. */
export function PictureTools() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const editor = useIsOwner(); const owner = useIsOwnerOnly();
  const fetchOv = useServerFn(getPictureOverrides);
  const qc = useQueryClient();
  const ovKey = useMemo(() => ["picture-overrides", path], [path]);
  const ov = useQuery({ queryKey: ovKey, queryFn: () => fetchOv({ data: { page: path } }) as Promise<Ov[]>, staleTime: 300_000 });
  // Hidden pictures reach the owner and editors only, so the saved changes are read again when the role is known or changes.
  useEffect(() => { void qc.invalidateQueries({ queryKey: ["picture-overrides"] }); }, [editor, qc]);
  const [hover, setHover] = useState<Pic | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [active, setActive] = useState<Pic | null>(null);
  const [mode, setMode] = useState<Mode>(null);
  const [tick, setTick] = useState(0);
  // Always-visible "Edit picture" tabs, so the tools open by tap on phones and tablets where nothing hovers.
  const [tabs, setTabs] = useState<{ pic: Pic; top: number; left: number }[]>([]);

  // Re-apply when the page content changes (pages load their text after the first render).
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => setTick((n) => n + 1), 250); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); clearTimeout(t); };
  }, []);

  useEffect(() => {
    const list = ov.data ?? []; if (!list.length) return;
    for (const el of pictures()) {
      const key = keyOf(el); const o = key ? list.find((x) => x.key === key) : undefined; if (!o || !key) continue;
      el.dataset["picKey"] = key;
      const empty = el.nextElementSibling?.matches('[data-deleted-picture-slot]') ? el.nextElementSibling as HTMLElement : null;
      if (o.action === "delete") {
        el.style.display = "none"; el.dataset["picHidden"] = "1";
        const caption = el.closest("figure")?.querySelector<HTMLElement>("figcaption");
        if (caption) caption.hidden = true;
        if (owner && !empty) {
          const button = document.createElement("button"); button.type = "button";
          button.dataset["deletedPictureSlot"] = "1"; button.dataset["noPictureTools"] = "1";
          button.className = "no-print rounded border px-3 py-2 text-sm font-semibold";
          button.textContent = "⬆ Upload picture";
          button.onclick = () => { setActive({ el, key, src: null }); setMode("upload"); };
          el.after(button);
          // The emptied slot also takes a picture made by Lovable.
          if (!button.nextElementSibling?.matches("[data-deleted-picture-create]")) {
            const create = document.createElement("button"); create.type = "button";
            create.dataset["deletedPictureCreate"] = "1"; create.dataset["noPictureTools"] = "1";
            create.className = "no-print ml-2 rounded border px-3 py-2 text-sm font-semibold";
            create.textContent = "✨ Create with Lovable";
            create.onclick = () => { setActive({ el, key, src: null }); setMode("build"); };
            button.after(create);
          }
        } else if (!owner) { empty?.nextElementSibling?.matches("[data-deleted-picture-create]") && empty.nextElementSibling.remove(); empty?.remove(); }
        continue;
      }
      if (empty?.nextElementSibling?.matches("[data-deleted-picture-create]")) empty.nextElementSibling.remove();
      empty?.remove();
      const caption = el.closest("figure")?.querySelector<HTMLElement>("figcaption");
      if (caption) caption.hidden = false;
      if (o.action === "hide") { el.dataset["picHidden"] = "1"; el.style.display = editor ? "" : "none"; el.style.opacity = editor ? "0.3" : ""; continue; }
      if (el.dataset["picHidden"]) { el.style.display = ""; el.style.opacity = ""; delete el.dataset["picHidden"]; }
      if (o.url) {
        if (el instanceof HTMLImageElement) { if (el.getAttribute("src") !== o.url) { el.dataset["origSrc"] ??= el.getAttribute("src") ?? ""; el.removeAttribute("srcset"); el.src = o.url; } }
        else {
          el.style.display = "none";
          if (!el.nextElementSibling?.matches?.(`img[data-pic-key="${CSS.escape(key)}"]`)) {
            const img = document.createElement("img"); img.src = o.url; img.alt = o.caption ?? "Picture"; img.dataset["picKey"] = key; img.className = "h-auto max-w-full"; el.after(img);
          }
        }
      }
      if (o.caption) {
        // Owner caption: use the figure's own caption line, or add one under a picture that has none.
        let cap = el.closest("figure")?.querySelector<HTMLElement>("figcaption") ?? (el.nextElementSibling?.matches("[data-owner-caption]") ? el.nextElementSibling as HTMLElement : null);
        if (!cap) { cap = document.createElement("span"); cap.dataset["ownerCaption"] = "1"; cap.className = "block text-sm font-semibold"; el.after(cap); }
        if (cap.textContent !== o.caption) cap.textContent = o.caption;
      }
    }
  }, [ov.data, tick, editor, owner]);

  // Floating toolbar for owner/editors.
  useEffect(() => {
    if (!editor) return;
    const over = (e: MouseEvent) => {
      const t = e.target as Element | null; if (!t || t.closest("[data-picture-tools]")) return;
      let top = t.closest("img,svg") as El | null;
      while (top instanceof SVGElement && top.parentElement?.closest("svg")) top = top.parentElement.closest("svg");
      if (!top || !pictures().includes(top)) return;
      const r = top.getBoundingClientRect(); if (!isPictureSize(r.width, r.height)) return;
      const key = keyOf(top); if (!key) return;
      setHover({ el: top, key, src: top instanceof HTMLImageElement ? top.src : null }); setRect(r);
    };
    const reflow = () => setRect((r) => (hover ? hover.el.getBoundingClientRect() : r));
    document.addEventListener("mouseover", over); window.addEventListener("scroll", reflow, true);
    return () => { document.removeEventListener("mouseover", over); window.removeEventListener("scroll", reflow, true); };
  }, [editor, hover]);

  useEffect(() => {
    if (!editor) { setTabs([]); return; }
    let raf = 0;
    const place = () => {
      raf = 0;
      const next: { pic: Pic; top: number; left: number }[] = [];
      for (const el of pictures()) {
        if (el.style.display === "none") continue;
        const r = el.getBoundingClientRect();
        if (!isPictureSize(r.width, r.height) || r.bottom < 40 || r.top > window.innerHeight - 20 || r.right < 40 || r.left > window.innerWidth - 20) continue;
        const key = keyOf(el); if (!key) continue;
        next.push({ pic: { el, key, src: el instanceof HTMLImageElement ? el.src : null }, top: Math.max(4, r.top + 4), left: Math.max(4, r.left + 4) });
      }
      setTabs((old) => (old.length === next.length && old.every((o, i) => { const n = next[i]; return !!n && o.pic.el === n.pic.el && o.top === n.top && o.left === n.left; }) ? old : next));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    queue();
    window.addEventListener("scroll", queue, true); window.addEventListener("resize", queue); window.addEventListener("load", queue, true);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("scroll", queue, true); window.removeEventListener("resize", queue); window.removeEventListener("load", queue, true); };
  }, [editor, tick, path, ov.data]);

  const current = active ? (ov.data ?? []).find((o) => o.key === active.key) : undefined;
  const upsert = useMutation({
    mutationFn: async (row: { action: "hide" | "replace" | "delete"; object_path?: string | null; caption?: string | null; key: string }) => {
      const { data: u } = await supabase.auth.getUser();
      if (row.action === "hide" && (ov.data ?? []).some(o => o.key === row.key)) {
        const { error } = await supabase.from("picture_overrides").update({ action: "hide", updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() }).eq("page_path", path).eq("picture_key", row.key);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("picture_overrides").upsert({ page_path: path, picture_key: row.key, action: row.action, object_path: row.object_path ?? null, caption: row.caption ?? null, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() }, { onConflict: "page_path,picture_key" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ovKey }),
  });
  const setCaption = useMutation({
    mutationFn: async ({ key, caption }: { key: string; caption: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const stamp = { caption, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() };
      // A caption never changes whether the picture is hidden, deleted or replaced.
      if ((ov.data ?? []).some(o => o.key === key)) { const { error } = await supabase.from("picture_overrides").update(stamp).eq("page_path", path).eq("picture_key", key); if (error) throw error; return; }
      const { error } = await supabase.from("picture_overrides").insert({ page_path: path, picture_key: key, action: "replace", object_path: null, ...stamp });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ovKey }),
  });
  const show = useMutation({
    mutationFn: async (key: string) => {
      const { error } = await supabase.from("picture_overrides").update({ action: "replace", updated_at: new Date().toISOString() }).eq("page_path", path).eq("picture_key", key);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ovKey }),
  });
  const restore = useMutation({
    mutationFn: async (key: string) => { const { error } = await supabase.from("picture_overrides").delete().eq("page_path", path).eq("picture_key", key); if (error) throw error; },
    onSuccess: (_d, key) => {
      for (const el of pictures()) if (el.dataset["picKey"] === key) {
        if (el instanceof HTMLImageElement && el.dataset["origSrc"] !== undefined) { el.src = el.dataset["origSrc"]; delete el.dataset["origSrc"]; }
        else if (el instanceof HTMLImageElement && !el.dataset["origSrc"] && el.previousElementSibling instanceof SVGSVGElement) { el.previousElementSibling.style.display = ""; el.remove(); }
        el.style.display = ""; el.style.opacity = ""; delete el.dataset["picHidden"];
      }
      qc.invalidateQueries({ queryKey: ovKey });
    },
  });
  const uploadBlob = async (blob: Blob, ext: string) => {
    const path2 = `teaching/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("guide-pictures").upload(path2, blob, { contentType: blob.type || "image/png" });
    if (error) throw error; return path2;
  };
  const replaceWith = useMutation({
    mutationFn: async ({ blob, ext }: { blob: Blob; ext: string }) => {
      if (!active) return; const p = await uploadBlob(blob, ext);
      await upsert.mutateAsync({ key: active.key, action: "replace", object_path: p, caption: current?.caption ?? null });
    },
    onSuccess: () => setMode(null),
  });

  if (!editor) return null;
  const open = (m: Mode) => { if (hover) { setActive(hover); setMode(m); } };
  const btn = "rounded bg-white/95 px-1.5 py-0.5 text-xs font-semibold text-slate-900 shadow hover:bg-white";
  const isHidden = hover ? (ov.data ?? []).some((o) => o.key === hover.key && o.action === "hide") : false;
  const isChanged = hover ? (ov.data ?? []).some((o) => o.key === hover.key) : false;
  return createPortal(<>
    {!mode && tabs.filter((t) => t.pic.el !== hover?.el).map((t) => (
      <button key={`${t.pic.key}-${t.top}-${t.left}`} type="button" data-picture-tools data-testid="edit-picture-tab" className="no-print fixed z-[55] rounded bg-slate-900/85 px-1.5 py-0.5 text-xs font-semibold text-white shadow" style={{ top: t.top, left: t.left }}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setHover(t.pic); setRect(t.pic.el.getBoundingClientRect()); }}>✎ Edit picture</button>
    ))}
    {hover && rect && !mode && (
      <div data-picture-tools className="no-print fixed z-[60] flex flex-wrap gap-1 rounded-md bg-slate-900/80 p-1" style={{ top: Math.max(4, rect.top + 4), left: Math.max(4, rect.left + 4), maxWidth: Math.max(180, rect.width - 8) }}
        onMouseLeave={(e) => { if (!hover.el.contains(e.relatedTarget as Node)) setHover(null); }}>
        <button type="button" className={btn} onClick={() => open("edit")}>✎ Edit</button>
        <button type="button" className={btn} onClick={() => open("upload")}>⬆ Replace</button>
        <button type="button" className={btn} onClick={() => open("draw")}>✏️ Draw / label / erase</button>
        <button type="button" className={btn} onClick={() => open("build")}>✨ Build by Lovable</button>
        <button type="button" className={btn} onClick={() => { const now = (ov.data ?? []).find(o => o.key === hover.key)?.caption ?? hover.el.closest("figure")?.querySelector("figcaption")?.textContent?.trim() ?? ""; const text = prompt("Caption for this picture (shown to all readers):", now); if (text !== null && text.trim()) setCaption.mutate({ key: hover.key, caption: text.trim().slice(0, 500) }); }}>🏷 Caption</button>
        {owner && !isHidden && <button type="button" className={`${btn} text-primary`} onClick={() => { if (confirm("Hide this picture from readers? Its file, caption and replacement are preserved.")) upsert.mutate({ key: hover.key, action: "hide" }); }}>Hide</button>}
        {owner && isHidden && <button type="button" className={btn} onClick={() => show.mutate(hover.key)}>Show</button>}
        {owner && <button type="button" className={`${btn} text-red-700`} onClick={() => { if (confirm("Delete this picture? It will disappear and leave an empty slot for a new upload.")) upsert.mutate({ key: hover.key, action: "delete" }, { onSuccess: () => setHover(null) }); }}>🗑 Delete</button>}
        {isChanged && <button type="button" className={btn} onClick={() => { if (confirm("Go back to the original picture?")) restore.mutate(hover.key); }}>↺ Original</button>}
        <button type="button" className={btn} aria-label="Close picture tools" onClick={() => setHover(null)}>×</button>
      </div>
    )}
    {active && mode && (
      <div data-picture-tools role="dialog" aria-label="Picture tools" className="no-print fixed inset-0 z-[70] flex items-start justify-center overflow-auto bg-black/60 p-1 sm:p-4" onClick={() => setMode(null)}>
        <div className="w-full max-w-4xl rounded-lg bg-background p-2 shadow-xl sm:p-4" onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">{mode === "edit" ? "Edit picture" : mode === "upload" ? "Upload or paste a new picture" : mode === "draw" ? "Edit, label or draw on the picture" : "Build by Lovable"}</h2>
            <button type="button" aria-label="Close" className="text-2xl" onClick={() => setMode(null)}>×</button>
          </div>
          {mode === "edit" && <EditPanel url={active.src ?? `${path}#${active.key}`} page={path} onDraw={() => setMode("draw")} />}
          {mode === "upload" && <UploadPanel busy={replaceWith.isPending} onFile={(f) => replaceWith.mutate({ blob: f, ext: f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg" })} />}
          {mode === "draw" && <DrawCanvas busy={replaceWith.isPending} onClose={() => setMode(null)} onSave={(b) => replaceWith.mutate({ blob: b, ext: "png" })}
            background={active.el instanceof HTMLImageElement ? active.el.src : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(active.el))}`} />}
          {mode === "build" && <BuildPanel url={active.src ?? `${path}#${active.key}`} page={path} onDone={() => setMode(null)} />}
          {(upsert.error || replaceWith.error || setCaption.error) && <p role="alert" className="mt-2 text-sm text-destructive">Could not save the picture. Please try again.</p>}
        </div>
      </div>
    )}
  </>, document.body);
}

function EditPanel({ url, page, onDraw }: { url: string; page: string; onDraw: () => void }) {
  return (<div className="space-y-3 text-sm">
    <p>To change the picture yourself, <button type="button" onClick={onDraw} className="font-semibold text-primary underline">draw, label or mark it up</button>, or use ⬆ Upload to swap it. Or leave instructions below for the next update.</p>
    <PictureForm url={url} page={page} />
  </div>);
}
function UploadPanel({ onFile, busy }: { onFile: (f: File) => void; busy: boolean }) {
  const [err, setErr] = useState("");
  // Ctrl+V while this panel is open uses the copied picture.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"))?.getAsFile(); if (!f) return;
      e.preventDefault(); const p = uploadProblem(f.type, f.size); setErr(p ?? ""); if (!p) onFile(f);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [onFile]);
  return (<div className="space-y-2 text-sm">
    <p>Choose a PNG, JPEG or WebP picture (up to 10 MB), drag one here, or copy a picture and press Ctrl+V to paste it. It replaces this picture for all readers; ↺ Original brings the old one back.</p>
    <label className="block cursor-pointer rounded-md border-2 border-dashed p-6 text-center" onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { const p = uploadProblem(f.type, f.size); setErr(p ?? ""); if (!p) onFile(f); } }}>
      {busy ? "Uploading…" : "Click to choose a picture, or drop it here"}
      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Choose picture"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) { const p = uploadProblem(f.type, f.size); setErr(p ?? ""); if (!p) onFile(f); } }} />
    </label>
    {err && <p role="alert" className="text-destructive">{err}</p>}
  </div>);
}
function BuildPanel({ url, page, onDone }: { url: string; page: string; onDone: () => void }) {
  const [text, setText] = useState("");
  const add = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("picture_edit_requests").insert({ picture_url: url, page_path: page, aspects: ["build-by-lovable"], instruction: text.trim() }); if (error) throw error; },
    onSuccess: onDone,
  });
  return (<div className="space-y-2 text-sm">
    <p>Describe the picture you want: what it shows, the style (for example realistic book-style painting), labels, arrows and colours. Lovable builds it at the next update; the app itself makes no AI calls. Your request is listed under Picture change requests on the owner page.</p>
    <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={4000} className="w-full rounded border bg-background p-2" aria-label="Picture description"
      placeholder="e.g. Side view of the great toe nail, realistic painted style, label A lateral nail fold, B granulation tissue, dashed line for the 3 mm wedge." />
    <button type="button" disabled={text.trim().length < 5 || add.isPending} onClick={() => add.mutate()} className="rounded bg-primary px-3 py-1 font-semibold text-primary-foreground disabled:opacity-50">Send to Lovable</button>
    {add.isError && <p role="alert" className="text-destructive">Could not save. Please try again.</p>}
  </div>);
}
