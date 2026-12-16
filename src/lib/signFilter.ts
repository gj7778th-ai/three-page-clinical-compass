/** Classifies a physical sign by body system and imaging/inspection modality from its own wording (deterministic keyword rules). */
export const SYSTEMS: [string, RegExp][] = [
  ["Cardiovascular", /endocardit|osler|janeway|splinter|xanthel|cholesterol|cardi|heart|vascul/i],
  ["Respiratory", /clubbing|lung|pulmon|respir|bronch|cyanos/i],
  ["Gastrointestinal & liver", /liver|hepat|icter|jaundic|spider|palmar|cirrho|wilson|kayser|typhoid|rose spot|bowel|gastr/i],
  ["Haematology", /pallor|anaemi|anemi|koilonych|iron|bleed|purpur/i],
  ["Endocrine & metabolic", /acanthosis|insulin|diabet|thyroid|xanthel|lipid/i],
  ["Rheumatology & musculoskeletal", /gottron|heliotrope|dermatomyos|lupus|malar|heberden|bouchard|arthrit|joint/i],
  ["Skin", /rash|erythema|lesion|crust|impetigo|naev|papul|skin|target/i],
  ["Eye", /eye|conjunctiv|scler|cornea|kayser|iris|retina|fundus|xanthel/i],
  ["ENT & oral", /ear|tympan|otit|nose|nasal|sinus|throat|tonsil|pharyn|laryn|oral|tongue|mouth|gum|ging|lip|dental|tooth|teeth|saliv|parotid/i],
  ["Infection", /endocardit|typhoid|impetigo|infect|herpes|candid|abscess|otitis|tonsillitis/i],
  ["Neurology", /palsy|nerve|neuro|stroke|ptosis|facial weak/i],
];
export const MODALITIES: [string, RegExp][] = [
  ["Inspection (clinical picture)", /./],
  ["Dermoscopy", /dermoscop/i],
  ["Otoscopy", /tympan|otoscop|ear canal|eardrum/i],
  ["Fundoscopy / slit lamp", /fundus|fundoscop|retina|slit lamp|kayser/i],
  ["X-ray", /x-ray|radiograph|cxr/i],
  ["CT", /\bct\b|computed tomograph/i],
  ["MRI", /\bmri\b|magnetic resonance/i],
  ["Ultrasound", /ultrasound|sonograph|doppler/i],
];
export function classifySign(text: string) {
  return { systems: SYSTEMS.filter(([, r]) => r.test(text)).map(([n]) => n), modalities: MODALITIES.filter(([, r]) => r.test(text)).map(([n]) => n) };
}
export type SignItem = { key: string; title: string; text: string; image: string | null; num?: string | null; alerts?: string[] };
export function filterSigns(items: SignItem[], q: string, system: string, modality: string) {
  const ql = q.trim().toLowerCase();
  return items.filter((i) => {
    const c = classifySign(i.title + " " + i.text);
    return (!ql || (i.title + " " + i.text).toLowerCase().includes(ql)) && (!system || c.systems.includes(system)) && (!modality || c.modalities.includes(modality));
  });
}
