/** GP Atlas Exam Studio: no AI calls, no clinical claims fabricated from index titles. */
import catalogue from "../data/catalogue.json";
import conditions from "../data/conditions.json";
export type College = "RACGP"|"ACRRM"|"RCGP"|"AMC"|"Custom";
export type Exam = "CCE"|"AKT"|"KFP"|"StAMPS"|"SCA"|"OSCE"|"MCQ"|"EMQ"|"VCE";
export type Source = { kind:"presentation"|"condition"; id:number; title:string; specialty:string };
export const EXAMS: Record<College,Exam[]> = {
 RACGP:["CCE","AKT","KFP"], ACRRM:["StAMPS","MCQ","CCE"], RCGP:["SCA","AKT"],
 AMC:["OSCE","MCQ"], Custom:["OSCE","VCE","KFP","MCQ","EMQ","CCE","StAMPS"]
};
const presentationRows = catalogue as {n:number;t:string;s:string}[];
const conditionRows = conditions as {n:number;t:string;sys:string}[];
export const SOURCES:Source[] = [
 ...presentationRows.map(x=>({kind:"presentation" as const,id:x.n,title:x.t,specialty:x.s})),
 ...conditionRows.map(x=>({kind:"condition" as const,id:x.n,title:x.t,specialty:x.sys}))
];
export const SPECIALTIES = ["All specialties",...new Set(SOURCES.map(x=>x.specialty))].sort((a,b)=>a==="All specialties"?-1:b==="All specialties"?1:a.localeCompare(b));
export function selectSources(specialty:string,count:number,seed=0):Source[] {
 const pool=SOURCES.filter(x=>specialty==="All specialties"||x.specialty===specialty);
 if(!pool.length)return [];
 const result:Source[]=[]; const n=Math.max(0,Math.min(1000,Math.floor(count)));
 // Deterministic diverse selection; no replacement and no invented question content.
 const step=Math.max(1,Math.floor(pool.length/Math.max(1,n)));
 for(let i=0;i<Math.min(n,pool.length);i++) result.push(pool[(seed+i*step)%pool.length]);
 return result;
}
export function examGuidance(exam:Exam):string {
 const guidance:Record<Exam,string>={
 CCE:"Use a mixture of simulated clinical encounters and case discussions; verify the current college blueprint before formal mock delivery.",
 AKT:"Single-best-answer applied clinical knowledge; verify college-specific current format.",
 KFP:"Clinical key-feature decision points; response types and scoring must follow the selected college's current rules.",
 StAMPS:"Progressive rural generalist scenario with examiner prompts, emergency escalation and resource constraints.",
 SCA:"Consultation simulation with communication, clinical management and professional judgement.",
 OSCE:"Timed station with candidate instructions, actor script and examiner checklist.",
 MCQ:"Single-best-answer clinical vignette with plausible distractors and evidence-linked explanation.",
 EMQ:"Extended matching theme, option list, multiple stems and unambiguous answer key.",
 VCE:"Video/virtual consultation with history, reasoning, safety, prevention and continuity."
 };return guidance[exam];
}
