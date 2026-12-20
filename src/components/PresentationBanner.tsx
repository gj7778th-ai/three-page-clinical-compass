import type { ReactNode } from "react";
import type { Presentation } from "@/lib/presentations";
import { presentationChapters } from "@/lib/chapters";
import { complaintOf, otherWordings, patientWords } from "@/lib/sheetHeader";
import { SheetBanner } from "./SheetBanner";

const chapterOf = new Map(presentationChapters.flatMap((c) => c.items.map((i) => [i.n, { name: c.name, seq: i.seq }] as const)));

/** One top banner for every presentation sheet (owner, 21 Dec 2026): chapter and P number, title, the patient's words, visit type, then sheet-specific lines. */
export function PresentationBanner({ p, visit, level = "h1", anchor, children, alsoSay = true }: { p: Presentation; visit: string; level?: "h1" | "p"; anchor?: string; children?: ReactNode; alsoSay?: boolean }) {
  const raw = (p.presentation ?? (p as { title?: string }).title ?? "") as string;
  const ch = chapterOf.get(p.number);
  const also = alsoSay ? otherWordings(raw) : [];
  return <SheetBanner level={level} {...(anchor ? { anchor } : {})} eyebrow={`GP ATLAS · THREE PAGE CLINICAL COMPASS · ${(ch?.name ?? "General practice").toUpperCase()} · P${ch?.seq ?? p.number}`} title={p.shortTitle || complaintOf(raw)} quote={patientWords(raw)}>
    <span><b>Visit:</b> {visit}</span>
    {children}
    {also.length ? <span><b>Patients may also say:</b> {also.map((w) => `“${w}”`).join(" · ")}</span> : null}
  </SheetBanner>;
}
