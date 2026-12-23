import { useEffect, useRef, useState, type ReactNode } from "react";
import { viewerOpenWidth } from "@/lib/pictureSize";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const DEFAULT_ZOOM = 1.5, MIN_ZOOM = 0.25, MAX_ZOOM = 4, ZOOM_STEP = 0.25;
export const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));

/**
 * One enlarged-picture viewer for every page. 100% means "fits the window"; a picture opens as large as it can stay sharp
 * (its own pixels, small pictures doubled, never wider than the window) so it is not blurred (owner, 23 Dec 2026).
 * The picture's pixel width is set directly from its natural size, so − / + always resize it and the frame scrolls.
 */
export function PictureLightbox({ src, caption, open, onClose, top, children }: { src: string; caption: string; open: boolean; onClose: () => void; top?: ReactNode; children?: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [fit, setFit] = useState<number | null>(null);
  useEffect(() => { if (open) { setZoom(DEFAULT_ZOOM); setFit(null); } }, [open, src]);
  const measure = (img: HTMLImageElement) => {
    const box = frame.current;
    if (!box || !img.naturalWidth) return;
    const f = Math.min(box.clientWidth, (box.clientHeight || 1) * (img.naturalWidth / img.naturalHeight));
    if (fit === null) setZoom(Math.max(MIN_ZOOM, Math.round((viewerOpenWidth(img.naturalWidth, f) / f) * 100) / 100));
    setFit(f);
  };
  const btn = "rounded border bg-background px-3 py-1 font-semibold disabled:opacity-40";
  return <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
    <DialogContent data-no-picture-tools className="flex max-h-[94vh] max-w-[96vw] flex-col gap-2 overflow-hidden p-3 sm:max-w-6xl">
      {top}
      <DialogHeader><DialogTitle className="pr-6 text-base">{caption}</DialogTitle><DialogDescription className="sr-only">Enlarged picture. Use the zoom buttons to resize it.</DialogDescription></DialogHeader>
      <div role="group" aria-label="Picture size" className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" aria-label="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))} className={btn}>−</button>
        <output aria-label="Current size" className="min-w-14 text-center font-semibold">{Math.round(zoom * 100)}%</output>
        <button type="button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))} className={btn}>+</button>
        <button type="button" onClick={() => setZoom(1)} className={btn}>Fit window</button>
        <button type="button" onClick={() => setZoom(DEFAULT_ZOOM)} className={btn}>150%</button>
      </div>
      <div ref={frame} data-testid="picture-frame" className="h-[72vh] min-h-0 overflow-auto rounded border bg-card">
        <img src={src} alt={caption} onLoad={(e) => measure(e.currentTarget)} ref={(el) => { if (el?.complete) measure(el); }}
          style={fit ? { width: `${Math.round(fit * zoom)}px`, maxWidth: "none", height: "auto" } : { maxWidth: "100%", maxHeight: "100%" }}
          className="mx-auto block" draggable={false} />
      </div>
      {children}
    </DialogContent>
  </Dialog>;
}
