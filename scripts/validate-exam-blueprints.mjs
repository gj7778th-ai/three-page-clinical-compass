/** Zero-dependency exam blueprint integrity audit. Run: node scripts/validate-exam-blueprints.mjs */
import { readFileSync } from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../src/data/exam-studio/blueprints.v1.json',import.meta.url),'utf8'));
const errors=[];
const ids=new Set();
if(!/^\d{4}-\d{2}-\d{2}\.\d+$/.test(data.blueprintVersion)) errors.push('Invalid blueprint version');
if(!String(data.policy.generationGate).startsWith('DISABLED')) errors.push('Unsafe generation gate');
if(data.policy.officialSourcesOnlyForVerified!==true) errors.push('Official-source enforcement disabled');
if(data.policy.unpublishedSpecialtyPercentages!=='null') errors.push('Unknown specialty weight policy changed');
if(!Array.isArray(data.exams)||data.exams.length<13)errors.push('Expected 13 exam configurations');
for(const e of data.exams){
 if(ids.has(e.id)) errors.push('Duplicate exam id: '+e.id);ids.add(e.id);
 if(!e.sources?.length || e.sources.some(s=>!/^https:\/\//.test(s.url)||!s.verifiedOn||s.authority!=='official'))errors.push(e.id+': source metadata missing');
 for(const [name,weights] of [['specialty',e.specialtyPercentages],['patient group',e.patientGroupPercentages??null]])if(weights!==null){
  const vals=Object.values(weights);
  if(!vals.length||vals.some(x=>typeof x!=='number'||x<0)||Math.abs(vals.reduce((a,b)=>a+b,0)-100)>0.01)errors.push(e.id+': invalid '+name+' weights');
 }
 for(const d of e.domains||[])if(d.percent!==null&&(typeof d.percent!=='number'||d.percent<0||d.percent>100))errors.push(e.id+': invalid domain percentage');
 if(e.items!==null&&(!Number.isInteger(e.items)||e.items<1))errors.push(e.id+': invalid item count');
 if(e.status?.startsWith('verified')&&!e.sources?.some(s=>s.authority==='official'))errors.push(e.id+': verified without official source');
 if(!e.status||!e.college||!e.exam||!e.format)errors.push(e.id+': missing required metadata');
 if(e.status==='blocked-official-detail'&&e.specialtyPercentages!==null)errors.push(e.id+': blocked exam cannot have verified weights');
 if(e.id==='rcgp-akt'&&(e.items!==160||e.durationMinutes!==160||JSON.stringify(e.domains.map(x=>x.percent))!==JSON.stringify([80,10,10])))errors.push('RCGP AKT official blueprint regression');
 if(e.id==='racgp-kfp'&&(e.items!==70||e.format!=='multiple-selection'))errors.push('RACGP KFP format regression');
 if(e.id==='acrrm-stamps'&&(!e.rubric.includes('48 ratings')||!e.rubric.includes('336')||e.items!==8))errors.push('ACRRM StAMPS scoring regression');
 if(e.id==='rnzcgp-gpep'&&(e.items!==null||e.durationMinutes!==null))errors.push('RNZCGP unsupported exam counts');
 if(e.id==='amc-mcq'&&(e.specialtyPercentages!==null||!e.patientGroupPercentages||Math.abs(Object.values(e.patientGroupPercentages).reduce((a,b)=>a+b,0)-100)>0.01))errors.push('AMC V8 patient-group weights incorrectly classified');
 if(e.id==='amc-clinical'&&(e.items!==16||e.scoredStations!==14||e.pilotStations!==2||e.restStations!==4))errors.push('AMC clinical pilot/scored station regression');
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('PASS: '+data.exams.length+' exam configurations; version '+data.blueprintVersion+'; generation disabled');
