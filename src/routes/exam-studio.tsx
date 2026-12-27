import { CHAT_GUIDES } from "@/lib/chatGuides";
import { KfpQuestions } from "@/components/KfpQuestions";
import { ExamPictureSpace } from "@/components/studio/ExamPictureSpace";
import { missingPictureId } from "@/lib/examPictureNeed";
import { EducationNotice } from "@/components/EducationNotice";
import { ExamResources } from "@/components/ExamResources";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { StationWorkstation } from "@/components/StationWorkstation";
import { KfpPractice } from "@/components/studio/KfpPractice";
import { ExamLock } from "@/components/ExamLock";
import { ExamItemEditor } from "@/components/studio/ExamItemEditor";
import { OriginalStation } from "@/components/studio/OriginalStation";
import { CcfpPractice } from "@/components/studio/CcfpPractice";
import { OptionButton } from "@/components/studio/OptionButton";
import { readProgress, recordAttempt, toggleBookmark, scoreEmq , adaptiveLevel, adaptiveOrder } from "@/lib/examPractice";
import { QUESTION_TASKS, matchesTask } from "@/lib/questionTasks";
import { EXAM_BANKS, bankById, curated, bankMembership, banksForFormat } from "@/lib/examBanks";
import { DIFFICULTY_TARGET_NOTE } from "@/lib/examProfiles";
import { FORMATS, LEVELS, TARGETS, EXAMS_WORLDWIDE, loadStudioIndex, loadFormat, asList, asNums, text, scoreKfpPick, type Format, type Item, type StudioIndex } from "@/lib/examStudio";

