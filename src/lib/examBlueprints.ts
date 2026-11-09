/** Evidence-linked exam blueprints. Unknown specialty weights are deliberately absent. */
export type ExamBlueprint = {
 id:string; college:string; qualification:string; exam:string;
 questions:number|null; durationMinutes:number|null;
 itemTypes:string[]; officialDomainWeights:Readonly<Record<string,number>>|null;
 specialtyWeights:Readonly<Record<string,number>>|null;
 sourceUrls:readonly string[]; reviewedOn:string; status:"verified"|"partial";
};
export const EXAM_BLUEPRINTS:readonly ExamBlueprint[]=[
 {id:"rcgp-akt",college:"RCGP",qualification:"MRCGP",exam:"AKT",questions:160,durationMinutes:160,
 itemTypes:["SBA","EMQ","data interpretation","free text"],officialDomainWeights:{"Clinical knowledge":80,"Evidence-based practice and data interpretation":10,"Organisation and management":10},
 specialtyWeights:null,sourceUrls:["https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/akt-introduction","https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/akt-preparing"],reviewedOn:"2026-11-09",status:"verified"},
 {id:"racgp-akt",college:"RACGP",qualification:"FRACGP",exam:"AKT",questions:150,durationMinutes:null,
 itemTypes:["single best answer"],officialDomainWeights:null,specialtyWeights:null,
 sourceUrls:["https://www.racgp.org.au/FSDEDEV/media/documents/Education/Registrars/Fellowship%20Pathways/Exams/Examinations-guide.pdf"],reviewedOn:"2026-11-09",status:"partial"},
 {id:"racgp-kfp",college:"RACGP",qualification:"FRACGP",exam:"KFP",questions:70,durationMinutes:240,
 itemTypes:["multiple selection (2–6 correct answers)"],officialDomainWeights:null,specialtyWeights:null,
 sourceUrls:["https://www.racgp.org.au/FSDEDEV/media/documents/Education/Registrars/Fellowship%20Pathways/Exams/Examinations-guide.pdf"],reviewedOn:"2026-11-09",status:"verified"},
 {id:"racgp-cce",college:"RACGP",qualification:"FRACGP",exam:"CCE",questions:9,durationMinutes:null,
 itemTypes:["4 case discussions","5 clinical encounters"],officialDomainWeights:null,specialtyWeights:null,
 sourceUrls:["https://www.racgp.org.au/FSDEDEV/media/documents/Education/Registrars/Fellowship%20Pathways/Exams/Examinations-guide.pdf"],reviewedOn:"2026-11-09",status:"partial"}
];
export function validateBlueprint(b:ExamBlueprint):string[]{
 const errors:string[]=[];
 if(!b.sourceUrls.length||b.sourceUrls.some(x=>!x.startsWith("https://")))errors.push("Official source required");
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(b.reviewedOn))errors.push("Review date required");
 for(const [name,weights] of [["domain",b.officialDomainWeights],["specialty",b.specialtyWeights]] as const){
  if(weights!==null){
   const values=Object.values(weights);
   if(!values.length||values.some(x=>!Number.isFinite(x)||x<0)||Math.abs(values.reduce((a,b)=>a+b,0)-100)>0.01)errors.push(name+" weights must sum to 100%");
  }
 }
 if(b.questions!==null&&(!Number.isInteger(b.questions)||b.questions<1))errors.push("Invalid question count");
 return errors;
}
export function getVerifiedBlueprint(college:string,exam:string):ExamBlueprint|null{
 const b=EXAM_BLUEPRINTS.find(x=>x.college===college&&x.exam===exam);
 return b&&b.status==="verified"&&!validateBlueprint(b).length?b:null;
}
