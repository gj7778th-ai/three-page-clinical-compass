/** Historical filenames do not always equal the catalogue URL slug.
 * Keep the public-facing catalogue IDs and resolve the verified stored filename.
 * These keys were reconciled against the actual sheet JSON filenames and internal slugs.
 */
export const PROCEDURE_STORAGE_KEYS: Readonly<Record<string,string>> = {
  "sternoclavicular-joint-injection": "comp-335-sternoclavicular-joint-injection",
  "sacroiliac-joint-image-guided-injection": "comp-336-sacroiliac-joint-image-guided-injection",
  "piriformis-muscle-injection": "comp-337-piriformis-muscle-injection",
  "iliopsoas-iliopectineal-bursa-injection": "comp-338-iliopsoas-iliopectineal-bursa-injection",
  "greater-trochanteric-pain-syndrome-injection": "comp-339-greater-trochanteric-pain-syndrome-injection",
  "pes-anserine-bursa-injection": "comp-340-pes-anserine-bursa-injection",
  "prepatellar-bursitis-aspiration": "comp-341-prepatellar-bursitis-aspiration",
  "bakers-cyst-aspiration": "comp-342-bakers-cyst-aspiration",
  "iliotibial-band-region-injection": "comp-343-iliotibial-band-region-injection",
  "posterior-tibial-nerve-block-tarsal-tunnel": "comp-344-posterior-tibial-nerve-block-tarsal-tunnel",
  "peroneal-tendon-sheath-injection": "comp-345-peroneal-tendon-sheath-injection",
  "achilles-paratenon-high-volume-injection": "comp-346-achilles-paratenon-high-volume-injection",
  "plantar-wart-needling-falknor-technique": "comp-347-plantar-wart-needling-falknor-technique",
  "salicylic-acid-plantar-wart-treatment": "comp-349-salicylic-acid-plantar-wart-treatment",
  "intralesional-bleomycin-warts": "comp-350-intralesional-bleomycin-warts",
  "candida-antigen-immunotherapy-warts": "comp-351-candida-antigen-immunotherapy-warts",
  "pyogenic-granuloma-excision-haemostasis": "comp-354-pyogenic-granuloma-excision-haemostasis",
  "dental-trauma-management": "procedure-365-dental-trauma-management",
  "thumb-cmc-joint-injection": "comp-332-thumb-cmc-joint-injection",
  "mortons-neuroma-injection": "comp-327-mortons-neuroma-injection",
  "stt-joint-injection": "comp-331-stt-joint-injection",
  "trigger-thumb-injection": "comp-329-trigger-thumb-injection",
  "retrocalcaneal-bursa-injection": "comp-325-retrocalcaneal-bursa-injection",
  "druj-injection": "comp-334-druj-injection",
  "radiocarpal-aspiration-injection": "comp-333-radiocarpal-aspiration-injection",
  "fcr-tenosynovitis-injection": "comp-330-fcr-tenosynovitis-injection",
  "plantar-fascia-injection": "comp-326-plantar-fascia-injection",
  "first-mtp-joint-aspiration-injection": "comp-328-first-mtp-joint-aspiration-injection"
};
export const LEGACY_INTERNAL_SLUGS: Readonly<Record<string,string>> = {
  "thumb-cmc-joint-injection": "comp-332-thumb-cmc-joint-injection",
  "mortons-neuroma-injection": "comp-327-mortons-neuroma-injection",
  "stt-joint-injection": "comp-331-stt-joint-injection",
  "trigger-thumb-injection": "comp-329-trigger-thumb-injection",
  "retrocalcaneal-bursa-injection": "comp-325-retrocalcaneal-bursa-injection",
  "druj-injection": "comp-334-druj-injection",
  "radiocarpal-aspiration-injection": "comp-333-radiocarpal-aspiration-injection",
  "fcr-tenosynovitis-injection": "comp-330-fcr-tenosynovitis-injection",
  "plantar-fascia-injection": "comp-326-plantar-fascia-injection",
  "first-mtp-joint-aspiration-injection": "comp-328-first-mtp-joint-aspiration-injection"
};
export function procedureLookupKey(key:string):string { return Object.hasOwn(PROCEDURE_STORAGE_KEYS,key) ? PROCEDURE_STORAGE_KEYS[key]! : key; }
/** Only normalise an actual matched procedure sheet, never index/compendium/source objects. */
export function canonicaliseProcedureSheet(requested:string, stored:unknown):unknown {
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return stored;
  const s=stored as {slug?:string; code?:string; title?:string; aliasOf?:string; sections?:unknown; body_md?:unknown; status?:unknown; review?:unknown; plates?:unknown; checklist?:unknown};
  if(s.aliasOf || typeof s.slug!=="string" || typeof s.code!=="string" || typeof s.title!=="string") return stored;
  const canonical=Object.hasOwn(LEGACY_INTERNAL_SLUGS,requested) ? LEGACY_INTERNAL_SLUGS[requested]! : Object.hasOwn(LEGACY_INTERNAL_SLUGS,s.slug) ? LEGACY_INTERNAL_SLUGS[s.slug]! : s.slug;
  if(!Array.isArray(s.sections)&&typeof s.body_md==="string"){
    const status=[s.status,s.review].filter((v):v is string=>typeof v==="string"&&v.trim().length>0).join("\n\n");
    const sections=[...(status?[{heading:"Source status and review",md:status}]:[]),{heading:"Procedure guide",md:s.body_md}];
    return {...s,slug:canonical,sections,checklist:Array.isArray(s.checklist)?s.checklist:[],plates:Array.isArray(s.plates)?s.plates:[]};
  }
  return canonical===s.slug?stored:{...s,slug:canonical};
}
