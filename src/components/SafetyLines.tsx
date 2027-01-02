/** Safety lines stacked under a dose or regimen (owner, 1–2 Jan 2027): small type, colour-coded labels, every original phrase kept. */
export function Safety({ doseNote, contra, se, serious, interactions, monitoring }: { doseNote?: string | undefined; contra?: string | undefined; se?: string | undefined; serious?: string | undefined; interactions?: string | undefined; monitoring?: string | undefined }) {
  const items = [["contra", "Contraindications", contra], ["se", "Side effects", se], ["serious", "Serious", serious], ["interact", "Interactions", interactions], ["monitor", "Monitoring", monitoring]] as const;
  return <>{doseNote ? <p className="cp-safety" data-kind="dose"><b>Strength and administration:</b> {doseNote}</p> : null}{items.map(([kind, label, text]) => text?.trim() && text.trim() !== "—" ? <p key={kind} className="cp-safety" data-kind={kind}><b>{label}:</b> {text}</p> : null)}</>;
}
