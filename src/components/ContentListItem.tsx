import type { ReactNode } from "react";
import { useAllOverrides, useIsOwnerOnly, useSaveOverride, type OverrideKind } from "@/lib/owner";

/** Lists share one overrides query per kind; no per-card reads or content changes. */
export function ContentListItem({ kind, id, children }: { kind: OverrideKind; id: string; children: ReactNode }) {
  const owner = useIsOwnerOnly();
  const { data } = useAllOverrides(kind);
  const deleted = data?.find((o) => o.key === id)?.deleted ?? false;
  if (deleted && !owner) return null;
  return <div className={deleted ? "opacity-70" : ""}>
    {children}
    {owner && <DeleteControl kind={kind} id={id} deleted={deleted} />}
  </div>;
}

function DeleteControl({ kind, id, deleted }: { kind: OverrideKind; id: string; deleted: boolean }) {
  const save = useSaveOverride(kind, id);
  return <div className="no-print mt-1 flex flex-wrap items-center gap-2 text-sm">
    {deleted && <span className="text-muted-foreground">Hidden from readers</span>}
    <button type="button" disabled={save.isPending} className="rounded border px-2 py-1 font-semibold text-destructive disabled:opacity-50"
      onClick={() => { if (deleted || confirm("Hide this item from readers? You can restore it later.")) save.mutate({ deleted: !deleted }); }}>
      {save.isPending ? "Saving…" : deleted ? "↺ Restore" : "🗑 Delete"}
    </button>
    {save.error && <span role="alert" className="text-destructive">Could not save: {save.error.message}</span>}
  </div>;
}