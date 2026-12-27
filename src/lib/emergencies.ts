/** Emergencies in Primary Care (Part 1): 22 categories from the GP Atlas emergency template, mapped onto existing
 * presentation sheets by title keywords. No new numbers: sheets keep their P identifiers. */
import { catalogueItems } from "@/lib/chapters";

export const EMERGENCY_MODULES = ["emergency-primary-survey", "emergency-life-support", "emergency-airway", "emergency-drugs", "emergency-handover", "emergency-ecg", "emergency-paeds-doses", "emergency-reception-triage", "emergency-drills", "emergency-rural-retrieval", "emergency-orthopaedic-care", "emergency-action-plans", "emergency-upload-anticholinergic", "emergency-upload-cholinergic", "emergency-upload-sympathomimetic", "emergency-upload-sjs-ten", "emergency-upload-dress", "emergency-upload-vancomycin"] as const;

export const EMERGENCY_CATEGORIES: { name: string; re: RegExp }[] = [
  { name: "Cardiac arrest & collapse", re: /collaps|cardiac arrest|unresponsive|faint|passed out|blackout|syncope/i },
  { name: "Anaphylaxis & allergic emergencies", re: /anaphyla|allergic reaction|swelling of (my|the) (lips|tongue|face)|hives/i },
  { name: "Airway & choking", re: /chok|stridor|swallowed (a|an|something)|foreign body|noisy breathing/i },
  { name: "Breathing difficulty", re: /short of breath|breathless|can'?t breathe|wheez|asthma attack|difficulty breathing/i },
  { name: "Chest pain & cardiac", re: /chest pain|chest tight|palpitation|heart (is )?racing/i },
  { name: "Shock & bleeding", re: /bleeding heavily|haemorrh|vomiting blood|blood in (my )?(stool|vomit)|shock/i },
  { name: "Sepsis & serious infection", re: /sepsis|very unwell with (a )?fever|high fever|meningit|rash that does not fade/i },
  { name: "Stroke & neurological", re: /stroke|weakness on one side|face droop|slurred|sudden (severe )?headache|worst headache|confus/i },
  { name: "Seizures", re: /\bseizure|\bfits?\b|convuls/i },
  { name: "Diabetic & metabolic", re: /hypoglyc|low sugar|high sugar|ketoacid|diabetic emergenc|hyperglyc/i },
  { name: "Abdominal emergencies", re: /(abdominal|stomach|belly|tummy) pain|acute abdom|appendic|bowel obstruct|vomiting blood/i },
  { name: "Obstetric emergencies", re: /pregnan.*(bleed|pain)|bleeding in pregnancy|labour|ectopic|eclampsia|miscarr/i },
  { name: "Paediatric & neonatal", re: /(baby|child|infant|newborn).*(floppy|not feeding|breath|fever|fit|blue|unwell)|croup|bronchiolitis/i },
  { name: "Trauma & injuries", re: /\binjur|\bfell\b|\bfall(s|en)?\b|fracture|head (injury|knock)|\bburn(s|ed)?\b|accident|crush|laceration|\bcut\b/i },
  { name: "Toxicology & overdose", re: /overdose|poison|took too many|swallowed (pills|tablets)|snake|spider|\bbit(e|ten)\b|\bstung\b|\bsting\b/i },
  { name: "Environmental", re: /heat stroke|heat exhaustion|hypotherm|drown|electric shock|altitude/i },
  { name: "Eye emergencies", re: /vision|red eye|painful eye|eye pain|chemical in (my )?eye|eye injury|flashes|floaters/i },
  { name: "ENT & dental emergencies", re: /nosebleed|epistaxis|ear (pain|injury)|tooth (knocked|avuls)|quinsy|throat swelling/i },
  { name: "Urological & genital", re: /testic|can'?t (pass|pee)|urinary retention|priapism/i },
  { name: "Mental health crisis", re: /suicid|self.?harm|agitat|psychos|aggressive|kill myself/i },
  { name: "Safeguarding & family violence", re: /\babuse|violence|assault|unsafe at home|neglect/i },
  { name: "Practice & telephone emergencies", re: /emergency in the (practice|waiting room)|telephone triage|call (an )?ambulance/i },
];

export function emergencyItems() {
  return EMERGENCY_CATEGORIES.map((c) => ({ name: c.name, items: catalogueItems.filter((p) => c.re.test(p.t)).slice(0, 40) }));
}
