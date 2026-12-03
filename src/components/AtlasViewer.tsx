import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatAtlas } from '@/lib/atlasLayout';

export function AtlasViewer({ html }: { html: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [picture, setPicture] = useState<{ src: string; caption: string } | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    formatAtlas(el);
  });
  const enlarge = (target: EventTarget | null) => {
    if (!(target instanceof HTMLImageElement)) return;
    setPicture({ src: target.src, caption: target.alt || 'Clinical teaching plate' });
  };
  return <>
    <div ref={root} className="atlas-content" dangerouslySetInnerHTML={{ __html: html }}
      onDoubleClick={(e) => enlarge(e.target)}
      onKeyDown={(e) => { if (e.key === 'Enter') enlarge(e.target); }} />
    <Dialog open={!!picture} onOpenChange={(open) => { if (!open) setPicture(null); }}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader><DialogTitle>{picture?.caption}</DialogTitle></DialogHeader>
        {picture && <img src={picture.src} alt={picture.caption} className="max-h-[72vh] w-full object-contain" />}
      </DialogContent>
    </Dialog>
  </>;
}