import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PictureBanner } from "@/components/PictureBanner";
import { createPortal } from 'react-dom';
import { PictureLightbox } from '@/components/PictureLightbox';
import { formatAtlas } from '@/lib/atlasLayout';
import { atlasPictureKey } from '@/lib/atlasPictures';
import { useAllOverrides, useIsOwnerOnly, useSaveOverride } from '@/lib/owner';
import { useIsOwner } from '@/lib/owner';
import { useRouterState } from '@tanstack/react-router';
import { usePictureSlot, PictureSlotControls } from '@/components/PictureSpaces';
import { imageKey } from '@/lib/pictureKeys';

export function AtlasViewer({ html, slug }: { html: string; slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: html }), [html]);
  const owner = useIsOwnerOnly();
  const editor = useIsOwner();
  const page = useRouterState({ select: s => s.location.pathname });
  const { data: overrides } = useAllOverrides('atlas-picture');
  const [targets, setTargets] = useState<{ image: HTMLImageElement; node: HTMLDivElement; key: string }[]>([]);
  const [picture, setPicture] = useState<{ src: string; caption: string } | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    formatAtlas(el);
  }, [html]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const targets: { image: HTMLImageElement; node: HTMLDivElement; key: string }[] = [];
    const seen = new Set<HTMLImageElement>();
    const observers: MutationObserver[] = [];
    const frames = new Set<HTMLIFrameElement>();
    const cleanups: (() => void)[] = [];
    const scan = (container: HTMLElement) => {
      for (const image of container.querySelectorAll('img')) {
        if (seen.has(image) || !image.getAttribute('src')) continue;
        seen.add(image);
        const node = document.createElement('div');
        node.className = 'atlas-picture-controls';
        image.after(node);
        const key = atlasPictureKey(slug, image.getAttribute('src') ?? image.src);
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', `Enlarge ${image.alt || 'Clinical teaching plate'}`);
        const show = (event: Event) => { event.preventDefault(); setPicture({ src: image.src, caption: image.alt || 'Clinical teaching plate' }); };
        const keyboard = (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') show(event); };
        image.addEventListener('click', show);
        image.addEventListener('keydown', keyboard);
        cleanups.push(() => { image.removeEventListener('click', show); image.removeEventListener('keydown', keyboard); node.remove(); image.hidden = false; });
        targets.push({ image, node, key });
      }
      for (const frame of container.querySelectorAll('iframe')) {
        if (frames.has(frame)) continue;
        frames.add(frame);
        const loaded = () => {
          try {
            const body = frame.contentDocument?.body;
            if (!body) return;
            const style = frame.contentDocument!.createElement('style');
            style.textContent = '.r img,.tile img,.card img{height:340px!important;object-fit:contain!important}img[hidden]{display:none!important}.atlas-picture-controls{padding:8px}.atlas-picture-controls button{padding:6px 10px;margin-right:6px;cursor:pointer}@media(max-width:480px){.r img,.tile img,.card img{height:260px!important}}';
            body.append(style);
            watch(body);
          } catch { /* External frames remain unchanged. */ }
        };
        frame.addEventListener('load', loaded);
        cleanups.push(() => frame.removeEventListener('load', loaded));
        loaded();
      }
      setTargets([...targets].filter((t) => t.image.isConnected));
    };
    const watch = (container: HTMLElement) => {
      scan(container);
      const observer = new MutationObserver((changes) => {
        if (changes.some((c) => [...c.addedNodes].some((n) => n.nodeType === 1 && ((n as Element).matches('img,iframe') || (n as Element).querySelector('img,iframe'))))) scan(container);
      });
      observer.observe(container, { childList: true, subtree: true });
      observers.push(observer);
    };
    watch(el);
    return () => { observers.forEach((o) => o.disconnect()); cleanups.forEach((c) => c()); };
  }, [html, slug]);
  const enlarge = (target: EventTarget | null) => {
    if (!(target instanceof HTMLImageElement)) return;
    setPicture({ src: target.src, caption: target.alt || 'Clinical teaching plate' });
  };
  return <>
    <div ref={root} data-no-picture-tools className="atlas-content" dangerouslySetInnerHTML={markup}
      onClick={(e) => enlarge(e.target)}
      onKeyDown={(e) => { if (e.key === 'Enter') enlarge(e.target); }} />
    {targets.map(({ image, node, key }, i) => {
      const deleted = overrides?.find((o) => o.key === key)?.deleted ?? false;
      return createPortal(<div data-no-picture-tools className="no-print flex flex-wrap gap-2 text-sm">
        <button type="button" className="rounded border px-2 py-1 font-semibold text-primary" onClick={() => setPicture({ src: image.src, caption: image.alt || 'Clinical teaching plate' })}>Enlarge</button>
        <AtlasPictureTools image={image} node={node} page={page} id={key} deleted={deleted} editor={editor} owner={owner} />
      </div>, node, `${key}:${i}`);
    })}
    <PictureLightbox src={picture?.src ?? ''} caption={picture?.caption ?? ''} open={!!picture} onClose={() => setPicture(null)} top={picture ? <PictureBanner title={picture.caption} /> : null}>
      {picture && <a href={picture.src} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary underline">Open original at full resolution</a>}
    </PictureLightbox>
  </>;
}

function AtlasPictureTools({ image, node, page, id, deleted, editor, owner }: { image: HTMLImageElement; node: HTMLDivElement; page: string; id: string; deleted: boolean; editor: boolean; owner: boolean }) {
  const save = useSaveOverride('atlas-picture', id);
  const [original] = useState(() => image.getAttribute('src') ?? image.src);
  const slot = usePictureSlot(page, imageKey(original));
  const src = slot.row?.url ?? original;
  const cleared = slot.row?.action === "delete";
  const hidden = deleted || slot.row?.action === 'hide';
  useEffect(() => {
    image.src = src;
    const enlarge = node.querySelector<HTMLButtonElement>("button"); if (enlarge) enlarge.hidden = cleared;
    image.dataset['picKey'] = imageKey(original);
    image.hidden = cleared || (hidden && !owner);
    const caption = image.closest("figure")?.querySelector<HTMLElement>("figcaption"); if (caption) caption.hidden = cleared;
    node.hidden = (cleared || hidden) && !owner;
    image.style.opacity = !cleared && hidden && owner ? '0.4' : '';
    if (slot.row?.caption) image.alt = slot.row.caption;
  }, [image, node, src, hidden, cleared, owner, original, slot.row?.caption]);
  if (!editor) return null;
  return <>
    <PictureSlotControls slot={slot} src={cleared ? null : src} owner={owner} />
    {owner && !cleared && deleted && <button type="button" className="rounded border px-2 py-1 font-semibold text-primary" disabled={save.isPending} onClick={() => { save.mutate({ deleted: false }); if (slot.row?.action === 'hide') slot.show.mutate(); }}>↺ Restore picture</button>}
    {hidden && !cleared && owner && <span className="text-muted-foreground">Hidden from readers</span>}
    {save.error && <span role="alert" className="text-destructive">Could not save: {save.error.message}</span>}
  </>;
}