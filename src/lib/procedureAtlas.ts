/** Part 4 procedure atlas: content built by scripts/build-procedure-atlas.py into public/procedure-atlas. */
export type AtlasEntry = { slug: string; code: string; num: number; title: string; section: string; summary: string; stub: boolean };
export type AtlasSheet = {
  slug: string; code: string; title: string; section: string; source?: string | null; difficulty?: string | null;
  sections: { heading: string; md: string }[]; checklist: string[]; plates: { url: string; unverified?: boolean; caption?: string }[];
};
export const ATLAS_SECTIONS: { id: string; label: string; blurb: string }[] = [
  { id: "fundamentals", label: "Skin surgery fundamentals", blurb: "Instruments, tension lines, anaesthesia, biopsy, margins, wound care" },
  { id: "advancement", label: "Advancement flaps", blurb: "U-plasty, A–T, H-flap, V–Y, island pedicle" },
  { id: "rotation", label: "Rotation flaps", blurb: "Semicircular, double rotation, O–S, O–Z" },
  { id: "transposition", label: "Transposition flaps", blurb: "Rhomboid, Dufourmentel, bilobed, banner and more" },
  { id: "special-sites", label: "Special anatomical sites", blurb: "Ear, lip and nose reconstruction" },
  { id: "grafts", label: "Grafts & complex closures", blurb: "Skin grafts, Z-plasty, keystone flap, flap salvage" },
  { id: "minor-surgery", label: "Minor skin procedures", blurb: "Cysts, toenails, abscesses, cryotherapy, ulcers, foreign bodies" },
  { id: "emergency", label: "Emergencies & resuscitation", blurb: "Airway, chest drain, lines, trauma survey, transfusion, wound care" },
  { id: "orthopaedics", label: "Orthopaedics & joint injections", blurb: "Shoulder, elbow, wrist, knee, ankle, casts, reductions" },
  { id: "surgery-gp", label: "General practice surgery", blurb: "Vasectomy, circumcision, catheter, proctoscopy, biopsy, nerve blocks" },
  { id: "anaesthetics", label: "Anaesthetics & sedation", blurb: "Oxygen, spinal, sedation, airway, muscle relaxants" },
  { id: "ent", label: "ENT procedures", blurb: "Ear foreign bodies, examination, tonsils, quinsy, epistaxis" },
  { id: "paediatrics", label: "Paediatrics & neonatal", blurb: "Immunisation, IV and IO access, LP, neonatal care" },
  { id: "adult", label: "Adult & respiratory", blurb: "LP, diabetic foot, spirometry, pleural procedures, injections" },
  { id: "eye-ent", label: "Eye & nose", blurb: "Eye examination and treatment, nasal foreign body" },
  { id: "derm-minor", label: "Dermatology & minor surgery", blurb: "Biopsy, cysts, warts, suturing, abscess" },
  { id: "obgyn", label: "Obstetrics & gynaecology", blurb: "Delivery, repair, screening, contraception" },
];
export function groupAtlas(list: AtlasEntry[]) {
  return ATLAS_SECTIONS.map((s) => ({ ...s, items: list.filter((e) => e.section === s.id).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })) })).filter((s) => s.items.length);
}
/** Top-level Part 4 categories (owner, 3 Dec 2026): each groups atlas sections and the earlier PR chapters (by name) without renumbering. */
export const PROCEDURE_CATEGORIES: { id: string; label: string; blurb: string; sections: string[]; prChapters: string[] }[] = [
  { id: "office", label: "Office procedures in clinic", blurb: "Injections, IV access, spirometry, ear, nose and eye work done in the consulting room", sections: ["adult", "ent", "eye-ent", "paediatrics"], prChapters: ["Injections, IV & Phlebotomy"] },
  { id: "minor-surgery", label: "Minor surgery procedures", blurb: "Cysts, nails, abscesses, vasectomy, circumcision, catheters, nerve blocks", sections: ["minor-surgery", "surgery-gp", "derm-minor"], prChapters: ["Wounds & Minor Surgery"] },
  { id: "skin-surgery", label: "Skin surgery procedures", blurb: "Fundamentals, flaps, special sites, grafts and complex closures", sections: ["fundamentals", "advancement", "rotation", "transposition", "special-sites", "grafts"], prChapters: [] },
  { id: "emergency", label: "Emergency procedures", blurb: "Airway, resuscitation, lines, chest drain, sedation, reductions", sections: ["emergency", "anaesthetics"], prChapters: ["Reductions & Relocations"] },
  { id: "orthopaedic", label: "Orthopaedic procedures, splints & joint injections", blurb: "Joint injections, casts, splints and slings", sections: ["orthopaedics"], prChapters: ["Splints, Casts & Plasters"] },
  { id: "obgyn", label: "Gynaecology & obstetric procedures", blurb: "Delivery, repair, cervical screening, pessaries, contraception", sections: ["obgyn"], prChapters: ["Women's Health Procedures"] },
  { id: "diagnostic", label: "Diagnostic procedures", blurb: "ECG, spirometry, ABI, dermoscopy, biopsies, slit lamp, tonometry", sections: [], prChapters: ["Cardiorespiratory Tests", "Skin Diagnostics & Biopsies", "Eye Procedures"] },
  { id: "aesthetic", label: "Aesthetic procedures", blurb: "Botulinum toxin, fillers, peels, microneedling, lasers, sclerotherapy and complications", sections: [], prChapters: ["Aesthetic Procedures"] },
  { id: "assessment", label: "Assessment procedures", blurb: "Developmental milestones, growth charts, child health and screening checks", sections: [], prChapters: ["Child Health Procedures"] },
];
export const atlasSlugOk = (s: string) => /^[a-z0-9-]+$/.test(s);
