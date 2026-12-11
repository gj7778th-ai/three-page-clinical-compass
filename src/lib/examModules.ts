import { PLATES } from "@/data/posters/extra";

/** Physical examination modules recovered from owner chats (26 Nov 2026), served as static HTML from public/exam-modules. */
export type ExamFinding = { f: string; sig: string };
export type ExamModule = { slug: string; title: string; group: string; poster?: string; plates?: { key: string; match?: RegExp }[]; findings?: ExamFinding[] };

const MSK = "Musculoskeletal";
export const EXAM_MODULES: ExamModule[] = [
  { slug: "history", title: "All Types of Clinical Histories", group: "History" },
  { slug: "general", title: "General Physical Examination", group: "General", poster: "face", plates: [{ key: "face" }] },
  { slug: "cvs", title: "Cardiovascular System", group: "Systems", poster: "cvs", plates: [{ key: "cvs", match: /Cardiovascular/ }] },
  { slug: "vascular", title: "Peripheral Vascular System & ABI", group: "Systems", plates: [{ key: "cvs", match: /vascular/ }], findings: [
    { f: "Absent foot pulses, cool pale foot, delayed capillary refill", sig: "Peripheral arterial disease – measure ABI" },
    { f: "Buerger test: pallor on elevation, dependent rubor", sig: "Severe arterial insufficiency" },
    { f: "Gaiter-area ulcer, haemosiderin staining, lipodermatosclerosis", sig: "Chronic venous insufficiency" },
    { f: "Unilateral calf swelling ≥3 cm, pitting oedema", sig: "Deep vein thrombosis – Wells score and ultrasound" },
    { f: "Pulsatile expansile abdominal mass", sig: "Abdominal aortic aneurysm – ultrasound" },
    { f: "ABI >1.3 (incompressible)", sig: "Calcified vessels (diabetes, CKD) – use toe–brachial index" },
  ] },
  { slug: "resp", title: "Respiratory System", group: "Systems", poster: "resp", plates: [{ key: "resp" }] },
  { slug: "abdo", title: "Gastrointestinal & Abdominal", group: "Systems", poster: "abdo", plates: [{ key: "abdo" }] },
  { slug: "gut", title: "Genitourinary & Renal", group: "Systems", findings: [
    { f: "Renal angle (costovertebral) tenderness", sig: "Pyelonephritis, renal calculus" },
    { f: "Ballotable flank mass", sig: "Polycystic kidneys, renal cell carcinoma, hydronephrosis" },
    { f: "Dull suprapubic mass rising from the pelvis", sig: "Urinary retention – bladder scan" },
    { f: "Hard, irregular prostate on PR", sig: "Prostate cancer – PSA and urology referral" },
    { f: "Smooth, enlarged, non-tender prostate", sig: "Benign prostatic hyperplasia" },
    { f: "Tender, boggy prostate with fever", sig: "Acute prostatitis – avoid vigorous examination" },
  ] },
  { slug: "male", title: "Male Reproductive & Genital", group: "Systems", findings: [
    { f: "High-riding, horizontal testis, absent cremasteric reflex", sig: "Testicular torsion – surgical emergency" },
    { f: "Hard, painless testicular lump", sig: "Testicular cancer until excluded – ultrasound, tumour markers" },
    { f: "Transilluminating scrotal swelling, can get above it", sig: "Hydrocele" },
    { f: "'Bag of worms', worse standing", sig: "Varicocele (isolated right-sided – image the abdomen)" },
    { f: "Tender epididymis, relief on elevation (Prehn)", sig: "Epididymo-orchitis – STI testing" },
    { f: "Painless indurated genital ulcer", sig: "Primary syphilis – serology" },
    { f: "Cannot get above swelling, cough impulse", sig: "Inguinoscrotal hernia" },
  ] },
  { slug: "female", title: "Female Reproductive & Pelvic", group: "Systems", findings: [
    { f: "Cervical motion tenderness, adnexal tenderness", sig: "Pelvic inflammatory disease or ectopic pregnancy – β-hCG first" },
    { f: "Fixed, tender uterus with uterosacral nodularity", sig: "Endometriosis" },
    { f: "Enlarged, irregular, firm uterus", sig: "Fibroids" },
    { f: "Solid, fixed adnexal mass after menopause", sig: "Ovarian cancer until excluded – CA-125 and pelvic ultrasound" },
    { f: "Ivory-white atrophic vulval plaques", sig: "Lichen sclerosus – biopsy if atypical; risk of vulval SCC" },
    { f: "Tender fluctuant mass at 4 or 8 o'clock", sig: "Bartholin abscess" },
  ] },
  { slug: "gyn", title: "Gynaecological (Speculum, Cytology & Bimanual)", group: "Women & Children" },
  { slug: "obstetric", title: "Obstetric Examination", group: "Women & Children", poster: "obs", plates: [{ key: "obs" }] },
  { slug: "breast", title: "Breast Examination", group: "Women & Children", poster: "breast", plates: [{ key: "breast" }] },
  { slug: "neonate", title: "Neonatal (Newborn) Examination", group: "Women & Children", poster: "paeds", plates: [{ key: "paeds" }] },
  { slug: "child", title: "Child Examination", group: "Women & Children", poster: "paeds", plates: [{ key: "paeds" }] },
  { slug: "development", title: "Development & Behaviour Assessment", group: "Women & Children" },
  { slug: "speech", title: "Speech & Language Assessment", group: "Women & Children" },
  { slug: "eye", title: "Eye & Ophthalmic", group: "Head & Neck", poster: "eye", plates: [{ key: "eye" }] },
  { slug: "ent", title: "Ear, Nose & Throat", group: "Head & Neck", poster: "ent", plates: [{ key: "ent", match: /Ear, nose|Special/ }] },
  { slug: "mouth", title: "Oral Cavity & Mouth", group: "Head & Neck", poster: "ent", plates: [{ key: "ent", match: /Mouth/ }] },
  { slug: "heent", title: "HEENT Integrated Screen & Neck", group: "Head & Neck", poster: "face", plates: [{ key: "face", match: /Head/ }, { key: "lymph" }] },
  { slug: "cns", title: "Central Nervous System & Cranial Nerves", group: "Neurology", poster: "neuro", plates: [{ key: "neuro" }] },
  { slug: "pns", title: "Peripheral Nervous System", group: "Neurology", poster: "neuro", plates: [{ key: "pns" }] },
  { slug: "gait", title: "Gait, Balance & Cerebellar", group: "Neurology", poster: "neuro" },
  { slug: "spine", title: "Spine (Cervical, Thoracic, Lumbosacral & Coccyx)", group: MSK, poster: "msk", plates: [{ key: "msk", match: /spine/ }], findings: [
    { f: "Focal midline bony tenderness", sig: "Fracture, infection, metastasis – image if red flags" },
    { f: "Positive straight leg raise 30–70° (crossed SLR more specific)", sig: "Lumbar disc herniation with L5/S1 radiculopathy" },
    { f: "Positive femoral stretch test", sig: "Upper lumbar (L2–L4) radiculopathy" },
    { f: "Modified Schober <5 cm increase", sig: "Reduced lumbar flexion – axial spondyloarthritis" },
    { f: "Saddle anaesthesia, reduced anal tone", sig: "Cauda equina syndrome – emergency MRI" },
    { f: "Spurling test reproduces arm pain", sig: "Cervical radiculopathy" },
  ] },
  { slug: "shoulder", title: "Shoulder", group: MSK, poster: "msk", findings: [
    { f: "Painful arc 60–120°, positive Neer/Hawkins", sig: "Subacromial pain / rotator cuff tendinopathy" },
    { f: "Drop arm or external rotation lag", sig: "Full-thickness rotator cuff tear" },
    { f: "Loss of passive external rotation", sig: "Frozen shoulder or glenohumeral arthritis" },
    { f: "Positive apprehension, relieved by relocation", sig: "Anterior instability" },
  ] },
  { slug: "hip", title: "Hip", group: MSK, poster: "msk", plates: [{ key: "msk", match: /Hip/ }], findings: [
    { f: "Positive Trendelenburg", sig: "Gluteus medius weakness, hip OA, superior gluteal nerve" },
    { f: "Pain and loss of internal rotation", sig: "Hip osteoarthritis" },
    { f: "FADIR provokes groin pain", sig: "Femoroacetabular impingement / labral tear" },
    { f: "Positive Thomas test", sig: "Fixed flexion deformity" },
    { f: "Lateral trochanteric tenderness", sig: "Greater trochanteric pain syndrome" },
    { f: "Shortened, externally rotated leg after fall", sig: "Neck of femur fracture" },
  ] },
  { slug: "knee", title: "Knee", group: MSK, poster: "msk", plates: [{ key: "msk", match: /Knee/ }], findings: [
    { f: "Positive Lachman / anterior drawer", sig: "ACL tear" },
    { f: "Positive posterior sag", sig: "PCL tear" },
    { f: "Joint-line tenderness, positive McMurray/Thessaly", sig: "Meniscal tear" },
    { f: "Valgus/varus laxity at 30°", sig: "MCL/LCL injury" },
    { f: "Patellar tap / sweep test", sig: "Effusion – haemarthrosis after acute injury" },
    { f: "Hot, red, swollen knee with fever", sig: "Septic arthritis – aspirate" },
  ] },
  { slug: "ankle", title: "Ankle", group: MSK, poster: "msk", plates: [{ key: "msk", match: /Ankle/ }] },
  { slug: "foot-ankle", title: "Foot & Ankle", group: MSK, poster: "foot", plates: [{ key: "foot" }] },
  { slug: "mse", title: "Psychiatric Examination (Mental State)", group: "Mental Health", poster: "mse", plates: [{ key: "mse" }] },
  // owner 11 Dec 2026: surgical examinations, listed unnumbered at the end of Physical Examination
  { slug: "wound", title: "Wound Examination", group: "Surgical", },
  { slug: "ulcer", title: "Ulcer Examination", group: "Surgical", },
  { slug: "lump", title: "Lump Examination", group: "Surgical", },
  { slug: "lymph-nodes", title: "Lymph Node Examination", group: "Surgical", },
  { slug: "thyroid", title: "Thyroid Examination", group: "Surgical", },
  { slug: "salivary", title: "Salivary Gland Examination", group: "Surgical", },
  { slug: "abdominal-mass", title: "Abdominal Mass Examination", group: "Surgical", poster: "abdo", },
  { slug: "hernia", title: "Inguinal and Femoral Hernia Examination", group: "Surgical", },
  { slug: "scrotum", title: "Scrotal Examination", group: "Surgical", },
  { slug: "veins", title: "Venous Examination of the Legs", group: "Surgical", plates: [{ key: "cvs", match: /vas|ven/i }], },
  { slug: "arterial", title: "Peripheral Arterial Examination", group: "Surgical", plates: [{ key: "cvs", match: /vas|arter/i }], },
  { slug: "foot-ulcers", title: "Foot Examination: Ulcers and Deformities", group: "Surgical", poster: "foot", plates: [{ key: "foot" }], },
  { slug: "amc-stations", title: "AMC Clinical Examination Stations – topic map", group: "AMC" },
  { slug: "hand-wrist", title: "Hand and Wrist", group: "AMC" },
  { slug: "elbow", title: "Elbow", group: "AMC" },
  { slug: "tremor-parkinsonism", title: "Tremor and Parkinsonism", group: "AMC" },
  { slug: "hearing-vestibular", title: "Hearing and Vestibular (HINTS)", group: "AMC" },
  { slug: "proximal-myopathy", title: "Proximal Weakness (Neuromuscular)", group: "AMC" },
  { slug: "chronic-liver", title: "Chronic Liver Disease", group: "AMC" },
  { slug: "diabetes-review", title: "Annual Diabetes Cycle-of-Care", group: "AMC" },
  { slug: "paediatric-limp", title: "Limping Child", group: "AMC" },
  { slug: "growth-short-stature", title: "Growth and Short Stature", group: "AMC" },
  { slug: "chest-trauma", title: "Chest Trauma", group: "AMC" },
];

export const examModule = (slug: string) => EXAM_MODULES.find((m) => m.slug === slug);
export function examPlates(m: ExamModule) {
  return (m.plates ?? []).flatMap((p) => (PLATES[p.key] ?? []).filter((x) => !p.match || p.match.test(x.caption)));
}
/** Physical Examination chapter topic → module slug; S numbers unchanged. */
export const EXAM_TOPIC: Record<string, string> = {
  "General inspection and vital signs": "general", "Cardiovascular examination": "cvs", "Respiratory examination": "resp", "Abdominal examination": "abdo",
  "Neurological examination (upper and lower limb, cranial nerves)": "cns", "Musculoskeletal: GALS, spine, shoulder, hip, knee, ankle, hand": "spine",
  "Eye examination and fundoscopy": "eye", "ENT and oral examination": "ent", "Skin examination and dermoscopy": "general", "Breast examination": "breast",
  "Male genital and rectal examination": "male", "Female pelvic and speculum examination": "gyn", "Thyroid and neck examination": "heent",
  "Paediatric and newborn examination": "child", "Mental state examination and cognitive screening": "mse",
};
