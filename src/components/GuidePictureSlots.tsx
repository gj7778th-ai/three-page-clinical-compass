import { ContentListItem } from "@/components/ContentListItem";
import { PictureBanner } from "@/components/PictureBanner";
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getAttachedGuidePictures } from '@/lib/guidePictures.functions';
import { useIsOwner, useIsOwnerOnly, useOverride, useSaveOverride } from '@/lib/owner';
import type { PictureSlot } from '@/lib/pictureSlots';
import { usePictureSlot, PictureSlotControls } from '@/components/PictureSpaces';
export const slotCatalogue = async (): Promise<PictureSlot[]> => {
  const r = await fetch('/data/guide-picture-slots.json'); if (!r.ok) throw new Error('Picture slots unavailable'); return r.json();
};
export function GuidePictureSlots({ slug, root, html }: { slug: string; root: HTMLDivElement | null; html: string }) {
  const editor = useIsOwner();
  const owner = useIsOwnerOnly();
  const getPictures = useServerFn(getAttachedGuidePictures);
  const slots = useQuery({ queryKey:['picture-slot-catalogue'], queryFn:slotCatalogue, staleTime:60_000 });
  const pictures = useQuery({ queryKey:['guide-pictures',slug], queryFn: () => getPictures({data:{guide:slug}}), staleTime:300_000, refetchInterval:300_000 });
  const [targets,setTargets]=useState<{slot:PictureSlot; node:HTMLDivElement}[]>([]);
  useEffect(() => {
    if(!root || !slots.data) return;
    let nodes:{slot:PictureSlot;node:HTMLDivElement}[]=[];
    const scan=()=>{
      if(nodes.length && nodes.every(({node})=>node.isConnected)) return;
      nodes.forEach(({node})=>node.remove()); nodes=[];
      const headings=Array.from(root.querySelectorAll('h2,h3')); const used=new Set<Element>();
      for(const slot of slots.data.filter((s)=>s.guide===slug)) {
        const h=headings.find((h)=>!used.has(h) && h.textContent?.replace(/\s+/g,' ').trim()===slot.heading); if(!h) continue; used.add(h);
        const node=document.createElement('div'); node.className='guide-picture-slot'; let next=h.nextElementSibling;
        while(next && !/^H[23]$/.test(next.tagName)) next=next.nextElementSibling;
        if(next) next.before(node); else h.parentElement?.append(node); nodes.push({slot,node});
      }
      setTargets([...nodes]);
    };
    scan();
    const observer=new MutationObserver(scan); observer.observe(root,{childList:true,subtree:true});
    return ()=>{observer.disconnect();nodes.forEach(({node})=>node.remove());};
  },[slug,root,html,slots.data]);
  return <>{targets.map(({slot,node})=> {
    const picture=pictures.data?.find((p)=>p.slot_id===slot.id);
    return createPortal(<GuideSlotPicture slug={slug} slot={slot} picture={picture} editor={editor} owner={owner} />,node,slot.id);
  })}</>;
}

function GuideSlotPicture({ slug, slot, picture, editor, owner }: { slug: string; slot: PictureSlot; picture: { url: string; caption: string; attribution: string } | undefined; editor: boolean; owner: boolean }) {
  const saved = usePictureSlot(`/guide/${slug}`, `attachment:${slot.id}`);
  const { data: legacy } = useOverride('atlas-picture', `attachment:${slug}:${slot.id}`);
  const restore = useSaveOverride('atlas-picture', `attachment:${slug}:${slot.id}`);
  const deleted = saved.row?.action === "delete";
  const src = deleted ? null : saved.row?.url ?? picture?.url ?? null;
  const caption = saved.row?.caption ?? picture?.caption ?? slot.heading;
  const hidden = !deleted && (!!legacy?.deleted || saved.row?.action === 'hide');
  if ((hidden && !owner) || (!src && !editor)) return null;
  return <figure data-no-picture-tools className={`${src ? 'my-3 rounded-md border bg-muted p-3' : 'no-print my-1'} ${hidden ? 'opacity-50' : ''}`}>
    {src ? <><PictureBanner title={caption} /><img src={src} alt={caption} loading="lazy" width={800} height={600} className="h-auto max-h-[600px] w-full object-contain"/><figcaption>{caption}<br/><span className="text-xs">{picture?.attribution}</span></figcaption></> : <p className="text-sm text-muted-foreground">Picture space: {slot.heading}</p>}
    {hidden && owner && <p className="text-xs font-semibold">Hidden from readers</p>}
    {editor && <><PictureSlotControls slot={saved} src={src} owner={owner} />{owner && !deleted && legacy?.deleted && <button type="button" className="rounded border px-2 py-1" onClick={() => { restore.mutate({ deleted: false }); if (saved.row?.action === 'hide') saved.show.mutate(); }}>Restore picture</button>}<SlotReview slug={slug} slot={slot} /></>}
  </figure>;
}

function SlotReview({ slug, slot }: { slug: string; slot: PictureSlot }) {
  const key = `attachment:${slug}:${slot.id}`;
  const { data } = useOverride('atlas-picture', key);
  const save = useSaveOverride('atlas-picture', key);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  return <div className="no-print mt-2 text-sm" data-no-picture-tools>
    {data?.review_note && <p className="mb-2 whitespace-pre-wrap">Review note: {data.review_note}</p>}
    <button type="button" className="rounded border px-2 py-1" onClick={() => { setNote(data?.review_note ?? ''); setEditing(!editing); }}>Edit review</button>
    {editing && <div className="mt-2"><label className="block">Picture review note<textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded border bg-background p-2" /></label><button type="button" disabled={save.isPending} onClick={() => save.mutate({ review_note: note.trim() || null }, { onSuccess: () => setEditing(false) })} className="mt-2 rounded bg-primary px-3 py-1 text-primary-foreground">Save</button></div>}
    {save.isError && <p role="alert">The review note could not be saved. Please try again.</p>}
  </div>;
}
