import { createFileRoute, Link } from "@tanstack/react-router";
import logoAsset from "@/assets/sea-green-vce-emblem.png.asset.json";
import { useHubProjects, type HubProject } from "@/lib/hubProjects";
import { Foreword } from "@/components/Foreword";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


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
  const inner = (
    <>
      {p.image_url && <img src={p.image_url} alt="" className="mb-4 h-32 w-full rounded-lg object-cover" />}
      <div className="font-display text-2xl font-bold">{p.title}</div>
      <div className="mt-2 text-sm opacity-80">{p.description}</div>
      {p.coming_soon && <div className="mt-3 inline-block rounded-full border px-3 py-0.5 text-xs uppercase tracking-widest">Coming soon</div>}
    </>
  );
  const atlas = p.title === "GP Atlas";
  const style = atlas
    ? { background: "radial-gradient(circle at 85% 10%, rgba(255,255,255,0.22), transparent 45%), linear-gradient(135deg, #065f46, #0f766e)" }
    : { background: `linear-gradient(135deg, ${ACCENTS[i % ACCENTS.length]}, ${ACCENTS[(i + 1) % ACCENTS.length]})` };
  const cls = "block h-full min-h-56 rounded-xl p-8 text-left text-primary-foreground shadow-lg transition hover:-translate-y-0.5" + (atlas ? " ring-1 ring-emerald-300/40 hover:shadow-xl hover:brightness-110" : "");
  if (!p.url) return <div className={cls + " opacity-90"} style={style}>{inner}</div>;
  if (p.url.startsWith("/")) return <a href={p.url} className={cls} style={style}>{inner}</a>;
  return <a href={p.url} target="_blank" rel="noopener noreferrer" className={cls} style={style}>{inner}</a>;
}

const ATLAS: HubProject = { id: "a", title: "GP Atlas", description: "For practising family physicians and general practitioners, trainee GPs and family physicians, and licensing exam candidates alike.", url: "/atlas", image_url: "", coming_soon: false, hidden: false, sort_order: 0 };
const EXAMS = ["AMC (CAT, Clinical)", "GMC PLAB / UKMLA", "RACGP (AKT, KFP, CCE)", "ACRRM (StAMPS, CBD)", "RCGP (AKT, SCA)", "RNZCGP", "HKCGP", "AFMP", "PESCI"];

function Hub() {
  const { data, isLoading } = useHubProjects();
  const list = (data ?? []).filter((p) => !p.hidden);
  const courses = list.filter((p) => /course|primer/i.test(p.title));
  const gp = list.filter((p) => !courses.includes(p));
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-6 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-border/70">
          <img src={logoAsset.url} alt="Vita Clinical Education" width={96} height={96} style={{ width: "12mm", height: "12mm" }} className="shrink-0 object-contain" draggable={false} />
        </div>
        <h1 className="font-display text-5xl font-bold tracking-tight text-navy sm:text-6xl">Vita Clinical Education</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">VitaClinEd — home of GP Atlas (gpatlas), clinical references and learning tools for general practitioners and health professionals.</p>
        <Tabs defaultValue="home" className="mt-8 w-full">
          <TabsList aria-label="Front page sections"><TabsTrigger value="home">Home</TabsTrigger><TabsTrigger value="foreword">Foreword</TabsTrigger></TabsList>
          <TabsContent value="foreword" className="mt-6"><Foreword /></TabsContent>
          <TabsContent value="home">
        <div data-testid="hub-projects" className="mt-6 w-full space-y-10 text-left">
          {isLoading && <p className="text-center text-muted-foreground">Loading…</p>}
          {!isLoading && (<>
            <section aria-labelledby="plate-gp">
              <h2 id="plate-gp" className="font-display text-2xl font-bold text-navy">1. Practising General Practitioners &amp; Family Physicians, Trainees and Medical Students</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{(gp.length ? gp : [ATLAS]).map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
            </section>
            <section aria-labelledby="plate-exams">
              <h2 id="plate-exams" className="font-display text-2xl font-bold text-navy">2. Licensing, Membership, Fellowship and Certification exams</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Card i={1} p={{ id: "exams", title: "Exam Studio", description: EXAMS.join(" · "), url: "/exam-studio", image_url: "", coming_soon: false, hidden: false, sort_order: 0 }} />
              </div>
            </section>
            <section id="courses" aria-labelledby="plate-courses">
              <h2 id="plate-courses" className="font-display text-2xl font-bold text-navy">3. Courses for upskilling</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{courses.map((p, i) => <Card key={p.id} p={p} i={i + 2} />)}</div>
            </section>
          </>)}
        </div>
          </TabsContent>
        </Tabs>
      </main>
      <footer className="p-6 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} Vita Clinical Education · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link></footer>
    </div>
  );
}
