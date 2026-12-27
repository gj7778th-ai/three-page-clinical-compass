import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useIsOwner } from "@/lib/owner";
import { useExamAccess } from "@/lib/examAccess";
import emblem from "@/assets/sea-green-vce-emblem.png.asset.json";

const focus = "outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const item = `rounded-md px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary aria-[current=page]:bg-secondary aria-[current=page]:text-sec-teal ${focus}`;

/** Shared top navigation for every GP Atlas page (the Vita Clinical Education front page "/" keeps its own layout).
 *  Links only to existing routes; what each link opens is still decided by that page's own access rules. */
export function SiteHeader() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const owner = useIsOwner();
  const examOpen = useExamAccess().allowed;
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  if (path === "/") return null;
  const links = (
    <>
      <Link to="/book" hash="presentations" className={item} activeOptions={{ exact: true, includeHash: true }}>Clinical sheets</Link>
      <Link to="/emergencies" className={item}>Emergencies</Link>
      {examOpen
        ? <Link to="/exam-studio" className={item}>Exam Studio</Link>
        : <Link to="/exam-studio/mock" className={item}>Free practice exam</Link>}
      <Link to="/gp-aids" className={item}>GP Aids</Link>
      <Link to="/book" className={item} activeOptions={{ exact: true, includeHash: true }}>Contents</Link>
    </>
  );
  const account = (
    <>
      <Link to={owner ? "/owner" : "/account"} className={`rounded-md border border-navy px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary ${focus}`}>{owner ? "Owner dashboard" : "My account"}</Link>
      <Link to="/subscribe" className={`rounded-md bg-navy px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 ${focus}`}>Subscribe</Link>
    </>
  );
  return (
    <header data-testid="site-header" className="no-print border-b bg-card print:hidden">
      <a href="#main-content" className={`sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-navy focus:px-3 focus:py-2 focus:text-primary-foreground ${focus}`}>Skip to content</a>
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 lg:flex">
        <div className="flex min-w-0 items-center gap-2">
        <Link to="/" aria-label="Vita Clinical Education home" className={`shrink-0 rounded-md ${focus}`}>
          <img data-testid="site-logo" src={emblem.url} alt="Vita Clinical Education" width={96} height={96} style={{ width: "12mm", height: "12mm" }} className="block object-contain" draggable={false} />
        </Link>
        <Link to="/atlas" className={`flex min-w-0 items-baseline gap-2 rounded-md px-1 ${focus}`}>
          <span className="font-display text-2xl font-bold tracking-tight text-navy">GP Atlas</span>
          <span className="hidden truncate text-xs text-muted-foreground sm:inline">Vita Clinical Education</span>
        </Link>
        </div>
        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-1 lg:flex">{links}</nav>
        <div className="hidden items-center gap-2 lg:flex">{account}</div>
        <button type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-md border border-navy px-3 py-2 text-sm font-semibold text-navy hover:bg-secondary lg:hidden ${focus}`}>
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}{open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav id="site-menu" aria-label="Main menu" className="border-t bg-card px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1">{links}</div>
          <div className="mx-auto mt-3 flex max-w-6xl flex-wrap gap-2 border-t pt-3">{account}</div>
        </nav>
      )}
    </header>
  );
}
