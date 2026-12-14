import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PictureBanner } from "@/components/PictureBanner";
import { createPortal } from 'react-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatAtlas } from '@/lib/atlasLayout';
import { atlasPictureKey } from '@/lib/atlasPictures';
import { useAllOverrides, useIsOwnerOnly, useSaveOverride } from '@/lib/owner';

export function AtlasViewer({ html, slug }: { html: string; slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: html }), [html]);
  const owner = useIsOwnerOnly();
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
  useEffect(() => {
    targets.forEach(({ image, key }) => { image.hidden = !owner && !!overrides?.find((o) => o.key === key)?.deleted; });
  }, [targets, overrides, owner]);
  const enlarge = (target: EventTarget | null) => {
    if (!(target instanceof HTMLImageElement)) return;
    setPicture({ src: target.src, caption: target.alt || 'Clinical teaching plate' });
  };
  return <>
    <div ref={root} className="atlas-content" dangerouslySetInnerHTML={markup}
      onDoubleClick={(e) => enlarge(e.target)}
      onKeyDown={(e) => { if (e.key === 'Enter') enlarge(e.target); }} />
    {targets.map(({ image, node, key }, i) => {
      const deleted = overrides?.find((o) => o.key === key)?.deleted ?? false;
      if (deleted && !owner) return null;
      return createPortal(<div className="no-print flex flex-wrap gap-2 text-sm">
        <button type="button" className="rounded border px-2 py-1 font-semibold text-primary" onClick={() => setPicture({ src: image.src, caption: image.alt || 'Clinical teaching plate' })}>View full size</button>
        {owner && <AtlasDelete id={key} deleted={deleted} />}
      </div>, node, `${key}:${i}`);
    })}
    <Dialog open={!!picture} onOpenChange={(open) => { if (!open) setPicture(null); }}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader><DialogTitle>{picture?.caption}</DialogTitle></DialogHeader>
        {picture && <PictureBanner title={picture.caption ?? ""} />}{picture && <img src={picture.src} alt={picture.caption} className="max-h-[72vh] w-full object-contain" />}
        {picture && <a href={picture.src} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Open original at full resolution</a>}
      </DialogContent>
    </Dialog>
  </>;
}

function AtlasDelete({ id, deleted }: { id: string; deleted: boolean }) {
  const save = useSaveOverride('atlas-picture', id);
  return <>
    <button type="button" className="rounded border px-2 py-1 font-semibold text-destructive" disabled={save.isPending}
      onClick={() => { if (deleted || confirm('Hide this picture from readers? The original stays available to restore.')) save.mutate({ deleted: !deleted }); }}>
      {save.isPending ? 'Saving…' : deleted ? '↺ Restore picture' : '🗑 Delete picture'}
    </button>
    {deleted && <span className="text-muted-foreground">Hidden from readers</span>}
    {save.error && <span role="alert" className="text-destructive">Could not save: {save.error.message}</span>}
  </>;
}