export const Route = createFileRoute("/exam-studio")({
  head: () => ({
    meta: [
      { title: "Exam Studio – MCQ, EMQ, KFP, StAMPS, CCE & OSCE | GP Atlas" },
      { name: "description", content: "Part 3 Exam Studio: postgraduate family-medicine exam practice in MCQ, EMQ, KFP, StAMPS, CCE and OSCE formats with difficulty levels." },
      { property: "og:title", content: "Exam Studio | GP Atlas" },
      { property: "og:description", content: "Practice MCQ, EMQ, KFP, StAMPS, CCE and OSCE cases for postgraduate GP exams worldwide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { fmt?: string; exam?: string; q?: string; task?: string; topic?: string; level?: string; only?: string; page?: number } => {
    const fields = Object.fromEntries(["fmt", "exam", "q", "task", "topic", "level", "only"].flatMap((key) => typeof s[key] === "string" ? [[key, s[key]]] : []));
    return { ...fields, ...(Number.isFinite(Number(s["page"])) ? { page: Math.max(0, Math.floor(Number(s["page"]))) } : {}) };
  },
  component: () => <ExamLock><Studio /></ExamLock>,
});

/** Some generated items stored their writing brief as the topic; readers see only the topic words. */
const topicLabel = (t: string) => { const m = /^this exam topic \([^)]*\):\s*(.*?)(?:\.\s*style:.*)?$/i.exec(t); const label = (m?.[1] ?? t).trim(); return label.charAt(0).toUpperCase() + label.slice(1); };
const NEUTRAL_PICTURE = "Picture for this question";
const PAGE = 20;
const FMT_ICON: Record<string, string> = { mcq: "✅", emq: "🧩", kfp: "🔑", stamps: "🚑", cce: "🩺", osce: "👩‍⚕️", soo: "🍁", samp: "🍁", cbd: "🗂️", pesci: "🎙️" };
const TAB_GROUPS = [
  { label: "Written", ids: ["mcq", "emq", "kfp", "samp"] },
  { label: "Clinical stations", ids: ["cce", "osce", "stamps", "soo"] },
  { label: "Case discussions and interviews", ids: ["cbd", "pesci"] },
];
const FMT_FULL: Record<string, string> = { mcq: "Multiple choice questions", emq: "Extended matching questions", kfp: "Key feature problems", stamps: "Structured assessment using multiple patient scenarios", cce: "Clinical competency examination", osce: "Objective structured clinical examination" };
const CASE_ANSWER = ["examiner_essentials", "model_answer", "model_answer_brief", "answer_explanation", "examiner_rubric", "examiner_checklist", "scoring_guidance", "critical_errors", "critical_error"];

function Studio() {
  const [idx, setIdx] = useState<StudioIndex | null>(null);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const fmt: Format = FORMATS.some((f) => f.id === search.fmt) ? search.fmt as Format : "mcq";
  const [items, setItems] = useState<Item[] | null>(null);
  const [loadedFormat, setLoadedFormat] = useState<Format | null>(null);
  const level = search.level ?? "all", q = search.q ?? "", qtype = search.task ?? "all", topic = search.topic ?? "all", only = search.only ?? "all";
  const update = (patch: Partial<typeof search>) => { void navigate({ search: (prev) => ({ ...prev, ...patch, page: 0 }) }); };
  const examChoices = banksForFormat(fmt);
  const bankId = examChoices.some((c) => c.bank.id === search.exam) ? search.exam! : "all";
  const bank = bankId === "all" ? undefined : bankById(bankId);
  const setFmt = (next: Format) => update({ fmt: next, exam: banksForFormat(next).some((c) => c.bank.id === bankId) ? bankId : "all", topic: "all", task: "all" });
  const setBankId = (next: string) => {
    const selected = bankById(next);
    update({ exam: next, fmt: selected && !selected.formats.includes(fmt) ? selected.formats[0] ?? "mcq" : fmt, topic: "all", task: "all" });
  };
  const topicOf = (i: Item) => String(i["topic"] ?? "").trim().toLowerCase();
  const bankItems = useMemo(() => (bank ? curated(bank, fmt, items ?? []) : items ?? []), [items, bank, fmt]);
  const topics = useMemo(() => [...new Set(bankItems.map(topicOf).filter((t) => t && !t.includes("all themes")))].sort(), [bankItems]);
  const taskCounts = useMemo(() => Object.fromEntries(QUESTION_TASKS.map(([id]) => [id, bankItems.filter((i) => matchesTask(i, id)).length])), [bankItems]);
  const [prog, setProg] = useState<ReturnType<typeof readProgress> | null>(null);
  useEffect(() => setProg(readProgress()), [items, only]);
  const setPage = (next: number) => { void navigate({ search: (prev) => ({ ...prev, page: next }) }); };
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { loadStudioIndex().then(setIdx).catch(() => setError("Could not load the Exam Studio index.")); }, []);
  useEffect(() => {
    if (!idx) return; setItems(null); setError(null);
    let cancelled = false;
    loadFormat(fmt, idx.formats[fmt].chunks).then((next) => { if (!cancelled) { setItems(next); setLoadedFormat(fmt); } }).catch(() => { if (!cancelled) setError("Could not load these questions."); });
    return () => { cancelled = true; };
  }, [idx, fmt]);
  const shown = useMemo(() => bankItems.filter((i) => (level === "all" || i.level === level)
    && matchesTask(i, qtype)
    && (topic === "all" || topicOf(i) === topic)
    && (only === "all" || (only === "wrong" ? (prog?.attempts[i.sid]?.score ?? 1) < 1 : only === "bookmarked" ? prog?.bookmarks.includes(i.sid) : !prog?.attempts[i.sid]))
    && (!q || JSON.stringify(i).toLowerCase().includes(q.toLowerCase()))), [bankItems, level, q, qtype, topic, only, prog]);
  const adaptive = level === "all" && (only === "all" || only === "new") && (fmt === "mcq" || fmt === "kfp" || fmt === "emq");
  const adaptiveNow = useMemo(() => adaptiveLevel(Object.values(prog?.attempts ?? {}).filter((a) => a.format === fmt)), [prog, fmt]);
  const ordered = useMemo(() => (adaptive ? adaptiveOrder(shown, adaptiveNow, (sid) => !!prog?.attempts[sid]) : shown), [adaptive, shown, adaptiveNow, prog]);
  const ccfpPractice = bank?.id === "ccfp" && (fmt === "cce" || fmt === "kfp");
  const stationFormat = fmt === "cce" || fmt === "osce" || fmt === "stamps";
  const pageSize = stationFormat ? 1 : PAGE;
  const page = Math.min(search.page ?? 0, Math.max(0, Math.ceil(shown.length / pageSize) - 1));
  const pageItems = loadedFormat === fmt ? ordered.slice(page * pageSize, page * pageSize + pageSize) : [];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <section className="studio-panel overflow-hidden rounded-xl p-4 shadow sm:p-5">
        <div className="flex items-center justify-between gap-3"><p className="font-display text-[0.7rem] font-bold uppercase tracking-[0.3em] opacity-80">Part 3 · GP Atlas</p><Link to="/book" className="studio-chip rounded-full px-3 py-1 text-xs">Contents</Link></div>
        <h1 className="mt-1 font-display text-3xl font-bold">Exam Studio</h1>
        <p className="mt-1 max-w-2xl text-sm opacity-90">Fellowship, licensing and certification practice, marked with explanations.</p>
        <nav aria-label="Exam Studio tools" className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link to="/exam-studio/mock" className="studio-btn rounded-full px-3 py-1.5 font-semibold">⏱ Timed mock exams</Link>
          <Link to="/exam-studio/progress" className="studio-chip rounded-full px-3 py-1.5 font-semibold">📈 My progress</Link>
          <Link to="/guide/$slug" params={{ slug: "exam-masterclass" }} className="studio-chip rounded-full px-3 py-1.5 font-semibold">🎓 Masterclass</Link>
          <Link to="/guide/$slug" params={{ slug: "cbd-marking-guide" }} className="studio-chip rounded-full px-3 py-1.5 font-semibold">📋 CBD marking guide</Link>
        </nav>
      </section>
      <EducationNotice />
      {error && <p role="alert" className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {!idx && !error && <p className="mt-6 text-muted-foreground">Loading Exam Studio…</p>}
      {idx && <section aria-label="Banks by exam" className="mt-4 rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-1 font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">Exam</h2>
          <button onClick={() => { setBankId("all"); }} aria-pressed={bankId === "all"} className={`rounded-full border px-3 py-1 text-sm ${bankId === "all" ? "bg-primary text-primary-foreground" : ""}`}>All exams</button>
          {EXAM_BANKS.map((b) => <button key={b.id} onClick={() => { setBankId(b.id); }} aria-pressed={bankId === b.id} className={`rounded-full border px-3 py-1 text-sm ${bankId === b.id ? "bg-primary text-primary-foreground" : ""}`}>{b.name}</button>)}
        </div>
        {bank && <details className="mt-3 rounded-md border p-3 text-sm"><summary className="cursor-pointer font-semibold">Exam blueprint and details: {bank.name}</summary><div className="mt-2"><p><b>{bank.name}</b> · {bank.country} · {bank.format} · {bank.standard}</p><div className="mt-2 flex flex-wrap items-center gap-2"><b>Exam parts:</b>{(bank.parts ?? []).map((pt) => <button key={pt.label} onClick={() => { setFmt(pt.format); }} className={`rounded-md border-2 px-3 py-1 font-semibold ${pt.clinical ? "border-sec-red text-sec-red" : "border-sec-blue text-sec-blue"} ${fmt === pt.format ? "bg-secondary" : ""}`}>{pt.label}{pt.clinical ? " (clinical)" : ""}</button>)}{bank.level && <span className="text-xs text-muted-foreground">{bank.level === "entry" ? "Entry level" : "Postgraduate – harder"}</span>}</div><p className="mt-1"><b>Focus:</b> {bank.focus.join(" · ")}</p>{bank.id === "ccfp" && <div className="mt-3 flex flex-wrap gap-2" aria-label="CCFP practice parts"><button onClick={() => setFmt("cce")} className="rounded-md border-2 border-sec-green px-4 py-2 font-semibold text-sec-green">SOO practice</button><button onClick={() => setFmt("kfp")} className="rounded-md border-2 border-sec-green px-4 py-2 font-semibold text-sec-green">SAMP practice</button></div>}<ul className="mt-1 list-disc pl-5">{bank.recommendations.map((r) => <li key={r}>{r}</li>)}</ul><Link to="/guide/$slug" params={{ slug: `exam-guide-${bank.id}` }} className="mt-2 inline-block font-semibold text-primary underline">📖 {bank.name} guide: format, questions and stations, marking domains, tested topics →</Link><ul className="mt-3 space-y-2">{(bank.parts ?? []).map((pt) => <li key={pt.profile.id} className="rounded-md border p-2"><b>{pt.label}</b> <span className={`ml-1 rounded px-2 py-0.5 text-xs font-semibold ${pt.profile.status === "official" ? "bg-secondary" : "bg-red-100 text-red-800"}`}>{pt.profile.status === "official" ? "Official exam part" : "Practice format, not used by this exam"}</span><p className="mt-1">{pt.profile.structure}</p>{pt.profile.practiceNote && <p className="mt-1 font-semibold">{pt.profile.practiceNote}</p>}<p className="mt-1 text-xs text-muted-foreground">Standard: {pt.profile.standard}. Source: <a href={pt.profile.sourceUrl} target="_blank" rel="noreferrer" className="underline">{pt.profile.sourceTitle}</a>{pt.profile.verified ? `, read ${pt.profile.checked}` : " (figures not re-checked against this source; no official timing is shown)"}{pt.profile.effective ? `, in effect from ${pt.profile.effective}` : ""}. {pt.profile.scoringNote}</p></li>)}</ul>{items && !ccfpPractice && <p className="mt-2 text-xs">Curated list in this format: <b>{bankItems.length.toLocaleString()}</b> questions — <b>{bankItems.filter((i) => bankMembership(bank, fmt, i) === "exam").length.toLocaleString()}</b> written for {bank.name} and <b>{bankItems.filter((i) => bankMembership(bank, fmt, i) === "shared").length.toLocaleString()}</b> general questions that do not rely on another country's rules ({LEVELS.map((l) => `${l} ${bankItems.filter((i) => i.level === l).length.toLocaleString()}`).join(" · ")}). {bank.level === "entry" ? "Entry exam: moderate and difficult questions only." : "Postgraduate exam: some moderate, mostly difficult and very difficult."} General questions have not been checked against {bank.country} guidance. Every question stays available under All exams.</p>}</div></details>}
        <section aria-label="Exam guides" className="mt-4 rounded border p-3">
          <h2 className="font-display text-lg font-bold text-sec-green">Exam guides and question-bank design</h2>
          <p className="mt-2 text-sm">{EXAMS_WORLDWIDE}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{CHAT_GUIDES.filter(g => g.group === "Exam Preparation" && !g.hidden && !g.partOf).map(g => <li key={g.slug}><Link to="/guide/$slug" params={{slug: g.slug}} className="block rounded border p-3 font-semibold text-sec-green">{g.title}</Link></li>)}</ul>
          <Link to="/exam/$slug" params={{slug: "amc-physical-exam-cards"}} className="mt-3 inline-block font-semibold text-sec-green underline">AMC Physical Examination – Short Cards</Link>
        </section>
      </section>}
      <ExamResources />
      {idx && (<>
        <h2 className="studio-title mt-6 font-display text-lg font-bold">Choose a format</h2>
        <div className="mt-2 space-y-2" role="tablist" aria-label="Exam practice tabs">
          {TAB_GROUPS.map((g) => <div key={g.label} role="presentation" className="grid gap-2 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{g.label}</p>
            <div role="presentation" className="flex flex-wrap gap-2">{g.ids.map((id) => {
              const tile = (on: boolean) => `min-w-[7.5rem] rounded-lg border px-3 py-2 text-left transition-colors ${on ? "studio-panel border-transparent shadow" : "bg-card hover:border-sec-green"}`;
              const inner = (label: string, full: string, count: string) => <><span className="block font-display font-bold leading-tight"><span aria-hidden className="mr-1">{FMT_ICON[id] ?? "📝"}</span>{label}</span><span className="block text-[0.7rem] leading-tight opacity-80">{count}</span><span className="sr-only">{full}</span></>;
              if (id === "cbd") return <Link key={id} to="/exam-studio/cbd" title="Case-based discussion" className={tile(false)}>{inner("CBD", "Case-based discussion", "170 cases")}</Link>;
              if (id === "pesci") return <Link key={id} to="/exam-studio/pesci" title="Pre-employment structured clinical interview" className={tile(false)}>{inner("PESCI", "Pre-employment structured clinical interview", "100 interviews")}</Link>;
              if (id === "soo" || id === "samp") { const f = id === "soo" ? "cce" : "kfp"; const on = ccfpPractice && fmt === f; return (
                <button key={id} role="tab" aria-selected={on} title={id === "soo" ? "Simulated office oral" : "Short-answer management problems"} onClick={() => update({ exam: "ccfp", fmt: f, topic: "all", task: "all" })} className={tile(on)}>{inner(id === "soo" ? "SOO" : "SAMP", id === "soo" ? "Simulated office oral" : "Short-answer management problems", "CCFP practice")}</button>); }
              const f = FORMATS.find((x) => x.id === id); if (!f) return null;
              const s = idx.formats[f.id]; const n = f.id === "emq" ? s.cases : s.count; const on = !ccfpPractice && fmt === f.id;
              return <button key={id} role="tab" aria-selected={on} title={FMT_FULL[f.id]} onClick={() => ccfpPractice ? update({ fmt: f.id, exam: "all", topic: "all", task: "all" }) : setFmt(f.id)} className={tile(on)}>{inner(f.label, FMT_FULL[f.id] ?? "", `${n.toLocaleString()} ${f.id === "emq" ? "cases" : "items"}`)}</button>;
            })}</div>
          </div>)}
        </div>
        {ccfpPractice ? <CcfpPractice embedded selectedFormat={fmt === "cce" ? "soo" : "samp"} onFormatChange={value => setFmt(value === "soo" ? "cce" : "kfp")} /> : <>
        {fmt === "kfp" && <KfpPractice filteredItems={loadedFormat === fmt ? ordered : null} />}
        <p className="mt-2 text-xs text-muted-foreground">Levels in this format: {LEVELS.map((l) => `${l} ${idx.formats[fmt].levels[l] ?? 0}`).join(" · ")} {DIFFICULTY_TARGET_NOTE}</p>
        <div className="mt-4 rounded-xl border bg-card p-3 shadow-sm">
          <input value={q} onChange={(e) => { update({ q: e.target.value }); }} placeholder="Search questions by topic or wording…" aria-label="Search questions" className="w-full rounded-lg border bg-background px-4 py-2.5" />
          <div className="mt-2 flex flex-wrap gap-2" aria-label="Filters">
            <select aria-label="Topic" value={topic} onChange={(e) => { update({ topic: e.target.value }); }} className="max-w-full rounded-full border bg-card px-3 py-1.5 text-sm capitalize">
              <option value="all">Topic: all</option>{topics.map((t) => <option key={t} value={t}>{topicLabel(t)}</option>)}
            </select>
            <select aria-label="Difficulty level" value={level} onChange={(e) => { update({ level: e.target.value }); }} className="max-w-full rounded-full border bg-card px-3 py-1.5 text-sm">
              <option value="all">Difficulty: all</option>{LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <select aria-label="Question type" value={qtype} onChange={(e) => { update({ task: e.target.value }); }} className="max-w-full rounded-full border bg-card px-3 py-1.5 text-sm">
              <option value="all">Task: all</option>{QUESTION_TASKS.map(([id, label]) => <option key={id} value={id} disabled={!taskCounts[id]}>{label} ({taskCounts[id] ?? 0})</option>)}
            </select>
            <select aria-label="Show" value={only} onChange={(e) => { update({ only: e.target.value }); }} className="max-w-full rounded-full border bg-card px-3 py-1.5 text-sm">
              <option value="all">Status: all</option><option value="new">Not yet attempted</option><option value="wrong">Got wrong – retry</option><option value="bookmarked">Bookmarked</option>
            </select>
            {(q || topic !== "all" || level !== "all" || qtype !== "all" || only !== "all") && <button onClick={() => update({ q: "", topic: "all", level: "all", task: "all", only: "all" })} className="rounded-full border px-3 py-1.5 text-sm underline">Clear filters</button>}
          </div>
        </div>
        {!items && <p className="mt-6 text-muted-foreground">Loading questions…</p>}
        {adaptive && items && shown.length > 0 && <p className="mt-3 text-sm text-emerald-800">Adaptive order: starting at <b>{adaptiveNow}</b>. Five right in a row moves you up a level; three wrong in a row moves you back.</p>}
        {items && !shown.length && <p className="mt-6 text-muted-foreground">{bank ? "No questions for this exam yet." : "No questions match."}</p>}
        <div className="mt-4 space-y-4">{pageItems.map((it) => stationFormat ? <OriginalStation key={it.sid} it={it} fmt={fmt} number={page + 1} total={shown.length} profileId={bank?.parts?.find((pt) => pt.format === fmt)?.profile.id} onPrev={() => setPage(Math.max(0, page - 1))} onNext={() => setPage(Math.min(shown.length - 1, page + 1))} /> : <Card key={it.sid} it={it} fmt={fmt} />)}</div>
        {shown.length > pageSize && (
          <div className="mt-6 flex items-center justify-between">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">← Previous</button>
            <span className="text-sm">Page {page + 1} of {Math.ceil(shown.length / pageSize)} · {shown.length} items</span>
            <button disabled={(page + 1) * pageSize >= shown.length} onClick={() => setPage(page + 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">Next →</button>
          </div>)}
        </>}
      </>)}
    </main>
  );
}

const Facts = ({ f }: { f: unknown }) => Array.isArray(f) && f.length ? <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{(f as string[]).map((x, i) => <li key={i}>{x}</li>)}</ul> : null;

function Card(props: { it: Item; fmt: Format }) {
  const [v, setV] = useState(0);
  return <div><CardBody key={v} {...props} /><ExamItemEditor it={props.it} fmt={props.fmt} onSaved={() => setV(v + 1)} /></div>;
}
function CardBody({ it, fmt }: { it: Item; fmt: Format }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [emq, setEmq] = useState<(number | undefined)[]>([]);
  const opts = asList(it["options"]);
  const stem = text(it["scenario"] ?? it["brief"] ?? it["stem"]);
  const [marked, setMarked] = useState(false);
  useEffect(() => setMarked(readProgress().bookmarks.includes(it.sid)), [it.sid]);
  const head = (<div className="flex flex-wrap items-baseline gap-2"><span className="letter">{it.sid}</span><h2 className="font-display text-lg font-bold">{fmt === "emq" ? text(it["theme"]) : done ? it.title : "Question"}</h2><span className="ml-auto rounded bg-secondary px-2 py-0.5 text-xs">{it.level}</span><button onClick={() => setMarked(toggleBookmark(it.sid))} aria-pressed={marked} aria-label={marked ? "Remove bookmark" : "Bookmark question"} className="text-lg">{marked ? "★" : "☆"}</button></div>);
  if (fmt === "mcq" || fmt === "kfp") {
    const keyed = fmt === "mcq" ? [Number(it["correct_index"])] : asNums(it["correct_indices"]);
    const multi = fmt === "kfp";
    const toggle = (i: number) => !done && setPicked(multi ? (picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i]) : [i]);
    return (
      <article className="sec blue p-4 sm:p-5">{head}<p className="mt-3 whitespace-pre-line text-[1.05rem] leading-[1.6]">{stem}</p><Facts f={it["facts"]} />{fmt === "kfp" && <p className="mt-2 text-sm font-semibold">{text(it["task"])}</p>}
        {Boolean(it['illustration']) && (() => { const image = it['illustration'] as { src: string; caption: string }; return <figure className="mt-3 max-w-xl"><img src={image.src} alt={done ? image.caption : NEUTRAL_PICTURE} className="h-auto w-full" /><figcaption className="text-sm text-muted-foreground">{done ? image.caption : NEUTRAL_PICTURE}</figcaption></figure>; })()}
        {(() => { const need = missingPictureId(it); return <ExamPictureSpace itemId={String(it['id'] ?? it['sid'] ?? need ?? "")} pictureId={need ?? ""} done={done} />; })()}
        {(() => {
          const btn = (i: number, letter: string) => <OptionButton i={i} letter={letter} label={opts[i] ?? ""} picked={picked} keyed={keyed} checked={done} onPick={toggle} />;
          const qs = it["questions"] as { info?: string; prompt: string; options?: number[] }[] | undefined;
          return qs?.length ? <KfpQuestions questions={qs} opts={opts} renderOption={btn} /> : <ul className="mt-4 space-y-2">{opts.map((_, i) => <li key={i}>{btn(i, String.fromCharCode(65 + i))}</li>)}</ul>;
        })()}
        {!done ? <div className="mt-4"><button disabled={!picked.length} onClick={() => { setDone(true); recordAttempt(it, fmt, multi ? scoreKfpPick(picked, keyed) : picked[0] === keyed[0] ? 1 : 0); }} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40">Check answer</button></div>
          : (() => { const right = multi ? scoreKfpPick(picked, keyed) >= 1 : picked[0] === keyed[0]; return (
            <div role="status" className={`mt-4 rounded-lg border-l-4 p-3 text-sm leading-[1.6] ${right ? "border-emerald-700 bg-emerald-50" : "border-red-700 bg-red-50"}`}>
              <p className={`font-bold ${right ? "text-emerald-900" : "text-red-900"}`}>{multi ? `Score ${Math.round(scoreKfpPick(picked, keyed) * 100)}%` : right ? "✓ Correct" : "✗ Incorrect"}</p>
              <p className="mt-1 text-foreground">{(text(it["explanation"]) + " " + text(it["answer_explanation_brief"])).trim() || "No explanation available for this item yet."}</p>
            </div>); })()}
        {done && Boolean(it['review_image']) && (() => { const image = it['review_image'] as { src: string; caption: string; credit?: string }; return <figure className="mt-3 max-w-xl"><img src={image.src} alt={image.caption} loading="lazy" className="h-auto w-full rounded border" /><figcaption className="mt-1 text-sm text-muted-foreground">{image.caption}{image.credit ? ` — ${image.credit}` : ""}</figcaption></figure>; })()}
        {done && Array.isArray(it['optionExplanations']) && <div className="mt-3 space-y-2 rounded-lg border bg-card p-3 text-sm leading-[1.6]">{(it['optionExplanations'] as string[]).map((explanation, i) => <p key={i} className={keyed.includes(i) ? "text-emerald-800" : ""}><b>{String.fromCharCode(65 + i)}.</b> {explanation}</p>)}{text(it['safetyNote']) && <p className="rounded-md border-l-4 border-destructive bg-destructive/10 p-2 font-semibold text-destructive">{text(it['safetyNote'])}</p>}<p className="text-sm text-muted-foreground">{text(it['references'])}</p></div>}
        {done && !Array.isArray(it['optionExplanations']) && Array.isArray(it['option_by_option_v4']) && <div className="mt-3 space-y-1 rounded-lg border bg-card p-3 text-sm leading-[1.6]" aria-label="Why each option is right or wrong">{(it['option_by_option_v4'] as string[]).map((note, i) => <p key={i} className={keyed.includes(i) ? "text-emerald-800" : ""}><b>{String.fromCharCode(65 + i)}.</b> {note}</p>)}</div>}
      </article>);
  }
  if (fmt === "emq") {
    const vs = (it["vignettes"] as { stem: string; answer_index: number; brief_explanation?: string; img?: string; caption?: string }[]) ?? [];
    return (
      <article className="sec green p-4">{head}
        {typeof it["lead_in"] === "string" && <p className="mt-2 text-sm font-semibold text-primary">{it["lead_in"] as string}</p>}
        <ol className="sticky top-0 z-10 mt-2 grid max-h-[40vh] gap-1 overflow-y-auto border-b bg-card py-1 text-sm sm:static sm:max-h-none sm:grid-cols-2 sm:text-base">{opts.map((o, i) => <li key={i}>{String.fromCharCode(65 + i)}. {o}</li>)}</ol>
        <p className="mt-2 text-xs text-muted-foreground">Choose the best option for each case. Each option may be used once, more than once or not at all.</p>
        <ol className="mt-2 list-decimal space-y-3 pl-5 text-base leading-relaxed">{caseOrder(String(it.sid), vs.length).map((n, position) => { const v = vs[n]!; const ok = emq[n] === v.answer_index; return (
          <li key={n}>{v.stem}<Facts f={(v as { facts?: string[] }).facts} />{v.img && <img src={v.img} alt={done ? v.caption ?? "Case picture" : "Case picture"} loading="lazy" className="mt-1 max-h-64 rounded border" />}
            <select aria-label={`Answer for case ${position + 1}`} disabled={done} value={emq[n] ?? ""} onChange={(e) => { const next = [...emq]; next[n] = e.target.value === "" ? undefined : Number(e.target.value); setEmq(next); }} className={`mt-1 block w-full max-w-md rounded border bg-card px-2 py-1 ${done ? (ok ? "border-emerald-700 bg-emerald-50" : "border-red-700 bg-red-50") : ""}`}>
              <option value="">Choose A–{String.fromCharCode(64 + opts.length)}</option>
              {opts.map((_, i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>)}
            </select>
            {done && <span className="mt-1 block space-y-0.5 rounded-md border bg-card p-2 text-sm">
              {emq[n] !== undefined && <span data-state={ok ? "correct" : "wrong"} className={`block font-semibold ${ok ? "text-emerald-800" : "text-red-800"}`}>{ok ? "✓ Your answer, correct" : "✗ Your answer, incorrect"}: {String.fromCharCode(65 + emq[n]!)}. {opts[emq[n]!]}</span>}
              {!ok && <span data-state="correct" className="block font-semibold text-emerald-800">✓ Correct answer: {String.fromCharCode(65 + v.answer_index)}. {opts[v.answer_index]}</span>}
              <span className="block">{v.brief_explanation || "No explanation available for this item yet."}</span></span>}
            {done && (v as { nearest_miss?: string }).nearest_miss && <span className="block text-sm text-muted-foreground">Nearest miss: {(v as { nearest_miss?: string }).nearest_miss}</span>}
            {emq[n] !== undefined && !done && <p className="mt-1 text-sm text-primary">Selected: {String.fromCharCode(65 + emq[n]!)}. {opts[emq[n]!]}</p>}
          </li>); })}</ol>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {!done ? <button disabled={!emq.some((x) => x !== undefined)} onClick={() => { setDone(true); recordAttempt(it, fmt, scoreEmq(emq, vs.map((v) => v.answer_index))); }} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-40">Check answers</button>
            : <><p className="text-sm font-semibold" role="status">{vs.filter((v, n) => emq[n] === v.answer_index).length}/{vs.length} correct</p><button onClick={() => { setEmq([]); setDone(false); }} className="rounded-md border px-3 py-2 text-sm">Try again</button></>}
        </div>
      </article>);
  }
  return (
    <article className="sec studio p-4">{head}<p className="mt-2">{stem}</p>
      <StationWorkstation it={it} fmt={fmt} />
      <button onClick={() => setDone(!done)} className="mt-3 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">{done ? "Hide model answer" : "Show model answer & marking"}</button>
      {done && <div className="mt-3 space-y-2 text-sm">{CASE_ANSWER.filter((k) => it[k]).map((k) => <div key={k}><b className="capitalize">{k.replace(/_/g, " ")}:</b><p className="whitespace-pre-line">{text(it[k])}</p></div>)}</div>}
    </article>);
}

/** Stable shuffled case order per EMQ set, so cases appear in random order without changing answers. */
function caseOrder(sid: string, n: number): number[] {
  let h = 0; for (const c of sid) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const o = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [o[i], o[j]] = [o[j]!, o[i]!]; }
  return o;
}
