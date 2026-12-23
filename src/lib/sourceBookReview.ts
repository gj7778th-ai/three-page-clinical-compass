/** Pure, deterministic patch engine. A model can propose text replacements only;
 * it cannot change IDs, keys, HTML markup, image URLs or JSON structure. */
export type ReviewFormat = "json" | "html";
export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_TEXT_BYTES = 300_000;
export const MAX_BLOCKS = 24;
export const MAX_BLOCK_CHARS = 36_000;
export const MAX_BODY_CHARS = 350_000;
export const REVIEW_KINDS = ["presentation", "condition", "guide", "reference", "procedure", "pathway", "gp-aid", "history"] as const;
export type ReviewKind = typeof REVIEW_KINDS[number];
export type SourceMetadata = { title: string; edition: string; scope: string; filename: string };
export type BookBlock = { id: string; label: string; text: string; path?: (string | number)[]; start?: number; end?: number };
export type Finding = {
  blockId: string; category: "conflict" | "missing-context" | "supported" | "not-found" | "guideline-difference";
  severity: "high" | "medium" | "low"; before: string; after: string;
  page: string; evidence: string; reason: string;
};

const excluded = /^(?:id|n|number|num|slug|code|key|title|heading|section|category|status|review|aiDrafted|aliasOf|source|url|href|src|alt|image|images|plates|references|citations|caption|checksum|hash|filename|file|icon|color|colour|evidence)$/i;
const textLike = (s: string) => s.trim().length >= 2 && /[a-zA-Z0-9]/.test(s) && !/^\s*(?:https?:\/\/|\/__l5e\/|data:|\/assets\/)/i.test(s);
const unsafeKey = (s: string) => ["__proto__", "constructor", "prototype"].includes(s);

/** Each block is one string leaf (JSON) or one literal text node (HTML).
 * The HTML scan skips markup, scripts, styles, code and textareas. It does not
 * decode entities: a proposal must reproduce the exact literal text. */
export function reviewBlocks(body: string, format: ReviewFormat): BookBlock[] {
  if (body.length > MAX_BODY_CHARS) throw new Error("Open a smaller chapter; the current page exceeds the review limit.");
  const out: BookBlock[] = [];
  if (format === "json") {
    const value: unknown = JSON.parse(body);
    function walk(v: unknown, path: (string | number)[], depth: number) {
      if (depth > 35) return;
      if (typeof v === "string" && textLike(v)) {
        out.push({ id: "b" + out.length, label: path.map(String).join(" / "), text: v, path });
      } else if (Array.isArray(v)) v.forEach((item, i) => walk(item, [...path, i], depth + 1));
      else if (v && typeof v === "object") {
        for (const [k, child] of Object.entries(v)) {
          if (!excluded.test(k) && !unsafeKey(k)) walk(child, [...path, k], depth + 1);
        }
      }
    }
    if (!value || typeof value !== "object") throw new Error("The current chapter is not valid structured content.");
    walk(value, [], 0);
  } else {
    const parts = /<!--[\s\S]*?-->|<(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<>]+|[<>]/g;
    let blocked: string | null = null;
    for (const match of body.matchAll(parts)) {
      const txt = match[0], start = match.index!;
      if (txt.startsWith("<")) {
        const tag = /^<\s*(\/?)(script|style|textarea|code|pre|svg|math)\b/i.exec(txt);
        if (tag && !tag[1] && !/\/>$/.test(txt)) blocked = blocked ?? (tag[2] ?? "").toLowerCase();
        if (tag && tag[1] && blocked === (tag[2] ?? "").toLowerCase()) blocked = null;
        continue;
      }
      if (!blocked && textLike(txt)) out.push({ id: "b" + out.length, label: "Text passage " + (out.length + 1), text: txt, start, end: start + txt.length });
    }
  }
  return out;
}

