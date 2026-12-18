import type { ReactNode } from "react";

/** Top banner shared by master-template clinical sheets and non-clinical sheets (owner 18 Dec 2026). */
export function SheetBanner({ eyebrow, title, quote, children, anchor, level = "h1" }: { eyebrow: string; title: string; quote?: string | undefined; children?: ReactNode; anchor?: string; level?: "h1" | "p" }) {
  return (
    <header className="sheet-banner" data-cp-anchor={anchor}>
      <p className="sheet-banner-eyebrow">{eyebrow}</p>
      {level === "h1" ? <h1 className="sheet-banner-title">{title}</h1> : <p className="sheet-banner-title">{title}</p>}
      {quote ? <p className="sheet-banner-quote">“{quote}”</p> : null}
      {children ? <div className="sheet-banner-meta">{children}</div> : null}
    </header>
  );
}
