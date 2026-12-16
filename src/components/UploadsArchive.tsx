import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useIsOwnerOnly } from "@/lib/owner";

type BackupPart = { name: string; bytes: number; files: { name: string; bytes: number; sha256: string }[] };
type BackupManifest = { fileCount: number; totalBytes: number; parts: BackupPart[] };

/** Private storage policies, not this visibility check, enforce owner-only backup access. */
export function UploadsArchive() {
  const owner = useIsOwnerOnly();
  const [filter, setFilter] = useState("");
  const archive = useQuery({ queryKey: ["uploads-archive"], enabled: owner, queryFn: async (): Promise<BackupManifest> => {
    const { data, error } = await supabase.storage.from("uploads-archive").download("manifest.json");
    if (error || !data) throw new Error("The private archive is not ready yet.");
    return JSON.parse(await data.text());
  }, staleTime: 60_000 });
  const download = useMutation({ mutationFn: async (name: string) => {
    const { data, error } = await supabase.storage.from("uploads-archive").createSignedUrl(name, 60, { download: name });
    if (error || !data) throw new Error("Could not prepare this backup.");
    return data.signedUrl;
  }, onSuccess: (url) => { window.location.assign(url); } });
  if (!owner) return null;
  const parts = archive.data?.parts.filter((p) => !filter || p.files.some((f) => f.name.toLowerCase().includes(filter.toLowerCase()))) ?? [];
  return <section aria-label="Private uploads archive" className="mt-6 rounded-lg border bg-card p-4">
    <h2 className="font-display text-2xl font-bold">Private uploads archive</h2>
    <p className="mt-2 text-sm">Original uploads are preserved unchanged inside ZIP backups. Only the owner can open these files.</p>
    {archive.data && <p className="mt-2 font-semibold">{archive.data.fileCount.toLocaleString()} original files · {(archive.data.totalBytes / 1024 ** 3).toFixed(2)} GB · {archive.data.parts.length} ZIP parts</p>}
    {archive.isPending && <p className="mt-2">Loading backups…</p>}
    {archive.isError && <p role="alert" className="mt-2">The private backups are not available yet. <button type="button" onClick={() => archive.refetch()} className="underline">Refresh</button></p>}
    {archive.data && <label className="mt-3 block text-sm font-semibold">Find an uploaded file<input className="mt-1 w-full rounded border bg-background p-2" value={filter} onChange={(e) => setFilter(e.target.value)} /></label>}
    <ul className="mt-3 space-y-2">{parts.map((p) => <li key={p.name} className="rounded border p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><span className="min-w-0 font-semibold">{p.name}<span className="block text-xs font-normal">{p.files.length} files · {(p.bytes / 1024 ** 2).toFixed(1)} MB</span></span><button type="button" disabled={download.isPending} onClick={() => download.mutate(p.name)} className="rounded bg-primary px-3 py-2 text-sm text-primary-foreground">Download {p.name}</button></div>
      <details className="mt-2 text-sm"><summary className="cursor-pointer">Files in this ZIP</summary><ul className="mt-2 max-h-64 overflow-auto">{p.files.filter((f) => !filter || f.name.toLowerCase().includes(filter.toLowerCase())).map((f) => <li key={f.name} className="break-words border-t py-1">{f.name}</li>)}</ul></details>
    </li>)}</ul>
    {archive.data && parts.length === 0 && <p>No matching uploaded files.</p>}
    {download.isError && <p role="alert" className="mt-2 text-destructive">Could not prepare the download. Please try again.</p>}
  </section>;
}