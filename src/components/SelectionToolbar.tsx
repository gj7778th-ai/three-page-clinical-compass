import { useEffect, useState } from "react";
import { useIsOwner } from "@/lib/owner";

/** Owner/editors: floating Copy / Edit here / Print selection bar over selected page text. */
export function SelectionToolbar() {
  const privileged = useIsOwner();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!privileged) return;
    const onUp = () => setTimeout(() => {
      const s = window.getSelection();
      if (!s || s.isCollapsed || !s.toString().trim()) return setPos(null);
      const a = s.anchorNode instanceof HTMLElement ? s.anchorNode : s.anchorNode?.parentElement;
      if (a?.closest("input,textarea,[data-selection-bar]")) return;
      const r = s.getRangeAt(0).getBoundingClientRect();
      setPos({ x: Math.max(8, r.left + window.scrollX), y: r.top + window.scrollY - 44 });
    }, 0);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("keyup", onUp);
    return () => { document.removeEventListener("mouseup", onUp); document.removeEventListener("keyup", onUp); };
  }, [privileged]);
  if (!privileged || !pos) return null;
  const text = () => window.getSelection()?.toString() ?? "";
  const printSel = () => {
    const s = window.getSelection(); if (!s?.rangeCount) return;
    const d = document.createElement("div"); d.appendChild(s.getRangeAt(0).cloneContents());
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><title>Print selection</title></head><body style="font-family:sans-serif;padding:24px">${d.innerHTML}</body></html>`);
    w.document.close(); w.focus(); w.print();
  };
  const editHere = () => (document.querySelector("[data-edit-on-page]") as HTMLButtonElement | null)?.click() ?? alert("This page has no on-page editor; use the Edit button in the owner bar.");
  const b = "rounded px-2 py-1 text-xs font-semibold text-white hover:bg-white/20";
  return (
    <div data-selection-bar className="no-print absolute z-50 flex gap-1 rounded-md bg-[oklch(0.3_0.06_160)] p-1 shadow-lg" style={{ left: pos.x, top: pos.y }} onMouseDown={(e) => e.preventDefault()}>
      <button className={b} onClick={() => { void navigator.clipboard.writeText(text()); setPos(null); }}>📋 Copy</button>
      <button className={b} onClick={() => { setPos(null); editHere(); }}>✏️ Edit here</button>
      <button className={b} onClick={() => { printSel(); setPos(null); }}>🖨 Print selection</button>
    </div>
  );
}
