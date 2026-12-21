import { CLINICAL_ICONS } from "@/lib/clinicalIcons";
import { useState } from "react";

/** Reference-only actions: the clinician chooses what applies, never patient data. */
export function ActionDisclosure({ tone, title, items }: {
  tone: "emergency" | "well" | "unwell"; title: string; items: readonly string[];
}) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  const Icon = CLINICAL_ICONS[tone];
  return <details className="cp-source-detail" data-urgency={tone} open={open}>
    <summary className="flex items-center gap-2" onClick={e => { e.preventDefault(); setOpen(value => !value); }}>
      <Icon aria-hidden="true" /><b>{title}</b><span aria-hidden="true">{open ? "▾" : "▸"}</span>
    </summary>
    <ul className="cp-list">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
  </details>;
}