import { PictureBanner } from "@/components/PictureBanner";
import { useState } from "react";
import { PictureLightbox } from "@/components/PictureLightbox";

/** Small thumbnail that opens enlarged on a click, with resize buttons. */
export function ZoomImage({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className="min-w-0">
      <PictureBanner title={caption || alt} />
      <img src={src} alt={alt} loading="lazy" width={928} height={720} title="Click to enlarge"
        onClick={() => setOpen(true)}
        className="h-[32mm] w-full cursor-zoom-in rounded-[1mm] border bg-white object-contain" />
      {caption && <figcaption className="text-[6.5pt] leading-[1.15]">{caption}</figcaption>}
      <PictureLightbox src={src} caption={caption || alt} open={open} onClose={() => setOpen(false)} top={<PictureBanner title={caption || alt} />} />
    </figure>
  );
}
