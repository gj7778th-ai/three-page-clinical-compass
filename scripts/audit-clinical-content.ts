/**
 * GP Atlas content coverage audit.
 * Run: npx tsx scripts/audit-clinical-content.ts
 * Writes a deterministic JSON backlog; does not alter clinical content.
 */
import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const read=(p:string)=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
type Catalogue={n:number;t:string;s?:string;sys?:string};
type Finding={id:number;title:string;specialty:string;status:"missing"|"incomplete"|"review";missing:string[];path:string};
function audit(kind:"presentation"|"condition",catalogue:Catalogue[],folder:string):Finding[]{
 const findings:Finding[]=[];
 for(const row of catalogue){
  const file=path.join(folder,String(row.n).padStart(4,"0")+".json");
  const full=path.join(root,file);\n  const alternate=kind==="presentation"?path.join(root,"src/data/cardio",String(row.n).padStart(3,"0")+".json"):null;
  if(!fs.existsSync(full)&&!(alternate&&fs.existsSync(alternate))){findings.push({id:row.n,title:row.t,specialty:row.s||row.sys||"",status:"missing",missing:["file"],path:file});continue}
  let doc:any;
  try{doc=JSON.parse(fs.readFileSync(fs.existsSync(full)?full:alternate!,"utf8"))}catch{findings.push({id:row.n,title:row.t,specialty:row.s||row.sys||"",status:"incomplete",missing:["invalid JSON"],path:file});continue}
  const absent:string[]=[];
  const has=(v:unknown)=>Array.isArray(v)?v.length>0:typeof v==="string"?v.trim().length>0:!!v;
  if(kind==="presentation"){
   for(const key of ["triage","history","examination","investigations","differentials","pathway","safetyNet","references"]){if(!has(doc[key]))absent.push(key)}
   if(!has(doc.conditionMgmt))absent.push("condition-specific management");
  }else{
   for(const key of ["summary","keyFeatures","redFlags","diagnosis","firstLine","refer"]){if(!has(doc.short?.[key]))absent.push("short."+key)}
   for(const key of ["definition","pathophysiology","history","examination","investigations","differentials","management","drugs","referral","followUp"]){if(!has(doc.long?.[key]))absent.push("long."+key)}
  }
  // A populated field is not necessarily clinically correct: all existing files require clinical review.
  findings.push({id:row.n,title:row.t,specialty:row.s||row.sys||"",status:absent.length?"incomplete":"review",missing:absent,path:file});
 }
 return findings;
}
const presentations=audit("presentation",read("src/data/catalogue.json"),"src/data/pres");
const conditions=audit("condition",read("src/data/conditions.json"),"src/data/cond");
const summarize=(rows:Finding[])=>({total:rows.length,missing:rows.filter(x=>x.status==="missing").length,incomplete:rows.filter(x=>x.status==="incomplete").length,needsClinicalReview:rows.filter(x=>x.status==="review").length});
const output={generatedAt:new Date().toISOString(),note:"Structural completeness only; not a clinical validation. Existing data are not automatically verified.",presentations:summarize(presentations),conditions:summarize(conditions),backlog:{presentations:presentations.filter(x=>x.status!=="review"),conditions:conditions.filter(x=>x.status!=="review")}};
fs.mkdirSync(path.join(root,"reports"),{recursive:true});
fs.writeFileSync(path.join(root,"reports","clinical-coverage.json"),JSON.stringify(output,null,2)+"\n");
console.log(JSON.stringify({presentations:output.presentations,conditions:output.conditions},null,2));
