import formats from "@/data/refs/admin-formats.json";
import type { AdminKind } from "./nonClinical";

export type QuickRow = { title: string; tone: string; items: string[] };

type Any = Record<string, unknown>;
const txt = (x: unknown): string => {
  if (typeof x === "string") return x;
  if (x && typeof x === "object") {
    const o = x as Any;
    const v = o["condition"] ?? o["name"] ?? o["cause"] ?? o["test"] ?? o["question"] ?? o["title"];
    return typeof v === "string" ? v : "";
  }
  return "";
};
const list = (x: unknown): string[] => (Array.isArray(x) ? x.map(txt).filter(Boolean) : []);

/** Rows for the clinical quick-look card: causes, key questions, must-do tests. Empty rows dropped. */
export function clinicalQuickLook(p: Any): QuickRow[] {
  const d = (p["differentials"] ?? {}) as Any;
  const inv = Array.isArray(p["investigations"]) ? (p["investigations"] as Any[]) : [];
  const rows: QuickRow[] = [
    { title: "Common causes", tone: "blue", items: list(d["common"]) },
    { title: "Rarer causes", tone: "teal", items: [...list(d["lessCommon"]), ...list(d["rare"])] },
    { title: "Masquerades", tone: "purple", items: list(p["masquerades"]) },
    { title: "Not to be missed", tone: "red", items: list(p["notToBeMissed"]) },
    { title: "Key questions to ask", tone: "green", items: (Array.isArray(p["discriminators"]) ? (p["discriminators"] as Any[]) : []).map((q) => String(q["question"] ?? "")).filter(Boolean) },
    { title: "Must-do investigations", tone: "orange", items: inv.slice(0, 6).map((i) => [i["test"], i["detail"]].filter((v) => typeof v === "string" && v).join(": ")).filter(Boolean) },
  ];
  return rows.filter((r) => r.items.length);
}

type Fmt = { label: string; pages: { steps: [string, string, string[]][] }[] };

/** Numbered stepwise approach for non-clinical sheets, from the admin format's steps. */
export function stepwiseQuickLook(kind: AdminKind): { label: string; steps: { title: string; first: string }[] } {
  const f = (formats as unknown as Record<string, Fmt>)[kind];
  if (!f) return { label: "", steps: [] };
  return { label: f.label, steps: f.pages.flatMap((pg) => pg.steps.map(([title, , items]) => ({ title, first: items[0] ?? "" }))) };
}
