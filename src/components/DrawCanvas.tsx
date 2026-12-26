import { useCallback, useEffect, useRef, useState } from "react";
import { uploadProblem } from "@/lib/pictureKeys";

type Tool = "pen" | "line" | "arrow" | "box" | "circle" | "mask-box" | "mask-circle" | "text" | "eraser" | "move" | "remove" | "crop";
export type Shape = { tool: Tool; color: string; width: number; pts: [number, number][]; text?: string };
const BLANK: [number, number] = [1200, 800];
const LONG_SIDE = 1600;
const fit = (w: number, h: number): [number, number] => { const s = Math.min(1, LONG_SIDE / Math.max(w, h, 1)); return [Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))]; };
const fontOf = (s: Shape) => `bold ${14 + s.width * 3}px system-ui, sans-serif`;

/** Box around a mark, used to pick it up for moving or removing. */
function boundsOf(s: Shape, g: CanvasRenderingContext2D | null): [number, number, number, number] {
  if (s.tool === "text" && s.text) {
    const p = s.pts[0] ?? [0, 0]; const size = 14 + s.width * 3; let w = s.text.length * size * 0.6;
    if (g) { g.save(); g.font = fontOf(s); w = g.measureText(s.text).width; g.restore(); }
    return [p[0], p[1] - size, p[0] + w, p[1] + size * 0.3];
  }
  const xs = s.pts.map((p) => p[0]), ys = s.pts.map((p) => p[1]); const pad = 8 + s.width;
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
}

/**
 * Owner/editor picture editor: open, paste or draw a picture; add lines, arrows, boxes and labels; move or remove
 * marks; erase, crop and rotate; then save as a PNG. Nothing leaves the browser until Save.
 */
