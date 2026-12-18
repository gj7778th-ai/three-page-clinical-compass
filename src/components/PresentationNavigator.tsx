import { useEffect, useState, type RefObject } from "react";
import { ArrowUp, ClipboardList, Stethoscope, Search, Pill, ShieldCheck, AlertTriangle, FlaskConical } from "lucide-react";
type Entry = { node: HTMLElement; title: string; step: string; additional: boolean };
const shortcuts = [
  { label: "Triage", pattern: /unwell|emergency assessment|immediate safety/i, icon: AlertTriangle, tone: "red" },
  { label: "History", pattern: /history|clarification questions/i, icon: ClipboardList, tone: "green" },
  { label: "Exam", pattern: /focused examination|mental state examination/i, icon: Stethoscope, tone: "teal" },
  { label: "Tests", pattern: /immediate & bedside office tests|investigations/i, icon: FlaskConical, tone: "blue" },
  { label: "Differentials", pattern: /differential diagnosis|clinical differential assessment/i, icon: Search, tone: "purple" },
  { label: "Treatment", pattern: /treatment of each|indicated medicines|management plan/i, icon: Pill, tone: "blue" },
  { label: "Safety net", pattern: /safety.netting|safety plan/i, icon: ShieldCheck, tone: "red" },
] as const;
/** Discover actual rendered sections so optional steps never produce dead links. */
export function PresentationNavigator({ scope, sheetKey }: { scope: RefObject<HTMLDivElement | null>; sheetKey: number }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const read = () => {
      setEntries(Array.from(root.querySelectorAll<HTMLElement>("[data-sheet-section]")).map(node => ({ node, title: node.dataset["sheetSection"] ?? "", step: node.dataset["step"] ?? "", additional: !!node.closest("#additional-sheet") })));
      setSelected("");
    };
    read();
    const observer = new MutationObserver(records => {
      if (records.some(record => [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some(n => n instanceof HTMLElement && (n.matches("[data-sheet-section]") || n.querySelector("[data-sheet-section]"))))) read();
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [scope, sheetKey]);
  const jump = (index: number) => {
    const entry = entries[index];
    if (!entry?.node.isConnected) return;
    const toggle = entry.node.querySelector<HTMLButtonElement>(":scope > .sec-h > [data-step-toggle]");
    if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    setSelected(String(index));
    requestAnimationFrame(() => {
      entry.node.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      toggle?.focus({ preventScroll: true });
    });
  };
  if (!entries.length) return null;
  return <nav aria-label="Jump to a clinical section" className="presentation-navigator no-print">
    <div className="presentation-shortcuts">
      {shortcuts.map(({ label, pattern, icon: Icon, tone }) => {
        const index = entries.findIndex(e => !e.additional && pattern.test(e.title));
        return index < 0 ? null : <button type="button" key={label} data-tone={tone} onClick={() => jump(index)} aria-current={selected === String(index) ? "location" : undefined}><Icon aria-hidden="true" size={15}/>{label}</button>;
      })}
      <button type="button" data-tone="blue" onClick={() => { window.scrollTo({top:0, behavior:"auto"}); setSelected(""); }}><ArrowUp aria-hidden="true" size={15}/>Top</button>
    </div>
    <label className="presentation-jump"><span>Jump to</span><select aria-label="Jump to any section" value={selected} onChange={e => { if(e.target.value !== "") jump(Number(e.target.value)); }}><option value="">Choose section…</option>{entries.map((entry,i) => <option key={i} value={i}>{entry.additional ? "Additional sheet · " : ""}{entry.step ? "Step " + entry.step + " · " : ""}{entry.title}</option>)}</select></label>
  </nav>;
}
