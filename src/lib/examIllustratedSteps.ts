import lachmanAsset from "@/assets/exam-open-images/lachman-test.jpg.asset.json";
import normalTmAsset from "@/assets/exam-open-images/normal-tympanic-membrane.jpg.asset.json";
import aomAsset from "@/assets/exam-open-images/acute-otitis-media.jpg.asset.json";
import rinneAsset from "@/assets/exam-open-images/rinne-test.png.asset.json";
import clubbingAsset from "@/assets/exam-open-images/digital-clubbing.jpg.asset.json";
import jvpAsset from "@/assets/exam-open-images/jugular-venous-distension.jpg.asset.json";
import papilloedemaAsset from "@/assets/exam-open-images/papilloedema-fundus.jpg.asset.json";
// Original GP Atlas concise clinical teaching summaries; detailed modules remain the authoritative article within the app.
export type ExamStep = [title: string, technique: string, interpretation: string, platePattern: string, ...imageIds: string[]];
export const EXAM_STEPS: Record<string, ExamStep[]> = {
  "general": [
    [
      "Observe from the doorway",
      "Assess alertness, breathing effort, colour, mobility and distress before touching the patient.",
      "Respiratory distress, confusion or poor perfusion → urgent ABCDE assessment.",
      "general appearance"
    ],
    [
      "Measure observations",
      "Use appropriate cuff, pulse, respiratory rate, oxygen saturation and temperature; repeat unexpected results.",
      "Abnormal observations may indicate serious illness; normal observations alone do not exclude it.",
      "general physical"
    ],
    [
      "Inspect hands, face and eyes",
      "Look for clubbing, pallor, jaundice, cyanosis and relevant skin changes.",
      "Clubbing may indicate thoracic, cardiac or gastrointestinal disease; pallor is not diagnostic of anaemia.",
      "facies|face|general appearance",
      "clubbing"
    ],
    [
      "Assess hydration, nodes and oedema",
      "Examine relevant lymph node stations and dependent oedema; interpret in context.",
      "Hard persistent nodes may indicate malignancy; oedema has cardiac, renal, hepatic and venous causes.",
      "lymphatic"
    ]
  ],
  "cvs": [
    [
      "Position and observations",
      "Expose chest with consent; position at about 45 degrees; check pulse and blood pressure.",
      "Irregularly irregular pulse suggests AF; confirm with ECG.",
      "cardiovascular"
    ],
    [
      "Assess jugular venous pressure",
      "Identify right internal jugular venous pulsation, adjust bed angle and estimate vertical height above sternal angle.",
      "Raised JVP suggests raised right atrial pressure; interpret with clinical context.",
      "cardiovascular",
      "jvp"
    ],
    [
      "Inspect and palpate precordium",
      "Locate apex impulse; assess heaves and thrills.",
      "Displaced apex may suggest LV enlargement; parasternal heave may suggest RV pressure overload.",
      "cardiovascular"
    ],
    [
      "Auscultate systematically",
      "Listen at aortic, pulmonary, tricuspid and mitral areas; assess timing and radiation.",
      "Systolic ejection murmur radiating to carotids suggests aortic stenosis; symptoms may require urgent review.",
      "cardiovascular"
    ],
    [
      "Complete",
      "Assess lung bases, peripheral perfusion, oedema and relevant pulses; obtain ECG when indicated.",
      "Crackles with raised JVP and oedema support heart failure but are not diagnostic alone.",
      "peripheral vascular"
    ]
  ],
  "resp": [
    [
      "Inspect and measure",
      "Observe respiratory rate, speech, accessory muscles, symmetry and oxygen saturation.",
      "Marked distress or hypoxaemia → urgent assessment and escalation.",
      "chest and respiratory"
    ],
    [
      "Palpate",
      "Assess tracheal position and compare chest expansion if indicated.",
      "Asymmetric expansion may occur with effusion, pneumothorax or consolidation.",
      "chest and respiratory"
    ],
    [
      "Percuss",
      "Compare corresponding areas on both sides, avoiding bone.",
      "Dullness may suggest consolidation or fluid; hyperresonance may suggest pneumothorax.",
      "respiratory examination"
    ],
    [
      "Auscultate",
      "Compare symmetrical sites anteriorly and posteriorly; assess breath sounds and added sounds.",
      "Focal bronchial breathing may indicate consolidation; absent unilateral sounds with instability demand urgent action.",
      "respiratory examination"
    ]
  ],
  "abdo": [
    [
      "Prepare and inspect",
      "Supine, knees supported if comfortable, expose only necessary area; ask where pain is worst.",
      "Distension, scars, stomas or visible masses inform differential.",
      "abdominal examination"
    ],
    [
      "Auscultate before palpation when relevant",
      "Listen if bowel obstruction or vascular pathology is suspected; do not use bowel sounds alone to exclude serious disease.",
      "Absent or high-pitched sounds are nonspecific.",
      "abdominal examination"
    ],
    [
      "Palpate gently",
      "Begin away from pain; assess superficial and deeper tenderness as tolerated.",
      "Involuntary guarding or rigidity suggests peritoneal irritation; urgent assessment.",
      "abdominal examination"
    ],
    [
      "Assess organs and percussion",
      "Assess liver, spleen, masses and fluid when indicated; avoid repeated painful manoeuvres.",
      "Organ enlargement or ascites requires a targeted differential; painful expansile mass with instability is an emergency.",
      "abdominal examination"
    ]
  ],
  "shoulder": [
    [
      "Look",
      "Expose both shoulders; inspect from front, side and back for deformity, wasting and scapular movement.",
      "Deformity after trauma suggests fracture or dislocation; assess neurovascular status first.",
      "shoulder"
    ],
    [
      "Feel",
      "Palpate SC/AC joints, clavicle, acromion and bicipital groove as indicated.",
      "Local AC tenderness may indicate AC pathology.",
      "shoulder"
    ],
    [
      "Active and passive movement",
      "Compare flexion, abduction, external and internal rotation; stabilise scapula when needed.",
      "Restricted active and passive movement, especially external rotation, suggests adhesive capsulitis or glenohumeral arthritis.",
      "shoulder"
    ],
    [
      "Resisted testing",
      "Assess abduction and external/internal rotation against gentle resistance.",
      "Weakness may reflect cuff injury, pain inhibition or neurological disease.",
      "shoulder"
    ],
    [
      "Selected special tests",
      "Use Hawkins–Kennedy for subacromial pain, apprehension for instability only when safe; do not force a painful or recently injured shoulder.",
      "Reproduction of familiar pain or apprehension supports a hypothesis, not a definitive diagnosis.",
      "shoulder"
    ]
  ],
  "knee": [
    [
      "Look and walk",
      "Assess gait, alignment, swelling, wasting and ability to bear weight if safe.",
      "Acute inability to bear weight or deformity suggests significant injury.",
      "knee"
    ],
    [
      "Feel and move",
      "Palpate joint lines and patella; assess warmth, effusion and flexion/extension.",
      "Hot swollen joint, even without fever, raises concern for septic arthritis.",
      "knee"
    ],
    [
      "Lachman",
      "Supine; flex knee around 20–30 degrees, stabilise distal femur and translate proximal tibia anteriorly; compare sides.",
      "Increased translation and soft endpoint suggest ACL injury.",
      "knee",
      "lachman"
    ],
    [
      "Posterior and collateral stability",
      "Assess posterior sag/drawer; apply gentle valgus and varus stress at about 30 degrees where safe.",
      "Posterior sag suggests PCL injury; asymmetric laxity suggests collateral injury.",
      "knee"
    ],
    [
      "Meniscal and functional assessment",
      "Use selected meniscal tests only if tolerable; assess extensor mechanism and distal neurovascular status.",
      "Joint-line symptoms may suggest meniscal pathology; locked knee or extensor failure requires timely referral.",
      "knee"
    ]
  ],
  "hip": [
    [
      "Inspect and assess gait",
      "Observe standing alignment and gait when safe; support patient for single-leg stance.",
      "Contralateral pelvic drop suggests impaired stance-side hip abductors; pain can contribute.",
      "hip"
    ],
    [
      "Palpate",
      "Assess greater trochanter and relevant soft tissues.",
      "Lateral tenderness may support greater trochanteric pain syndrome.",
      "hip"
    ],
    [
      "Assess movement",
      "Supine, compare flexion, internal and external rotation; avoid forcing acute injury.",
      "Painful loss of internal rotation supports hip joint pathology, including OA.",
      "hip"
    ],
    [
      "Selected tests",
      "Use FADIR/FABER only as indicated; note exact site of reproduced pain.",
      "Groin pain may reflect intra-articular pathology; tests are not definitive alone.",
      "hip"
    ]
  ],
  "spine": [
    [
      "Safety and inspection",
      "Assess trauma, systemic illness and neurological red flags before movement; observe posture.",
      "New bladder dysfunction, saddle sensory changes or progressive weakness require emergency assessment.",
      "spine"
    ],
    [
      "Palpation and motion",
      "Assess local tenderness and active movements only when safe.",
      "Midline tenderness following trauma warrants fracture assessment.",
      "spine"
    ],
    [
      "Neurological examination",
      "Assess limb power, reflexes, sensation and gait as appropriate.",
      "Objective deficit may suggest root or cord pathology.",
      "peripheral nervous"
    ],
    [
      "Selective nerve provocation",
      "In appropriate patients use straight leg raise for lumbar radicular symptoms; avoid forced cervical manoeuvres.",
      "Reproduction of familiar radiating leg pain supports nerve root irritation; back pain alone is not positive.",
      "lumbosacral"
    ]
  ],
  "pns": [
    [
      "Inspect and assess tone",
      "Compare sides for wasting, fasciculation and involuntary movement; move relaxed joints passively.",
      "Spasticity supports UMN dysfunction; wasting with reduced tone may indicate LMN disease.",
      "peripheral nervous"
    ],
    [
      "Assess power",
      "Test major muscle groups bilaterally against graded resistance; record MRC grade and pain limitation.",
      "Distribution helps distinguish root, nerve, central or muscle pathology.",
      "tone, power"
    ],
    [
      "Deep tendon reflexes",
      "Relax and support limb; tap appropriate tendon and compare sides. Knee jerk uses patellar tendon (L2–L4, mainly L4).",
      "Asymmetric loss may indicate root or peripheral nerve disease; brisk reflexes with other UMN signs suggest central pathology.",
      "reflex"
    ],
    [
      "Sensation",
      "Compare light touch, pinprick, vibration and proprioception as indicated; map distribution.",
      "Dermatomal, nerve territory or stocking loss supports different localisations.",
      "sensation"
    ],
    [
      "Plantar response and coordination",
      "Use a blunt stimulus along lateral sole then medially across forefoot; assess coordination if appropriate.",
      "Great toe extension in an adult may indicate corticospinal dysfunction; withdrawal is not equivalent.",
      "peripheral nervous"
    ]
  ],
  "cns": [
    [
      "Higher function and speech",
      "Assess alertness, language and cognition when indicated.",
      "New aphasia or focal deficit may indicate stroke and requires urgent assessment.",
      "central nervous"
    ],
    [
      "Cranial nerves II–IV and VI",
      "Assess acuity, fields, pupils and extraocular movements.",
      "RAPD suggests asymmetric optic nerve or retinal dysfunction; acute diplopia may be serious.",
      "visual function"
    ],
    [
      "Cranial nerves V–XII",
      "Test facial sensation and movement, hearing, palate/voice, shoulder shrug and tongue as indicated.",
      "Facial weakness pattern assists localisation; forehead involvement alone does not exclude stroke.",
      "central nervous"
    ],
    [
      "Limb and coordination screen",
      "Assess power, sensation, reflexes, coordination and gait if safe.",
      "New asymmetric weakness, dysmetria or severe truncal ataxia requires urgent assessment.",
      "peripheral nervous"
    ]
  ],
  "gait": [
    [
      "Observe ordinary walking",
      "Ensure safe footwear, space and guarding; assess base, stride, arm swing and turning.",
      "Short shuffling steps may suggest parkinsonism; broad base may suggest ataxia.",
      "gait"
    ],
    [
      "Test tandem gait when safe",
      "Ask patient to walk heel to toe with examiner guarding.",
      "Difficulty is nonspecific; consider cerebellar, vestibular and sensory disorders.",
      "gait"
    ],
    [
      "Romberg",
      "Feet together, first eyes open then closed only if safe; guard closely.",
      "Marked worsening on eye closure suggests impaired proprioceptive or vestibular input, not an isolated cerebellar test.",
      "gait"
    ],
    [
      "Limb coordination",
      "Perform finger-to-nose and heel-to-shin; assess rapid alternating movements.",
      "Dysmetria or dysdiadochokinesia supports cerebellar dysfunction; acute onset needs urgent assessment.",
      "coordination"
    ]
  ],
  "ent": [
    [
      "Inspect external ear and mastoid",
      "Inspect pinna, canal entrance and mastoid; assess tenderness.",
      "Tragal tenderness suggests otitis externa; mastoid swelling warrants urgent evaluation.",
      "ear, nose"
    ],
    [
      "Otoscopy",
      "Use appropriate speculum; brace hand against head; straighten canal gently and inspect membrane.",
      "Bulging membrane with effusion supports AOM; redness alone is insufficient.",
      "ear, nose",
      "normal-tm",
      "aom"
    ],
    [
      "Tuning fork tests",
      "Use 512 Hz fork; Rinne compares mastoid bone conduction with air conduction near canal; Weber places base midline.",
      "Rinne BC ≥ AC suggests conductive loss; Weber lateralisation depends on type of loss. Sudden SNHL is urgent.",
      "special senses",
      "rinne"
    ],
    [
      "Nose, oral cavity and neck",
      "Inspect nasal cavity, oral mucosa, tonsils and relevant nodes; avoid distressing airway examination.",
      "Drooling, stridor or airway compromise requires urgent escalation.",
      "mouth, throat"
    ]
  ],
  "eye": [
    [
      "Visual acuity",
      "Test each eye separately with usual correction; pinhole if reduced; chemical injury requires immediate irrigation first.",
      "Sudden loss or painful reduced vision requires urgent assessment.",
      "visual function"
    ],
    [
      "Pupils and fields",
      "Assess size, direct/consensual response, RAPD and confrontation fields.",
      "RAPD may suggest optic nerve or severe retinal disease.",
      "visual function"
    ],
    [
      "External and anterior segment",
      "Inspect lids, conjunctiva and cornea; fluorescein if indicated; avoid pressure if open globe suspected.",
      "Corneal opacity, dendrite or ciliary flush may indicate serious pathology.",
      "anterior segment"
    ],
    [
      "Eye movements and fundus",
      "Assess alignment, movements and fundus as indicated; tonometry only when safe.",
      "Acute diplopia, papilloedema or retinal vascular signs require urgent assessment.",
      "fundoscopy",
      "papilloedema"
    ]
  ]
};
/** Unchanged open-licence pictures stored with the app (CDN pointers in src/assets/exam-open-images); `file` names the Wikimedia Commons source page. */
export type OpenExamImage = {src:string;width:number;height:number;file:string;title:string;author:string;license:string;licenseUrl:string;note:string};
export const OPEN_EXAM_IMAGES: Record<string, OpenExamImage> = {
  "lachman": {
    "src": lachmanAsset.url,
    "width": 1200,
    "height": 782,
    "file": "ACLI_17.jpg",
    "title": "Lachman test – clinical photograph",
    "author": "Lam et al., 2009",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "note": "Unmodified source image. Compare translation and endpoint with the opposite knee."
  },
  "normal-tm": {
    "src": normalTmAsset.url,
    "width": 2299,
    "height": 2279,
    "file": "TM_RIGHT_NORMAL.jpg",
    "title": "Normal right tympanic membrane",
    "author": "Michael Hawke MD",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "note": "Normal otoscopic appearance."
  },
  "aom": {
    "src": aomAsset.url,
    "width": 2299,
    "height": 2279,
    "file": "Acute_Otitis_Media_Stage_of_Resolution.jpg",
    "title": "Acute otitis media – resolving stage",
    "author": "Michael Hawke MD",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "note": "Bulging membrane with middle ear exudate and vascular injection; clinical correlation required."
  },
  "rinne": {
    "src": rinneAsset.url,
    "width": 2192,
    "height": 2212,
    "file": "Rinneversuch.png",
    "title": "Rinne test – bone conduction position",
    "author": "Ziyun518",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "note": "Drawing shows mastoid placement only; compare with air conduction near the ear canal."
  },
  "clubbing": {
    "src": clubbingAsset.url,
    "width": 2331,
    "height": 1743,
    "file": "ClubbingCF.JPG",
    "title": "Digital clubbing – clinical photograph",
    "author": "Jerry Nick, MD",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "note": "Bulbous distal digits; inspect nail profile and assess the Schamroth window. Clubbing has multiple possible causes."
  },
  "jvp": {
    "src": jvpAsset.url,
    "width": 2304,
    "height": 3072,
    "file": "Elevated_JVP1.jpg",
    "title": "Marked jugular venous distension",
    "author": "James Heilman, MD",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "note": "Visible jugular distension is a clinical sign, not a calibrated measurement of central venous pressure."
  },
  "papilloedema": {
    "src": papilloedemaAsset.url,
    "width": 640,
    "height": 480,
    "file": "Fundal_photograph_showing_severe_papilloedema_in_the_right_eye.jpg",
    "title": "Severe papilloedema – fundus photograph",
    "author": "Shveta Bansal, Timothy Dabbs and Vernon Long (2008), doi:10.1186/1752-1947-2-86",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "note": "Marked optic disc swelling; suspected papilloedema needs urgent assessment. Do not infer cause from appearance alone."
  }
};
