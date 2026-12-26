import { useEffect, useRef, useState } from "react";
import { joinLoneLetters } from "@/lib/joinLoneLetters";
import { useIsOwner, useOverride, useSaveOverride, type OverrideKind } from "@/lib/owner";

/** Owner/editor in-place editor: shows the page normally; Edit makes it typeable, Save stores it as an override over the unchanged file. */
export function PageEditor({ kind, id, html, original, className }: { kind: OverrideKind; id: string; html: string; original: string; className?: string }) {
  const privileged = useIsOwner();
  const { data: o } = useOverride(kind, id);
  const save = useSaveOverride(kind, id);
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Arriving from an "Edit" button in a list (address ends in #edit) opens the editor straight away.
  useEffect(() => { if (privileged && html && window.location.hash === "#edit") { setEditing(true); history.replaceState(null, "", window.location.pathname + window.location.search); } }, [privileged, html]);
  useEffect(() => { if (editing && ref.current) ref.current.innerHTML = html; }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps
  const cmd = (c: string, v?: string) => { document.execCommand(c, false, v); ref.current?.focus(); };
  const b = "rounded border bg-card px-2 py-1 text-sm font-semibold hover:bg-secondary";
  if (!editing) return (
    <>
      {privileged && (
        <div className="no-print my-3 flex flex-wrap gap-2">
          <button className="rounded-md bg-[oklch(0.42_0.1_160)] px-3 py-1.5 text-sm font-semibold text-white" data-edit-on-page onClick={() => setEditing(true)}>✏️ Edit on page</button>
          {o?.body && <button className={b} onClick={() => { if (confirm("Restore the original text? Your saved edits will be removed.")) save.mutate({ body: null }); }}>↺ Restore original</button>}
        </div>
      )}
      <article className={className} dangerouslySetInnerHTML={{ __html: joinLoneLetters(html) }} />
    </>
  );
  return (
    <>
      <div className="no-print sticky top-0 z-30 my-3 flex flex-wrap items-center gap-1 rounded-lg border-2 border-[oklch(0.42_0.1_160)] bg-card p-2 shadow-md" data-testid="page-editor-bar">
        <button className={b} onClick={() => cmd("bold")}><b>B</b></button>
        <button className={b} onClick={() => cmd("italic")}><i>I</i></button>
        <button className={b} onClick={() => cmd("formatBlock", "h2")}>H2</button>
        <button className={b} onClick={() => cmd("formatBlock", "h3")}>H3</button>
        <button className={b} onClick={() => cmd("formatBlock", "p")}>Text</button>
        <button className={b} onClick={() => cmd("insertUnorderedList")}>• List</button>
        <button className={b} onClick={() => cmd("insertOrderedList")}>1. List</button>
        <label className={b}>Colour <input type="color" aria-label="Text colour" className="ml-1 h-5 w-6 align-middle" onChange={(e) => cmd("foreColor", e.target.value)} /></label>
        <button className={b} onClick={() => cmd("undo")}>↶ Undo</button>
        <button className={b} onClick={() => cmd("redo")}>↷ Redo</button>
        <span className="flex-1" />
        {save.error && <span role="alert" className="text-sm text-destructive">Could not save: {save.error.message}</span>}
        <button className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white" disabled={save.isPending}
          onClick={() => { const body = ref.current?.innerHTML ?? ""; save.mutate({ body: body === original ? null : body }, { onSuccess: () => setEditing(false) }); }}>
          {save.isPending ? "Saving…" : "💾 Save"}
        </button>
        <button className={b} onClick={() => setEditing(false)}>Cancel</button>
      </div>
      <div ref={ref} contentEditable suppressContentEditableWarning className={`${className ?? ""} rounded-md outline-2 outline-dashed outline-[oklch(0.42_0.1_160)] p-2`} data-testid="page-editor" onPaste={(e) => { e.preventDefault(); const h = e.clipboardData.getData("text/html"); document.execCommand(h ? "insertHTML" : "insertText", false, h ? cleanPaste(h) : e.clipboardData.getData("text/plain")); }} />
    </>
  );
}

/** Keep pasted structure (headings, lists, bold, tables) but drop scripts, styles, classes and event handlers. */
export function cleanPaste(html: string): string {
  return html.replace(/<(script|style|xml)\b[\s\S]*?<\/\1>/gi, "").replace(/<(meta|link)\b[^>]*>/gi, "").replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(style|class|id|on\w+|lang|data-[\w-]+)=("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/<\/?(span|font|o:p)[^>]*>/gi, "");
}
