import type { AtlasSheet } from "./procedureAtlas";
export type SourcePlate = {url:string;captions:string[];sourceCodes:string[];sourceSlugs:string[];unverified:boolean};
/** Keeps each URL once, retaining every distinct caption and source code. This is media consolidation only, not image verification. */
export function collectProcedurePlates(sheets: readonly AtlasSheet[]):SourcePlate[] {
  const byUrl=new Map<string,SourcePlate>();
  for(const sheet of sheets)for(const plate of sheet.plates??[]){
    if(!plate.url)continue;
    const current:SourcePlate=byUrl.get(plate.url)??{url:plate.url,captions:[],sourceCodes:[],sourceSlugs:[],unverified:false};
    if(plate.caption&&!current.captions.includes(plate.caption))current.captions.push(plate.caption);
    if(!current.sourceCodes.includes(sheet.code))current.sourceCodes.push(sheet.code);
    if(!current.sourceSlugs.includes(sheet.slug))current.sourceSlugs.push(sheet.slug);
    current.unverified ||= !!plate.unverified;
    byUrl.set(plate.url,current);
  }
  return [...byUrl.values()];
}
/** Never suppress a clinical difference based on fuzzy matching. */
export function exactSectionKey(s:{heading:string;md:string}) {
  return s.heading.trim()+"\n"+s.md.trim();
}
export function additionalSourceSections(primary:AtlasSheet,alternate:AtlasSheet) {
  const seen=new Set(primary.sections.map(exactSectionKey));
  return alternate.sections.filter(s=>!seen.has(exactSectionKey(s)));
}
