import { ConditionPhoto } from "@/components/ConditionPhoto";
import { BackToChapter } from "@/components/BackToChapter";
import { DiagnosticAccuracy } from "@/components/DiagnosticAccuracy";
import { splitDdx } from "@/lib/ddxTiers";
import { GreenDrugs } from "@/components/GreenDrugs";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { loadCondition, builtConditions, type ConditionSheet } from "@/lib/conditionSheets";
import { findSignImagesFor } from "@/lib/signs";
import { findAllDrugs } from "@/lib/standardTx";
import { useConditionCatalog } from "@/lib/conditionCatalog";
import { useShowConditions } from "@/lib/devPreview";
import { ComingSoon } from "@/components/ComingSoon";


/** Teaching pictures for any classic physical sign named in these findings. */
function SignPics({ texts }: { texts: string[] }) {
  const pics = findSignImagesFor(texts);
  if (!pics.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {pics.map((s) => (
        <figure key={s.src} className="w-44">
          <img src={s.src} alt={s.sign} loading="lazy" width={928} height={720} className="h-24 w-full rounded border object-cover" />
          <figcaption className="text-[10px] leading-tight text-muted-foreground">{s.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

import { OwnerToolbar, Withdrawn } from "@/components/OwnerToolbar";
import { useIsOwner, useOverride, applyJsonOverride } from "@/lib/owner";
export const Route = createFileRoute("/c/$num")({
  loader: async ({ params }) => {
    const n = Number(params.num);
    if (!builtConditions.has(n)) throw notFound();
    return { c: (await loadCondition(n)) ?? null };
  },
  ssr: false, // the sheet is released only to the signed-in owner and editors until Part 5 is public
  head: ({ loaderData }) => {
    const t = loaderData?.c ? `C${loaderData.c.n} ${loaderData.c.title} – GP Reference` : "Condition – GP Reference";
    const d = loaderData?.c?.mc?.definition ?? loaderData?.c?.short.summary ?? "";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
});

function L({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-0.5 pl-5">{items.map((x, i) => <li key={i}><GreenDrugs text={x} /></li>)}</ul>;
}
function Box({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <section className={`sec ${color}`}>
      <div className="sec-h">{title}</div>
      <div className="p-3 text-sm">{children}</div>
    </section>
  );
}
/** MEDCOMPEND-style labelled bullet: "Incidence: …" */
function B({ label, text }: { label: string; text: string }) {
  return <p className="mb-1"><span className="font-semibold">{label}:</span> {text}</p>;
}

const TABS = ["Short Notes", "Detailed Notes", "Questions"] as const;

function Page() {
  const show = useShowConditions();
  const { c } = Route.useLoaderData();
  if (!show || !c) return <ComingSoon part="Part 5 – Conditions by Specialty" />;
  return <ConditionPage base={c} />;
}

function ConditionPage({ base }: { base: ConditionSheet }) {
  const owner = useIsOwner();
  const { data: ov } = useOverride("condition", String(base.n));
  const c = applyJsonOverride(base, ov);
  const conditions = useConditionCatalog();
  const s = c.short, l = c.long, mc = c.mc;
  const [tab, setTab] = useState<(typeof TABS)[number]>("Short Notes");
  const definition = mc?.definition || l.definition || s.summary;
  const riskFactors = mc?.riskFactors ?? [];
  const classification = mc?.classification ?? [];

  if (ov?.deleted && !owner) return <Withdrawn />;
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <OwnerToolbar kind="condition" id={String(base.n)} source={base} />
      <nav className="no-print mb-4 flex flex-wrap gap-2 sm:gap-4">
        <BackToChapter className="underline" />
        {(() => { const condOrder = conditions.map((x) => x.n).sort((a, b) => a - b); const i = condOrder.indexOf(c.n); const prev = condOrder[i - 1], next = condOrder[i + 1]; return (<span className="ml-auto flex gap-2">
          {prev != null && <Link to="/c/$num" params={{ num: String(prev) }} className="rounded border px-3 py-1 font-semibold">‹ Previous</Link>}
          {next != null && <Link to="/c/$num" params={{ num: String(next) }} className="rounded bg-sec-red px-3 py-1 font-semibold text-primary-foreground">Next ›</Link>}
        </span>); })()}
      </nav>

      <header className="sheet-header mb-3">
        <span className="letter">C{c.n}</span>
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">{c.system}</p>
          <h1 className="sheet-title text-3xl">{c.title}</h1>
          
          {(c as any).mergedInto ? <p className="text-sm font-bold">This topic is merged into <Link to="/c/$num" params={{ num: String((c as any).mergedInto) }} className="underline">C{(c as any).mergedInto}</Link>. Use that sheet; this copy is kept only so old links work.</p> : null}
        </div>
      </header>

      <div className="no-print mb-4 flex gap-1 border-b">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-t-md px-4 py-2 font-display text-sm font-bold ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab !== "Questions" && <ConditionPhoto key={c.n} n={c.n} title={c.title} />}

      {/* ---------- SHORT NOTES ---------- */}
      <div className={tab === "Short Notes" ? "" : "hidden print:block"}>
        <section className="sec blue mb-3">
          <div className="sec-h">Definition</div>
          <div className="p-3 text-sm font-medium">{definition}</div>
        </section>

        {(mc?.incidence || mc?.prevalence || mc?.age || mc?.sex || riskFactors.length) ? (
          <section className="sec green mb-3">
            <div className="sec-h">Epidemiology &amp; Risk factors</div>
            <div className="p-3 text-sm">
              {mc?.incidence && <B label="Incidence" text={mc.incidence} />}
              {mc?.prevalence && <B label="Prevalence" text={mc.prevalence} />}
              {mc?.age && <B label="Age" text={mc.age} />}
              {mc?.sex && <B label="Sex predilection" text={mc.sex} />}
              {riskFactors.length > 0 && (<><p className="font-semibold">Risk factors</p><L items={riskFactors} /></>)}
            </div>
          </section>
        ) : (
          <section className="sec green mb-3">
            <div className="sec-h">Epidemiology</div>
            <div className="p-3 text-sm">{l.epidemiology}</div>
          </section>
        )}

        {classification.length > 0 && (
          <section className="sec purple mb-3">
            <div className="sec-h">Classification</div>
            <div className="p-3 text-sm">
              {classification.map((g, i) => (
                <div key={i} className="mb-2">
                  <p className="font-semibold">{g.name}</p>
                  <L items={g.items} />
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          <Box title="Key features" color="blue"><L items={s.keyFeatures} /></Box>
          <Box title="Red flags" color="red"><L items={s.redFlags} /></Box>
          <Box title="Diagnosis" color="purple"><L items={s.diagnosis} /></Box>
          <Box title="First-line management" color="green"><L items={s.firstLine} /></Box>
          <Box title="Refer when" color="orange"><L items={s.refer} /></Box>
          <Box title="Home care" color="teal"><L items={l.management.homeCare} /></Box>
        </div>
      </div>

      {/* ---------- P1-ALIGNED CLINICAL PATHWAY ---------- */}
      {tab === "Detailed Notes" && c.p1Flow?.length ? (
        <section className="mb-4 space-y-2" aria-label="P1-aligned clinical pathway">
          <div className="rounded-md border border-slate-300 bg-slate-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">P1 clinical pathway</p>
            <p className="text-sm text-slate-700">Stepwise assessment, decision-making and management. Adapted for this condition; use local specialist protocols for perioperative decisions.</p>
          </div>
          {c.p1Flow.map((step, i) => (
            <section key={step.step} className="rounded-md border bg-card">
              <div className="flex items-baseline gap-2 border-b bg-secondary/60 px-3 py-2">
                <span className="font-display text-sm font-extrabold text-primary">{step.step}</span>
                <h3 className="text-sm font-bold">{step.title}</h3>
              </div>
              <ul className="list-disc space-y-1 px-4 py-3 pl-8 text-sm">
                {step.items.map((item, j) => <li key={j}><GreenDrugs text={item} /></li>)}
              </ul>
            </section>
          ))}
        </section>
      ) : null}

      {/* ---------- DETAILED NOTES ---------- */}
      <div className={tab === "Detailed Notes" ? "" : "hidden print:block"}>
        {c.openingQuestions?.length ? (
          <div className="mb-3"><Box title="First step – Initial discriminating questions" color="red">
            <table className="grid-t w-full"><thead><tr><th>Patient says</th><th>Ask</th><th>A yes points to</th></tr></thead><tbody>{c.openingQuestions.map((x, i) => <tr key={i}><td>{x.patientSays}</td><td>{x.ask}</td><td>{x.pointsTo}</td></tr>)}</tbody></table>
            {c.closingQuestions?.length ? <p className="mt-2"><b>Closing:</b> {c.closingQuestions.join(" · ")}</p> : null}
          </Box></div>) : null}
        {c.variantDdx?.length ? (
          <div className="mb-3"><Box title="Differentials by variant" color="purple">
            <table className="grid-t w-full"><thead><tr><th>Variant</th><th>Differentials</th><th>Clue</th></tr></thead><tbody>{c.variantDdx.map((x, i) => <tr key={i}><td className="font-semibold">{x.variant}</td><td>{x.ddx}</td><td>{x.clue}</td></tr>)}</tbody></table>
          </Box></div>) : null}
        <div className="grid gap-3 md:grid-cols-2">
          <Box title="1. Definition & epidemiology" color="blue"><p>{l.definition}</p><p className="mt-2">{l.epidemiology}</p></Box>
          <Box title="2. Causes & pathophysiology" color="purple"><L items={l.causes} /><p className="mt-2">{l.pathophysiology}</p></Box>
          <Box title="3. History" color="teal"><L items={l.history} />
            {l.drugSexHistory?.length ? (<>
              <p className="mt-2 font-semibold">Drugs &amp; sexual activity – ask where relevant</p>
              <table className="grid-t w-full"><tbody>{l.drugSexHistory.map((x, i) => <tr key={i}><td className="font-semibold">{x.topic}</td><td>{x.ask}</td></tr>)}</tbody></table>
            </>) : null}
          </Box>
          <Box title="4. Examination" color="teal"><L items={l.examination} /><SignPics texts={l.examination} />{l.examNumbers?.length ? <table className="grid-t mt-2 w-full"><tbody>{l.examNumbers.map((x, i) => <tr key={i}><td className="font-semibold">{x.sign}</td><td className="whitespace-nowrap text-[0.85em]"><DiagnosticAccuracy claim={x} /></td></tr>)}</tbody></table> : null}</Box>
          <Box title="5. Investigations & expected findings" color="orange">
            <table className="grid-t w-full"><tbody>{l.investigations.map((x, i) => <tr key={i}><td className="font-semibold">{x.test}</td><td>{x.finding}</td>{(x.sn || x.sp || x.lr) && <td className="whitespace-nowrap text-[0.85em]"><DiagnosticAccuracy claim={x} /></td>}</tr>)}</tbody></table>
          </Box>
          <Box title="6. Differential diagnosis" color="purple">{(() => { const t = splitDdx(l.differentials); return <>{t.other.length > 0 && <div className="mb-2 rounded-sm border-l-4 border-sec-green pl-2"><b className="text-sec-green">Common / other causes</b><L items={t.other} /></div>}{t.mustNotMiss.length > 0 && <div className="rounded-sm border-l-4 border-sec-red pl-2"><b className="text-sec-red">⚠ Must not miss</b><L items={t.mustNotMiss} /></div>}</>; })()}</Box>
          <Box title="7. Management" color="green">
            <b>Immediate</b><L items={l.management.immediate} />
            <b>Non-drug</b><L items={l.management.nonDrug} />
            <b>Home care & remedies</b><L items={l.management.homeCare} />
            <b>Procedures / surgery</b><L items={l.management.procedures} />
          </Box>
          <Box title="9. Complications" color="red"><L items={l.complications} /></Box>
        </div>
        <div className="mt-3">
          <Box title="8. Drugs – dose, side effects, contraindications, interactions, monitoring" color="green">
            <div className="overflow-x-auto">
              <table className="grid-t w-full">
                <thead><tr><th>Drug</th><th>Dose</th><th>Side effects</th><th>Contraindications</th><th>Interactions</th><th>Monitoring</th></tr></thead>
                <tbody>{l.drugs.map((d, i) => <tr key={i}><td className="font-semibold text-sec-green">{d.drug}</td><td className="font-semibold text-sec-green">{d.dose}</td><td>{d.sideEffects}</td><td>{d.contraindications}</td><td><GreenDrugs text={d.interactions} /></td><td>{d.monitoring}</td></tr>)}</tbody>
              </table>
            </div>
            {findAllDrugs(c.title) ? <p className="mt-2"><b>All drug options:</b> {findAllDrugs(c.title)}</p> : null}
          </Box>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Box title="10. Referral" color="orange"><L items={l.referral} /></Box>
          <Box title="11. Follow-up & safety-netting" color="blue"><L items={l.followUp} /></Box>
          <Box title="12. Patient education" color="teal"><L items={l.patientEducation} /></Box>
          <Box title="References" color="red"><L items={l.references} /></Box>
        </div>
      </div>

      {/* ---------- QUESTIONS ---------- */}
      <div className={tab === "Questions" ? "" : "hidden print:block"}>
        {(c.questions ?? []).length ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Practice questions · Clinical review pending</p>
            {c.questions!.map((q, i) => (
              <ConditionQuestion key={c.n + "-" + i} item={q} number={i + 1} />
            ))}
          </div>
        ) : (
          <section className="sec teal">
            <div className="sec-h">Questions</div>
            <div className="p-3 text-sm text-muted-foreground">No questions written for this condition yet.</div>
          </section>
        )}
      </div>
    </main>
  );
}

// Older sheets may store the answer as a letter or prefix each option with a letter.
function answerIndex(options: string[], answer: string) {
  const normalise = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const unlabel = (s: string) => normalise(s).replace(/^\(?[a-z][).:]\s+/, "");
  const exact = options.findIndex(o => normalise(o) === normalise(answer));
  if (exact >= 0) return exact;
  const matches = options.map((o, i) => unlabel(o) === unlabel(answer) ? i : -1).filter(i => i >= 0);
  if (matches.length === 1) return matches[0] ?? -1;
  const letter = normalise(answer).match(/^(?:option )?\(?([a-z])[).:]?$/);
  const index = letter?.[1] ? letter[1].charCodeAt(0) - 97 : -1;
  return index < options.length ? index : -1;
}

function ConditionQuestion({ item, number }: { item: NonNullable<ConditionSheet["questions"]>[number]; number: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const correct = answerIndex(item.options, item.answer);
  const done = pick !== null;
  return (
    <section className="sec teal">
      <div className="sec-h">Question {number}</div>
      <div className="p-3 text-sm">
        <p className="font-semibold">{item.q}</p>
        <div className="mt-3 grid gap-2 print:hidden" role="group" aria-label={"Question " + number}>
          {item.options.map((option, index) => {
            const right = done && index === correct;
            const wrong = correct >= 0 && pick === index && !right;
            return (
              <button key={index} type="button" aria-pressed={pick === index}
                aria-disabled={done} onClick={() => { if (!done) setPick(index); }}
                className={"flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 " +
                  (right ? "bg-green-100 border-green-700 text-green-950" :
                    wrong ? "bg-red-100 border-red-700 text-red-950" :
                    done ? "border-border" : "border-border hover:bg-muted cursor-pointer")}>
                <span>{option}</span>
                {right && <strong className="shrink-0">✓ Correct</strong>}
                {wrong && <strong className="shrink-0">✕ Incorrect</strong>}
              </button>
            );
          })}
        </div>
        <ul className="hidden print:block list-disc pl-5">{item.options.map((o, i) => <li key={i}>{o}</li>)}</ul>
        <div role="status" aria-live="polite" className="print:hidden">
          {done && <p className="mt-3 font-semibold">{correct < 0 ? "Review the answer below." : pick === correct ? "Correct." : "Incorrect. Correct answer — " + item.answer}</p>}
        </div>
        <div className={done ? "mt-2" : "hidden print:block"}>
          <p className={correct < 0 ? "" : "hidden print:block"}><b>Answer</b> {item.answer}</p>
          <p>{item.explanation}</p>
          <button className="mt-2 rounded border px-3 py-1 font-semibold print:hidden" type="button" onClick={() => setPick(null)}>Try again</button>
        </div>
      </div>
    </section>
  );
}
