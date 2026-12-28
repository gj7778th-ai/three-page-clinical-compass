import { readFileSync } from 'node:fs';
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
  for(const record of audit.changes){
   const text=readFileSync(record.path,'utf8');
   const original=text.slice(0,record.insertionAt)+text.slice(record.insertionAt+record.insertionLength);
   expect(createHash('sha256').update(original).digest('hex')).toBe(record.originalSha256);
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
