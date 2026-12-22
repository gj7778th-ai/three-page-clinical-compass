import {part4Placement,type Placement,type ProcedureGroup} from "./procedureCatalogue";

export type RecoveredEntry = {n:number;title:string;chunk:string};
export type RecoveryTopic = {key:string;title:string;items:RecoveredEntry[];atlasSlug?:string;placement:Placement};
/** Related-topic cross-references, reviewed against title and anatomy/technique; NOT declarations of clinical equivalence.
 * Each archived draft keeps its original number, content, review flag and source chunk.
 */
export const RECOVERY_RELATED_TOPICS: Readonly<Record<number,string>> = {
  "605": "comp-605-sulfonylurea-octreotide",
  "603": "comp-603-cyanide-hydroxocobalamin",
  "602": "comp-602-methaemoglobinaemia-methylene-blue",
  "601": "comp-601-digoxin-immune-fab",
  "598": "comp-598-factor-xa-inhibitor-reversal",
  "597": "comp-597-dabigatran-idarucizumab",
  "596": "comp-596-warfarin-reversal",
  "595": "comp-595-fibrinogen-replacement",
  "479": "comp-479-incarcerated-hernia",
  "666": "comp-666-finger-buddy-taping",
  "533": "comp-532-compartment-syndrome-fasciotomy",
  "532": "comp-532-compartment-syndrome-fasciotomy",
  "534": "comp-534-circumferential-burn-escharotomy",
  "439": "comp-439-button-battery-ingestion",
  "384": "comp-384-retropharyngeal-abscess",
  "575": "comp-383-ludwigs-angina",
  "383": "comp-383-ludwigs-angina",
  "370": "comp-370-auricular-perichondritis",
  "379": "procedure-031-nasal-trauma-and-septal-haematoma",
  "10": "comp-247-entrapped-ring-removal",
  "537": "comp-537-high-pressure-injection-injury",
  "368": "comp-368-orbital-floor-fracture",
  "365": "comp-365-subconjunctival-haemorrhage",
  "246": "comp-246-infant-frenotomy-assessment",
  "244": "comp-244-intralesional-triamcinolone-alopecia",
  "242": "comp-242-intravenous-iron",
  "148": "comp-148-vaginal-pessary",
  "9": "comp-009-pulled-elbow",
  "252": "comp-253-fungal-skin-scraping",
  "279": "comp-279-tetanus-wound-prophylaxis",
  "266": "comp-266-home-cpap",
  "264": "comp-264-paediatric-hearing-vision-screening",
  "263": "comp-263-developmental-surveillance",
  "261": "comp-261-paediatric-growth-charts",
  "498": "comp-498-fishhook-removal",
  "497": "comp-247-entrapped-ring-removal",
  "247": "comp-247-entrapped-ring-removal",
  "262": "comp-262-infant-head-circumference",
  "251": "comp-251-dermoscopy",
  "254": "comp-254-woods-lamp",
  "253": "comp-253-fungal-skin-scraping",
  "265": "pr-004-ankle-brachial-index",
  "553": "comp-553-brachial-plexus-blocks",
  "554": "comp-553-brachial-plexus-blocks",
  "555": "comp-553-brachial-plexus-blocks",
  "467": "comp-467-pudendal-nerve-block",
  "635": "comp-467-pudendal-nerve-block",
  "676": "comp-676-digital-mucous-cyst-excision",
  "39": "comp-039-hip-joint-aspiration-injection",
  "675": "comp-675-dupuytren-needle-aponeurotomy",
  "323": "comp-323-long-head-biceps-sheath-injection",
  "674": "comp-674-percutaneous-trigger-finger-release",
  "562": "comp-562-trigger-point-injection",
  "642": "comp-642-knee-hyaluronic-acid-viscosupplementation",
  "641": "comp-641-prp-tendon-procedure",
  "420": "comp-420-disaster-triage",
  "320": "comp-320-neonatal-heel-prick-capillary-gas",
  "457": "comp-457-defibrillation-refractory-vf",
  "540": "comp-540-delayed-primary-wound-closure",
  "355": "comp-355-dermatofibroma-biopsy-excision",
  "356": "comp-356-neurofibroma-medical-excision",
  "685": "comp-685-corneal-sensitivity-testing",
  "364": "comp-364-nasolacrimal-probing-irrigation",
  "361": "comp-361-chalazion-incision-curettage",
  "363": "comp-363-punctal-plug-insertion",
  "567": "comp-363-punctal-plug-insertion",
  "377": "comp-377-flexible-nasendoscopy",
  "31": "comp-031-endocervical-polypectomy",
  "357": "comp-357-lower-lip-mucocele",
  "658": "comp-357-lower-lip-mucocele",
  "359": "comp-359-oral-mucosal-biopsy",
  "380": "comp-380-submandibular-duct-stone",
  "576": "comp-380-submandibular-duct-stone",
  "199": "comp-199-tmj-dislocation-reduction",
  "620": "comp-199-tmj-dislocation-reduction",
  "679": "comp-199-tmj-dislocation-reduction",
  "79": "comp-079-ischaemic-priapism-emergency",
  "317": "comp-079-ischaemic-priapism-emergency",
  "482": "comp-079-ischaemic-priapism-emergency",
  "78": "comp-078-emergency-dorsal-slit",
  "316": "comp-078-emergency-dorsal-slit",
  "481": "comp-078-emergency-dorsal-slit",
  "309": "comp-309-radial-arterial-blood-gas",
  "397": "comp-397-radial-arterial-line",
  "446": "comp-397-radial-arterial-line",
  "395": "comp-395-picc-catheter",
  "444": "comp-395-picc-catheter",
  "396": "comp-396-midline-catheter",
  "445": "comp-396-midline-catheter",
  "23": "comp-023-chest-drain-removal",
  "535": "comp-535-negative-pressure-wound-therapy",
  "15": "comp-399-diagnostic-abdominal-paracentesis",
  "399": "comp-399-diagnostic-abdominal-paracentesis",
  "400": "comp-400-therapeutic-abdominal-paracentesis",
  "449": "comp-400-therapeutic-abdominal-paracentesis",
  "485": "comp-485-continuous-bladder-irrigation",
  "688": "comp-485-continuous-bladder-irrigation",
  "413": "comp-413-penile-hair-tourniquet-release",
  "412": "comp-412-penile-zipper-entrapment",
  "407": "comp-407-faecal-disimpaction-enema",
  "486": "comp-407-faecal-disimpaction-enema",
  "488": "comp-488-rectal-prolapse-reduction",
  "414": "comp-414-testicular-torsion-emergency",
  "480": "comp-414-testicular-torsion-emergency",
  "550": "comp-550-fascia-iliaca-block",
  "631": "comp-631-femoral-nerve-block",
  "632": "comp-632-lateral-femoral-cutaneous-block",
  "556": "comp-556-occipital-nerve-blocks",
  "557": "comp-557-supraorbital-supratrochlear-blocks",
  "558": "comp-558-infraorbital-nerve-block",
  "559": "comp-559-mental-nerve-block",
  "120": "comp-638-suprascapular-nerve-block",
  "638": "comp-638-suprascapular-nerve-block",
  "7": "comp-007-paronychia-drainage",
  "677": "comp-007-paronychia-drainage",
  "496": "comp-496-total-nail-avulsion",
  "118": "comp-118-acromioclavicular-joint-injection",
  "98": "comp-098-olecranon-bursa-aspiration",
  "324": "comp-098-olecranon-bursa-aspiration",
  "619": "comp-098-olecranon-bursa-aspiration",
  "99": "comp-099-trigger-finger-injection",
  "369": "comp-369-auricular-haematoma-drainage",
  "573": "comp-369-auricular-haematoma-drainage",
  "376": "comp-376-head-impulse-test",
  "374": "comp-374-lempert-barbecue-roll",
  "308": "comp-308-eclampsia-emergency-management",
  "58": "comp-058-postpartum-uterine-balloon-tamponade",
  "306": "comp-058-postpartum-uterine-balloon-tamponade",
  "462": "comp-058-postpartum-uterine-balloon-tamponade",
  "34": "comp-034-shoulder-dystocia-emergency",
  "305": "comp-034-shoulder-dystocia-emergency",
  "471": "comp-034-shoulder-dystocia-emergency",
  "472": "comp-034-shoulder-dystocia-emergency",
  "307": "comp-307-umbilical-cord-prolapse",
  "464": "comp-307-umbilical-cord-prolapse",
  "456": "comp-456-synchronised-cardioversion",
  "455": "comp-455-transcutaneous-cardiac-pacing",
  "696": "comp-455-transcutaneous-cardiac-pacing",
  "267": "comp-267-acute-non-invasive-ventilation",
  "692": "comp-267-acute-non-invasive-ventilation",
  "315": "comp-315-tracheostomy-emergencies",
  "577": "comp-315-tracheostomy-emergencies",
  "607": "comp-607-snakebite-pressure-immobilisation",
  "608": "comp-608-funnel-web-envenomation",
  "609": "comp-609-box-jellyfish-envenomation",
  "610": "comp-610-blue-ringed-octopus-envenomation",
  "611": "comp-611-stonefish-envenomation",
  "612": "comp-612-redback-spider-bite",
  "614": "comp-614-severe-hypothermia-rewarming",
  "536": "comp-536-traumatic-digit-amputation",
  "585": "comp-585-modified-valsalva",
  "513": "comp-513-mallet-finger-splinting",
  "366": "comp-366-hyphema-assessment",
  "539": "comp-539-skin-tear-management",
  "243": "comp-243-intramuscular-hydroxocobalamin",
  "367": "comp-367-chemical-eye-burn-irrigation",
  "565": "comp-367-chemical-eye-burn-irrigation",
  "615": "comp-615-exertional-heat-stroke-cooling",
  "429": "comp-429-emergency-burr-hole",
  "375": "comp-375-dix-hallpike-test",
  "372": "comp-372-epley-manoeuvre",
  "373": "comp-373-semont-manoeuvre",
  "371": "comp-371-ear-wick-insertion",
  "1": "safpm-074-treat-a-bartholin-s-cyst-or-abscess",
  "2": "procedure-030-management-of-epistaxis",
  "3": "det-001-ear-foreign-body-removal",
  "4": "procedure-024-nasal-foreign-body-removal",
  "5": "det-002-corneal-conjunctival-foreign-body-removal",
  "6": "det-032-digital-wrist-nerve-blocks",
  "8": "safpm-114-reduce-dislocations-of-the-shoulder-elbow-and-hip",
  "11": "det-015-intercostal-chest-drain",
  "12": "det-017-emergency-cricothyroidotomy",
  "13": "procedure-005-intraosseous-access",
  "14": "procedure-012-adult-lumbar-puncture",
  "16": "procedure-038-excision-of-epidermoid-and-pilar-cysts",
  "17": "procedure-042-excision-of-lipomas-and-benign-subcutaneous-lumps",
  "18": "procedure-021-injection-techniques",
  "19": "safpm-101-examine-for-and-inject-a-painful-shoulder",
  "21": "det-018-urinary-catheterisation",
  "24": "safpm-115-aspirate-or-excise-ganglia",
  "26": "sheet-006-shave-punch-incisional-biopsies",
  "27": "sheet-006-shave-punch-incisional-biopsies",
  "28": "det-012-ear-wax-removal-microsuction",
  "29": "det-021-airway-management-rapid-sequence-intubation",
  "30": "safpm-123-do-proctoscopy-and-sigmoidoscopy",
  "32": "procedure-054-episiotomy-and-repair-of-first-and-second-degree-perineal-te",
  "33": "procedure-056-manual-removal-of-the-placenta",
  "35": "det-018-urinary-catheterisation",
  "36": "det-018-urinary-catheterisation",
  "37": "procedure-012-adult-lumbar-puncture",
  "38": "det-021-airway-management-rapid-sequence-intubation",
  "41": "procedure-029-drainage-of-peritonsillar-abscess-quinsy",
  "42": "procedure-031-nasal-trauma-and-septal-haematoma",
  "43": "procedure-008-neonatal-resuscitation",
  "44": "procedure-009-umbilical-venous-catheterisation",
  "45": "procedure-010-kangaroo-mother-care",
  "46": "procedure-011-neonatal-phototherapy",
  "47": "procedure-013-diabetic-foot-examination",
  "48": "procedure-017-pleural-aspiration",
  "49": "procedure-018-pleural-biopsy",
  "50": "procedure-036-cryotherapy-in-dermatology-liquid-nitrogen-spray-and-contact",
  "51": "procedure-037-curettage-electrosurgery-and-radiofrequency-surgery-of-skin",
  "52": "procedure-039-compression-bandaging-for-chronic-venous-leg-ulcers",
  "53": "procedure-034-skin-prick-allergy-testing",
  "54": "procedure-050-screening-ultrasound-in-pregnancy",
  "55": "procedure-051-conducting-a-normal-vaginal-delivery",
  "56": "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
  "57": "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
  "60": "procedure-053-caesarean-section-lower-segment-caesarean-delivery",
  "61": "procedure-059-female-sterilisation-by-mini-laparotomy",
  "62": "procedure-058-insertion-and-removal-of-intrauterine-contraceptive-devices",
  "63": "procedure-141-etonogestrel-contraceptive-implant-insertion-and-removal",
  "64": "safpm-071-do-a-manual-vacuum-aspiration",
  "65": "procedure-061-medical-termination-of-pregnancy",
  "66": "safpm-013-do-a-well-newborn-check",
  "67": "procedure-007-mantoux-tuberculin-skin-test",
  "68": "safpm-006-get-intravenous-access-in-a-child",
  "69": "det-008-knee-patella-ankle-dislocations",
  "70": "det-007-hip-dislocation-reduction",
  "71": "det-034-distal-radius-fracture-reduction-splint",
  "72": "det-014-plaster-splints-casts",
  "73": "det-014-plaster-splints-casts",
  "74": "procedure-178-retrobulbar-haematoma-emergency-lateral-canthotomy-and-canth",
  "75": "det-010-intraocular-pressure-schiotz",
  "77": "safpm-124-reduce-a-paraphimosis",
  "80": "det-024-vasectomy",
  "81": "det-016-needle-decompression-tension-pneumothorax",
  "82": "safpm-083-relieve-a-cardiac-tamponade",
  "83": "safpm-072-do-a-laparotomy-for-ectopic-pregnancy",
  "84": "safpm-073-do-culdocentesis",
  "85": "procedure-055-repair-of-third-and-fourth-degree-perineal-tears",
  "86": "safpm-076-do-a-paracervical-block",
  "87": "safpm-077-take-care-of-a-sexually-assaulted-woman",
  "88": "det-022-central-venous-line-seldinger",
  "89": "det-022-central-venous-line-seldinger",
  "90": "det-019-nasogastric-orogastric-tube",
  "91": "det-031-massive-transfusion",
  "92": "det-025-wound-cleansing-irrigation-debridement",
  "93": "safpm-096-remove-percutaneous-foreign-bodies",
  "94": "safpm-102-examine-for-and-inject-tennis-elbow-and-golfer-s-elbow",
  "95": "safpm-103-examine-for-and-inject-de-quervain-s-tenosynovitis",
  "96": "safpm-104-examine-for-and-inject-carpal-tunnel-syndrome",
  "97": "greater-trochanteric-pain-syndrome-injection",
  "100": "det-006-circumcision-adult-child",
  "101": "det-006-circumcision-adult-child",
  "102": "safpm-128-drain-or-remove-a-hydrocoele",
  "103": "safpm-112-apply-traction",
  "104": "safpm-112-apply-traction",
  "105": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "106": "det-033-elbow-dislocation-reduction-splint",
  "107": "det-009-finger-toe-dislocations",
  "108": "procedure-057-cervical-cancer-screening-and-cervical-sample-collection",
  "109": "procedure-060-laparoscopic-tubal-sterilisation",
  "111": "safpm-100-do-a-rapid-musculoskeletal-screening-examination",
  "112": "safpm-105-examine-and-assess-low-back-pain",
  "113": "safpm-106-measure-shortening-of-the-legs",
  "114": "safpm-109-assess-an-injured-ankle",
  "115": "det-020-trauma-primary-secondary-survey-gcs",
  "116": "det-020-trauma-primary-secondary-survey-gcs",
  "117": "safpm-098-establish-an-intraosseous-infusion-in-an-adult",
  "119": "safpm-101-examine-for-and-inject-a-painful-shoulder",
  "121": "safpm-121-do-fine-needle-aspiration-biopsy-a-core-needle-biopsy-and-ex",
  "122": "safpm-121-do-fine-needle-aspiration-biopsy-a-core-needle-biopsy-and-ex",
  "123": "det-018-urinary-catheterisation",
  "124": "det-018-urinary-catheterisation",
  "125": "safpm-123-do-proctoscopy-and-sigmoidoscopy",
  "126": "safpm-123-do-proctoscopy-and-sigmoidoscopy",
  "127": "safpm-124-reduce-a-paraphimosis",
  "128": "safpm-125-perform-a-ring-block-of-the-penis",
  "129": "det-025-wound-cleansing-irrigation-debridement",
  "130": "procedure-039-compression-bandaging-for-chronic-venous-leg-ulcers",
  "131": "safpm-128-drain-or-remove-a-hydrocoele",
  "132": "safpm-130-administer-oxygen",
  "133": "safpm-131-check-the-anaesthetic-machine",
  "134": "det-021-airway-management-rapid-sequence-intubation",
  "135": "safpm-133-do-inhalational-induction",
  "136": "safpm-136-administer-and-reverse-muscle-relaxants",
  "137": "safpm-137-administer-regional-anaesthesia-and-local-blocks",
  "138": "safpm-138-administer-a-spinal-anaesthetic",
  "139": "safpm-139-administer-procedural-sedation-and-analgesia",
  "140": "safpm-140-decontaminate-anaesthetic-equipment",
  "141": "procedure-141-etonogestrel-contraceptive-implant-insertion-and-removal",
  "142": "procedure-141-etonogestrel-contraceptive-implant-insertion-and-removal",
  "143": "procedure-058-insertion-and-removal-of-intrauterine-contraceptive-devices",
  "144": "procedure-058-insertion-and-removal-of-intrauterine-contraceptive-devices",
  "145": "safpm-075-do-an-endometrial-biopsy",
  "146": "safpm-074-treat-a-bartholin-s-cyst-or-abscess",
  "147": "safpm-074-treat-a-bartholin-s-cyst-or-abscess",
  "149": "sheet-001-surgical-instruments-theatre-preparation-asepsis",
  "150": "sheet-002-relaxed-skin-tension-lines-rstls-cosmetic-units",
  "151": "sheet-003-local-anaesthesia-field-blocks-infiltration-technique",
  "152": "sheet-004-suture-materials-needles-closure-choice",
  "153": "sheet-005-suturing-techniques-knots-wound-edge-eversion",
  "154": "sheet-006-shave-punch-incisional-biopsies",
  "155": "sheet-007-excisional-biopsy-elliptical-excision",
  "156": "sheet-008-undermining-haemostasis-postoperative-bleeding",
  "157": "sheet-011-single-advancement-flap-u-plasty-rectangular-advancement",
  "158": "sheet-012-a-t-advancement-flap",
  "159": "sheet-013-bilateral-advancement-flap-h-flap",
  "160": "sheet-015-v-y-advancement-flap",
  "161": "sheet-016-island-pedicle-flap",
  "162": "sheet-017-classical-semicircular-rotation-flap",
  "163": "sheet-018-double-rotation-flap",
  "164": "sheet-019-o-s-flap-curvilinear-s-flap",
  "165": "sheet-020-o-z-flap",
  "166": "sheet-021-simple-transposition-flap-ice-cream-cone-flap",
  "167": "sheet-022-rhomboid-limberg-flap",
  "168": "sheet-023-modified-rhombic-flap-webster-30-technique",
  "169": "sheet-024-dufourmentel-flap",
  "170": "sheet-025-bilobed-flap-zitelli-design",
  "171": "sheet-026-trilobed-flap",
  "172": "sheet-027-banner-flap",
  "173": "sheet-028-multiple-rhomboid-flaps",
  "174": "sheet-029-multiple-transposition-flaps",
  "175": "sheet-030-reducing-opposed-multilobed-rom-flap",
  "176": "sheet-031-full-thickness-ear-wedge-resection-star-excision",
  "177": "sheet-032-helical-rim-reconstruction-antia-buch-flap",
  "178": "sheet-033-lower-lip-wedge-excision-vermilion-realignment",
  "179": "sheet-034-w-plasty-of-the-lower-lip-perioral-reconstructions",
  "180": "procedure-038-excision-of-epidermoid-and-pilar-cysts",
  "181": "sheet-037-ingrowing-toenail-partial-nail-avulsion-chemical-phenolisati",
  "182": "procedure-041-incision-and-drainage-of-cutaneous-abscesses",
  "183": "sheet-038-split-thickness-skin-graft-stsg",
  "184": "procedure-036-cryotherapy-in-dermatology-liquid-nitrogen-spray-and-contact",
  "185": "procedure-037-curettage-electrosurgery-and-radiofrequency-surgery-of-skin",
  "186": "sheet-039-full-thickness-skin-graft-ftsg",
  "187": "sheet-040-composite-skin-cartilage-grafts",
  "188": "procedure-030-management-of-epistaxis",
  "189": "sheet-041-pedicled-interpolation-flaps-paramedian-forehead-flap",
  "190": "safpm-096-remove-percutaneous-foreign-bodies",
  "191": "sheet-042-z-plasty-tissue-lengthening-vector-rotation",
  "192": "sheet-043-keystone-perforator-island-flap-types-i-iv",
  "193": "sheet-044-postoperative-monitoring-flap-salvage-protocols",
  "194": "sheet-048-facial-vascular-neural-danger-zones",
  "195": "det-032-digital-wrist-nerve-blocks",
  "196": "det-034-distal-radius-fracture-reduction-splint",
  "197": "safpm-114-reduce-dislocations-of-the-shoulder-elbow-and-hip",
  "198": "det-007-hip-dislocation-reduction",
  "200": "det-036-joint-aspiration-injection-knee-shoulder",
  "201": "det-002-corneal-conjunctival-foreign-body-removal",
  "202": "procedure-022-eye-examination",
  "203": "det-010-intraocular-pressure-schiotz",
  "204": "procedure-178-retrobulbar-haematoma-emergency-lateral-canthotomy-and-canth",
  "205": "det-012-ear-wax-removal-microsuction",
  "206": "det-001-ear-foreign-body-removal",
  "207": "procedure-024-nasal-foreign-body-removal",
  "208": "procedure-031-nasal-trauma-and-septal-haematoma",
  "209": "det-003-tick-removal",
  "210": "det-004-external-haemorrhoids-perianal-thrombosis",
  "211": "det-005-rubber-band-ligation-internal-haemorrhoids",
  "212": "safpm-071-do-a-manual-vacuum-aspiration",
  "213": "det-017-emergency-cricothyroidotomy",
  "214": "det-015-intercostal-chest-drain",
  "215": "procedure-017-pleural-aspiration",
  "216": "procedure-018-pleural-biopsy",
  "217": "procedure-006-paediatric-lumbar-puncture",
  "218": "procedure-012-adult-lumbar-puncture",
  "219": "procedure-003-suprapubic-bladder-aspiration-in-infants",
  "220": "det-018-urinary-catheterisation",
  "221": "procedure-009-umbilical-venous-catheterisation",
  "222": "procedure-008-neonatal-resuscitation",
  "223": "procedure-010-kangaroo-mother-care",
  "224": "procedure-011-neonatal-phototherapy",
  "225": "procedure-013-diabetic-foot-examination",
  "226": "safpm-022-record-an-electrocardiogram",
  "227": "safpm-024-do-an-exercise-electrocardiogram-test",
  "228": "procedure-015-office-spirometry",
  "229": "procedure-016-peak-expiratory-flow",
  "230": "procedure-014-inhalers-and-spacers",
  "231": "procedure-019-nebulisation",
  "232": "procedure-020-venepuncture",
  "233": "procedure-021-injection-techniques",
  "234": "procedure-034-skin-prick-allergy-testing",
  "235": "det-011-scars-keloids-treatment",
  "236": "det-013-exosome-treatments-caution",
  "237": "companion-001-wound-closure-sutures-glue-strips-staples-hair-apposition",
  "238": "companion-001-wound-closure-sutures-glue-strips-staples-hair-apposition",
  "239": "companion-001-wound-closure-sutures-glue-strips-staples-hair-apposition",
  "240": "det-008-knee-patella-ankle-dislocations",
  "248": "det-037-nail-bed-repair-subungual-haematoma",
  "249": "procedure-022-eye-examination",
  "250": "pr-073-visual-field-perimetry",
  "255": "det-032-digital-wrist-nerve-blocks",
  "256": "det-014-plaster-splints-casts",
  "257": "det-014-plaster-splints-casts",
  "258": "det-014-plaster-splints-casts",
  "259": "det-014-plaster-splints-casts",
  "260": "det-014-plaster-splints-casts",
  "268": "procedure-142-botulinum-upper-face",
  "270": "procedure-144-hyaluronidase-vascular-occlusion",
  "273": "procedure-155-sclerotherapy-for-telangiectasias-and-reticular-veins",
  "276": "procedure-171-laser-tattoo-removal",
  "277": "procedure-165-aesthetic-practice-essentials-delayed-onset-filler-complicat",
  "278": "procedure-175-aesthetic-practice-essentials-regulation-consent-and-treatme",
  "280": "det-035-ankle-fracture-reduction-splint",
  "281": "procedure-059-female-sterilisation-by-mini-laparotomy",
  "282": "procedure-060-laparoscopic-tubal-sterilisation",
  "283": "procedure-061-medical-termination-of-pregnancy",
  "284": "procedure-056-manual-removal-of-the-placenta",
  "285": "procedure-055-repair-of-third-and-fourth-degree-perineal-tears",
  "286": "procedure-054-episiotomy-and-repair-of-first-and-second-degree-perineal-te",
  "287": "procedure-053-caesarean-section-lower-segment-caesarean-delivery",
  "288": "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
  "289": "procedure-051-conducting-a-normal-vaginal-delivery",
  "290": "procedure-050-screening-ultrasound-in-pregnancy",
  "291": "procedure-048-pilonidal-sinus-and-pilonidal-abscess-surgery",
  "292": "procedure-047-anal-fissure-perianal-abscess-and-fistula-in-ano",
  "293": "procedure-045-auricular-and-earlobe-surgery",
  "294": "procedure-044-nail-and-fingertip-surgery",
  "295": "procedure-042-excision-of-lipomas-and-benign-subcutaneous-lumps",
  "296": "procedure-033-tonsillectomy-and-management-of-post-tonsillectomy-haemorrha",
  "297": "procedure-028-tonsillectomy-and-adenoidectomy",
  "298": "procedure-004-peripheral-iv-cannulation",
  "299": "procedure-007-mantoux-tuberculin-skin-test",
  "301": "det-030-transfusion-reactions",
  "302": "det-024-vasectomy",
  "303": "det-007-hip-dislocation-reduction",
  "304": "det-009-finger-toe-dislocations",
  "310": "det-022-central-venous-line-seldinger",
  "318": "det-006-circumcision-adult-child",
  "319": "det-006-circumcision-adult-child",
  "321": "det-036-joint-aspiration-injection-knee-shoulder",
  "322": "safpm-101-examine-for-and-inject-a-painful-shoulder",
  "325": "comp-325-retrocalcaneal-bursa-injection",
  "326": "comp-326-plantar-fascia-injection",
  "327": "comp-327-mortons-neuroma-injection",
  "328": "comp-328-first-mtp-joint-aspiration-injection",
  "329": "comp-329-trigger-thumb-injection",
  "330": "comp-330-fcr-tenosynovitis-injection",
  "331": "comp-331-stt-joint-injection",
  "332": "comp-332-thumb-cmc-joint-injection",
  "333": "comp-333-radiocarpal-aspiration-injection",
  "334": "comp-334-druj-injection",
  "335": "sternoclavicular-joint-injection",
  "336": "sacroiliac-joint-image-guided-injection",
  "337": "piriformis-muscle-injection",
  "338": "iliopsoas-iliopectineal-bursa-injection",
  "339": "greater-trochanteric-pain-syndrome-injection",
  "340": "pes-anserine-bursa-injection",
  "341": "prepatellar-bursitis-aspiration",
  "342": "bakers-cyst-aspiration",
  "343": "iliotibial-band-region-injection",
  "344": "posterior-tibial-nerve-block-tarsal-tunnel",
  "345": "peroneal-tendon-sheath-injection",
  "346": "achilles-paratenon-high-volume-injection",
  "347": "plantar-wart-needling-falknor-technique",
  "348": "procedure-036-cryotherapy-in-dermatology-liquid-nitrogen-spray-and-contact",
  "349": "salicylic-acid-plantar-wart-treatment",
  "350": "intralesional-bleomycin-warts",
  "351": "candida-antigen-immunotherapy-warts",
  "352": "procedure-049-treatment-of-warts-and-molluscum-contagiosum",
  "353": "procedure-049-treatment-of-warts-and-molluscum-contagiosum",
  "354": "pyogenic-granuloma-excision-haemostasis",
  "382": "procedure-029-drainage-of-peritonsillar-abscess-quinsy",
  "388": "det-021-airway-management-rapid-sequence-intubation",
  "389": "det-021-airway-management-rapid-sequence-intubation",
  "390": "det-021-airway-management-rapid-sequence-intubation",
  "391": "det-021-airway-management-rapid-sequence-intubation",
  "392": "det-022-central-venous-line-seldinger",
  "393": "det-022-central-venous-line-seldinger",
  "394": "det-022-central-venous-line-seldinger",
  "419": "procedure-005-intraosseous-access",
  "431": "procedure-178-retrobulbar-haematoma-emergency-lateral-canthotomy-and-canth",
  "432": "det-021-airway-management-rapid-sequence-intubation",
  "433": "det-021-airway-management-rapid-sequence-intubation",
  "434": "det-021-airway-management-rapid-sequence-intubation",
  "436": "det-017-emergency-cricothyroidotomy",
  "437": "det-017-emergency-cricothyroidotomy",
  "441": "det-022-central-venous-line-seldinger",
  "442": "det-022-central-venous-line-seldinger",
  "443": "det-022-central-venous-line-seldinger",
  "450": "procedure-017-pleural-aspiration",
  "451": "det-015-intercostal-chest-drain",
  "452": "det-015-intercostal-chest-drain",
  "453": "safpm-083-relieve-a-cardiac-tamponade",
  "463": "procedure-056-manual-removal-of-the-placenta",
  "465": "procedure-054-episiotomy-and-repair-of-first-and-second-degree-perineal-te",
  "466": "procedure-055-repair-of-third-and-fourth-degree-perineal-tears",
  "468": "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
  "469": "procedure-052-assisted-vaginal-delivery-vacuum-extraction-and-obstetric-fo",
  "473": "procedure-008-neonatal-resuscitation",
  "475": "procedure-009-umbilical-venous-catheterisation",
  "477": "procedure-006-paediatric-lumbar-puncture",
  "478": "procedure-003-suprapubic-bladder-aspiration-in-infants",
  "483": "det-018-urinary-catheterisation",
  "484": "det-018-urinary-catheterisation",
  "489": "det-004-external-haemorrhoids-perianal-thrombosis",
  "490": "det-005-rubber-band-ligation-internal-haemorrhoids",
  "491": "procedure-047-anal-fissure-perianal-abscess-and-fistula-in-ano",
  "492": "procedure-047-anal-fissure-perianal-abscess-and-fistula-in-ano",
  "493": "procedure-048-pilonidal-sinus-and-pilonidal-abscess-surgery",
  "494": "det-037-nail-bed-repair-subungual-haematoma",
  "495": "sheet-037-ingrowing-toenail-partial-nail-avulsion-chemical-phenolisati",
  "499": "safpm-096-remove-percutaneous-foreign-bodies",
  "500": "procedure-038-excision-of-epidermoid-and-pilar-cysts",
  "501": "procedure-042-excision-of-lipomas-and-benign-subcutaneous-lumps",
  "502": "sheet-007-excisional-biopsy-elliptical-excision",
  "503": "sheet-007-excisional-biopsy-elliptical-excision",
  "504": "sheet-038-split-thickness-skin-graft-stsg",
  "505": "sheet-039-full-thickness-skin-graft-ftsg",
  "506": "sheet-042-z-plasty-tissue-lengthening-vector-rotation",
  "507": "sheet-017-classical-semicircular-rotation-flap",
  "508": "sheet-022-rhomboid-limberg-flap",
  "509": "sheet-015-v-y-advancement-flap",
  "510": "sheet-015-v-y-advancement-flap",
  "514": "det-034-distal-radius-fracture-reduction-splint",
  "515": "safpm-137-administer-regional-anaesthesia-and-local-blocks",
  "516": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "517": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "518": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "519": "det-033-elbow-dislocation-reduction-splint",
  "520": "safpm-114-reduce-dislocations-of-the-shoulder-elbow-and-hip",
  "521": "det-007-hip-dislocation-reduction",
  "522": "det-007-hip-dislocation-reduction",
  "523": "det-008-knee-patella-ankle-dislocations",
  "524": "det-008-knee-patella-ankle-dislocations",
  "529": "safpm-112-apply-traction",
  "530": "safpm-112-apply-traction",
  "541": "sheet-007-excisional-biopsy-elliptical-excision",
  "542": "sheet-005-suturing-techniques-knots-wound-edge-eversion",
  "543": "sheet-005-suturing-techniques-knots-wound-edge-eversion",
  "544": "sheet-005-suturing-techniques-knots-wound-edge-eversion",
  "545": "sheet-005-suturing-techniques-knots-wound-edge-eversion",
  "564": "det-002-corneal-conjunctival-foreign-body-removal",
  "570": "procedure-030-management-of-epistaxis",
  "571": "procedure-030-management-of-epistaxis",
  "572": "procedure-031-nasal-trauma-and-septal-haematoma",
  "574": "procedure-029-drainage-of-peritonsillar-abscess-quinsy",
  "579": "dental-trauma-management",
  "590": "procedure-012-adult-lumbar-puncture",
  "594": "det-031-massive-transfusion",
  "599": "procedure-224-local-anaesthetic-systemic-toxicity-emergency-management",
  "613": "det-003-tick-removal",
  "618": "prepatellar-bursitis-aspiration",
  "621": "det-017-emergency-cricothyroidotomy",
  "622": "det-017-emergency-cricothyroidotomy",
  "623": "det-021-airway-management-rapid-sequence-intubation",
  "626": "det-021-airway-management-rapid-sequence-intubation",
  "627": "det-021-airway-management-rapid-sequence-intubation",
  "628": "det-021-airway-management-rapid-sequence-intubation",
  "629": "det-022-central-venous-line-seldinger",
  "643": "procedure-166-axillary-hyperhidrosis",
  "644": "procedure-167-palmar-and-plantar-hyperhidrosis",
  "646": "procedure-218-onabotulinumtoxina-for-vertical-platysmal-bands",
  "647": "procedure-142-botulinum-upper-face",
  "648": "procedure-144-hyaluronidase-vascular-occlusion",
  "649": "procedure-221-tear-trough-deformity-assessment-and-correction",
  "650": "procedure-155-sclerotherapy-for-telangiectasias-and-reticular-veins",
  "651": "procedure-187-salicylic-acid-peel",
  "652": "procedure-146-tca-30-35-medium-depth-peel-with-jessner-s-pre-treatment",
  "654": "procedure-171-laser-tattoo-removal",
  "655": "procedure-036-cryotherapy-in-dermatology-liquid-nitrogen-spray-and-contact",
  "656": "procedure-161-radiofrequency-shave-excision-of-dermal-naevus-seborrhoeic-k",
  "657": "procedure-037-curettage-electrosurgery-and-radiofrequency-surgery-of-skin",
  "661": "det-008-knee-patella-ankle-dislocations",
  "664": "det-009-finger-toe-dislocations",
  "665": "det-009-finger-toe-dislocations",
  "667": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "668": "safpm-113-do-closed-reduction-of-common-limb-fractures",
  "691": "safpm-130-administer-oxygen"
};
export const ARCHIVE_FAMILIES: readonly {title:string;ids:readonly number[]}[] = [
  {
    "title": "Paronychia procedures",
    "ids": [
      7,
      677
    ]
  },
  {
    "title": "Pulled elbow reduction",
    "ids": [
      9,
      241
    ]
  },
  {
    "title": "Entrapped ring removal",
    "ids": [
      10,
      247,
      497
    ]
  },
  {
    "title": "Paracentesis: diagnostic and therapeutic variants",
    "ids": [
      15,
      399,
      400,
      449
    ]
  },
  {
    "title": "Extensor tendon repair",
    "ids": [
      20,
      512
    ]
  },
  {
    "title": "Venous cutdown",
    "ids": [
      22,
      417,
      418
    ]
  },
  {
    "title": "Skin tags and benign lesion removal",
    "ids": [
      25,
      274
    ]
  },
  {
    "title": "Shoulder dystocia manoeuvres",
    "ids": [
      34,
      305,
      471,
      472
    ]
  },
  {
    "title": "Uterine balloon tamponade",
    "ids": [
      58,
      306,
      462
    ]
  },
  {
    "title": "Uterine compression sutures",
    "ids": [
      59,
      461
    ]
  },
  {
    "title": "Diagnostic peritoneal lavage",
    "ids": [
      76,
      401,
      697
    ]
  },
  {
    "title": "Dorsal slit of the prepuce",
    "ids": [
      78,
      316,
      481
    ]
  },
  {
    "title": "Priapism aspiration and irrigation",
    "ids": [
      79,
      317,
      482
    ]
  },
  {
    "title": "Olecranon bursa procedures",
    "ids": [
      98,
      324,
      619
    ]
  },
  {
    "title": "Resuscitative thoracotomy and related surgical variants",
    "ids": [
      110,
      421,
      422,
      423,
      699,
      700
    ]
  },
  {
    "title": "Suprascapular nerve blocks",
    "ids": [
      120,
      638
    ]
  },
  {
    "title": "Temporomandibular joint reductions",
    "ids": [
      199,
      620,
      679
    ]
  },
  {
    "title": "NIV and BiPAP",
    "ids": [
      267,
      692
    ]
  },
  {
    "title": "Microneedling",
    "ids": [
      272,
      653
    ]
  },
  {
    "title": "Oesophageal balloon tamponade",
    "ids": [
      300,
      404,
      440
    ]
  },
  {
    "title": "Umbilical cord prolapse",
    "ids": [
      307,
      464
    ]
  },
  {
    "title": "Epidural blood patch",
    "ids": [
      311,
      589
    ]
  },
  {
    "title": "Anterior chamber paracentesis",
    "ids": [
      313,
      566
    ]
  },
  {
    "title": "Tracheostomy tube emergencies",
    "ids": [
      315,
      577
    ]
  },
  {
    "title": "Punctal plugs",
    "ids": [
      363,
      567
    ]
  },
  {
    "title": "Chemical ocular burn irrigation",
    "ids": [
      367,
      565
    ]
  },
  {
    "title": "Auricular haematoma drainage",
    "ids": [
      369,
      573
    ]
  },
  {
    "title": "Submandibular salivary duct stone removal",
    "ids": [
      380,
      576
    ]
  },
  {
    "title": "Ludwig's angina emergency procedures",
    "ids": [
      383,
      575
    ]
  },
  {
    "title": "Percutaneous dilational tracheostomy",
    "ids": [
      386,
      435
    ]
  },
  {
    "title": "PICC placement",
    "ids": [
      395,
      444
    ]
  },
  {
    "title": "Midline catheter placement",
    "ids": [
      396,
      445
    ]
  },
  {
    "title": "Radial arterial cannulation",
    "ids": [
      397,
      446
    ]
  },
  {
    "title": "REBOA variants",
    "ids": [
      402,
      425,
      698
    ]
  },
  {
    "title": "Intra-abdominal pressure monitoring",
    "ids": [
      403,
      695
    ]
  },
  {
    "title": "Sigmoid volvulus decompression",
    "ids": [
      406,
      487
    ]
  },
  {
    "title": "Faecal disimpaction and enema",
    "ids": [
      407,
      486
    ]
  },
  {
    "title": "Testicular torsion detorsion",
    "ids": [
      414,
      480
    ]
  },
  {
    "title": "Extracorporeal membrane oxygenation variants",
    "ids": [
      416,
      581,
      582
    ]
  },
  {
    "title": "Intracranial pressure bolt insertion and calibration",
    "ids": [
      430,
      690
    ]
  },
  {
    "title": "Transcutaneous cardiac pacing",
    "ids": [
      455,
      696
    ]
  },
  {
    "title": "Continuous bladder irrigation",
    "ids": [
      485,
      688
    ]
  },
  {
    "title": "Pudendal nerve block variants",
    "ids": [
      467,
      635
    ]
  },
  {
    "title": "Lower lip mucocele excision",
    "ids": [
      357,
      658
    ]
  },
  {
    "title": "Lingual frenotomy by age and technique",
    "ids": [
      246,
      659
    ]
  },
  {
    "title": "Cricothyroid jet ventilation",
    "ids": [
      385,
      625
    ]
  }
];
const familyById=new Map(ARCHIVE_FAMILIES.flatMap(f=>f.ids.map(n=>[n,f] as const)));
export function recoveryTopics(entries:readonly RecoveredEntry[],catalogue:readonly ProcedureGroup[]):RecoveryTopic[] {
  const bySlug=new Map(catalogue.flatMap(g=>[g.primary,...g.versions,...g.aliases].map(e=>[e.slug,g.primary] as const)));
  const groups=new Map<string,RecoveryTopic>();
  for(const e of entries){
    const primary=bySlug.get(RECOVERY_RELATED_TOPICS[e.n]??"");
    const family=familyById.get(e.n);
    const key=primary?"atlas:"+primary.slug:family?"family:"+family.ids[0]:"archive:"+e.n;
    const title=primary?.title??family?.title??e.title;
    const current=groups.get(key);
    if(current){current.items.push(e);continue;}
    groups.set(key,{key,title,items:[e],...(primary?{atlasSlug:primary.slug}:{}),placement:part4Placement(title,primary?.section)});
  }
  return [...groups.values()].sort((a,b)=>a.placement.chapter.localeCompare(b.placement.chapter)||a.placement.sub-b.placement.sub||a.title.localeCompare(b.title));
}
export function matchesRecoveryTopic(t:RecoveryTopic, query:string):boolean {
  const q=query.trim().toLowerCase();
  return !q||t.title.toLowerCase().includes(q)||t.items.some(e=> (e.n+" "+e.title).toLowerCase().includes(q));
}
