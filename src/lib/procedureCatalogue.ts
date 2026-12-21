import type { AtlasEntry } from "./procedureAtlas";

export const PART4_CHAPTERS = [
  { id: "foundations", label: "Procedure foundations", sub: ["Treatment room, instruments & asepsis", "Local & regional anaesthesia", "Sedation & general anaesthesia", "Safety, preparation & documentation"] },
  { id: "diagnostic", label: "Diagnostic procedures", sub: ["Specimen collection & sampling", "Cardiorespiratory testing", "Imaging & ultrasound", "Skin diagnostics & biopsy", "Neurological & other examination", "Physiological monitoring & functional tests"] },
  { id: "therapeutic", label: "Non-surgical therapeutic procedures", sub: ["Injections & immunisation", "Vascular access, infusions & transfusion", "Respiratory treatment", "Tubes, catheters & devices", "Dressings, compression & wound care"] },
  { id: "minor-surgery", label: "Minor surgery & wound procedures", sub: ["Sutures, knots & wound closure", "Skin lesion removal & destructive techniques", "Abscesses & minor drainage", "Nail & fingertip surgery", "Superficial foreign bodies", "Haemostasis, healing & postoperative care"] },
  { id: "reconstruction", label: "Skin surgery & reconstruction", sub: ["Excision planning & surgical anatomy", "Advancement flaps", "Rotation flaps", "Transposition flaps", "Special anatomical sites", "Grafts & complex closures"] },
  { id: "msk", label: "Musculoskeletal & orthopaedic procedures", sub: ["Examination & assessment", "Joint aspiration & injections", "Soft tissue & nerve procedures", "Splinting, casts & immobilisation", "Fractures & reductions"] },
  { id: "specialty", label: "Specialty procedures", sub: ["Eye & ophthalmology", "ENT, oral & dental", "Women's health & contraception", "Men's health & urology", "Obstetrics", "Paediatrics & neonatal care", "Gastrointestinal & anorectal", "Dental & oral surgery", "Renal & specialist supportive procedures"] },
  { id: "emergencies", label: "Emergency & surgical emergency procedures", sub: ["Resuscitation & initial assessment", "Airway & ventilation", "Circulation, access & major haemorrhage", "Emergency surgical procedures", "Trauma & first response", "Emergency complications & escalation", "Toxicology & envenomation", "Critical care support & monitoring", "Obstetric & neonatal emergencies"] },
  { id: "aesthetic", label: "Aesthetic procedures", sub: ["Assessment, consent & safety", "Injectables & biostimulation", "Peels, resurfacing & devices", "Scars, pigmentation & hair", "Cosmetic surgery & reconstruction", "Other aesthetic therapies"] },
  { id: "other", label: "Other practical procedures", sub: ["Additional office procedures"] },
] as const;

export type Placement = { chapter: typeof PART4_CHAPTERS[number]["id"]; sub: number };
const at = (chapter: Placement["chapter"], sub: number): Placement => ({ chapter, sub });

