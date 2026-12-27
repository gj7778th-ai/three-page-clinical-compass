// Exact-target, append-only clinical additions. Dry-run by default; never overwrite original regimens.
import { readFileSync, writeFileSync } from 'node:fs';
import { appendManagementText } from './complete-management-from-source';
const batch = JSON.parse(readFileSync('scripts/management-reviewed-batch1.json','utf8'));
const marker = 'Source-checked development addition 2026-12-27 batch 1; clinician review required';
const sources = batch.sources.map((s: {title:string;url:string}) => `${s.title}: ${s.url}`).join('\n');
const changes = [];
for (const target of [...batch.adultTargets, {number:batch.child.number, conditions:[batch.child.condition]}]) {
 const path = `src/data/pres/${String(target.number).padStart(4,'0')}.json`;
 const original = readFileSync(path,'utf8'); const p=JSON.parse(original);
 const detail=target.number===1828 ? batch.child : batch.adult;
 const additions=target.conditions.filter((condition:string)=>!p.conditionMgmt.some((r: {condition:string;managementSource?:string})=>r.condition===condition && r.managementSource?.startsWith(marker))).map((condition:string)=>({condition,initialManagement:detail.initialManagement,medication:detail.medication,medicines:detail.medicines,sideEffects:detail.sideEffects,contraindications:detail.contraindications,monitoring:detail.monitoring,managementSource:`${marker}\n${sources}`}));
 const edit=appendManagementText(original,additions);
 if (edit && process.argv.includes('--write')) writeFileSync(path,edit.output);
 if (edit) {const {output,...record}=edit;changes.push({path,added:additions.length,conditions:target.conditions,...record});}
}
if(process.argv.includes('--write') && changes.length) writeFileSync('docs/audits/management-reviewed-batch1-20261227.json',JSON.stringify({checked:batch.checked,scope:batch.limitations,sources:batch.sources,changes},null,1)+'\n');
console.log(JSON.stringify({mode:process.argv.includes('--write')?'write':'dry-run',sheets:changes.length,entries:changes.reduce((n,x)=>n+x.added,0)}));