export function hasUniqueText(text: string, needle: string): boolean {
  const first = text.indexOf(needle);
  return needle.length > 0 && first >= 0 && text.indexOf(needle, first + 1) < 0;
}
export function canApplyFinding(block: BookBlock | undefined, f: Finding, format: ReviewFormat): boolean {
  if (!block || !["conflict", "missing-context", "guideline-difference"].includes(f.category)) return false;
  if (!f.before.trim() || !f.after.trim() || f.before === f.after || f.before.length > 1200 || f.after.length > 1600 || !f.page.trim() || !f.evidence.trim()) return false;
  if (!hasUniqueText(block.text, f.before)) return false;
  const start = block.text.indexOf(f.before), end = start + f.before.length;
  // Never alter an existing Markdown link/image, URL or embedded HTML token.
  for (const m of block.text.matchAll(/!?\[[^\]\n]*\]\([^\n)]*\)|https?:\/\/[^\s<>()]+|<[^>]+>/gi)) {
    if (start < m.index! + m[0].length && end > m.index!) return false;
  }
  // Reject markup/links, formatting-breaking changes and HTML entities; edit
  // ordinary words/numbers, never executable markup or asset relationships.
  if (/[<>]/.test(f.after) || /(?:https?:\/\/|javascript:|data:|!\[|\]\(|```)/i.test(f.after) || /(?:https?:\/\/|!\[|\]\(|```)/i.test(f.before)) return false;
  if ((f.before.match(/\n/g)?.length ?? 0) !== (f.after.match(/\n/g)?.length ?? 0)) return false;
  if ((f.before.match(/\|/g)?.length ?? 0) !== (f.after.match(/\|/g)?.length ?? 0)) return false;
  if (format === "html" && /[&<>]/.test(f.after)) return false;
  return true;
}

function replaceAtPath(root: unknown, path: (string | number)[], updated: string) {
  if (!path.length) throw new Error("Invalid edit location.");
  let node = root as Record<string | number, unknown>;
  for (const k of path.slice(0, -1)) {
    if (typeof k === "string" && unsafeKey(k)) throw new Error("Invalid edit location.");
    node = node[k] as Record<string | number, unknown>;
    if (!node || typeof node !== "object") throw new Error("Invalid edit location.");
  }
  const last = path[path.length - 1];
  if (last === undefined) throw new Error("Invalid edit location.");
  if (typeof last === "string" && unsafeKey(last)) throw new Error("Invalid edit location.");
  if (typeof node[last] !== "string") throw new Error("Invalid edit location.");
  node[last] = updated;
}

/** Reject a whole transaction on any ambiguous, stale, invalid or overlapping
 * approved change. Never apply unapproved findings. */
export function applyApprovedFindings(body: string, format: ReviewFormat, approved: Finding[]): string {
  if (!approved.length || approved.length > 24) throw new Error("Select at least one and no more than 24 corrections.");
  const blocks = new Map(reviewBlocks(body, format).map(b => [b.id, b]));
  const edits = new Map<string, { block: BookBlock; ranges: { start: number; end: number; after: string }[] }>();
  for (const f of approved) {
    const block = blocks.get(f.blockId);
    if (!block || !canApplyFinding(block, f, format)) throw new Error("A correction no longer matches exactly or cannot safely be applied.");
    const start = block.text.indexOf(f.before), end = start + f.before.length;
    const group = edits.get(block.id) ?? { block, ranges: [] };
    if (group.ranges.some(r => start < r.end && end > r.start)) throw new Error("Selected corrections overlap. Approve one and recheck the other.");
    group.ranges.push({ start, end, after: f.after });
    edits.set(block.id, group);
  }
  const newText = ({ block, ranges }: { block: BookBlock; ranges: { start: number; end: number; after: string }[] }) => {
    let text = block.text;
    for (const r of ranges.sort((a, b) => b.start - a.start)) text = text.slice(0, r.start) + r.after + text.slice(r.end);
    return text;
  };
  if (format === "json") {
    const root: unknown = JSON.parse(body);
    for (const g of edits.values()) replaceAtPath(root, g.block.path!, newText(g));
    return JSON.stringify(root, null, 2);
  }
  let html = body;
  for (const g of [...edits.values()].sort((a, b) => b.block.start! - a.block.start!)) {
    html = html.slice(0, g.block.start) + newText(g) + html.slice(g.block.end);
  }
  return html;
}

export function normalizeBody(body: string, format: ReviewFormat) {
  return format === "json" ? JSON.stringify(JSON.parse(body), null, 2) : body;
}

export function safeBatch(blocks: BookBlock[], ids: string[]) {
  if (!ids.length || ids.length > MAX_BLOCKS || new Set(ids).size !== ids.length) throw new Error("Select 1–24 distinct passages.");
  const result = ids.map(id => blocks.find(b => b.id === id));
  if (result.some(b => !b)) throw new Error("A chosen passage is no longer available.");
  const picked = result as BookBlock[];
  if (picked.reduce((n, b) => n + b.text.length, 0) > MAX_BLOCK_CHARS) throw new Error("Select fewer or shorter passages (36,000 characters per check).");
  return picked;
}