/** Specific procedure type before organ-system fallbacks; each record has exactly one primary home. */
export function part4Placement(title: string, section = ""): Placement {
  const t = title.toLowerCase();
  // More specific title-led destinations before generic emergency and anatomy rules.
  if (/redback spider|funnel.web spider|snake bite|antivenom|envenomation/.test(t)) return at("emergencies",6);
  if (/uterine balloon tamponade|uterine compression|shoulder dystocia/.test(t)) return at("emergencies",8);
  if (/chemical ocular burn|chemical eye burn|anterior chamber paracentesis/.test(t)) return at("emergencies",3);
  if (/intra.abdominal pressure|massive haemoptysis|oesophageal balloon tamponade/.test(t)) return at("emergencies",7);
  if (/andexanet|idarucizumab|prothrombin complex concentrate/.test(t)) return at("emergencies",2);
  if (/cryoprecipitate|fibrinogen concentrate/.test(t)) return at("therapeutic",1);
  if (/breech delivery|external cephalic version/.test(t)) return at("specialty",4);
  if (/bronchoalveolar lavage|transbronchial needle aspiration|endobronchial ultrasound/.test(t)) return at("diagnostic",0);
  if (/fishhook|fish.hook/.test(t)) return at("minor-surgery",4);
  if (/chest wall oscillation/.test(t)) return at("therapeutic",2);
  if (/intralesional triamcinolone.*alopecia|intramuscular hydroxocobalamin/.test(t)) return at("therapeutic",0);
  if (/mucocele|salivary duct stone/.test(t)) return at("specialty",7);
  if (/neurofibroma.*excision/.test(t)) return at("minor-surgery",1);
  if (/hearing.*vision screening/.test(t)) return at("specialty",5);
  if (/^diagnostic (?:abdominal )?paracentesis/.test(t)) return at("diagnostic",0);
  if (/paracentesis/.test(t)&&!/anterior chamber/.test(t)) return at("specialty",6);
  if (/skin tear management/.test(t)) return at("therapeutic",4);
  if (/^24-hour ambulatory blood pressure monitoring|^holter monitor fitting|^pulse oximetry and home oxygen assessment/.test(t)) return at("diagnostic",1);
  if (/^ultrasound.guided brachial plexus blocks:|^obstetric pudendal nerve block$/.test(t)) return at("foundations",1);
  if (/^digital mucous cyst excision/.test(t)) return at("minor-surgery",3);
  if (/^knee hyaluronic acid viscosupplementation/.test(t)) return at("msk",1);
  if (/^dupuytren contracture:|^ultrasound.guided long.head biceps tendon sheath injection$|^ultrasound.guided percutaneous trigger finger release$|^trigger point injection for selected myofascial pain$|^autologous platelet.rich plasma preparation and tendon injection:/.test(t)) return at("msk",2);
  if (/^neonatal heel.prick bloodspot and capillary blood gas sampling$/.test(t)) return at("specialty",5);
  if (/^delayed primary closure of contaminated wounds$/.test(t)) return at("minor-surgery",0);
  if (/^dermatofibroma biopsy and excision$/.test(t)) return at("diagnostic",3);
  if (/^endocervical polypectomy/.test(t)) return at("specialty",2);
  if (/^oral mucosal biopsy/.test(t)) return at("specialty",7);
  if (/^ischaemic priapism: emergency/.test(t)) return at("emergencies",3);
  if (/^peripherally inserted central catheter \(picc\) insertion and management$|^midline catheter insertion and maintenance$/.test(t)) return at("therapeutic",1);
  if (/acute paronychia.*abscess drainage/.test(t)) return at("minor-surgery",2);
  if (/olecranon bursa aspiration/.test(t)) return at("msk",1);

  if (/\benvenom|antivenom|snakebite|spider bite|jellyfish|stonefish|blue.ringed octopus|toxicity|poisoning|toxic alcohol|methaemoglobinaemia|digoxin.specific|sulfonylurea.induced|cyanide poisoning/.test(t)) return at("emergencies",6);
  if (/shoulder dystocia|cord prolapse|eclampsia|postpartum haemorrhage|uterine (compression suture|tamponade)|bakri|b.lynch|perimortem caesarean|emergency.*caesarean|resuscitative hysterotomy|neonatal collapse|neonatal resuscitation/.test(t)) return at("emergencies",8);
  if (/thoracotomy|laparotomy.*trauma|trauma laparotomy|fasciotomy|escharotomy|reboa|resuscitative endovascular|splenectomy|burr hole|craniostomy|surgical decompression|open pericardiotomy|compartment.*pressure|damage control|abdominal stab wound|emergency (drainage|reduction|salpingectomy|dorsal slit|washout)|testicular torsion.*detorsion|dorsal slit.*prepuce/.test(t)) return at("emergencies",3);
  if (/cardioversion|defibrillation|cardiac pacing|cardiac massage|carotid sinus massage|modified valsalva|disaster triage/.test(t)) return at("emergencies",0);
  if (/extracorporeal membrane oxygenation|\becmo\b|intra.aortic balloon pump|swan.ganz|targeted temperature management|intracranial pressure|external ventricular drain|crrt|continuous renal replacement|transvesical pressure|prone positioning.*ards|lumbar drain/.test(t)) return at("emergencies",7);
  if (/traumatic digit amputation|high.pressure injection injury|severe hypothermia|heat stroke/.test(t)) return at("emergencies",4);
  if (/cpap.*sleep apnoea|sleep apnoea.*cpap/.test(t)) return at("therapeutic",2);
  if (/non.invasive (positive pressure )?ventilation|\bniv\b|bipap|laryngeal mask|supraglottic airway|i.gel|tracheostomy|endotracheal tube|video.laryngoscop|fibreoptic.*intubat|fiberoptic.*intubat|cricoid pressure|jet ventilation|rigid laryngoscop/.test(t)) return at("emergencies",1);
  if (/arterial line|artery cannulation|central (venous )?catheterisation|central line|central venous catheter|venous cut.?down|picc|peripherally inserted central catheter|massive clot retention/.test(t)) return at("emergencies",2);
  if (/blood gas|abg sampling|heel.prick|specimen|diagnostic paracentesis|diagnostic peritoneal lavage|fine.needle aspiration|core needle biopsy/.test(t)) return at("diagnostic",0);
  if (/ankle.brachial|abpi|transcranial doppler|audiometr|tympanometr|perimetry|visual field testing|tonometr|intraocular pressure|head impulse test|dix.hallpike/.test(t)) return at("diagnostic",5);
  if (/therapeutic paracentesis|peritoneal dialysis|dialysis catheter/.test(t)) return at("specialty",8);
  if (/fren[eo]tomy|frenectomy|dental|tooth|lingual fren|oral leukoplakia|mucocele.*lip|ranula|sialolith|parotid duct|temporomandibular|mandibular \(tmj\)/.test(t)) return at("specialty",7);
  if (/chalazion|pterygium|punctal plug|nasolacrimal|hyphema|ocular|corneal|eyelid|subconjunctival|canalicular/.test(t) && !/emergency|acute glaucoma|chemical.*burn/.test(t)) return at("specialty",0);
  if (/epley|semont|barbecue \(lempert\)|bppv|nasendoscop|sialolith|parotid duct|ear wick|auricular|nasal|choanal|epistaxis/.test(t) && !/emergency|drainage.*septal haematoma|septal haematoma/.test(t)) return at("specialty",1);
  if (/inguinal hernia.*reduction|incarcerated.*hernia|rectal prolapse.*reduction|rectal foreign body|faecal (disimpaction|impaction)|anoscopy|sigmoid volvulus/.test(t)) return at("specialty",6);
  if (/urethral|suprapubic cystostomy|bladder irrigation|prostate biopsy|spermatocele|hydrocele|priapism|penile/.test(t) && !/aspiration in infants|aspiration.*infant|ring block|nerve block|emergency/.test(t)) return at("specialty",3);
  if (/nerve block|brachial plexus block|plane \(tap\) block|rectus sheath block|fascia iliaca.*block|ganglion block|regional anaesth|bier block|subarachnoid.*anaesth|local anaesthetic infiltrat|epidural blood patch/.test(t) && !/emergency|toxicity/.test(t)) return at("foundations",1);

  if (/emergency|tension pneumothorax|cardiac tamponade|cricothyro|intercostal (chest )?drain|lateral canthotomy|septal haematoma|post-tonsillectomy haemorrhage/.test(t)) {
    if (/toxicity|reaction|visual loss|complication|vascular occlusion/.test(t)) return at("emergencies", 5);
    if (/cricothyro|intercostal|pneumothorax|tamponade|canthotomy|haematoma|haemorrhage/.test(t)) return at("emergencies", 3);
    return at("emergencies", /airway|ventilat/.test(t) ? 1 : 0);
  }
  if (/hy(al)?uronidase.*vascular occlusion/.test(t)) return at("emergencies",5);
  if (/resuscitat|primary survey|secondary survey|trauma.*survey|glasgow coma/.test(t)) return at("emergencies", 0);
  if (/intubat|airway|ventilator|\bcpap\b|\bbipap\b/.test(t)) return at("emergencies", 1);
  if (/intraosseous|central venous line|massive haemorrhage|massive transfusion/.test(t)) return at("emergencies", 2);
  if (/transfusion reaction/.test(t)) return at("emergencies", 5);
  if (/surgical instrument|theatre preparation|asepsis|decontaminate anaesthetic|anaesthetic machine/.test(t)) return at("foundations", 0);
  if (/anaesthesia|anaesthetic|anesthesia|anesthetic|nerve block|ring block|field block|paracervical block|muscle relaxant|sedation|inhalational induction/.test(t) && !/fracture|reduction|tarsal tunnel/.test(t)) return at("foundations", /general anaesth|spinal|sedation|muscle relaxant|inhalational/.test(t) ? 2 : 1);
  if (section === "aesthetic" || /\baesthetic|botulinum|dermal filler|chemical peel|microneedl|laser|tattoo|sclerotherap.*spider|hyperhidrosis/.test(t)) {
    if (/consent|assessment|practice essentials|safety|regulat/.test(t)) return at("aesthetic", 0);
    if (/surgery|facelift|blepharoplasty|brachioplasty|abdominoplasty|labiaplasty|bichectomy|gynaecomastia|lobuloplasty|plication/.test(t)) return at("aesthetic", 4);
    if (/laser|peel|light|microneedl|ultrasound|radiofrequency|cryolipolysis|contouring/.test(t)) return at("aesthetic", 2);
    if (/scar|pigment|hair|alopecia|melasma|retinoid|sunscreen|vitiligo/.test(t)) return at("aesthetic", 3);
    return at("aesthetic", /inject|botulinum|toxin|filler|plasma|fibrin|biostim|hyaluronic|polynucleotide|lip flip|hydroxylapatite/.test(t) ? 1 : 5);
  }
  if (/facial vascular.*danger zone/.test(t)) return at("reconstruction",0);
  if (/fine.needle aspiration biopsy|core needle biopsy/.test(t)) return at("diagnostic",0);
  const recon: Record<string, number> = { advancement: 1, rotation: 2, transposition: 3, "special-sites": 4, grafts: 5 };
  if (section in recon) return at("reconstruction", recon[section]!);
  if (/\bflap\b|\bplasty\b|skin graft|tension lines|cosmetic unit|elliptical excision|facial vascular.*danger zone|undermining|flap salvage/.test(t)) return at("reconstruction", /graft|z.plasty|salvage/.test(t) ? 5 : /rotation|curvilinear/.test(t) ? 2 : /transposition|rhomboid|bilobed|trilobed|dufourmentel|banner|limberg/.test(t) ? 3 : /flap|plasty/.test(t) ? 1 : 0);
  if (/skin prick|dermoscop|skin (?:punch )?biops|shave.{0,30}biops|punch.{0,30}biops|excision biops|wood.s lamp|skin scraping|koh test|potassium hydroxide/.test(t)) return at("diagnostic", 3);
  if (/venepuncture|phlebotomy|blood sample|blood collection|lumbar puncture|suprapubic bladder aspiration|pleural aspiration|pleural tap|pleural biopsy|mantoux|tuberculosis.*skin test|skin test.*tuberculosis|fine-needle aspiration biopsy/.test(t)) return at("diagnostic", 0);
  if (/ecg|electrocardiogram|spirometr|peak.*flow|ankle.brachial|ambulatory blood pressure|holter|pulse oximetry|orthostatic bp/.test(t)) return at("diagnostic", 1);
  if (/ultrasound|sonograph|pocus/.test(t) && !/injection|aspirat/.test(t)) return at("diagnostic", 2);
  if (/neurological examination|diabetic foot examination|feet of patients with diabetes/.test(t)) return at("diagnostic", 4);
  if (/circumcis|vasectom|paraphimosis|phimosis|hydrocoele|penile|penis|priapism|testic|scrotal/.test(t)) return at("specialty", 3);
  if (/caesarean|vaginal delivery|obstetric|placenta|perineal tear|episiotom|third.degree tear|ectopic pregnancy|culdocentesis/.test(t)) return at("specialty", 4);
  if (/cervical|iucd|\biud\b|contracept|implanon|mirena|bartholin|endometrial|pessar|speculum|breast examination|tubal|sterilisation|termination of pregnancy|sexually assaulted woman|vacuum aspiration/.test(t)) return at("specialty", 2);
  if (/\beye\b|corneal|conjunctiv|intraocular|ophthalm|slit lamp|tonometr|perimetry|fluorescein|eyelid/.test(t)) return at("specialty", 0);
  if (/\bear\b|earlobe|auricular|nasal|epistaxis|nose bleed|mouth|throat|tonsil|quinsy|peritonsillar|audiometr|tympanometr|dental|frenotomy/.test(t)) return at("specialty", 1);
  if (/haemorrhoid|perianal|anal fissure|fistula-in-ano|pilonidal|proctoscop|sigmoidoscop|anoscopy|ischiorectal/.test(t)) return at("specialty", 6);
  if (/growth chart|developmental milestone|newborn check|head circumference|healthy kids|neonat|kangaroo mother|phototherapy|child abuse|hearing and vision screening/.test(t)) return at("specialty", 5);
  if (/suture|suturing|wound closure|steri.strip|hair apposition|wound glue|glue and/.test(t)) return at("minor-surgery", 0);
  if (/toenail|ingrown|ingrowing|nail bed|subungual|nail and fingertip|nail wedge|nail (?:plate )?avulsion|paronychia/.test(t)) return at("minor-surgery", 3);
  if (/abscess|felon/.test(t)) return at("minor-surgery", 2);
  if (/foreign bod|fish.hook|tick removal|ring removal/.test(t)) return at("minor-surgery", 4);
  if (/cyst excision|sebaceous|epidermoid|lipoma|cryotherap|curettage|electrosurg|electrotherap|warts?|molluscum|pyogenic granuloma|skin tag/.test(t) && !/baker.s cyst|ganglion/.test(t)) return at("minor-surgery", 1);
  if (/postoperative|wound healing|haemostasis|prophylaxis in cutaneous|scar.*keloid|wound edge/.test(t)) return at("minor-surgery", 5);
  if (/fracture|dislocation|reduction|relocation|pulled.*elbow/.test(t)) return at("msk", 4);
  if (/splint|cast|plaster|traction|sling|buddy strapping/.test(t)) return at("msk", 3);
  if (section === "orthopaedics" || /joint|bursitis|bursa|tendon|tenosynovitis|carpal tunnel|ganglion|ganglia|shoulder|knee|elbow|wrist|ankle|hip|plantar fasci|morton's neuroma|trigger thumb|trigger finger|trochanteric|piriformis|sacroiliac|tarsal tunnel|musculoskeletal|back pain|shortening of the legs|baker.s cyst|iliotibial|pes anserine|achilles/.test(t)) return at("msk", /inject|aspirat/.test(t) ? (/joint|knee|shoulder|radiocarpal|sacroiliac|scaphotrapezial|metatarsophalangeal/.test(t) ? 1 : 2) : /examin|assess|screen|measure/.test(t) ? 0 : 2);
  if (/wound|compression bandag|dressing/.test(t)) return at("therapeutic", 4);
  if (/iv |intravenous|peripheral line|cannulat|infusion|blood transfusion|blood components/.test(t)) return at("therapeutic", 1);
  if (/inhaler|spacer|nebulis|oxygen/.test(t)) return at("therapeutic", 2);
  if (/catheter|nasogastric|orogastric/.test(t)) return at("therapeutic", 3);
  if (/injection|immunis|tetanus|vaccin/.test(t)) return at("therapeutic", 0);
  if (section === "obgyn") return at("specialty", 2);
  if (section === "paediatrics") return at("specialty", 5);
  if (section === "ent" || section === "eye-ent") return at("specialty", 1);
  if (section === "fundamentals") return at("foundations", 3);
  if (section === "minor-surgery" || section === "derm-minor") return at("minor-surgery", 1);
  return at("other", 0);
}

/** Explicit title-reviewed groups. The first slug is the preferred illustrated/full source.
 * Alternate source sheets remain independently readable, preserving all clinical information and media.
 * No approximate matching: different ages, techniques and anatomical sites are not silently discarded.
 */
export const SOURCE_GROUPS: readonly (readonly string[])[] = [
  [
    "procedure-001-childhood-immunisation",
    "safpm-003-do-childhood-immunisation"
  ],
  [
    "procedure-002-paediatric-intramuscular-injection",
    "safpm-004-administer-an-intramuscular-injection-to-a-child"
  ],
  [
    "procedure-003-suprapubic-bladder-aspiration-in-infants",
    "safpm-005-do-a-suprapubic-bladder-aspiration-in-an-infant"
  ],
  [
    "procedure-006-paediatric-lumbar-puncture",
    "safpm-008-perform-a-lumbar-puncture-in-a-child"
  ],
  [
    "procedure-007-mantoux-tuberculin-skin-test",
    "safpm-010-do-a-skin-test-for-tuberculosis-in-a-child"
  ],
  [
    "procedure-008-neonatal-resuscitation",
    "safpm-015-resuscitate-a-newborn"
  ],
  [
    "procedure-009-umbilical-venous-catheterisation",
    "safpm-016-insert-an-umbilical-vein-catheter"
  ],
  [
    "procedure-010-kangaroo-mother-care",
    "safpm-017-establish-kangaroo-mother-care-for-preterm-infants"
  ],
  [
    "procedure-011-neonatal-phototherapy",
    "safpm-018-manage-phototherapy"
  ],
  [
    "procedure-012-adult-lumbar-puncture",
    "safpm-020-perform-a-lumbar-puncture-in-an-adult-82-chapter-21-how-to-e"
  ],
  [
    "procedure-013-diabetic-foot-examination",
    "safpm-021-examine-the-feet-of-patients-with-diabetes"
  ],
  [
    "procedure-014-inhalers-and-spacers",
    "safpm-025-use-inhalers-and-spacers"
  ],
  [
    "procedure-015-office-spirometry",
    "safpm-026-do-office-spirometry"
  ],
  [
    "procedure-016-peak-expiratory-flow",
    "safpm-027-use-a-peak-expiratory-flow-meter"
  ],
  [
    "procedure-017-pleural-aspiration",
    "safpm-029-do-a-pleural-tap"
  ],
  [
    "procedure-018-pleural-biopsy",
    "safpm-030-do-a-pleural-biopsy"
  ],
  [
    "procedure-019-nebulisation",
    "safpm-031-nebulise-a-patient"
  ],
  [
    "procedure-020-venepuncture",
    "safpm-032-take-blood-samples-in-adults"
  ],
  [
    "procedure-021-injection-techniques",
    "safpm-033-give-an-injection"
  ],
  [
    "procedure-022-eye-examination",
    "safpm-034-examine-the-eye"
  ],
  [
    "procedure-023-ophthalmological-treatments",
    "safpm-035-treat-the-eye"
  ],
  [
    "procedure-024-nasal-foreign-body-removal",
    "safpm-036-remove-a-foreign-body-from-the-nose"
  ],
  [
    "det-001-ear-foreign-body-removal",
    "procedure-025-removal-of-foreign-bodies-from-the-ear",
    "safpm-037-remove-a-foreign-body-from-the-ear-canal"
  ],
  [
    "procedure-026-comprehensive-ear-examination-and-treatment",
    "safpm-038-examine-and-treat-the-ear"
  ],
  [
    "procedure-027-examination-of-the-mouth-oral-cavity-pharynx-and-throat",
    "safpm-039-examine-the-mouth-and-throat"
  ],
  [
    "procedure-028-tonsillectomy-and-adenoidectomy",
    "safpm-040-do-a-tonsillectomy"
  ],
  [
    "procedure-029-drainage-of-peritonsillar-abscess-quinsy",
    "procedure-032-drainage-of-peritonsillar-abscess",
    "safpm-041-drain-a-peritonsillar-abscess-or-quinsy"
  ],
  [
    "procedure-030-management-of-epistaxis",
    "safpm-042-manage-epistaxis-or-a-nose-bleed",
    "sheet-040-epistaxis-management-chemical-cautery"
  ],
  [
    "procedure-031-nasal-trauma-and-septal-haematoma",
    "safpm-043-evaluate-nasal-trauma"
  ],
  [
    "procedure-034-skin-prick-allergy-testing",
    "safpm-044-conduct-skin-prick-testing"
  ],
  [
    "procedure-038-excision-of-epidermoid-and-pilar-cysts",
    "safpm-046-excise-a-sebaceous-cyst",
    "sheet-036-sebaceous-epidermoid-cyst-excision"
  ],
  [
    "procedure-039-compression-bandaging-for-chronic-venous-leg-ulcers",
    "safpm-047-apply-a-compression-bandage-for-chronic-venous-ulcers",
    "sheet-041-chronic-venous-ulcer-compression-bandaging-protocols"
  ],
  [
    "sheet-037-ingrowing-toenail-partial-nail-avulsion-chemical-phenolisati",
    "procedure-043-ingrown-toenail-surgery",
    "safpm-048-remove-an-ingrowing-toenail"
  ],
  [
    "procedure-049-treatment-of-warts-and-molluscum-contagiosum",
    "safpm-049-treat-warts"
  ],
  [
    "procedure-050-screening-ultrasound-in-pregnancy",
    "safpm-056-do-a-single-screening-ultrasound-in-pregnancy"
  ],
  [
    "procedure-051-conducting-a-normal-vaginal-delivery",
    "safpm-060-conduct-a-normal-vaginal-delivery"
  ],
  [
    "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
    "safpm-061-conduct-an-assisted-vaginal-delivery"
  ],
  [
    "procedure-053-caesarean-section-lower-segment-caesarean-delivery",
    "safpm-062-do-a-caesarean-section"
  ],
  [
    "procedure-054-episiotomy-and-repair-of-first-and-second-degree-perineal-te",
    "chapter-063-episiotomy-and-repair"
  ],
  [
    "procedure-055-repair-of-third-and-fourth-degree-perineal-tears",
    "safpm-064-repair-a-third-degree-tear"
  ],
  [
    "procedure-056-manual-removal-of-the-placenta",
    "chapter-065-manual-removal-of-the-placenta"
  ],
  [
    "procedure-057-cervical-cancer-screening-and-cervical-sample-collection",
    "safpm-066-do-cervical-cancer-screening"
  ],
  [
    "procedure-058-insertion-and-removal-of-intrauterine-contraceptive-devices",
    "chapter-067-iucd-insertion"
  ],
  [
    "procedure-059-female-sterilisation-by-mini-laparotomy",
    "safpm-068-do-a-mini-laparotomy-tubal-ligation"
  ],
  [
    "procedure-060-laparoscopic-tubal-sterilisation",
    "safpm-069-do-a-laparoscopic-tubal-ligation"
  ],
  [
    "procedure-061-medical-termination-of-pregnancy",
    "safpm-070-do-a-medical-termination-of-pregnancy"
  ],
  [
    "det-021-airway-management-rapid-sequence-intubation",
    "safpm-078-intubate-a-patient-and-manage-the-airway"
  ],
  [
    "det-017-emergency-cricothyroidotomy",
    "safpm-079-do-a-cricothyroidotomy"
  ],
  [
    "det-015-intercostal-chest-drain",
    "safpm-080-insert-an-intercostal-drain"
  ],
  [
    "det-016-needle-decompression-tension-pneumothorax",
    "safpm-081-relieve-a-tension-pneumothorax"
  ],
  [
    "procedure-004-peripheral-iv-cannulation",
    "safpm-082-insert-a-peripheral-line"
  ],
  [
    "det-020-trauma-primary-secondary-survey-gcs",
    "safpm-084-do-a-primary-survey",
    "safpm-085-do-a-secondary-survey",
    "safpm-088-measure-the-glasgow-coma-scale"
  ],
  [
    "det-019-nasogastric-orogastric-tube",
    "safpm-086-insert-a-nasogastric-tube"
  ],
  [
    "det-023-blood-transfusion-safe-administration",
    "safpm-087-give-a-blood-transfusion"
  ],
  [
    "det-022-central-venous-line-seldinger",
    "safpm-089-insert-a-central-venous-line"
  ],
  [
    "det-025-wound-cleansing-irrigation-debridement",
    "safpm-099-cleanse-and-irrigate-wounds",
    "procedure-040-wound-debridement-techniques",
    "safpm-126-debride-a-wound"
  ],
  [
    "det-014-plaster-splints-casts",
    "safpm-111-apply-plaster-casts-and-splints"
  ],
  [
    "det-024-vasectomy",
    "safpm-116-do-a-vasectomy"
  ],
  [
    "det-006-circumcision-adult-child",
    "safpm-117-do-a-circumcision"
  ],
  [
    "det-018-urinary-catheterisation",
    "safpm-122-insert-a-urinary-catheter"
  ],
  [
    "procedure-041-incision-and-drainage-of-cutaneous-abscesses",
    "chapter-127-incision-and-drainage-of-an-abscess",
    "sheet-038-abscess-incision-drainage-hilton-s-method"
  ],
  [
    "chapter-045-skin-biopsy-cryotherapy-and-electrotherapy",
    "safpm-045-do-a-skin-biopsy-cryotherapy-and-electrotherapy-172-chapter"
  ],
  [
    "greater-trochanteric-pain-syndrome-injection",
    "safpm-107-diagnose-and-inject-trochanteric-bursitis"
  ]
];
/** Verified presence in the source catalogue, including registered plates and embedded Markdown images; not clinical image validation. */
export const ILLUSTRATED_SLUGS = new Set<string>(["companion-001-wound-closure-sutures-glue-strips-staples-hair-apposition","det-001-ear-foreign-body-removal","sheet-002-relaxed-skin-tension-lines-rstls-cosmetic-units","det-002-corneal-conjunctival-foreign-body-removal","sheet-003-local-anaesthesia-field-blocks-infiltration-technique","sheet-004-suture-materials-needles-closure-choice","sheet-005-suturing-techniques-knots-wound-edge-eversion","sheet-006-shave-punch-incisional-biopsies","procedure-006-paediatric-lumbar-puncture","det-006-circumcision-adult-child","sheet-007-excisional-biopsy-elliptical-excision","det-007-hip-dislocation-reduction","safpm-008-perform-a-lumbar-puncture-in-a-child","det-008-knee-patella-ankle-dislocations","sheet-011-single-advancement-flap-u-plasty-rectangular-advancement","det-011-scars-keloids-treatment","det-014-plaster-splints-casts","sheet-015-v-y-advancement-flap","procedure-015-office-spirometry","det-015-intercostal-chest-drain","det-016-needle-decompression-tension-pneumothorax","det-018-urinary-catheterisation","det-019-nasogastric-orogastric-tube","det-020-trauma-primary-secondary-survey-gcs","det-023-blood-transfusion-safe-administration","det-024-vasectomy","sheet-025-bilobed-flap-zitelli-design","procedure-025-removal-of-foreign-bodies-from-the-ear","det-025-wound-cleansing-irrigation-debridement","sheet-026-trilobed-flap","sheet-027-banner-flap","sheet-028-multiple-rhomboid-flaps","sheet-029-multiple-transposition-flaps","procedure-029-drainage-of-peritonsillar-abscess-quinsy","det-029-blood-components-indications","procedure-030-management-of-epistaxis","det-030-transfusion-reactions","det-031-massive-transfusion","det-032-digital-wrist-nerve-blocks","procedure-032-drainage-of-peritonsillar-abscess","det-033-elbow-dislocation-reduction-splint","sheet-034-w-plasty-of-the-lower-lip-perioral-reconstructions","det-034-distal-radius-fracture-reduction-splint","det-035-ankle-fracture-reduction-splint","procedure-035-skin-biopsy-shave-punch-incisional-excisional-and-saucerisat","det-036-joint-aspiration-injection-knee-shoulder","sheet-037-ingrowing-toenail-partial-nail-avulsion-chemical-phenolisati","safpm-037-remove-a-foreign-body-from-the-ear-canal","det-037-nail-bed-repair-subungual-haematoma","sheet-038-abscess-incision-drainage-hilton-s-method","sheet-040-composite-skin-cartilage-grafts","sheet-040-epistaxis-management-chemical-cautery","sheet-041-pedicled-interpolation-flaps-paramedian-forehead-flap","safpm-041-drain-a-peritonsillar-abscess-or-quinsy","procedure-041-incision-and-drainage-of-cutaneous-abscesses","safpm-042-manage-epistaxis-or-a-nose-bleed","chapter-045-skin-biopsy-cryotherapy-and-electrotherapy","safpm-048-remove-an-ingrowing-toenail","procedure-053-caesarean-section-lower-segment-caesarean-delivery","safpm-062-do-a-caesarean-section","safpm-096-remove-percutaneous-foreign-bodies","chapter-097-suturing-a-laceration","safpm-108-examine-aspirate-and-inject-an-inflamed-knee","chapter-127-incision-and-drainage-of-an-abscess","safpm-132-administer-general-anaesthesia","safpm-137-administer-regional-anaesthesia-and-local-blocks","procedure-202-punch-excision","procedure-203-punch-elevation","procedure-205-spacer-therapy-following-subcision","procedure-208-acoustic-wave-therapy-for-cellulite","procedure-209-cryolipolysis","procedure-210-high-intensity-focused-electromagnetic-body-contouring","procedure-211-focused-ultrasound-body-contouring","procedure-212-pulsed-dye-laser-for-striae-rubrae","procedure-213-topical-tretinoin-for-striae-rubrae","procedure-214-radiofrequency-microneedling-for-striae-albae","procedure-215-calcium-hydroxylapatite-and-platelet-rich-plasma-for-striae-","procedure-216-hyaluronic-acid-blanching-for-horizontal-neck-lines","procedure-217-calcium-hydroxylapatite-micro-droplets-for-horizontal-neck-l","procedure-218-onabotulinumtoxina-for-vertical-platysmal-bands","procedure-219-light-based-treatment-for-poikiloderma-of-civatte","procedure-223-botulinum-lip-flip","procedure-228-vitiligo-camouflage","procedure-230-subcutaneous-skin-only-facelift","procedure-231-smas-plication-imbrication","procedure-232-lower-blepharoplasty","procedure-235-upper-limb-brachioplasty","comp-375-dix-hallpike-test","comp-372-epley-manoeuvre","comp-373-semont-manoeuvre","comp-371-ear-wick-insertion","procedure-010-kangaroo-mother-care","procedure-004-peripheral-iv-cannulation","comp-585-modified-valsalva","comp-513-mallet-finger-splinting","comp-366-hyphema-assessment","comp-539-skin-tear-management","comp-243-intramuscular-hydroxocobalamin","comp-367-chemical-eye-burn-irrigation","comp-615-exertional-heat-stroke-cooling","comp-429-emergency-burr-hole","comp-607-snakebite-pressure-immobilisation","comp-608-funnel-web-envenomation","comp-609-box-jellyfish-envenomation","comp-610-blue-ringed-octopus-envenomation","comp-611-stonefish-envenomation","comp-612-redback-spider-bite","comp-614-severe-hypothermia-rewarming","comp-536-traumatic-digit-amputation","comp-308-eclampsia-emergency-management","comp-058-postpartum-uterine-balloon-tamponade","comp-034-shoulder-dystocia-emergency","comp-307-umbilical-cord-prolapse","comp-456-synchronised-cardioversion","comp-455-transcutaneous-cardiac-pacing","comp-267-acute-non-invasive-ventilation","comp-315-tracheostomy-emergencies","comp-007-paronychia-drainage","comp-496-total-nail-avulsion","comp-118-acromioclavicular-joint-injection","comp-098-olecranon-bursa-aspiration","comp-099-trigger-finger-injection","comp-369-auricular-haematoma-drainage","comp-376-head-impulse-test","comp-374-lempert-barbecue-roll","comp-550-fascia-iliaca-block","comp-631-femoral-nerve-block","comp-632-lateral-femoral-cutaneous-block","comp-556-occipital-nerve-blocks","comp-557-supraorbital-supratrochlear-blocks","comp-558-infraorbital-nerve-block","comp-559-mental-nerve-block","comp-638-suprascapular-nerve-block","comp-399-diagnostic-abdominal-paracentesis","comp-400-therapeutic-abdominal-paracentesis","comp-485-continuous-bladder-irrigation","comp-413-penile-hair-tourniquet-release","comp-412-penile-zipper-entrapment","comp-407-faecal-disimpaction-enema","comp-488-rectal-prolapse-reduction","comp-414-testicular-torsion-emergency","comp-079-ischaemic-priapism-emergency","comp-078-emergency-dorsal-slit","comp-309-radial-arterial-blood-gas","comp-397-radial-arterial-line","comp-395-picc-catheter","comp-396-midline-catheter","comp-023-chest-drain-removal","comp-535-negative-pressure-wound-therapy","comp-361-chalazion-incision-curettage","comp-363-punctal-plug-insertion","comp-377-flexible-nasendoscopy","comp-031-endocervical-polypectomy","comp-357-lower-lip-mucocele","comp-359-oral-mucosal-biopsy","comp-380-submandibular-duct-stone","comp-199-tmj-dislocation-reduction","comp-420-disaster-triage","comp-320-neonatal-heel-prick-capillary-gas","comp-457-defibrillation-refractory-vf","comp-540-delayed-primary-wound-closure","comp-355-dermatofibroma-biopsy-excision","comp-356-neurofibroma-medical-excision","comp-685-corneal-sensitivity-testing","comp-364-nasolacrimal-probing-irrigation","comp-553-brachial-plexus-blocks","comp-467-pudendal-nerve-block","comp-676-digital-mucous-cyst-excision","comp-039-hip-joint-aspiration-injection","comp-675-dupuytren-needle-aponeurotomy","comp-323-long-head-biceps-sheath-injection","comp-674-percutaneous-trigger-finger-release","comp-562-trigger-point-injection","comp-642-knee-hyaluronic-acid-viscosupplementation","comp-641-prp-tendon-procedure","pr-004-ankle-brachial-index","pr-005-ambulatory-bp-monitoring","pr-006-holter-monitor","pr-007-pulse-oximetry-home-oxygen","pr-072-tonometry","pr-073-visual-field-perimetry","pr-082-pure-tone-audiometry","pr-083-tympanometry"]);
const groupBySlug = new Map(SOURCE_GROUPS.flatMap(g => g.map(slug => [slug, g[0]!] as const)));
export type ProcedureGroup = { primary: AtlasEntry; versions: AtlasEntry[]; aliases: AtlasEntry[]; illustrated: boolean };
export function catalogueGroups(entries: readonly AtlasEntry[]): ProcedureGroup[] {
  const active = new Map(entries.filter(e => !e.aliasOf).map(e => [e.slug, e]));
  const buckets = new Map<string, AtlasEntry[]>();
  for (const e of active.values()) {
    const preferred = groupBySlug.get(e.slug);
    const key = preferred && active.has(preferred) ? preferred : e.slug;
    const group = buckets.get(key) ?? [];
    group.push(e); buckets.set(key, group);
  }
  return [...buckets].map(([key, items]) => {
    const primary = active.get(key)!;
    return { primary, versions: items.filter(e => e.slug !== key), aliases: entries.filter(e => !!e.aliasOf && items.some(item => item.slug === e.aliasOf)), illustrated: items.some(e => ILLUSTRATED_SLUGS.has(e.slug)) };
  }).sort((a,b) => a.primary.title.localeCompare(b.primary.title));
}
export const matchesGroup = (g: ProcedureGroup, q: string) => [g.primary, ...g.versions, ...g.aliases].some(e => [e.title,e.code,e.summary].join(" ").toLowerCase().includes(q));
export function chapterFor(p: Placement) { return PART4_CHAPTERS.find(c => c.id === p.chapter)!; }

export const PROCEDURE_PURPOSES = ["diagnostic","therapeutic","surgical","emergency","foundations"] as const;
export type ProcedurePurpose = typeof PROCEDURE_PURPOSES[number];
/** Navigation facet only, not a recommendation about scope or urgency for an individual patient. */
export function procedurePurposes(title:string,section=""):ProcedurePurpose[] {
  const t=title.toLowerCase(),p=part4Placement(title,section),types=new Set<ProcedurePurpose>();
  if(p.chapter==="foundations")types.add("foundations");
  if(p.chapter==="diagnostic"||/diagnostic|examination|assessment|biops|sampling|test\b|testing|record.*ecg|screening|tonometr|perimetry|aspiration/.test(t))types.add("diagnostic");
  if(p.chapter==="minor-surgery"||p.chapter==="reconstruction"||/surgery|surgical|excis|incision|repair|flap|graft|circumcis|vasectom|drainage|laparotomy|suturing|cricothyro|canthotomy|marsupialis|thoracotomy/.test(t))types.add("surgical");
  if(p.chapter==="emergencies")types.add("emergency");
  if(p.chapter==="therapeutic"||/inject|infusion|transfusion|treatment|therapy|irrigation|catheter|splint|cast|reduction|inhaler|nebulis|oxygen|aspirat|drainage|immunis|vaccin|removal/.test(t))types.add("therapeutic");
  if(!types.size)types.add("therapeutic");
  return PROCEDURE_PURPOSES.filter(k=>types.has(k));
}