export function DrawCanvas({ background, onSave, onClose, busy, saveLabel }: { background: string | null; onSave: (png: Blob) => void; onClose: () => void; busy: boolean; saveLabel?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [bg, setBg] = useState<HTMLImageElement | null>(null);
  const [size, setSize] = useState<[number, number]>(BLANK);
  const [useBg, setUseBg] = useState(true);
  const [note, setNote] = useState("");
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#b42318");
  const [width, setWidth] = useState(4);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [redo, setRedo] = useState<Shape[]>([]);
  const cur = useRef<Shape | null>(null);
  const drag = useRef<{ i: number; last: [number, number] } | null>(null);
  const [W, H] = size;

  const setPicture = useCallback((img: HTMLImageElement) => { setBg(img); setSize(fit(img.naturalWidth || img.width, img.naturalHeight || img.height)); setUseBg(true); setShapes([]); setRedo([]); setNote(""); }, []);
  const loadUrl = useCallback((url: string, failed: string, revoke?: boolean) => {
    const img = new Image(); if (!url.startsWith("data:") && !url.startsWith("blob:")) img.crossOrigin = "anonymous";
    img.onload = () => { setPicture(img); if (revoke) URL.revokeObjectURL(url); };
    img.onerror = () => setNote(failed);
    img.src = url;
  }, [setPicture]);
  const loadBlob = useCallback((b: Blob) => {
    const bad = uploadProblem(b.type, b.size); if (bad) { setNote(bad); return; }
    loadUrl(URL.createObjectURL(b), "That picture could not be opened.", true);
  }, [loadUrl]);

  useEffect(() => { if (background) loadUrl(background, "The current picture could not be loaded; you can still open, paste or draw one."); }, [background, loadUrl]);
  // Ctrl+V anywhere while the editor is open puts the copied picture on the board.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/")); const f = item?.getAsFile();
      if (f) { e.preventDefault(); loadBlob(f); }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [loadBlob]);
  const pasteButton = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const it of items) { const t = it.types.find((x) => x.startsWith("image/")); if (t) { loadBlob(await it.getType(t)); return; } }
      setNote("No picture is copied yet. Copy a picture first, then paste.");
    } catch { setNote("Your browser did not allow reading the clipboard. Press Ctrl+V (or ⌘V) to paste instead."); }
  };

  const render = (g: CanvasRenderingContext2D, list: Shape[]) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
    if (useBg && bg) g.drawImage(bg, 0, 0, W, H);
    // Privacy masks always render last, so later labels and erasing cannot expose masked pixels.
    for (const sh of list.filter((s) => !s.tool.startsWith("mask-"))) drawShape(g, sh);
    for (const sh of list.filter((s) => s.tool.startsWith("mask-"))) drawShape(g, sh);
  };
  const paint = (extra?: Shape | null) => { const g = ref.current?.getContext("2d"); if (g) render(g, extra ? [...shapes, extra] : shapes); };
  useEffect(() => { paint(); }); // repaint after every change

  /** Flatten the board into the picture, optionally cropped or turned, so later marks sit on the result. */
  const bake = (crop?: [number, number, number, number], turn?: boolean) => {
    const full = document.createElement("canvas"); full.width = W; full.height = H; const fg = full.getContext("2d"); if (!fg) return;
    render(fg, shapes);
    const [x, y, w, h] = crop ?? [0, 0, W, H];
    const out = document.createElement("canvas"); out.width = turn ? h : w; out.height = turn ? w : h; const og = out.getContext("2d"); if (!og) return;
    if (turn) { og.translate(h, 0); og.rotate(Math.PI / 2); }
    og.drawImage(full, x, y, w, h, 0, 0, w, h);
    try { loadUrl(out.toDataURL("image/png"), "That change could not be applied."); }
    catch { setNote("This picture cannot be changed from here. Untick “Show the picture” to work on a blank page, or open your own copy."); }
  };

  const pos = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const hit = (p: [number, number]) => {
    const g = ref.current?.getContext("2d") ?? null;
    for (let i = shapes.length - 1; i >= 0; i--) { const s = shapes[i]; if (!s || s.tool === "eraser") continue; const [x1, y1, x2, y2] = boundsOf(s, g); if (p[0] >= x1 && p[0] <= x2 && p[1] >= y1 && p[1] <= y2) return i; }
    return -1;
  };
  const down = (e: React.PointerEvent) => {
    const p = pos(e);
    if (tool === "text") { const t = prompt("Label text"); if (t?.trim()) { setShapes((s) => [...s, { tool, color, width, pts: [p], text: t.trim() }]); setRedo([]); setTool("move"); } return; }
    if (tool === "remove") { const i = hit(p); if (i >= 0) { const gone = shapes[i]; setShapes(shapes.filter((_, j) => j !== i)); if (gone) setRedo([...redo, gone]); } return; }
    ref.current?.setPointerCapture(e.pointerId);
    if (tool === "move") { const i = hit(p); if (i >= 0) drag.current = { i, last: p }; return; }
    cur.current = { tool, color, width, pts: [p, p] };
  };
  const move = (e: React.PointerEvent) => {
    const p = pos(e);
    const d = drag.current;
    if (d) { const dx = p[0] - d.last[0], dy = p[1] - d.last[1]; d.last = p; setShapes((list) => list.map((s, j) => (j === d.i ? { ...s, pts: s.pts.map(([x, y]) => [x + dx, y + dy] as [number, number]) } : s))); return; }
    const s = cur.current; if (!s) return;
    if (s.tool === "pen" || s.tool === "eraser") s.pts.push(p); else s.pts[1] = p;
    paint(s);
  };
  const up = () => {
    drag.current = null;
    const s = cur.current; cur.current = null; if (!s) return;
    if (s.tool === "crop") {
      const [a, b] = [s.pts[0], s.pts[1]]; if (!a || !b) return;
      const x = Math.max(0, Math.round(Math.min(a[0], b[0]))), y = Math.max(0, Math.round(Math.min(a[1], b[1])));
      const w = Math.min(W - x, Math.round(Math.abs(b[0] - a[0]))), h = Math.min(H - y, Math.round(Math.abs(b[1] - a[1])));
      if (w > 20 && h > 20) bake([x, y, w, h]); else paint();
      setTool("pen"); return;
    }
    setShapes((x) => [...x, s]); setRedo([]);
  };
  const save = () => {
    paint();
    try { ref.current?.toBlob((b) => b && onSave(b), "image/png"); }
    catch { setNote("This picture cannot be saved from here. Untick “Show the picture” and save again, or open your own copy."); }
  };
  const btn = (on: boolean) => `rounded border px-2 py-1 text-sm font-semibold disabled:opacity-40 ${on ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`;
  const TOOLS: [Tool, string][] = [["pen", "✏️ Pen"], ["line", "／ Line"], ["arrow", "➜ Arrow"], ["box", "▭ Box"], ["circle", "◯ Circle"], ["mask-box", "Black rectangle"], ["mask-circle", "Black circle"], ["text", "T Label"], ["move", "✥ Move"], ["remove", "✕ Remove mark"], ["eraser", "⌫ Erase"], ["crop", "⛶ Crop"]];
  const HINT: Partial<Record<Tool, string>> = { "mask-box": "Drag over identifying details. The solid black mask is flattened into the saved picture.", "mask-circle": "Drag around identifying details. Keep the clinical finding visible.", text: "Tap where the label should go, then drag it into place.", move: "Drag a label or mark to move it.", remove: "Tap a label or mark to remove it.", eraser: "Rub over part of the picture to paint it out.", crop: "Drag a box around the part to keep." };
  return (
    <div className="space-y-2" data-testid="picture-editor">
      <div className="flex flex-wrap items-center gap-1">
        <label className={`${btn(false)} cursor-pointer`}>📂 Open picture
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Open picture" onChange={(e) => { const f = e.target.files?.[0]; if (f) loadBlob(f); e.target.value = ""; }} /></label>
        <button type="button" className={btn(false)} onClick={() => void pasteButton()}>📋 Paste picture</button>
        <button type="button" className={btn(false)} onClick={() => bake(undefined, true)}>⟳ Rotate</button>
        {bg && <label className="text-sm"><input type="checkbox" checked={useBg} onChange={(e) => setUseBg(e.target.checked)} /> Show the picture</label>}
      </div>
      <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Drawing tools">
        {TOOLS.map(([t, l]) => <button key={t} type="button" aria-pressed={tool === t} className={btn(tool === t)} onClick={() => setTool(t)}>{l}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm">Colour <input type="color" aria-label="Drawing colour" value={color} onChange={(e) => setColor(e.target.value)} className="h-6 w-8 align-middle" /></label>
        <label className="text-sm">Size <input type="range" min={1} max={20} value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Line and label size" className="w-24 align-middle" /></label>
        <button type="button" className={btn(false)} disabled={!shapes.length} onClick={() => { const last = shapes[shapes.length - 1]; if (last) { setShapes(shapes.slice(0, -1)); setRedo([...redo, last]); } }}>↶ Undo</button>
        <button type="button" className={btn(false)} disabled={!redo.length} onClick={() => { const last = redo[redo.length - 1]; if (last) { setRedo(redo.slice(0, -1)); setShapes([...shapes, last]); } }}>↷ Redo</button>
        <button type="button" className={btn(false)} disabled={!shapes.length} onClick={() => { if (confirm("Clear all your marks?")) { setShapes([]); setRedo([]); } }}>Clear marks</button>
      </div>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">{note || HINT[tool] || "Copy a picture anywhere and press Ctrl+V to paste it here."}</p>
      <p className="text-xs text-muted-foreground">Black masks permanently cover pixels in the saved copy. Check all identifying details; masking does not replace consent or permission to reuse a photograph.</p>
      <canvas ref={ref} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Picture editing board"
        className="mx-auto block max-h-[70vh] max-w-full touch-none rounded border bg-white" style={{ aspectRatio: `${W} / ${H}`, cursor: tool === "move" ? "move" : tool === "remove" ? "pointer" : "crosshair" }} />
      <div className="flex justify-end gap-2">
        <button type="button" className={btn(false)} onClick={onClose}>Cancel</button>
        <button type="button" disabled={busy} onClick={save} className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : saveLabel ?? "💾 Save picture"}</button>
      </div>
    </div>
  );
}

