import { Fragment } from "react";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { fetchSheetAsset } from "@/lib/sheetAssets";
import { OwnerToolbar } from "@/components/OwnerToolbar";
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

function Value({ v }: { v: unknown }) {
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === "object") {
      const cols = Object.keys(v[0] as Row);
      return (
        <div className="overflow-x-auto"><table className="w-full border-collapse text-sm">
          <thead><tr>{cols.map((c) => <th key={c} className="border bg-secondary px-2 py-1 text-left capitalize">{c.replace(/([A-Z])/g, " $1")}</th>)}</tr></thead>
          <tbody>{(v as Row[]).map((r, i) => <tr key={i}>{cols.map((c) => <td key={c} className="border px-2 py-1 align-top">{typeof r[c] === "boolean" ? (r[c] ? "⚠ Yes" : "") : String(r[c] ?? "")}</td>)}</tr>)}</tbody>
        </table></div>
      );
    }
    return <ul className="list-disc space-y-0.5 pl-5">{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul>;
  }
  if (v && typeof v === "object") return <dl className="grid grid-cols-[2rem_minmax(0,1fr)] gap-1">{Object.entries(v as Row).map(([k, x]) => <Fragment key={k}><dt className="font-bold text-primary">{k}</dt><dd>{String(x)}</dd></Fragment>)}</dl>;
  return <p>{String(v ?? "")}</p>;
}

function EmergencySheet() {
  const s = Route.useLoaderData();
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <Link to="/emergencies" className="text-sm text-muted-foreground hover:underline">← Emergencies in Primary Care</Link>
      <h1 className="mt-2 font-display text-3xl font-bold">{s.id} · {s.title}</h1>
      <p className="text-sm text-muted-foreground">{s.category}{s.review ? ` · ${s.review}` : ""}</p>
      {!empty(s["initialNotification"]) && <p className="mt-3 rounded-md border-l-4 border-destructive bg-destructive/10 p-3 italic">{String(s["initialNotification"])}</p>}
      <p className="mt-2 font-semibold text-destructive">{String(s["urgency"] ?? "")}</p>
      <section aria-label="Rapid view" className="mt-4 grid gap-3 md:grid-cols-3">
        {([["first30Seconds", "First 30 seconds"], ["first5Minutes", "First 5 minutes"], ["teamDelegation", "Team roles"]] as const).filter(([k]) => !empty(s[k])).map(([k, t]) => (
          <div key={k} className="tab-1 rounded-md p-3 text-sm"><h2 className="tab-head mb-1 font-bold">{t}</h2><Value v={s[k]} /></div>
        ))}
      </section>
      {Array.isArray(s["similarPresentations"]) && <p className="mt-3 text-sm"><b>Similar presentations:</b> {(s["similarPresentations"] as string[]).join(" · ")}</p>}
      {TITLES.map(([k, t]) => empty(s[k]) ? null : (
        <section key={k} className={`mt-3 rounded-md border bg-card p-3 sm:p-4 ${k === "references" ? "text-[11px] text-muted-foreground" : "text-sm"}`}>
          <h2 className={`mb-2 font-bold ${k === "criticalErrors" ? "text-destructive" : "text-primary"} ${k === "references" ? "text-sm" : "text-lg"}`}>{t}</h2>
          <Value v={s[k]} />
        </section>
      ))}
      <OwnerToolbar kind="guide" id={`emergency-${s.id}`} source={s} />
    </main>
  );
}
