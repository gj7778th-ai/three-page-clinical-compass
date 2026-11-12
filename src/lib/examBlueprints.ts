/** Single source of truth: official, versioned college exam blueprints. */
import registry from "../data/exam-studio/blueprints.v1.json";
export type ExamSource={url:string;sourceDate:string;verifiedOn:string;authority:"official"};
export type ExamDomain={name:string;percent:number|null};
export type ExamBlueprint={
 id:string;college:string;exam:string;format:string;items:number|null;durationMinutes:number|null;
 readingMinutesPerCase?:number;consultationMinutesPerCase?:number;domains:ExamDomain[];
 specialtyPercentages:Record<string,number>|null;patientGroupPercentages?:Record<string,number>;patientGroups:string[];rubric:string;
 scoredStations?:number;pilotStations?:number;restStations?:number;
 sources:ExamSource[];status:string;notes?:string;
};
export const BLUEPRINT_VERSION=registry.blueprintVersion;
export const GENERATION_ENABLED=false as const;
export const EXAM_BLUEPRINTS:readonly ExamBlueprint[]=registry.exams as ExamBlueprint[];
export function validateBlueprint(b:ExamBlueprint):string[]{
 const errors:string[]=[];
 if(!b.id||!b.college||!b.exam||!b.format)errors.push("Missing exam metadata");
 if(!b.sources.length||b.sources.some(s=>!s.url.startsWith("https://")||!s.verifiedOn||s.authority!=="official"))errors.push("Official source metadata required");
 if(b.items!==null&&(!Number.isInteger(b.items)||b.items<1))errors.push("Invalid question count");
 if(b.durationMinutes!==null&&(!Number.isFinite(b.durationMinutes)||b.durationMinutes<=0))errors.push("Invalid duration");
 for(const domain of b.domains)if(domain.percent!==null&&(!Number.isFinite(domain.percent)||domain.percent<0||domain.percent>100))errors.push("Invalid domain percentage");
 for(const [label,allocation] of [["specialty",b.specialtyPercentages],["patient-group",b.patientGroupPercentages??null]] as const){
 if(allocation!==null){
  const weights=Object.values(allocation);
  if(!weights.length||weights.some(x=>!Number.isFinite(x)||x<0)||Math.abs(weights.reduce((a,b)=>a+b,0)-100)>0.01)errors.push(label+" published weights must sum to 100%");
 }
 }
 return errors;
}
/** 'verified-core' means selected format facts are sourced; NOT approval to generate or simulate official scoring. */
export function getVerifiedBlueprint(college:string,exam:string):ExamBlueprint|null{
 const b=EXAM_BLUEPRINTS.find(x=>x.college===college&&(x.exam===exam||x.id===exam));
 return b&&b.status==="verified-core"&&validateBlueprint(b).length===0?b:null;
}
export function canGenerateExamQuestions(_examId:string):false{return false;}