export function drawShape(g: CanvasRenderingContext2D, s: Shape) {
  g.save(); g.strokeStyle = s.tool === "eraser" ? "#ffffff" : s.color; g.fillStyle = s.color; g.lineWidth = s.tool === "eraser" ? s.width * 4 : s.width; g.lineCap = "round"; g.lineJoin = "round";
  const [a, b] = [s.pts[0], s.pts[1] ?? s.pts[0]]; if (!a || !b) { g.restore(); return; }
  g.beginPath();
  if (s.tool === "pen" || s.tool === "eraser") { g.moveTo(a[0], a[1]); for (const p of s.pts) g.lineTo(p[0], p[1]); g.stroke(); }
  else if (s.tool === "line" || s.tool === "arrow") {
    g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    if (s.tool === "arrow") { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const L = 12 + s.width * 3; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)); g.lineTo(b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)); g.closePath(); g.fill(); }
  } else if (s.tool === "mask-box") { g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#000000"; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  else if (s.tool === "mask-circle") { g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#000000"; g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2); g.fill(); }
  else if (s.tool === "box") g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  else if (s.tool === "crop") { g.setLineDash([8, 6]); g.lineWidth = 2; g.strokeStyle = "#111827"; g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  else if (s.tool === "circle") { g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2); g.stroke(); }
  else if (s.tool === "text" && s.text) { g.font = fontOf(s); g.lineWidth = 4; g.strokeStyle = "#ffffff"; g.strokeText(s.text, a[0], a[1]); g.fillText(s.text, a[0], a[1]); }
  g.restore();
}
