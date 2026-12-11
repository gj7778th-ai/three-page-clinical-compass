import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useIsOwner, useIsOwnerOnly, useOverride, useSaveOverride } from "@/lib/owner";
import { usePictureSlot, SlotButtons } from "@/components/PictureSpaces";
import { groupsForGuide, platesForGroups, type ClinicalPlate } from "@/lib/clinicalPlateGroups";

export function ClinicalPlates({ guide, groups }: { guide?: string; groups?: string[] }) {
  const selection = groups ?? groupsForGuide(guide ?? "");
  const q = useQuery({ queryKey: ["uploaded-clinical-plates"], enabled: selection.length > 0, queryFn: async (): Promise<ClinicalPlate[]> => {
    const r = await fetch("/data/uploaded-clinical-plates.json"); if (!r.ok) throw new Error("Plates unavailable"); return r.json();
  }, staleTime: 300_000 });
  const [limit, setLimit] = useState(12);
  if (!selection.length) return null;
  const plates = platesForGroups(q.data ?? [], selection);
  return <section aria-label="Uploaded clinical plates" className="my-5 rounded-lg border bg-card p-4">
    <h2 className="font-display text-2xl font-bold text-primary">Uploaded clinical plates {q.data && `(${plates.length})`}</h2>
    <p className="mt-2 text-sm text-muted-foreground">Owner-supplied teaching pictures, not independently verified. Check anatomy, labels and clinical statements before use. Procedure diagrams are excluded.</p>
    {q.isError && <p role="alert">The plates could not load. Please reload the page.</p>}
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{plates.slice(0, limit).map((p) => <PlateCard key={p.sha256} plate={p} />)}</div>
    {limit < plates.length && <button type="button" onClick={() => setLimit((n) => n + 24)} className="mt-4 rounded border px-4 py-2 font-semibold text-primary">Show more plates</button>}
    {guide && <Link to="/clinical-plates" className="mt-4 block text-sm font-semibold text-primary underline">Browse plates by clinical chapter</Link>}
  </section>;
}

function PlateCard({ plate }: { plate: ClinicalPlate }) {
  const editor = useIsOwner(), owner = useIsOwnerOnly();
  const { data: ov } = useOverride("atlas-picture", `uploaded:${plate.sha256}`);
  const save = useSaveOverride("atlas-picture", `uploaded:${plate.sha256}`);
  const [editing, setEditing] = useState(false), [title, setTitle] = useState(plate.title), [open, setOpen] = useState(false), [zoom, setZoom] = useState(1);
  // Owner replacements are shared on every page that shows this plate.
  const slot = usePictureSlot("/clinical-plates", `plate:${plate.sha256}`);
  const replaced = slot.row?.action === "replace" ? slot.row.url : null;
  const src = replaced ?? plate.url;
  const caption = ov?.body ?? plate.title;
  if (ov?.deleted && !owner && !replaced) return null;
  return <article className={`min-w-0 rounded-lg border bg-background p-3 ${ov?.deleted ? "opacity-50" : ""}`}>
    <figure>
      <button type="button" aria-label={`Enlarge ${caption}`} onClick={() => { setOpen(true); setZoom(1); }} className="block w-full cursor-zoom-in">
        <img src={src} alt={caption} width={plate.width} height={plate.height} loading="lazy" className="h-64 w-full rounded bg-card object-contain" />
      </button>
      <figcaption className="mt-2 break-words text-sm font-semibold">{caption}</figcaption>
    </figure>
    {editor && <div data-no-picture-tools className="mt-2 space-y-2 text-sm">
      <div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setTitle(caption); setEditing(!editing); }} className="rounded border px-2 py-1">Edit caption</button>
        {owner && <button type="button" disabled={save.isPending} onClick={() => save.mutate({ deleted: !ov?.deleted })} className="rounded border px-2 py-1 text-destructive">{ov?.deleted ? "Restore" : "Delete"}</button>}
      </div>
      {editing && <><label className="block">Picture caption<input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded border bg-background p-2" /></label><button type="button" disabled={!title.trim() || save.isPending} onClick={() => save.mutate({ body: title.trim() }, { onSuccess: () => setEditing(false) })} className="rounded bg-primary px-3 py-1 text-primary-foreground">Save</button></>}
      {owner && <><SlotButtons slot={slot} hasPicture noCaption />{ov?.deleted && replaced && <button type="button" onClick={() => save.mutate({ deleted: false })} className="rounded border px-2 py-1">Show replacement to readers</button>}</>}
      <p className="text-xs text-muted-foreground">Use the picture tools for upload, drawing and replacement requests. Only the owner can delete or restore.</p>
      {save.isError && <p role="alert" className="text-destructive">Could not save the picture change.</p>}
    </div>}
    <Dialog open={open} onOpenChange={setOpen}><DialogContent data-no-picture-tools className="max-h-[94vh] max-w-[94vw] overflow-hidden p-4 sm:max-w-6xl">
      <DialogHeader><DialogTitle>{caption}</DialogTitle><DialogDescription>Owner-supplied teaching plate. Use zoom controls or pinch on your device to inspect it.</DialogDescription></DialogHeader>
      <div className="flex gap-2"><button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, z - 0.5))} className="rounded border px-3 py-1">−</button><button type="button" aria-label="Reset zoom" onClick={() => setZoom(1)} className="rounded border px-3 py-1">{Math.round(zoom * 100)}%</button><button type="button" aria-label="Zoom in" disabled={zoom >= 4} onClick={() => setZoom((z) => Math.min(4, z + 0.5))} className="rounded border px-3 py-1">+</button></div>
      <div className="max-h-[70vh] overflow-auto"><img src={src} alt={caption} width={plate.width} height={plate.height} style={{ width: `${zoom * 100}%`, maxWidth: "none" }} className="h-auto rounded bg-card" /></div>
    </DialogContent></Dialog>
  </article>;
}