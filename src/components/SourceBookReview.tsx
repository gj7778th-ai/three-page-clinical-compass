import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookOpenCheck, FileText, AlertTriangle, ArrowRight, History, Loader2 } from "lucide-react";
import { getBookReviewAvailability, runBookComparison, saveBookCorrections, getBookReviewHistory, undoBookCorrections } from "@/lib/sourceBookReview.functions";
import { applyApprovedFindings, canApplyFinding, MAX_BLOCKS, MAX_BLOCK_CHARS, MAX_PDF_BYTES, MAX_TEXT_BYTES, normalizeBody, reviewBlocks, type Finding, type ReviewFormat, type ReviewKind, type SourceMetadata, safeBatch } from "@/lib/sourceBookReview";
import type { Override } from "@/lib/owner";

const button = "rounded-md border bg-background px-3 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed";
const primary = "rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed";
const field = "mt-1 w-full rounded-md border bg-background px-3 py-2 font-normal";
const labels: Record<Finding["category"], string> = { conflict: "Conflicting fact", "missing-context": "Missing qualifier", supported: "Supported by source", "not-found": "Evidence not found", "guideline-difference": "Possible guideline difference" };
type Result = { findings: Finding[]; limitations: string; model: string; omitted: number; baseline: string; revision: string | null; metadata: SourceMetadata };
type Decision = "pending" | "approve" | "reject";
type Props = { kind: ReviewKind; id: string; original: string; format: ReviewFormat; override: Override | null | undefined };

function asDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the PDF."));
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file.type === "application/pdf" ? file : new File([file], file.name, { type: "application/pdf" }));
  });
}
function initialSelection(blocks: ReturnType<typeof reviewBlocks>) {
  let length = 0;
  const picked: string[] = [];
  for (const b of blocks) {
    if (picked.length === MAX_BLOCKS || length + b.text.length > MAX_BLOCK_CHARS) continue;
    picked.push(b.id); length += b.text.length;
  }
  return picked;
}

