import { BackToChapter } from "@/components/BackToChapter";
import { Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { fetchSheetAsset } from "@/lib/sheetAssets";
import { OwnerToolbar } from "@/components/OwnerToolbar";
import { EcgStrip } from "@/components/Ecg";
import { EMERGENCY_ECGS } from "@/lib/ecgLinks";
import { ecgChapters } from "@/lib/ecgTopics";
import { SheetLoadError } from "@/components/SheetLoadError";

type Row = Record<string, string | boolean>;
type Sheet = Record<string, unknown> & { id: string; title: string; category: string; review?: string };

export const Route = createFileRoute("/emergency/$id")({
  loader: async ({ params }) => {
    if (!/^EMG-\d{3}$/.test(params.id)) throw notFound();
    try { return await fetchSheetAsset<Sheet>(`/emergency/${params.id}.json`); } catch (e) { if (e instanceof Error && /\(404\)/.test(e.message)) throw notFound(); throw e; }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.id} ${loaderData.title} – GP Atlas Emergencies` : "Emergency sheet – GP Atlas" },
      { name: "description", content: loaderData ? `Primary care emergency sheet: ${loaderData.title}.` : "Primary care emergency sheet." },
      { property: "og:title", content: loaderData ? `${loaderData.id} ${loaderData.title}` : "Emergency sheet" },
      { property: "og:description", content: "Rapid view, primary survey, management, medicines and handover." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: (props: ErrorComponentProps) => <SheetLoadError {...props} back={{ to: "/emergencies", label: "Back to Emergencies" }} />,
  notFoundComponent: () => <p className="p-6">This emergency sheet has not been written yet. <Link to="/emergencies" className="underline">Back to Emergencies</Link></p>,
  component: EmergencySheet,
});

const empty = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0) || (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0);

const TITLES: [string, string][] = [
  ["primarySurvey", "Primary survey – DRSABCD / ABCDE"], ["discriminatingQuestions", "Discriminating questions"], ["focusedHistory", "Focused history – SOCRATES, AMPLE, systems review"],
  ["examination", "Focused examination"], ["investigations", "Bedside tests & interpretation (never delay stabilisation or transfer)"], ["differentials", "Differential diagnoses"],
  ["management", "Stepwise management & escalation"], ["medications", "Emergency medicines (generic names)"], ["procedures", "Equipment & procedures"],
  ["specialPopulations", "Special populations"], ["reassessment", "Reassessment & deterioration triggers"], ["disposition", "Disposition & transfer"],
  ["isbar", "ISBAR handover"], ["documentation", "Documentation, capacity & consent"], ["safetyNetting", "Safety-netting & follow-up"],
  ["criticalErrors", "Critical errors"], ["checklist", "Checklist"], ["references", "References"],
];

/** Turns a web address inside a line (a dated source) into a link that opens in a new tab. */
function Linked({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s)]+)/).map((t, i) => i % 2 ? <a key={i} href={t} target="_blank" rel="noopener noreferrer" className="break-all underline">{t}</a> : t)}</>;
}

function Value({ v }: { v: unknown }) {
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === "object") {
      const cols = [...new Set((v as Row[]).flatMap(r => Object.keys(r)))];
      return (
        <div className="overflow-x-auto"><table className="w-full min-w-[420px] border-collapse break-words text-sm">
          <thead><tr>{cols.map((c) => <th key={c} className="border bg-secondary px-2 py-1 text-left capitalize">{c.replace(/([A-Z])/g, " $1")}</th>)}</tr></thead>
          <tbody>{(v as Row[]).map((r, i) => <tr key={i}>{cols.map((c) => <td key={c} className="border px-2 py-2 align-top">{typeof r[c] === "boolean" ? (r[c] ? "⚠ Yes" : "") : String(r[c] ?? "")}</td>)}</tr>)}</tbody>
        </table></div>
      );
    }
    return <ul className="list-disc space-y-0.5 pl-5">{v.map((x, i) => <li key={i}><Linked text={String(x)} /></li>)}</ul>;
  }
  if (v && typeof v === "object") return <dl className="grid grid-cols-[2rem_minmax(0,1fr)] gap-1">{Object.entries(v as Row).map(([k, x]) => <Fragment key={k}><dt className="font-bold text-primary">{k}</dt><dd>{String(x)}</dd></Fragment>)}</dl>;
  return <p>{String(v ?? "")}</p>;
}

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Colours doses, emergency numbers/urgent words and the sheet's own medicines inside an action step. */
function Kw({ text, drugs }: { text: string; drugs: string[] }) {
  const parts = [String.raw`\d+(?:[.,]\d+)?(?:\s?(?:–|-|to)\s?\d+(?:[.,]\d+)?)?\s?(?:mg|micrograms?|mcg|g|mL|L\/min|L|J|units?|mmol|%|puffs?|seconds?|minutes?)(?:\/kg)?\b`, String.raw`\b000\b|\b(?:CPR|AED|immediately|urgent(?:ly)?|call)\b`];
  if (drugs.length) parts.push(String.raw`\b(?:${drugs.map(esc).join("|")})\b`);
  const re = new RegExp(`(${parts.join("|")})`, "gi");
  const dose = /\d/; const urgent = /^(000|cpr|aed|immediately|urgent|urgently|call)$/i;
  return <>{text.split(re).map((t, i) => i % 2 === 0 ? t : <b key={i} className={dose.test(t) && !/^000$/.test(t) ? "text-[var(--sec-blue)]" : urgent.test(t) ? "text-[var(--sec-red)]" : "text-[var(--sec-green)]"}>{t}</b>)}</>;
}

function EmergencySheet() {
  const s = Route.useLoaderData();
  const meds = (Array.isArray(s["medications"]) ? s["medications"] : []).filter((m): m is Row => !!m && typeof m === "object");
  const drugNames = meds.map((m) => String(m["drug"] ?? "")).filter(Boolean);
  const { data: index = [] } = useQuery({queryKey:["emergency-index"], queryFn: async () => {const r = await fetch("/emergency/index.json"); if (!r.ok) throw new Error("Emergency index unavailable"); return (await r.json()) as {id:string;title:string;category:string;written:boolean}[];}});
  const sameCategory = index.filter(e => e.written && e.category === s.category);
  const position = sameCategory.findIndex(e => e.id === s.id);
  const previous = position > 0 ? sameCategory[position-1] : undefined;
  const next = position >= 0 ? sameCategory[position+1] : undefined;
  const related = sameCategory.filter(e => e.id !== s.id);
  const visibleSections = TITLES.filter(([k]) => !empty(s[k]));
  const hasRapid = !empty(s["first30Seconds"]) || !empty(s["first5Minutes"]);

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6"><BackToChapter className="no-print mb-2 inline-block rounded-md bg-navy px-3 py-1.5 text-sm font-bold text-primary-foreground" />
      <Link to="/emergencies" className="text-sm text-muted-foreground hover:underline">← Emergencies in Primary Care</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">{s.id} · {s.title}</h1>
      <p className="text-sm text-muted-foreground">{s.category}</p>
      <p className="mt-2 text-sm text-muted-foreground">Clinical review: {s.review || "Not recorded"}{typeof s["reviewDate"] === "string" && s["reviewDate"] ? " · " + s["reviewDate"] : ""}. Educational reference; use current local emergency protocols and clinical judgement.</p>
      <nav aria-label="Emergency sheet navigation" className="no-print mt-3 flex flex-wrap gap-2 text-sm">{previous && <Link to="/emergency/$id" params={{id:previous.id}} className="rounded border p-2 text-primary">← {previous.id}</Link>}<Link to="/emergencies" className="rounded border p-2 font-semibold text-primary">All emergencies</Link>{next && <Link to="/emergency/$id" params={{id:next.id}} className="rounded border p-2 text-primary">{next.id} →</Link>}</nav>
      <nav aria-label="Jump to section" className="no-print mt-3 flex flex-wrap gap-2 text-sm">{hasRapid && <a href="#rapid-actions" className="rounded border border-destructive/40 px-3 py-2 font-bold text-destructive">Rapid actions</a>}{meds.length > 0 && <a href="#key-doses" className="rounded border px-3 py-2 font-semibold text-primary">Medicines</a>}{visibleSections.filter(([k]) => ["primarySurvey","differentials","management","disposition","criticalErrors","references"].includes(k)).map(([k,t]) => <a key={k} href={"#emg-"+k} className="rounded border px-3 py-2 text-primary">{t}</a>)}</nav>
      {!empty(s["initialNotification"]) && <p className="mt-3 rounded-md border-l-4 border-destructive bg-destructive/10 p-3 italic">{String(s["initialNotification"])}</p>}
      <p className="mt-2 font-semibold text-destructive">{String(s["urgency"] ?? "")}</p>
      <section id="rapid-actions" aria-label="Rapid view" className="mt-4 grid scroll-mt-24 gap-0">
        {([["first30Seconds", "⏱ First 30 seconds", "border-[var(--sec-red)] bg-[color-mix(in_oklch,var(--sec-red)_8%,transparent)]", "bg-[var(--sec-red)]"], ["first5Minutes", "⏱ First 5 minutes", "border-[var(--sec-orange)] bg-[color-mix(in_oklch,var(--sec-orange)_9%,transparent)]", "bg-[var(--sec-orange)]"]] as const).filter(([k]) => !empty(s[k])).map(([k, t, box, num], j) => (
          <div key={k}>{j > 0 && <div aria-hidden className="my-1 text-center text-4xl font-bold leading-none text-muted-foreground">↓</div>}<div className={`rounded-lg border-2 p-4 ${box}`}>
            <h2 className="mb-3 text-lg font-extrabold">{t}</h2>
            <ol className="space-y-3">{(Array.isArray(s[k]) ? (s[k] as unknown[]) : [s[k]]).map((x, i) => (
              <li key={i} className="grid grid-cols-[1.8rem_minmax(0,1fr)] gap-2 text-[15px] leading-relaxed"><span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white ${num}`}>{i + 1}</span><span><Kw text={String(x)} drugs={drugNames} /></span></li>
            ))}</ol>
          </div></div>
        ))}
      </section>
      {EMERGENCY_ECGS[s.id] && <section data-testid="emergency-ecgs" aria-label="ECG" className="mt-3 rounded-md border bg-card p-3"><h2 className="mb-2 text-lg font-bold text-primary">ECG</h2><div className="grid gap-3">{EMERGENCY_ECGS[s.id]!.map((k) => <EcgStrip key={k} kind={k} />)}</div>{ecgChapters.filter((c) => c.emergencyId === s.id).map((c) => <Link key={c.slug} to="/ecg/$slug" params={{ slug: c.slug }} className="mt-3 inline-block font-bold text-primary underline">Full ECG chapter: {c.title}</Link>)}</section>}
      {!empty(s["teamDelegation"]) && <section className="mt-3 rounded-md border bg-card p-3 text-sm"><h2 className="mb-1 font-bold text-primary">Team roles</h2><Value v={s["teamDelegation"]} /></section>}
      {meds.length > 0 && <div aria-hidden className="my-1 text-center text-4xl font-bold leading-none text-muted-foreground">↓</div>}
      {meds.length > 0 && <section id="key-doses" aria-label="Key doses" className="mt-3 scroll-mt-24 rounded-lg border-2 border-[var(--sec-green)] bg-[color-mix(in_oklch,var(--sec-green)_7%,transparent)] p-4">
        <h2 className="mb-2 text-lg font-extrabold">💊 Key medicine doses</h2><p className="mb-3 text-sm">Check indication, weight, concentration, route, contraindications and monitoring against the full medicine table and current protocol.</p>
        <ol className="space-y-2 text-sm">{meds.map((m, i) => <li key={i}><b className="text-[var(--sec-green)]">{i + 1}. {String(m["drug"])}</b>{m["indication"] ? <> – {String(m["indication"])}</> : null}<br /><span className="font-semibold">Adult:</span> <Kw text={String(m["adult"] ?? "")} drugs={[]} />{m["child"] ? <><br /><span className="font-semibold">Child:</span> <Kw text={String(m["child"])} drugs={[]} /></> : null}</li>)}</ol>
      </section>}
      {Array.isArray(s["similarPresentations"]) && <p className="mt-3 text-sm"><b>Similar presentations:</b> {(s["similarPresentations"] as string[]).join(" · ")}</p>}
      {visibleSections.map(([k, t], j) => (
        <div key={k}><section id={"emg-"+k} className={`mt-3 scroll-mt-24 rounded-md border bg-card p-3 sm:p-4 ${k === "criticalErrors" ? "border-destructive/50" : ""} ${k === "references" ? "text-sm text-muted-foreground" : "text-sm"}`}>
          <h2 className={`mb-2 font-bold ${k === "criticalErrors" ? "text-destructive" : "text-primary"} ${k === "references" ? "text-sm" : "text-lg"}`}>{k === "references" ? t : `Step ${j + 1} · ${t}`}</h2>
          <Value v={s[k]} />
        </section></div>
      ))}
      {related.length > 0 && <section className="no-print mt-6 rounded-md border bg-card p-4"><h2 className="font-bold text-primary">Related emergencies in {s.category}</h2><ul className="mt-2 grid gap-2 sm:grid-cols-2">{related.map(e => <li key={e.id}><Link to="/emergency/$id" params={{id:e.id}} className="text-sm font-semibold text-primary hover:underline">{e.id} · {e.title}</Link></li>)}</ul></section>}
      <nav aria-label="End of emergency sheet" className="no-print mt-4 flex flex-wrap gap-3 text-sm"><a href="#rapid-actions" className="text-primary underline">Back to rapid actions</a><Link to="/emergencies" className="text-primary underline">Emergency index</Link>{next && <Link to="/emergency/$id" params={{id:next.id}} className="text-primary underline">Next: {next.title}</Link>}</nav>
      <OwnerToolbar kind="guide" id={`emergency-${s.id}`} source={s} />
    </main>
  );
}
