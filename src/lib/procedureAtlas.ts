/** Part 4 procedure atlas: content built by scripts/build-procedure-atlas.py into public/procedure-atlas. */
export type AtlasEntry = { slug: string; code: string; num: number; title: string; section: string; summary: string; stub: boolean; aliasOf?: string; audit_status?: string };
export type AtlasSheet = {
  aliasOf?: string;
  slug: string; code: string; title: string; section: string; source?: string | null; difficulty?: string | null; audit_status?: string;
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
/** Top-level Part 4 categories (owner, 5 Dec 2026, in the owner's order). Sheets are placed by title rules in
 * procedureCategory(); PR chapters by name. Identifiers, slugs and PR numbers never change. */
export const PROCEDURE_CATEGORIES: { id: string; label: string; blurb: string; prChapters: string[] }[] = [
  { id: "office", label: "GP office procedures", blurb: "Injections, IV access, ECG, spirometry, ear wax, catheters and other consulting-room work", prChapters: ["Injections, IV & Phlebotomy", "Cardiorespiratory Tests", "Child Health Procedures"] },
  { id: "field", label: "Emergency procedures in primary care clinics, the field and rural hospitals", blurb: "Resuscitation, airway, chest decompression, reductions and stabilisation before transfer", prChapters: ["Reductions & Relocations"] },
  { id: "minor-surgery", label: "Minor surgery", blurb: "Cysts, lipomas, nails, haemorrhoids, wounds, suturing and nerve blocks", prChapters: ["Wounds & Minor Surgery"] },
  { id: "dermoscopy", label: "Dermoscopy & skin diagnostics", blurb: "Dermoscopy, shave, punch and excision biopsy, skin prick testing", prChapters: ["Skin Diagnostics & Biopsies"] },
  { id: "skin-surgery", label: "Skin surgery", blurb: "Fundamentals, excisions, flaps, special sites, grafts and complex closures", prChapters: [] },
  { id: "ent", label: "ENT procedures", blurb: "Ear, nose and throat examination, foreign bodies, epistaxis, quinsy, tonsils", prChapters: [] },
  { id: "eye", label: "Eye procedures", blurb: "Eye examination, foreign bodies, slit lamp, tonometry, eye treatments", prChapters: ["Eye Procedures"] },
  { id: "skin-emergency", label: "Skin emergency procedures", blurb: "Abscess drainage, bites, ticks, burns, foreign bodies, paronychia and wound emergencies", prChapters: [] },
  { id: "msk", label: "Orthopaedic & musculoskeletal procedures", blurb: "Joint injections, aspiration, casts, splints, traction, fracture and dislocation care", prChapters: ["Splints, Casts & Plasters"] },
  { id: "male", label: "Male reproductive procedures", blurb: "Vasectomy, circumcision, paraphimosis, hydrocoele, penile block, priapism", prChapters: [] },
  { id: "female", label: "Female procedures", blurb: "Cervical screening, IUD and implant, Bartholin's, endometrial biopsy, pessaries, termination", prChapters: ["Women's Health Procedures"] },
  { id: "obstetric", label: "Obstetric procedures", blurb: "Delivery, assisted delivery, Caesarean, perineal repair, placenta, newborn care", prChapters: [] },
  { id: "ultrasound", label: "Ultrasound procedures", blurb: "Point-of-care and screening ultrasound, ultrasound-guided access and blocks", prChapters: [] },
  { id: "aesthetic", label: "Aesthetic procedures", blurb: "Botulinum toxin, fillers, peels, microneedling, lasers, sclerotherapy and complications", prChapters: ["Aesthetic Procedures"] },
  { id: "ed", label: "Emergency department procedures", blurb: "Intubation, central lines, chest drains, transfusion, trauma surveys, sedation and anaesthesia", prChapters: [] },
];

const RULES: [string, RegExp][] = [
  ["minor-surgery", /haemorrhoid|rubber band/i],
  ["skin-surgery", /field blocks/i],
  ["aesthetic", /\baesthetic|botulinum|filler|peel|microneedl|exosome|laser|tattoo|sclerotherap|hyperhidrosis/i],
  ["ultrasound", /ultraso|pocus|sonograph/i],
  ["obstetric", /deliver|caesarean|placenta|perineal|third-degree|episiotom|pregnan(?!cy test)|newborn|neonat|kangaroo|umbilical|phototherapy|ectopic|culdocentesis|vacuum aspiration/i],
  ["female", /cervical|iucd|intrauterine|implant|bartholin|endometrial|paracervical|tubal|sterilis|termination|sexually assaulted|pessar|speculum|breast/i],
  ["male", /vasectom|circumcis|paraphimosis|phimosis|hydroco|penis|penile|priapism|scrot|testic|testis|testes/i],
  ["eye", /\beye\b|corneal|conjunctiv|intraocular|ophthalm|slit|tonometr|canthotom/i],
  ["ent", /\bear\b|ears\b|\bnose|nasal|tonsil|quinsy|peritonsillar|epistaxis|mouth|throat|auricular|earlobe|wax/i],
  ["dermoscopy", /dermoscop|biops|skin prick/i],
  ["skin-emergency", /abscess|tick|foreign bod|paronych|bite|burn|subungual|nail bed|scars? and keloid/i],
  ["skin-surgery", /flap|graft|plasty|excision|elliptical|tension lines|cosmetic unit|danger zones|wound edge|undermining|suture materials|suturing techniques|antibiotic prophylaxis in cutaneous|surgical instruments|dressings & postoperative|wedge|vermilion|lip\b/i],
  ["ed", /intubat|airway|cricothyro|central (venous )?line|intercostal|chest drain|tamponade|transfusion|blood components|haemorrhage|survey|glasgow|anaesthe|anesthe|sedation|muscle relaxant|oxygen|nasogastric|spinal anaesthetic|tension pneumothorax/i],
  ["msk", /shoulder|elbow|wrist|knee|ankle|hip|finger|toe dislocation|joint|plaster|cast|splint|traction|fracture|dislocation|ganglia|ganglion|bursitis|tenosynovitis|carpal tunnel|back pain|musculoskeletal|leg(s)? shortening|shortening of the legs|radius/i],
  ["minor-surgery", /cyst|lipoma|toenail|nail|wart|molluscum|haemorrhoid|anal|pilonidal|proctoscop|sigmoidoscop|cryotherap|electrosurg|electrotherap|electrocaut|curettage|wound|laceration|debride|nerve block|ring block|digital|local anaesthesia|lump/i],
  ["field", /resuscitat|intraosseous|tension|reduction|child abuse/i],
];
/** Pure: the owner's Part 4 category for a sheet, from its title (section as fallback). */
export function procedureCategory(e: Pick<AtlasEntry, "title" | "section">): string {
  if (e.section === "aesthetic") return "aesthetic";
  for (const [id, re] of RULES) if (re.test(e.title)) return id;
  return e.section === "emergency" || e.section === "anaesthetics" ? "field" : e.section === "obgyn" ? "female" : "office";
}
/** Pure: topic key used to spot the same procedure written by different sources. */
export const procedureKey = (title: string) => title.toLowerCase()
  .replace(/@@.*$/, "").replace(/^(do|perform|conduct|insert|administer|apply|establish|examine( for)?( and)?|assess|manage|take|use|give|record|measure|remove|reduce|treat|drain|excise|evaluate|relieve|aspirate|check|decontaminate|diagnose)\s+/, "")
  .replace(/\b(a|an|the|of|and|or|for|in|with|to|patients?|adults?|an adult|child(ren)?)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter((w) => w.length > 2).map((w) => w.replace(/(ies|es|s)$/, "")).sort().join(" ");
const rank = (e: AtlasEntry) => (e.stub ? 10 : 0) + (/^FPM/.test(e.code) ? 2 : /^Chapter/.test(e.code) ? 3 : 0);
const sim = (a: string, b: string) => { const A = new Set(a.split(" ")), B = new Set(b.split(" ")); const i = [...A].filter((w) => B.has(w)).length; return i / (A.size + B.size - i || 1); };
/** Pure: one sheet per topic within a category, keeping the fullest version (written over outline; DET/Procedure/Sheet
 * over FPM over Chapter). Two titles are the same topic when they share most of their words. */
/** Same-topic pairs whose titles are worded too differently to match: the older FPM sheet is hidden behind the DET one. */
const SAME_AS: Record<string, string> = { "FPM 078": "DET 021", "FPM 079": "DET 017", "FPM 080": "DET 015", "FPM 081": "DET 016", "FPM 084": "DET 020", "FPM 085": "DET 020", "FPM 086": "DET 019", "FPM 087": "DET 023", "FPM 037": "DET 001", "FPM 034": "Procedure 022" };
export function dedupeAtlas(list: AtlasEntry[]): AtlasEntry[] {
  list = list.filter((e) => !e.aliasOf);
  const codes = new Set(list.map((e) => e.code));
  list = list.filter((e) => !(SAME_AS[e.code] && codes.has(SAME_AS[e.code]!)));
  const groups: { key: string; cat: string; best: AtlasEntry }[] = [];
  for (const e of [...list].sort((x, y) => rank(x) - rank(y))) {
    const key = procedureKey(e.title), cat = procedureCategory(e);
    const g = groups.find((g) => g.cat === cat && g.best.code.split(" ")[0] !== e.code.split(" ")[0] && sim(g.key, key) >= 0.6);
    if (!g) groups.push({ key, cat, best: e });
  }
  const keep = new Set(groups.map((g) => g.best));
  return list.filter((e) => keep.has(e));
}
export const atlasSlugOk = (s: string) => /^[a-z0-9-]+$/.test(s);