export function SourceBookReview({ kind, id, original, format, override }: Props) {
  const qc = useQueryClient();
  const availabilityFn = useServerFn(getBookReviewAvailability);
  const runFn = useServerFn(runBookComparison);
  const applyFn = useServerFn(saveBookCorrections);
  const historyFn = useServerFn(getBookReviewHistory);
  const undoFn = useServerFn(undoBookCorrections);
  const availability = useQuery({ queryKey: ["book-review-availability"], queryFn: () => availabilityFn(), retry: false });
  const history = useQuery({ queryKey: ["book-review-history", kind, id], queryFn: () => historyFn({ data: { kind, key: id } }), retry: false });
  const parsed = useMemo(() => {
    try {
      const baseline = normalizeBody(override?.body ?? original, format);
      return { baseline, blocks: reviewBlocks(baseline, format), error: "" };
    } catch (e) { return { baseline: "", blocks: [], error: e instanceof Error ? e.message : "Current chapter could not be read." }; }
  }, [override?.body, original, format]);
  const { baseline, blocks } = parsed;
  const [selected, setSelected] = useState<string[]>(() => initialSelection(blocks));
  useEffect(() => { setSelected(initialSelection(blocks)); }, [blocks]);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [edition, setEdition] = useState("");
  const [scope, setScope] = useState("");
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [decisions, setDecisions] = useState<Record<number, Decision>>({});
  const [busy, setBusy] = useState<"compare" | "apply" | "undo" | null>(null);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [filter, setFilter] = useState("");
  const [highRiskConfirmed, setHighRiskConfirmed] = useState(false);
  const isPdf = !!file && /\.pdf$/i.test(file.name);
  useEffect(() => { if (!file) { setUrl(""); return; } const objectUrl = URL.createObjectURL(file); setUrl(objectUrl); return () => URL.revokeObjectURL(objectUrl); }, [file]);
  const currentRevision = override?.updated_at ?? null;
  const stale = !!result && (result.baseline !== baseline || result.revision !== currentRevision);
  const chosen = result?.findings.filter((_, i) => decisions[i] === "approve") ?? [];
  const highRisk = chosen.some(f => f.severity === "high" || f.category === "guideline-difference");
  const selectedChars = blocks.filter(b => selected.includes(b.id)).reduce((n, b) => n + b.text.length, 0);
  const approvedCount = chosen.length;
  const selectFile = (f?: File) => {
    setFailure(""); setResult(null); setDecisions({}); setHighRiskConfirmed(false);
    if (!f) { setFile(null); return; }
    const pdf = /\.pdf$/i.test(f.name), text = /\.(txt|md)$/i.test(f.name);
    if ((!pdf && !text) || f.size > (pdf ? MAX_PDF_BYTES : MAX_TEXT_BYTES) || !f.size) {
      setFile(null); setFailure("Choose a PDF up to 5 MB or a text/Markdown file up to 300 KB. Split a large book into the relevant chapter."); return;
    }
    setFile(f); setTitle(f.name.replace(/\.[^.]+$/, ""));
  };
  const compare = async () => {
    if (!file || !consent || !title.trim() || !scope.trim() || !baseline || busy || override === undefined) return;
    if (!availability.data?.configured || !availability.data.historyReady) { setFailure("Configure the server review provider and install the review-history migration first."); return; }
    try {
      safeBatch(blocks, selected);
      setBusy("compare"); setFailure(""); setMessage(""); setResult(null); setDecisions({}); setHighRiskConfirmed(false);
      const metadata = { title: title.trim(), edition: edition.trim(), scope: scope.trim(), filename: file.name.slice(0, 160) };
      const upload = isPdf ? { type: "pdf" as const, data: await asDataUrl(file) } : { type: "text" as const, data: await file.text() };
      const response = await runFn({ data: { kind, key: id, format, baseline, ids: selected, metadata, upload, consent: true } });
      if (!response.ok) throw new Error(response.error);
      setResult({ findings: response.findings, limitations: response.limitations, model: response.model, omitted: response.omitted, baseline, revision: currentRevision, metadata });
      setMessage("Comparison completed. No changes have been made.");
    } catch (e) { setFailure(e instanceof Error ? e.message : "Could not compare the book."); }
    finally { setBusy(null); }
  };
  const refresh = () => Promise.all([
    qc.invalidateQueries({ queryKey: ["override", kind, id] }), qc.invalidateQueries({ queryKey: ["overrides", kind] }),
    qc.invalidateQueries({ queryKey: ["book-review-history", kind, id] }),
  ]);
  const apply = async () => {
    if (!result || stale || !chosen.length || busy || (highRisk && !highRiskConfirmed)) return;
    try {
      applyApprovedFindings(result.baseline, format, chosen);
      if (!window.confirm("Apply " + chosen.length + " checked corrections to this page? Rejected and pending findings will not be applied.")) return;
      setBusy("apply"); setFailure(""); setMessage("");
      const response = await applyFn({ data: { kind, key: id, format, baseline: result.baseline, expectedUpdatedAt: result.revision,
        metadata: result.metadata, approved: chosen, confirmed: true } });
      if (!response.ok) throw new Error(response.error);
      const n = chosen.length;
      setResult(null); setDecisions({}); setHighRiskConfirmed(false);
      await refresh();
      setMessage(n + " approved corrections saved. The original source remains intact; rollback is available in Review history.");
    } catch (e) { setFailure(e instanceof Error ? e.message : "Corrections were not saved."); }
    finally { setBusy(null); }
  };
  const undo = async (reviewId: string) => {
    if (!window.confirm("Restore the exact saved text preceding this review? Later edits cannot be overwritten.")) return;
    setBusy("undo"); setFailure(""); setMessage("");
    try {
      const r = await undoFn({ data: { id: reviewId } });
      if (!r.ok) throw new Error(r.error);
      setResult(null); setDecisions({}); setHighRiskConfirmed(false);
      await refresh(); setMessage("Review changes rolled back.");
    } catch (e) { setFailure(e instanceof Error ? e.message : "Rollback failed."); }
    finally { setBusy(null); }
  };
  const downloadReport = () => {
    if (!result) return;
    // Book contents are not exported; the report includes only findings and short evidence.
    const report = { chapter: { kind, id }, source: result.metadata, generated: new Date().toISOString(), model: result.model,
      limitations: result.limitations, findings: result.findings.map((f, i) => ({ ...f, decision: decisions[i] ?? "pending" })) };
    const reportUrl = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = reportUrl; a.download = "source-book-comparison-" + id.replace(/[^\w-]/g, "_") + ".json"; a.click();
    window.setTimeout(() => URL.revokeObjectURL(reportUrl), 1000);
  };
  return <section className="mt-4 space-y-4 rounded-lg border bg-background p-4" aria-label="Source book verification">
    <div className="flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-primary" /><h2 className="text-lg font-bold">Verify against a book</h2></div>
    <p className="text-sm text-muted-foreground">Compare this chapter's existing clinical text with a reference you supply. Only the owner can run a comparison or apply a correction. Check every proposed page citation before approval.</p>
    {availability.isPending ? <p className="text-sm">Checking review availability…</p> : !availability.data?.configured && <div className="rounded-md border border-amber-500/50 bg-amber-50 p-3 text-sm text-amber-900"><b>Setup required:</b> set the server secret SOURCE_REVIEW_OPENAI_API_KEY before running paid AI comparisons. No AI is called when reading or editing the Atlas normally.</div>}
    {availability.data?.owner && !availability.data.historyReady && <p role="alert" className="rounded border border-amber-500/50 bg-amber-50 p-3 text-sm text-amber-900">Install database migration 0023_source_book_review to enable private history and atomic approval.</p>}
    {parsed.error && <p role="alert" className="text-sm text-destructive">{parsed.error}</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-semibold sm:col-span-2">Upload a reference book or relevant chapter (PDF ≤5 MB; TXT/MD ≤300 KB)
        <input className={field} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" disabled={!!busy} onChange={e => selectFile(e.target.files?.[0])} />
      </label>
      <label className="text-sm font-semibold">Book title<input className={field} value={title} maxLength={200} onChange={e => setTitle(e.target.value)} disabled={!!busy} /></label>
      <label className="text-sm font-semibold">Edition and year<input className={field} value={edition} maxLength={100} onChange={e => setEdition(e.target.value)} disabled={!!busy} placeholder="e.g. 4th edition, 2025" /></label>
      <label className="text-sm font-semibold sm:col-span-2">Relevant chapter / page range<input className={field} value={scope} maxLength={160} onChange={e => setScope(e.target.value)} disabled={!!busy} placeholder="e.g. Ear examination, printed pages 45–52" /></label>
      {file && url && <a className="text-sm font-semibold text-primary underline sm:col-span-2" href={url} target="_blank" rel="noopener noreferrer"><FileText className="mr-1 inline h-4 w-4" />Open uploaded reference: {file.name}</a>}
    </div>
    <details open className="rounded-md border p-3">
      <summary className="cursor-pointer font-semibold">Passages to compare — {selected.length}/{blocks.length} selected · {selectedChars.toLocaleString()} characters</summary>
      <p className="mt-2 text-xs text-muted-foreground">Choose up to 24 passages / 36,000 characters per check. Re-run for the remaining passages; not all of a large chapter is checked at once.</p>
      <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Filter passages" placeholder="Find section or clinical text" className="min-w-0 flex-1 rounded border px-2 py-1 text-sm" value={filter} onChange={e => setFilter(e.target.value)} />
        <button type="button" className={button} disabled={!!busy} onClick={() => setSelected(initialSelection(blocks))}>Select first batch</button>
        <button type="button" className={button} disabled={!!busy} onClick={() => setSelected([])}>Clear</button></div>
      <div className="mt-2 max-h-72 overflow-auto space-y-1 border-t">
        {blocks.filter(b => (b.label + " " + b.text).toLowerCase().includes(filter.toLowerCase())).map(b => <label key={b.id} className="flex gap-2 border-b py-2 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={selected.includes(b.id)} disabled={!!busy || (!selected.includes(b.id) && (selected.length >= MAX_BLOCKS || selectedChars + b.text.length > MAX_BLOCK_CHARS))} onChange={e => setSelected(old => e.target.checked ? [...old, b.id] : old.filter(x => x !== b.id))} />
          <span className="min-w-0"><b className="block text-xs text-primary">{b.label}</b><span className="break-words">{b.text.slice(0, 220)}{b.text.length > 220 ? "…" : ""}</span></span>
        </label>)}
      </div>
    </details>
    <label className="flex gap-2 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={!!busy} /><span>I have permission to use this reference; it contains no patient-identifying information. I understand the selected Atlas passages and file will be sent to the AI provider and may incur API charges. The app will not publish or store the uploaded book; the entire selected file is sent, so upload only relevant pages and check provider data handling.</span></label>
    <button type="button" className={primary} disabled={!file || !title.trim() || !scope.trim() || !consent || !selected.length || selectedChars > MAX_BLOCK_CHARS || !!busy || override === undefined || !availability.data?.configured || !availability.data?.historyReady || !!parsed.error} onClick={compare}>{busy === "compare" ? <><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Comparing with reference…</> : "Compare selected passages"}</button>
    {failure && <div role="alert" className="rounded border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">{failure}</div>}
    {message && <p role="status" className="rounded border border-emerald-600/40 bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
    {result && <div className="space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-lg">Comparison findings ({result.findings.length})</h3><button type="button" className={button} onClick={downloadReport}>Export review report</button></div>
      <p className="text-sm text-muted-foreground">{result.metadata.title} · {result.metadata.edition || "edition unspecified"} · {result.metadata.scope}. Model: {result.model}.</p>
      <p className="rounded border bg-muted/50 p-3 text-sm"><b>Coverage / limitations: </b>{result.limitations || "Only the selected passages were compared."} {result.omitted > 0 && result.omitted + " findings with unknown passage IDs were excluded."} A source may be outdated or conflict with current local guidance; AI page locations and interpretations must be manually checked.</p>
      {stale && <p role="alert" className="text-destructive text-sm">The chapter has changed. Compare again before applying corrections.</p>}
      {result.findings.length === 0 && <p className="text-sm">No findings returned. This does not establish clinical accuracy.</p>}
      {result.findings.map((f, i) => {
        const b = blocks.find(x => x.id === f.blockId), applicable = !stale && canApplyFinding(b, f, format);
        const decision = decisions[i] ?? "pending";
        const pdfPage = /^PDF(?: file)? page\s+(\d+)\b/i.exec(f.page.trim())?.[1];
        return <article key={i} className="rounded-lg border p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2"><span className={f.severity === "high" ? "rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-900" : "rounded bg-secondary px-2 py-0.5 text-xs font-bold"}>{f.severity.toUpperCase()}</span><b>{labels[f.category]}</b><span className="ml-auto rounded border px-2 text-xs capitalize">{decision}</span></div>
          <p className="text-xs text-muted-foreground">{b?.label || f.blockId}</p>
          <p className="text-sm">{f.reason}</p>
          <div className="rounded bg-muted/50 p-2 text-sm"><b>Source locator: </b>{f.page || "Not identified"}<p><b>Evidence: </b>{f.evidence || "Not found in source"}</p>{isPdf && url && pdfPage && <a className="text-primary underline" href={url + "#page=" + pdfPage} target="_blank" rel="noopener noreferrer">Open cited PDF page</a>}</div>
          {f.before && <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div className="rounded border border-red-400/40 bg-red-50 p-2 text-sm text-red-950"><b className="block">Current</b><span className="whitespace-pre-wrap break-words">{f.before}</span></div>
            <ArrowRight className="hidden h-4 w-4 sm:block" />
            <div className="rounded border border-emerald-500/40 bg-emerald-50 p-2 text-sm text-emerald-950"><b className="block">Proposed</b><span className="whitespace-pre-wrap break-words">{f.after || "No automatic change."}</span></div>
          </div>}
          {!applicable && f.after && <p className="text-xs text-muted-foreground">This proposed edit cannot be applied automatically (ambiguous match, unsupported category, markup or stale text). Review manually.</p>}
          <div className="flex flex-wrap gap-2">
            {applicable && <button type="button" className={decision === "approve" ? primary : button} disabled={!!busy} onClick={() => { setDecisions(d => ({ ...d, [i]: d[i] === "approve" ? "pending" : "approve" })); setHighRiskConfirmed(false); }} aria-pressed={decision === "approve"}>{decision === "approve" ? "Approved — undo selection" : "I checked the source — approve"}</button>}
            <button type="button" className={decision === "reject" ? primary : button} disabled={!!busy} onClick={() => { setDecisions(d => ({ ...d, [i]: d[i] === "reject" ? "pending" : "reject" })); setHighRiskConfirmed(false); }} aria-pressed={decision === "reject"}>{decision === "reject" ? "Rejected — undo selection" : "Reject"}</button>
          </div>
        </article>;
      })}
      {highRisk && <label className="flex gap-2 rounded border border-amber-500 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="h-5 w-5 shrink-0" /><input type="checkbox" checked={highRiskConfirmed} onChange={e => setHighRiskConfirmed(e.target.checked)} /><span>I independently checked applicable current Australian/local guidance, contraindications, doses or procedure safety for these high-risk or guideline-difference proposals.</span></label>}
      <button type="button" className={primary} disabled={!approvedCount || stale || !!busy || (highRisk && !highRiskConfirmed)} onClick={apply}>{busy === "apply" ? "Saving…" : "Apply " + approvedCount + " approved correction" + (approvedCount === 1 ? "" : "s")}</button>
    </div>}
    <details className="rounded-md border p-3">
      <summary className="cursor-pointer font-bold"><History className="mr-1 inline h-4 w-4" />Review history & rollback</summary>
      {history.isPending && <p className="mt-2 text-sm">Loading history…</p>}
      {history.data && !history.data.ok && <p className="mt-2 text-sm text-muted-foreground">{history.data.error}</p>}
      {history.data?.ok && history.data.entries.length === 0 && <p className="mt-2 text-sm">No source-book corrections saved for this page.</p>}
      {history.data?.ok && history.data.entries.map(r => {
        const meta = (r.source_metadata && typeof r.source_metadata === "object" && !Array.isArray(r.source_metadata) ? r.source_metadata : {}) as Partial<SourceMetadata>;
        const count = Array.isArray(r.approved_findings) ? r.approved_findings.length : 0;
        const isLatest = r.applied_at === currentRevision && !r.rolled_back_at;
        return <div key={r.id} className="mt-2 flex flex-wrap items-center gap-2 border-t pt-2 text-sm">
          <div className="min-w-0 flex-1"><b>{meta.title || "Reference book"}</b><p className="text-xs text-muted-foreground">{meta.edition} · {meta.scope} · {count} corrections · {new Date(r.applied_at).toLocaleString()} {r.rolled_back_at ? "· Rolled back" : ""}</p></div>
          {isLatest && <button type="button" className={button} disabled={!!busy} onClick={() => undo(r.id)}>Undo this review</button>}
        </div>;
      })}
    </details>
  </section>;
}
