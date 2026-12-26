import { useRef, type ReactNode } from "react";
import { useAllOverrides, useIsOwner, useIsOwnerOnly, useSaveOverride, type OverrideKind } from "@/lib/owner";

/** Marks a navigation as "open this article ready to edit"; PageEditor and OwnerToolbar read it once. */
export const EDIT_HASH = "#edit";

/** Lists share one overrides query per kind; no per-card reads or content changes. Owner sees Edit and Delete/Show beside each article; editors see Edit. */
export function ContentListItem({ kind, id, children }: { kind: OverrideKind; id: string; children: ReactNode }) {
  const owner = useIsOwnerOnly();
  const editor = useIsOwner();
  const { data } = useAllOverrides(kind);
  const box = useRef<HTMLDivElement>(null);
  const deleted = data?.find((o) => o.key === id)?.deleted ?? false;
  if (deleted && !owner) return null;
  const edit = () => {
    const href = box.current?.querySelector<HTMLAnchorElement>("a[href]")?.getAttribute("href");
    if (href) window.location.assign(href.split("#")[0] + EDIT_HASH);
  };
  return <div ref={box} className={deleted ? "opacity-70" : ""}>
    {children}
    {editor && <div className="no-print mt-1 flex flex-wrap items-center gap-2 text-sm" data-article-tools>
      {deleted && <span className="text-muted-foreground">Deleted for readers</span>}
      <button type="button" className="min-h-8 rounded border px-2 py-1 font-semibold text-primary" onClick={edit}>✎ Edit</button>
      {owner && <DeleteControl kind={kind} id={id} deleted={deleted} />}
    </div>}
  </div>;
}

function DeleteControl({ kind, id, deleted }: { kind: OverrideKind; id: string; deleted: boolean }) {
  const save = useSaveOverride(kind, id);
  return <>
    <button type="button" disabled={save.isPending} className="min-h-8 rounded border px-2 py-1 font-semibold text-destructive disabled:opacity-50"
      onClick={() => { if (deleted || confirm("Delete this article for readers? It stays saved and you can bring it back with Show.")) save.mutate({ deleted: !deleted }); }}>
      {save.isPending ? "Saving…" : deleted ? "Show" : "🗑 Delete"}
    </button>
    {save.error && <span role="alert" className="text-destructive">Could not save: {save.error.message}</span>}
  </>;
}
