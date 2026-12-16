import { PictureBanner } from "@/components/PictureBanner";
import { useEffect, useState } from "react";

/** Small thumbnail that opens large on double-click; Esc, backdrop or × closes. */
export function ZoomImage({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (
    <figure className="min-w-0">
      <PictureBanner title={caption || alt} />
      <img src={src} alt={alt} loading="lazy" width={928} height={720} title="Double-click to enlarge"
        onDoubleClick={() => setOpen(true)}
        className="h-[32mm] w-full cursor-zoom-in rounded-[1mm] border bg-white object-contain" />
      {caption && <figcaption className="text-[6.5pt] leading-[1.15]">{caption}</figcaption>}
      {open && (
        <div role="dialog" aria-label={alt} onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 print:hidden">
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute right-4 top-3 text-3xl text-white">×</button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full max-w-5xl">
            <PictureBanner title={caption || alt} />
            <img src={src} alt={alt} className="max-h-[85vh] w-auto rounded bg-white object-contain" />
            {caption && <figcaption className="mt-2 text-center text-sm text-white">{caption}</figcaption>}
          </figure>
        </div>
      )}
    </figure>
  );
}
