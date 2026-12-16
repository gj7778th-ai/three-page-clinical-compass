import { useEffect, useRef, useState } from "react";

type Tool = "pen" | "line" | "arrow" | "box" | "circle" | "text" | "eraser";
type Shape = { tool: Tool; color: string; width: number; pts: [number, number][]; text?: string };
const W = 1200, H = 800;

/** Owner/editor drawing board: draw or label over the current picture (or a blank page), then save as a PNG. */
export function DrawCanvas({ background, onSave, onClose, busy }: { background: string | null; onSave: (png: Blob) => void; onClose: () => void; busy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [bg, setBg] = useState<HTMLImageElement | null>(null);
  const [useBg, setUseBg] = useState(!!background);
  const [bgNote, setBgNote] = useState("");
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#b42318");
  const [width, setWidth] = useState(4);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [redo, setRedo] = useState<Shape[]>([]);
  const cur = useRef<Shape | null>(null);

  useEffect(() => {
    if (!background) return;
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => setBg(img);
    img.onerror = () => setBgNote("The current picture could not be loaded as a background; you can still draw on a blank page.");
    img.src = background;
  }, [background]);

  const paint = (extra?: Shape | null) => {
    const c = ref.current; const g = c?.getContext("2d"); if (!c || !g) return;
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
    if (useBg && bg) { const s = Math.min(W / bg.width, H / bg.height); const w = bg.width * s, h = bg.height * s; g.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h); }
    for (const sh of extra ? [...shapes, extra] : shapes) drawShape(g, sh);
  };
  useEffect(() => { paint(); }); // repaint after every change

  const pos = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const down = (e: React.PointerEvent) => {
    const p = pos(e);
    if (tool === "text") { const t = prompt("Label text"); if (t?.trim()) { setShapes((s) => [...s, { tool, color, width, pts: [p], text: t.trim() }]); setRedo([]); } return; }
    ref.current?.setPointerCapture(e.pointerId); cur.current = { tool, color, width, pts: [p, p] };
  };
  const move = (e: React.PointerEvent) => {
    const s = cur.current; if (!s) return; const p = pos(e);
    if (s.tool === "pen" || s.tool === "eraser") s.pts.push(p); else s.pts[1] = p;
    paint(s);
  };
  const up = () => { const s = cur.current; cur.current = null; if (s) { setShapes((x) => [...x, s]); setRedo([]); } };
  const save = () => {
    paint();
    try { ref.current?.toBlob((b) => b && onSave(b), "image/png"); }
    catch { setBgNote("This picture's background cannot be saved from here. Untick “Draw over the current picture” and save again."); }
  };
  const btn = (on: boolean) => `rounded border px-2 py-1 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`;
  const TOOLS: [Tool, string][] = [["pen", "✏️ Pen"], ["line", "／ Line"], ["arrow", "➜ Arrow"], ["box", "▭ Box"], ["circle", "◯ Circle"], ["text", "T Label"], ["eraser", "⌫ Eraser"]];
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        {TOOLS.map(([t, l]) => <button key={t} type="button" className={btn(tool === t)} onClick={() => setTool(t)}>{l}</button>)}
        <label className="ml-1 text-sm">Colour <input type="color" aria-label="Drawing colour" value={color} onChange={(e) => setColor(e.target.value)} className="h-6 w-8 align-middle" /></label>
        <label className="text-sm">Thickness <input type="range" min={1} max={20} value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Line thickness" className="w-20 align-middle" /></label>
        <button type="button" className={btn(false)} disabled={!shapes.length} onClick={() => { const last = shapes[shapes.length - 1]; if (last) { setShapes(shapes.slice(0, -1)); setRedo([...redo, last]); } }}>↶ Undo</button>
        <button type="button" className={btn(false)} disabled={!redo.length} onClick={() => { const last = redo[redo.length - 1]; if (last) { setRedo(redo.slice(0, -1)); setShapes([...shapes, last]); } }}>↷ Redo</button>
        <button type="button" className={btn(false)} onClick={() => { if (confirm("Clear the drawing?")) { setShapes([]); setRedo([]); } }}>Clear</button>
        {background && <label className="text-sm"><input type="checkbox" checked={useBg} onChange={(e) => setUseBg(e.target.checked)} /> Draw over the current picture</label>}
      </div>
      {bgNote && <p role="status" className="text-sm text-muted-foreground">{bgNote}</p>}
      <canvas ref={ref} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} aria-label="Drawing board"
        className="w-full touch-none rounded border bg-white" style={{ aspectRatio: `${W} / ${H}`, cursor: "crosshair" }} />
      <div className="flex justify-end gap-2">
        <button type="button" className={btn(false)} onClick={onClose}>Cancel</button>
        <button type="button" disabled={busy} onClick={save} className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "💾 Save drawing as this picture"}</button>
      </div>
    </div>
  );
}

function drawShape(g: CanvasRenderingContext2D, s: Shape) {
  g.save(); g.strokeStyle = s.tool === "eraser" ? "#ffffff" : s.color; g.fillStyle = s.color; g.lineWidth = s.tool === "eraser" ? s.width * 4 : s.width; g.lineCap = "round"; g.lineJoin = "round";
  const [a, b] = [s.pts[0], s.pts[1] ?? s.pts[0]]; if (!a || !b) { g.restore(); return; }
  g.beginPath();
  if (s.tool === "pen" || s.tool === "eraser") { g.moveTo(a[0], a[1]); for (const p of s.pts) g.lineTo(p[0], p[1]); g.stroke(); }
  else if (s.tool === "line" || s.tool === "arrow") {
    g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    if (s.tool === "arrow") { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const L = 12 + s.width * 3; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)); g.lineTo(b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)); g.closePath(); g.fill(); }
  } else if (s.tool === "box") g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  else if (s.tool === "circle") { g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2); g.stroke(); }
  else if (s.tool === "text" && s.text) { g.font = `bold ${14 + s.width * 3}px system-ui, sans-serif`; g.lineWidth = 4; g.strokeStyle = "#ffffff"; g.strokeText(s.text, a[0], a[1]); g.fillText(s.text, a[0], a[1]); }
  g.restore();
}
