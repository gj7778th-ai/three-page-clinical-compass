// Read-only audit of deterministic matching and history placement. No clinical content is rewritten.
import {readdirSync,readFileSync,writeFileSync} from "node:fs";
import {clinicalIdentity,matchingTest} from "../src/lib/clinicalMatching.ts";
import {historyBucket} from "../src/lib/discriminatingQuestions.ts";
import {examinationFindings} from "../src/lib/diagnosticAccuracy.ts";
const oldName=s=>(s??"").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9 ]+/g," ").trim().split(/\s+/).slice(0,2).join(" ");
const stats={total:0,fullNameCollision:[],ambiguousTests:[],historyMoved:[],openingConditionCorrections:[],examinationIndexFlags:[]};
for(const f of readdirSync("src/data/pres").filter(f=>f.endsWith(".json"))){
 const p=JSON.parse(readFileSync(`src/data/pres/${f}`,"utf8"));stats.total++;
 const mg=new Map();
 for(const r of p.conditionMgmt??[]){const k=oldName(r.condition);if(!mg.has(k))mg.set(k,[]);mg.get(k).push(r.condition);}
 for(const [key,names] of mg)if(new Set(names.map(clinicalIdentity)).size>1)stats.fullNameCollision.push({n:p.number,key,names});
 for(const r of p.investigations??[]){if(!r?.test)continue;
  for(const [kind,rows,name] of [["pathology",p.positiveFindings?.bloods??[],x=>x.test],["imaging",p.positiveFindings?.imaging??[],x=>x.modality]]){
   const normalize=s=>(s??"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
   const t=normalize(r.test);const candidates=rows.filter(x=>{const k=normalize(name(x));return k&&(k.includes(t)||t.includes(k));});
   if(candidates.length>1&&!matchingTest(r.test,rows,name))stats.ambiguousTests.push({n:p.number,test:r.test,kind,candidates:candidates.map(name)});
  }
 }
 for(const [kind,rows,question] of [["history",p.history?.items??[],x=>x.question??x.detail],["detailed",p.template?.historyQuestions??[],x=>x.q],["discriminator",p.discriminators??[],x=>x.question]])for(const row of rows){const q=question(row);if(q&&historyBucket(q)!=="discriminator")stats.historyMoved.push({n:p.number,kind,bucket:historyBucket(q),question:q});}
 for(const row of p.openingQuestions??[])if(typeof row==="object"&&row.patientSays&&row.pointsTo&&row.patientSays!==row.pointsTo)stats.openingConditionCorrections.push({n:p.number,question:row.ask,condition:row.pointsTo});
 const rows=p.examination??[],findings=p.positiveFindings?.exam??[];const mapped=examinationFindings(rows,findings);
 rows.forEach((r,i)=>{if(Number.isInteger(r.findingIndex)&&findings[r.findingIndex]&&mapped[i]!==findings[r.findingIndex])stats.examinationIndexFlags.push({n:p.number,area:r.area,index:r.findingIndex,sign:findings[r.findingIndex].sign});});
}
if(process.argv.includes("--write"))writeFileSync("docs/audits/table-history-flags-20261218.json",JSON.stringify(stats,null,2)+"\n");
console.log(JSON.stringify(Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,Array.isArray(v)?v.length:v])),null,2));
