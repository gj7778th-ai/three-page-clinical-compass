import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
vi.mock('@tanstack/react-router',()=>({Link:({children}:{children?:ReactNode})=><a>{children}</a>,useHydrated:()=>true}));
vi.mock('@/lib/owner',()=>({useAllOverrides:()=>({data:[]})}));
import { MasterSheet } from '@/components/MasterSheet';
import { createHash } from 'node:crypto';
const batch=JSON.parse(readFileSync('scripts/management-reviewed-batch1.json','utf8'));
const audit=JSON.parse(readFileSync('docs/audits/management-reviewed-batch1-20261227.json','utf8'));
describe('source-checked first management batch',()=>{
 it('preserves every pre-existing source byte',()=>{
  // Later recorded writes to the same files are undone newest first, each checked against its own recorded hash, before this batch is removed.
  type Write={path:string;preSha256:string;ops:{at:number;length:number;original:string}[]};
  const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
  const load=(p:string)=>existsSync(p)?JSON.parse(readFileSync(p,'utf8')):null;
  const later:Write[]=[];
  later.push(...((load('docs/audits/step11-fill-20261229.json')?.writes??[]) as Write[]));
  for(const f of ['docs/audits/step11-upload-import-20261231.json','docs/audits/step11-upload-safety-20261231.json'])later.push(...(Object.values(load(f)?.sheets??{}) as Write[]));
  if(existsSync('docs/audits/sheet-writes'))for(const name of readdirSync('docs/audits/sheet-writes').filter(x=>x.endsWith('.json')).sort())later.push(...(load(`docs/audits/sheet-writes/${name}`).writes as Write[]));
  for(const record of audit.changes){
   let text=readFileSync(record.path,'utf8');
   for(const write of later.filter(w=>w.path===record.path).reverse()){
    for(const op of write.ops.slice().reverse())text=text.slice(0,op.at)+op.original+text.slice(op.at+op.length);
    expect(sha(text),record.path).toBe(write.preSha256);
   }
   const original=text.slice(0,record.insertionAt)+text.slice(record.insertionAt+record.insertionLength);
   expect(sha(original),record.path).toBe(record.originalSha256);
  }
 });
 it('renders verified medication, dose and safety details inside Step 11 on all five sheets',()=>{
  for(const record of audit.changes){
   const p={...JSON.parse(readFileSync(record.path,'utf8')),number:Number(record.path.match(/(\d+)\.json$/)![1])};
   const dom=new DOMParser().parseFromString(renderToStaticMarkup(<MasterSheet p={p}/>),'text/html');
   const rows=[...dom.querySelectorAll('[data-step="11"] tr')];
   // An entry is shown in its own row, or inside the one diagnosis it is joined to under its own name (owner 28 Dec 2026: one Step 11 table).
   const matching=rows.filter(row=>record.conditions.includes(row.querySelector('td')?.childNodes[0]?.textContent)||record.conditions.some((c:string)=>(row.textContent??'').includes(`${c} · option`)));
   expect(matching.length,record.path).toBeGreaterThan(0);
   const text=matching.map(row=>row.textContent).join(' ');
   if(p.number===1828){expect(text).toContain(batch.child.medication);expect(text).not.toContain('4 mg orally initially');}
   else{expect(text).toContain('maximum 16 mg in 24 hours');expect(text).toContain('hypersensitivity');expect(text).toContain('48 hours');}
  }
 });
 it('does not mark the source-checked additions as clinician-reviewed',()=>{
  for(const record of audit.changes){
   const p=JSON.parse(readFileSync(record.path,'utf8'));
   for(const row of p.conditionMgmt.filter((x:{managementSource?:string})=>x.managementSource?.startsWith('Source-checked development addition'))){expect(row.managementSource).toContain('clinician review required');expect(row.managementSource).toContain('https://');}
  }
 });
});
