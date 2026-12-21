import { BookPageReturns } from "@/components/BookPageReturns";
import { SelectionToolbar } from "@/components/SelectionToolbar";
import { PictureTools } from "@/components/PictureTools";
import { HeadingPictureSpaces } from "@/components/PictureSpaces";
import { useIsOwner } from "@/lib/owner";
import { SiteHeader } from "@/components/SiteHeader";
import { useSiteStatus, showOffline } from "@/lib/siteStatus";
import { useRouterState } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { blockReadingShortcut, isEditingTarget } from "@/lib/readingProtection";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700;800&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function OfflineGate({ children }: { children: ReactNode }) {
  const staff = useIsOwner();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data } = useSiteStatus();
  if (!showOffline(data, staff, path)) return <>{children}</>;
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-3xl font-bold text-navy">GP Atlas is offline for maintenance</h1>
      <p className="mt-4 text-base">{data?.message || "We are updating GP Atlas and will be back shortly. Thank you for your patience."}</p>
    </main>
  );
}

function OwnerLink() {
  const staff = useIsOwner();
  if (!staff) return null;
  return (
    <Link to="/owner" data-testid="owner-link" className="fixed bottom-3 left-3 z-50 rounded-full border border-navy bg-background/95 px-3 py-1.5 text-xs font-semibold text-navy shadow-md hover:bg-secondary print:hidden">
      Owner dashboard
    </Link>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <ReadingGuard />
      <SelectionToolbar />
      <PictureTools />
      <HeadingPictureSpaces />
      <OwnerLink />
      <OfflineGate>
      <SiteHeader />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <div id="main-content" tabIndex={-1} className="outline-hidden"><BookPageReturns /><Outlet /><BookPageReturns /></div>
      </OfflineGate>
      <p role="note" data-testid="accuracy-notice" className="border-t bg-secondary/60 px-4 py-3 pb-14 text-center text-xs text-muted-foreground print:hidden">
        ⚠ Please note: there may be inaccuracies in statistics, text, doses, images and other content. We are working on them continuously to provide correct information. Always check doses and clinical decisions against current guidelines.
      </p>
    </QueryClientProvider>
  );
}

/** Readers: no right-click, print, save or copy. Owner/editors: everything allowed (select, copy, paste, print). */
function ReadingGuard() {
  const privileged = useIsOwner();
  useEffect(() => {
    document.body.classList.toggle("privileged", privileged);
    if (privileged) return;
    const noMenu = (e: MouseEvent) => e.preventDefault();
    const noKeys = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (blockReadingShortcut(k, e.ctrlKey || e.metaKey, isEditingTarget(e.target))) e.preventDefault();
    };
    const noCopy = (e: Event) => { const t = e.target as HTMLElement | null; if (!t?.closest?.("input,textarea,[contenteditable]")) e.preventDefault(); };
    document.addEventListener("contextmenu", noMenu);
    document.addEventListener("keydown", noKeys);
    document.addEventListener("copy", noCopy);
    document.addEventListener("dragstart", noCopy);
    return () => { document.removeEventListener("contextmenu", noMenu); document.removeEventListener("keydown", noKeys); document.removeEventListener("copy", noCopy); document.removeEventListener("dragstart", noCopy); };
  }, [privileged]);
  return null;
}
