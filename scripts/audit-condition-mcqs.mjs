// Read-only question inventory. Run: node scripts/audit-condition-mcqs.mjs [--max=587] [--target=3]
import fs from "node:fs";
import path from "node:path";
const arg = (name, fallback) => Number(process.argv.find(x => x.startsWith("--"+name+"="))?.split("=")[1] ?? fallback);
const max = arg("max",587), target = arg("target",3);
const cat = JSON.parse(fs.readFileSync("src/data/conditions.json","utf8"));
const root = "drafts/condition-batches";
const drafts = new Map(), collisions = [];
if (fs.existsSync(root)) for (const file of fs.readdirSync(root).filter(x=>/^batch-.*\.json$/.test(x)).sort()) {
  const bundle = JSON.parse(fs.readFileSync(path.join(root,file),"utf8"));
  for (const record of bundle.records ?? []) {
    if (drafts.has(record.n)) collisions.push({n:record.n,files:[drafts.get(record.n).file,file]});
    drafts.set(record.n,{...record,file});
  }
}
const report = [];
for (const entry of cat.filter(x=>x.n<=max)) {
  const n = entry.n, file = "src/data/cond/"+String(n).padStart(4,"0")+".json";
  const native = fs.existsSync(file), d = native ? JSON.parse(fs.readFileSync(file,"utf8")) : drafts.get(n);
  const questions = Array.isArray(d?.questions) ? d.questions : [];
  const invalid = questions.flatMap((q,i) => {
    const errors=[];
    if(typeof q.q!=="string"||!q.q.trim()) errors.push("missing stem");
    if(!Array.isArray(q.options)||q.options.length!==5||q.options.some(x=>typeof x!=="string"||!x.trim())||new Set(q.options.map(x=>String(x).trim().toLowerCase())).size!==5) errors.push("options must be five distinct nonempty strings");
    if(!Array.isArray(q.options)||q.options.filter(x=>x===q.answer).length!==1) errors.push("answer not uniquely in options");
    if(typeof q.explanation!=="string"||!q.explanation.trim()) errors.push("missing explanation");
    return errors.length?[{question:i+1,errors}]:[];
  });
  const status = native?"native":d?.status==="catalogue_metadata_not_a_condition"?"catalogue_metadata":d?.canonicalConditionId?"proposed_alias":d?"draft":"unbuilt";
  const eligible = status==="native"||status==="draft";
  report.push({n,title:entry.t,status,file:native?file:d?.file??null,questions:questions.length,missingToTarget:eligible?Math.max(0,target-questions.length):null,invalid,titleMismatch:d&&d.title!==entry.t?d.title:null,needsClinicalReview:eligible,canonicalConditionId:d?.canonicalConditionId??null});
}
const count = (predicate)=>report.filter(predicate).length;
const summary={catalogueEntries:report.length,native:count(x=>x.status==="native"),draft:count(x=>x.status==="draft"),aliases:count(x=>x.status==="proposed_alias"),metadata:count(x=>x.status==="catalogue_metadata"),unbuilt:count(x=>x.status==="unbuilt"),zeroQuestions:count(x=>x.missingToTarget!==null&&x.questions===0),belowTarget:count(x=>x.missingToTarget>0),questions:report.reduce((a,x)=>a+x.questions,0),missingToTarget:report.reduce((a,x)=>a+(x.missingToTarget??0),0),invalidQuestionRecords:count(x=>x.invalid.length>0),titleMismatches:count(x=>x.titleMismatch),draftCollisions:collisions.length};
fs.mkdirSync("reports",{recursive:true});
fs.writeFileSync("reports/condition-mcq-audit.json",JSON.stringify({max,target,summary,collisions,records:report},null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
console.log("Missing/invalid question IDs:",report.filter(x=>x.missingToTarget>0||x.invalid.length).map(x=>"C"+x.n+"("+x.questions+")").join(", "));
console.log("Structural inventory only; does not certify clinical or exam accuracy.");
