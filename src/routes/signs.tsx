import { createFileRoute, Link } from "@tanstack/react-router";
import { SIGN_IMAGES } from "@/lib/signs";

export const Route = createFileRoute("/signs")({
  head: () => {
    const t = "Physical Signs Atlas – GP Reference";
    const d = "Illustrative teaching pictures of classic physical signs — splinter haemorrhages, Osler nodes, Janeway lesions, clubbing, pallor, icterus, acanthosis nigricans and more — with what each one points to.";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
});

function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <nav className="no-print mb-4 flex gap-4">
        <Link to="/book" className="underline">← Back to book</Link>
        <button onClick={() => window.print()} className="ml-auto rounded bg-sec-red px-3 py-1 font-semibold text-primary-foreground">Print / Save PDF</button>
      </nav>

      <header className="sheet-header mb-4">
        <span className="letter">👁</span>
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">Clinical skills · Physical examination</p>
          <h1 className="sheet-title text-3xl">Physical Signs Atlas</h1>
          <p className="text-sm text-muted-foreground">
            Illustrative teaching pictures (AI-generated, not patient photographs). Each appears automatically beside a matching
            exam finding on the presentation and condition pages.
          </p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SIGN_IMAGES.map((s) => (
          <figure key={s.src} className="sec teal">
            <img src={s.src} alt={s.sign} loading="lazy" width={928} height={720} className="h-48 w-full rounded-md object-cover" />
            <figcaption className="p-3 text-sm">
              <span className="font-semibold">{s.sign}</span>
              <span className="block text-muted-foreground">{s.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
