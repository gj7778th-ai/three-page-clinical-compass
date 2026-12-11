import { createFileRoute, Link } from "@tanstack/react-router";
import logoAsset from "@/assets/vita-clinical-education-logo.png.asset.json";
import { useHubProjects, type HubProject } from "@/lib/hubProjects";
import { courseForTitle } from "@/lib/courses";
import { useCourseSubscription, isActiveSub } from "@/lib/subscription";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

function useUid() {
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return uid;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VitaClinEd | GP Atlas – Vita Clinical Education" },
      { name: "description", content: "VitaClinEd is home to GP Atlas (gpatlas), a reference for practising family physicians, general practitioners, trainee GPs and family physicians, and licensing exam candidates alike." },
      { property: "og:title", content: "VitaClinEd | GP Atlas – Vita Clinical Education" },
      { property: "og:description", content: "Clinical references and learning for general practice and family medicine, by Vita Clinical Education." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://vitaclined.com/" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", "@id": "https://vitaclined.com/#organization", name: "Vita Clinical Education", alternateName: ["VitaClinEd", "vitaclined"], url: "https://vitaclined.com/" },
      { "@type": "WebSite", "@id": "https://vitaclined.com/#website", name: "Vita Clinical Education", alternateName: ["VitaClinEd", "GP Atlas", "gpatlas", "GPAtlas"], url: "https://vitaclined.com/", publisher: { "@id": "https://vitaclined.com/#organization" } },
    ] }) }],
  }),
  component: Hub,
});

const ACCENTS = ["#0f2a4a", "#14532d", "#9a3412", "#7e22ce", "#0e7490", "#be123c"];

function Card({ p, i = 0 }: { p: HubProject; i?: number }) {
  const course = courseForTitle(p.title);
  const uid = useUid();
  const { data: sub } = useCourseSubscription(uid, course?.priceId ?? "");
  const subscribed = !!course && isActiveSub(sub);
  const inner = (
    <>
      {p.image_url && <img src={p.image_url} alt="" className="mb-4 h-32 w-full rounded-lg object-cover" />}
      <div className="font-display text-2xl font-bold">{p.title}</div>
      <div className="mt-2 text-sm opacity-80">{p.description}</div>
      {p.coming_soon && <div className="mt-3 inline-block rounded-full border px-3 py-0.5 text-xs uppercase tracking-widest">Coming soon</div>}
      {course && <div className="mt-3 text-lg font-bold">${course.priceAud} AUD / year</div>}
      {course && <div className="mt-2 text-xs opacity-90">Contact: contact@vitaclined.com</div>}
    </>
  );
  const style = { background: `linear-gradient(135deg, ${ACCENTS[i % ACCENTS.length]}, ${ACCENTS[(i + 1) % ACCENTS.length]})` };
  const cls = "block h-full min-h-56 rounded-xl p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5";
  if (course) return <div className={cls + (p.coming_soon ? " opacity-90" : "")} style={style}>{inner}{p.coming_soon ? <div className="mt-3 text-sm">Subscriptions open soon</div> : <div className="mt-4 flex flex-wrap gap-2">{subscribed && p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-white px-4 py-2 text-sm font-bold text-navy">Subscribed – open course</a> : <Link to="/subscribe/$course" params={{ course: course.slug }} className="rounded-md bg-white px-4 py-2 text-sm font-bold text-navy">Subscribe to open</Link>}</div>}</div>;
  if (p.coming_soon || !p.url) return <div className={cls + " opacity-90"} style={style}>{inner}</div>;
  if (p.url.startsWith("/")) return <a href={p.url} className={cls} style={style}>{inner}</a>;
  return <a href={p.url} target="_blank" rel="noopener noreferrer" className={cls} style={style}>{inner}</a>;
}

function Hub() {
  const { data, isLoading } = useHubProjects();
  const list = (data ?? []).filter((p) => !p.hidden);
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-border/70">
          <img src={logoAsset.url} alt="Vita Clinical Education" className="h-32 w-32 object-contain" draggable={false} />
        </div>
        <h1 className="font-display text-5xl font-bold tracking-tight text-navy sm:text-6xl">Vita Clinical Education</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">VitaClinEd — home of GP Atlas (gpatlas), clinical references and learning tools for general practitioners and health professionals.</p>
        <div data-testid="hub-projects" className="mt-10 grid w-full gap-4 sm:grid-cols-2">
          {isLoading && <p className="text-muted-foreground">Loading…</p>}
          {!isLoading && list.length === 0 && <Card p={{ id: "a", title: "GP Atlas", description: "For practising family physicians and general practitioners, trainee GPs and family physicians, and licensing exam candidates alike.", url: "/atlas", image_url: "", coming_soon: false, hidden: false, sort_order: 0 }} />}
          {list.map((p, i) => <Card key={p.id} p={p} i={i} />)}
        </div>
      </main>
      <footer className="p-6 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} Vita Clinical Education · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link></footer>
    </div>
  );
}
