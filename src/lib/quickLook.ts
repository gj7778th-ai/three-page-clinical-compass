import catalogue from "@/data/catalogue.json";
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
  const disc = (Array.isArray(p["discriminators"]) ? (p["discriminators"] as Any[]) : []).map((q) => String(q["question"] ?? "")).filter(Boolean);
  const opening = (Array.isArray(p["openingQuestions"]) ? (p["openingQuestions"] as Any[]) : []).map((q) => String(q["ask"] ?? "")).filter(Boolean);
  const rows: QuickRow[] = [
    // Key questions always come first (owner: questions before differentials).
    { title: "Key questions to ask", tone: "green", items: disc.length ? disc : opening.slice(0, 6) },
    { title: "Focused physical examination", tone: "teal", items: (Array.isArray(p["examination"]) ? p["examination"] as Any[] : []).slice(0, 6).map((e) => [e["area"], e["detail"]].filter((v) => typeof v === "string").join(": ")).filter(Boolean) },
    { title: "Common causes", tone: "blue", items: list(d["common"]) },
    { title: "Rarer causes", tone: "teal", items: [...list(d["lessCommon"]), ...list(d["rare"])] },
    { title: "Masquerades", tone: "purple", items: list(p["masquerades"]) },
    { title: "Not to be missed", tone: "red", items: list(p["notToBeMissed"]) },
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

type CatItem = { n: number; t: string; s?: string };
const cat: CatItem[] = (Array.isArray(catalogue) ? catalogue : (catalogue as { items: CatItem[] }).items) as CatItem[];
const chap = new Map(cat.map((i) => [i.n, i.s ?? ""]));
const MH_CHAPTER = /^(@Psychiatry & Mental Health|Mental health and psychological presentations)$/;
const MH_TITLE = /\b(depress|anxi|panic|suicid|self-?harm|psychos|halluc|delusion|mania|manic|bipolar|schizo|mood|low mood|stress|burnout|grief|bereave|insomnia|eating disorder|anorexia|bulimia|ptsd|trauma|obsess|ocd|personality|agitat|aggress|behaviour|substance|alcohol misuse|gambling|adhd|postnatal depress|mental)/i;

/** Mental-health presentation: Psychiatry/mental-health chapters or a psychiatric title. */
export function isMentalHealth(n: number, title: string): boolean {
  return MH_CHAPTER.test(chap.get(n) ?? "") || MH_TITLE.test(title);
}

const MH_QUESTIONS = [
  "Open: what has been happening, and why seek help now?",
  "Mood, sleep, appetite, energy, concentration, enjoyment (anhedonia), hopelessness",
  "Anxiety, panic, intrusive thoughts, unusual experiences or beliefs",
  "Alcohol, cannabis, stimulants and other substances; prescribed and over-the-counter medicines",
  "Past episodes, treatment, admissions; family history of mental illness or suicide",
  "Stressors and supports: relationships, work/study, money, housing, legal",
  "Impact on daily function, work and caring roles",
];
const MH_RISK = [
  "Suicidal thoughts, plans, intent, means, preparations, past attempts",
  "Self-harm, and harm to others (including children and dependants)",
  "Vulnerability: exploitation, family violence, neglect, homelessness",
  "Hopelessness, recent loss, intoxication, impulsivity, social isolation",
  "Psychotic symptoms with command hallucinations or loss of insight",
  "Not eating or drinking; physical deterioration",
];
const MH_ASSESS = [
  "Mental state examination (appearance, behaviour, speech, mood/affect, thought form and content, perception, cognition, insight, judgement)",
  "Structured suicide and risk assessment with a documented safety plan",
  "Decision-making capacity and, where needed, mental health act criteria",
  "Validated screening tool where relevant (e.g. K10, PHQ-9, GAD-7, EPDS, DASS-21, AUDIT)",
  "Rule out organic causes: physical examination, medicines review, bloods as indicated (FBC, UEC, TFT, glucose, B12/folate)",
  "Collateral history (with consent) and agreed follow-up, crisis contacts and referral pathway",
];

/** Mental-health quick look: key questions, risk indicators, must-do assessments; sheet items first, standard items after. */
export function mentalHealthQuickLook(p: Record<string, unknown>): QuickRow[] {
  const sheetQ = (Array.isArray(p["discriminators"]) ? (p["discriminators"] as Record<string, unknown>[]) : []).map((q) => String(q["question"] ?? "")).filter(Boolean);
  const sheetRisk = list(p["notToBeMissed"]);
  const uniq = (a: string[]) => [...new Set(a)];
  return [
    { title: "Key questions to ask", tone: "green", items: uniq([...MH_QUESTIONS, ...sheetQ]) },
    { title: "Risk indicators", tone: "red", items: uniq([...MH_RISK, ...sheetRisk]) },
    { title: "Must-do assessments", tone: "orange", items: MH_ASSESS },
  ];
}

const strs = (x: unknown): string[] =>
  Array.isArray(x) ? x.map((v) => (typeof v === "string" ? v : v && typeof v === "object" ? Object.values(v as Any).filter((s) => typeof s === "string").join(" — ") : "")).filter(Boolean) : [];

/** One-page 1–2 minute summary extras: patient wording, causes table columns, management/disposal tips. */
export function onePageSummary(p: Any) {
  const d = (p["differentials"] ?? {}) as Any;
  const wording = [p["presentation"], p["subtitle"]].filter((v): v is string => typeof v === "string" && !!v);
  const causes = { common: list(d["common"]), rare: list(d["lessCommon"]), veryRare: list(d["rare"]) };
  const tips = [...strs(p["takeHome"]).slice(0, 4), ...strs(p["referral"]).slice(0, 3).map((r) => `Refer/dispose: ${r}`), ...strs(p["safetyNet"]).slice(0, 2).map((s) => `Safety-net: ${s}`)];
  return { wording, causes, tips };
}
