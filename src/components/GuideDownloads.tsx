import { useQuery } from '@tanstack/react-query';
export type TemplateDownload={name:string;file:string;guide:string;format:string;example?:string};
export function GuideDownloads({slug}:{slug?:string}){
 const q=useQuery({queryKey:['template-downloads'],queryFn:async()=>{const r=await fetch('/downloads/templates.json');if(!r.ok)throw new Error('Downloads unavailable');return r.json() as Promise<TemplateDownload[]>;}});
 const files=(q.data ?? []).filter(f=>!slug || f.guide===slug);
 if(!files.length)return null;
 return <section className="my-4 rounded-lg border bg-secondary p-4"><h2 className="font-display text-xl font-bold text-primary">Downloadable templates</h2><p className="my-2 text-sm">Editable educational templates from your supplied documents. Each download keeps the blank template first, followed by a worked example filled in for a fictional case. Adapt to verified facts and use official statutory forms where required. TXT opens in a text editor; MD is editable plain text; DOCX opens in Word.</p><ul className="grid gap-2 sm:grid-cols-2">{files.map(f=><li key={f.file}><a href={`/downloads/${f.file}`} download={f.file} className="block rounded border bg-card p-3 text-sm font-semibold text-primary hover:bg-secondary">Download {f.name} ({f.format}){f.example && <span className="mt-1 block text-xs font-normal text-foreground">Example case inside: {f.example}</span>}</a></li>)}</ul></section>;
}
