import {readFileSync} from 'node:fs';
const base=new URL('../src/data/exam-studio/',import.meta.url);
const b=JSON.parse(readFileSync(new URL('blueprints.v1.json',base),'utf8'));
const d=JSON.parse(readFileSync(new URL('case-drafts.2026-11-14.json',base),'utf8'));
const ids=new Set(b.exams.map(x=>x.id));const seen=new Set();const errors=[];
if(d.generationEnabled!==false||d.scoringEnabled!==false)errors.push('Draft generation/scoring must remain disabled');
for(const c of d.items){
 if(seen.has(c.id))errors.push(c.id+': duplicate');seen.add(c.id);
 if(!ids.has(c.examId))errors.push(c.id+': missing blueprint');
 if(c.reviewStatus!=='draft-clinical-review-required')errors.push(c.id+': unreviewed release');
 if(!c.candidatePrompt||!c.rationale||!c.examinerKey?.length||!c.criticalErrors?.length)errors.push(c.id+': missing examiner/safety content');
 if(!c.sources?.some(s=>s.type==='gp-atlas'&&/^src\\/data\\/pres\\/\\d{4}\\.json$/.test(s.path)))errors.push(c.id+': missing sheet source');
 if(!c.sources?.some(s=>s.url?.startsWith('https://')))errors.push(c.id+': missing external reference');
 if(c.examId==='racgp-kfp'){
  if(c.stationType!=='multiple-selection'||!c.options?.length)errors.push(c.id+': KFP response format');
  const correct=c.options.filter(o=>o.correct).length;
  if(correct<2||correct>6||c.options.some(o=>!o.rationale))errors.push(c.id+': KFP selection/rationale invalid');
 }
}
if(errors.length){console.error(errors.join('\\n'));process.exitCode=1;}
else console.log('PASS '+d.items.length+' draft cases; '+seen.size+' distinct IDs; clinical review still required');
