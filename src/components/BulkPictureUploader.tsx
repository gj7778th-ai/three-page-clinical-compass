import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { uploadProblem } from "@/lib/pictureKeys";
import { bulkTarget, cleanTitle } from "@/lib/bulkPictures";

type Row = { file: File; title: string; page: string; status: "ready" | "uploading" | "done" | "error"; msg?: string | undefined };

/** Draws the dark-green GP ATLAS banner with the title above the picture (owner rule). */
async function stamp(file: File, title: string): Promise<Blob> {
  const img = await createImageBitmap(file);
  const bh = Math.max(56, Math.round(img.width * 0.06));
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height + bh;
  const g = c.getContext("2d")!;
  g.fillStyle = "#064e3b"; g.fillRect(0, 0, c.width, bh); g.drawImage(img, 0, bh);
  g.fillStyle = "#10b981"; g.fillRect(0, bh - 3, c.width, 3);
  const fs = Math.round(bh * 0.42); g.font = `bold ${fs}px sans-serif`; g.textBaseline = "middle";
  const bw = g.measureText("GP ATLAS").width + fs;
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(fs / 2, bh * 0.18, bw, bh * 0.6, fs / 2); g.fill();
  g.fillStyle = "#064e3b"; g.fillText("GP ATLAS", fs, bh * 0.48);
  let ts = fs; const t = title.toUpperCase(); g.font = `bold ${ts}px sans-serif`;
  while (g.measureText(t).width > c.width - bw - 3 * fs && ts > 10) { ts--; g.font = `bold ${ts}px sans-serif`; }
  g.fillStyle = "#fff"; g.fillText(t, fs * 1.5 + bw, bh * 0.48);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not prepare picture"))), "image/webp", 0.88));
}

export function BulkPictureUploader() {
  const [rows, setRows] = useState<Row[]>([]);
  const [dest, setDest] = useState("/clinical-plates");
  const [section, setSection] = useState("examination");
  const [busy, setBusy] = useState(false);
  const add = (files: FileList | null) => setRows((r) => [...r, ...Array.from(files ?? []).filter((f) => /image\/(jpeg|png|webp)/.test(f.type)).map((file) => ({ file, title: cleanTitle(file.name), page: bulkTarget(file.name, dest), status: "ready" as const }))]);
  const set = (i: number, p: Partial<Row>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const one = async (r: Row, i: number, n: number) => {
    set(i, { status: "uploading", msg: undefined });
    try {
      const bad = uploadProblem(r.file.type, r.file.size); if (bad) throw new Error(bad);
      const blob = await stamp(r.file, r.title);
      const path = `teaching/${crypto.randomUUID()}.webp`;
      const up = await supabase.storage.from("guide-pictures").upload(path, blob, { contentType: "image/webp" }); if (up.error) throw up.error;
      const { data: u } = await supabase.auth.getUser();
      const sheet = r.page.startsWith("/p/");
      const key = `space:${sheet ? section : "bulk"}#${Date.now()}${n}`;
      const { error } = await supabase.from("picture_overrides").insert({ page_path: r.page, picture_key: key, action: "replace", object_path: path, caption: r.title, updated_by: u.user?.id ?? "", updated_at: new Date().toISOString() });
      if (error) throw error;
      set(i, { status: "done" });
    } catch (e) { set(i, { status: "error", msg: e instanceof Error ? e.message : "Upload failed" }); }
  };
  const run = async () => {
    setBusy(true);
    const todo = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.status !== "done");
    for (let k = 0; k < todo.length; k += 5) await Promise.all(todo.slice(k, k + 5).map(({ r, i }, n) => one(r, i, k + n)));
    setBusy(false);
  };
  return (
    <section className="mt-8 rounded-md border p-4" aria-label="Bulk picture upload">
      <h2 className="text-lg font-bold text-primary">Bulk picture upload</h2>
      <p className="text-sm text-muted-foreground">Drop many pictures or a whole folder. Each gets the dark-green GP ATLAS banner with its title. Name files like P0026_ecg.jpg to send them straight to that presentation.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="text-sm">Default destination<select value={dest} onChange={(e) => setDest(e.target.value)} className="mt-1 block w-full rounded border bg-card p-2"><option value="/clinical-plates">Clinical plates (Atlas)</option><option value="/guide/radiology-album">Radiology Album</option><option value="/guide/clinical-picture-atlas">Clinical picture atlas</option><option value="/signs">Physical signs</option></select></label>
        <label className="text-sm">Section on presentation sheets<select value={section} onChange={(e) => setSection(e.target.value)} className="mt-1 block w-full rounded border bg-card p-2"><option value="examination">Physical examination</option><option value="investigations">Investigations</option><option value="owner-plate">Owner plate (hidden from readers)</option></select></label>
      </div>
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }} className="mt-3 rounded-md border-2 border-dashed p-6 text-center text-sm">
        Drag pictures here, or <label className="cursor-pointer underline">choose files<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => add(e.target.files)} /></label>
        {" "}or <label className="cursor-pointer underline">a folder<input type="file" multiple className="sr-only" {...{ webkitdirectory: "" }} onChange={(e) => add(e.target.files)} /></label>
      </div>
      {rows.length > 0 && <>
        <ul className="mt-3 space-y-2">{rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-2 text-sm">
            <img src={URL.createObjectURL(r.file)} alt="" className="h-12 w-12 rounded object-cover" />
            <div className="min-w-0"><input value={r.title} onChange={(e) => set(i, { title: e.target.value })} aria-label="Picture title" className="w-full rounded border bg-card px-2 py-1" /><input value={r.page} onChange={(e) => set(i, { page: e.target.value })} aria-label="Page" className="mt-1 w-full rounded border bg-card px-2 py-1 text-xs" /></div>
            <span className={r.status === "error" ? "text-destructive" : r.status === "done" ? "text-sec-green" : ""}>{r.status === "done" ? "✓ Uploaded" : r.status === "uploading" ? "Uploading…" : r.status === "error" ? `Failed: ${r.msg}` : "Ready"}</span>
          </li>))}</ul>
        <div className="mt-3 flex gap-2"><button type="button" disabled={busy} onClick={run} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{busy ? "Uploading…" : `Upload ${rows.filter((r) => r.status !== "done").length} pictures`}</button><button type="button" disabled={busy} onClick={() => setRows([])} className="rounded-md border px-4 py-2 text-sm">Clear list</button></div>
      </>}
    </section>
  );
}
