import { ContentListItem } from "@/components/ContentListItem";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EcgChapterLinks } from "@/components/EcgChapterLinks";
import { ecgTopics } from "@/lib/ecgTopics";

export const Route = createFileRoute("/ecg/")({
  head: () => ({ meta: [
    { title: "ECG chapters – GP Atlas | Vita Clinical Education" },
    { name: "description", content: "Six emergency ECG chapters, twelve core rhythm chapters and the ECG interpretation syllabus, with schematic heart-pathway strips." },
    { property: "og:title", content: "ECG chapters – GP Atlas" },
    { property: "og:description", content: "Emergency recognition, rhythm interpretation, clinical pitfalls and follow-up." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: EcgIndex,
});

function EcgIndex() {
  return <main className="mx-auto max-w-5xl px-4 py-6">
    <Link to="/book" className="text-sm text-primary underline">← Contents</Link>
    <h1 className="mt-3 font-display text-3xl font-bold">ECG chapters</h1>
    <p className="mt-3 text-muted-foreground">Six emergency chapters and twelve core rhythm chapters, using the same schematic ECG strips as the heart pathways. First-degree block and Mobitz I share one chapter; existing syllabus numbers remain unchanged.</p>
    <p className="mt-3 rounded-lg border-l-4 border-destructive bg-card p-3 text-sm">Teaching illustrations are not calibrated diagnostic recordings. Confirm findings on a properly recorded 12-lead ECG. Treat the patient and never delay emergency care.</p>
    <EcgChapterLinks />
    <h2 className="mt-8 text-xl font-bold">ECG interpretation syllabus</h2>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">{ecgTopics.filter((t) => t.seq != null).map((t) => <ContentListItem key={t.slug} kind="guide" id={`ecg-${t.slug}`}><Link key={t.slug} to="/ecg/$slug" params={{ slug: t.slug }} className="rounded border p-3 text-primary">S{t.seq} · {t.t}</Link></ContentListItem>)}</div>
  </main>;
}