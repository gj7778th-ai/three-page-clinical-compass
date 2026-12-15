import type { Format, Item } from "./examStudio";
// Owner 15 Dec 2026: flags that put an MCQ, EMQ or KFP on the owner/editor review list. Computed live, so an edited item drops off once fixed.
const words = (v: unknown) => String(v ?? "").trim().split(/\s+/).filter(Boolean).length;
const strs = (v: unknown) => (Array.isArray(v) ? v.map((o) => String(o)) : []);

export const REVIEW_FORMATS = ["mcq", "emq", "kfp"] as const;
export type ReviewFormat = (typeof REVIEW_FORMATS)[number];

export function reviewFlags(f: Format, it: Item): string[] {
  const out: string[] = [];
  if (f === "mcq") {
    const opts = strs(it["options"]); const lens = opts.map((o) => o.length);
    const w = words(it["scenario"]);
    if (it["needs_option_fix"]) out.push("Choices need fixing");
    if (w < 45) out.push("Scenario too short");
    if (w > 95) out.push("Scenario too long");
    if (lens.some((n) => n > 90)) out.push("Choice over 90 characters");
    if (lens.length && Math.max(...lens) > 2.5 * Math.max(8, Math.min(...lens))) out.push("Choice lengths uneven");
    const ci = Number(it["correct_index"]);
    if (lens.length > 1 && Number.isInteger(ci) && lens[ci] !== undefined) {
      const others = lens.filter((_, i) => i !== ci);
      if (lens[ci]! > 1.4 * Math.max(...others)) out.push("Correct answer clearly the longest");
    }
    if (opts.length !== 5) out.push("Not 5 choices");
  } else if (f === "emq") {
    const v = Array.isArray(it["vignettes"]) ? (it["vignettes"] as Record<string, unknown>[]) : [];
    if (v.length < 8) out.push("Fewer than 8 cases");
    if (strs(it["options"]).length < 12) out.push("Fewer than 12 options");
    if (v.some((c) => words(c["stem"]) < 45)) out.push("Case too short");
    if (v.some((c) => words(c["stem"]) > 95)) out.push("Case too long");
  } else if (f === "kfp") {
    const w = words(it["scenario"]);
    if (w < 45) out.push("Case too short");
    if (strs(it["options"]).length < 8) out.push("Fewer than 8 options");
  }
  return out;
}

export function itemText(it: Item): string {
  const v = Array.isArray(it["vignettes"]) ? (it["vignettes"] as Record<string, unknown>[]).map((c) => c["stem"]).join(" ") : "";
  return [it.sid, it["id"], it["title"], it["theme"], it["topic"], it["scenario"], v, strs(it["options"]).join(" ")].filter(Boolean).join(" ").toLowerCase();
}
