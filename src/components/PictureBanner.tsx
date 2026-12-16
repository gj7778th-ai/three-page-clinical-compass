import { pictureTag } from "@/lib/pictureBanner";

/** Uniform dark-green GP ATLAS banner shown on top of every picture. hideTitle for exam exhibits. */
export function PictureBanner({ title, tag, hideTitle }: { title: string; tag?: string | null; hideTitle?: boolean }) {
  const t = hideTitle ? "Exhibit" : title;
  const k = hideTitle ? null : tag === undefined ? pictureTag(title) : tag;
  return <div className="gp-banner" aria-hidden="true"><span className="gp-banner-title">{t}</span>{k && <span className="gp-banner-tag">{k}</span>}<span className="gp-banner-badge">GP ATLAS</span></div>;
}
