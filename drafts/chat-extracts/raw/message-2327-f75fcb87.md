Summary: Inspected `src/data/conditions.json` and confirmed **C2217 — Ovarian Cysts**. Drafted a comprehensive clinical monograph in chat, intended for `src/data/cond/2217.json`; **no file was created or changed**.

The draft covers ovarian cyst types, symptoms and red flags, pregnancy testing and ultrasound/IOTA/O-RADS assessment, CA-125 and RMI scoring, conservative management and follow-up by menopausal status and cyst size, emergency management of suspected torsion or rupture, referral criteria, medications, patient education, references, and three MCQs. Key management points include reassurance for an asymptomatic simple cyst <5 cm in a premenopausal patient, and urgent gynaecologic-oncology referral for suspicious features or RMI >200.

Content:
### Full Clinical Monograph Sheet: C2217 — Ovarian Cysts

```json
{
 "n": 2217,
 "title": "Ovarian Cysts",
 "system": "Gynaecology & Breast",
 "sub": "Benign Ovarian & Adnexal Disorders",
 "short": {
  "summary": "Ovarian cysts are fluid-filled sacs within or on the surface of an ovary, categorized broadly into physiological/functional cysts (follicular cysts, corpus luteum cysts) and pathological cysts (benign neoplasms including serous/mucinous cystadenomas, mature cystic teratomas/dermoids, endometriomas, or malignant neoplasms). While the majority are benign, asymptomatic, and resolve spontaneously within 2–3 menstrual cycles in premenopausal women, evaluation centres on excluding ovarian torsion, cyst rupture with intra-abdominal haemorrhage, and ovarian malignancy utilising transvaginal ultrasound (IOTA Simple Rules/O-RADS criteria) and Risk of Malignancy Index (RMI) scoring.",
  "keyFeatures": [
   "Extremely common in reproductive-aged females; >90% of asymptomatic unilocular cysts <5 cm are physiological and self-limiting",
   "Clinical presentation spans asymptomatic incidental findings to dull unilateral lower quadrant ache, pelvic pressure, bloating, dyspareunia, or acute severe unilateral pain",
   "Transvaginal ultrasound (TVUS) is the primary imaging modality: assesses size, unilocular vs multilocular architecture, wall thickness, papillary projections, and acoustic shadowing",
   "Premenopausal women with simple unilocular cysts <5 cm require no immediate surveillance; cysts 5–7 cm require 8–12 week follow-up ultrasound",
   "Postmenopausal women with any ovarian cyst mandate serum CA-125 testing and Risk of Malignancy Index (RMI) calculation; simple cysts <3 cm with normal CA-125 can be managed conservatively with serial imaging"
  ],
  "redFlags": [
   "Sudden onset severe, sharp, unilateral lower quadrant pelvic pain accompanied by nausea and vomiting (ovarian torsion until proven otherwise)",
   "Acute severe pelvic pain with peritoneal signs, tachycardia, hypotension, and syncope (ruptured ovarian cyst with haemoperitoneum)",
   "Postmenopausal onset of a complex, multilocular, or solid adnexal mass with ascites (high suspicion of ovarian malignancy)",
   "Complex ultrasound morphology: thick irregular septations (>3 mm), solid mural nodules/papillary projections, bilateral involvement, or high-velocity low-resistance internal colour Doppler flow",
   "Serum CA-125 >35 U/mL in a postmenopausal woman or markedly elevated (>200 U/mL) in a premenopausal woman"
  ],
  "diagnosis": [
   "High-resolution Transvaginal Ultrasound (TVUS) + transabdominal pelvic ultrasound: applies International Ovarian Tumor Analysis (IOTA) Simple Rules or O-RADS (Ovarian-Adnexal Reporting and Data System) to stratify benign (B-features) vs malignant (M-features)",
   "Urgent urine/serum beta-hCG: mandatory in all women of reproductive age to exclude ectopic pregnancy or gestational trophoblastic disease",
   "Serum CA-125: indicated for all postmenopausal women with ovarian cysts, and premenopausal women with ultrasound features suggestive of malignancy (not recommended for simple cysts in premenopausal women due to false positives from endometriosis, adenomyosis, fibroids, or menses)",
   "Risk of Malignancy Index (RMI I): RMI = U × M × CA-125 (where U = ultrasound score 0, 1, or 3; M = menopausal status 1 or 3; CA-125 in U/mL). An RMI >200 carries a high risk of malignancy",
   "Serum tumour markers (AFP, beta-hCG, LDH) in women <40 years with complex solid/cystic masses to exclude malignant ovarian germ cell tumours",
   "Pelvic Magnetic Resonance Imaging (MRI): problem-solving modality for indeterminate or complex adnexal masses (O-RADS MRI score 1–5)"
  ],
  "firstLine": [
   "Premenopausal simple cyst <5 cm: Reassurance only; no pharmacological treatment, no restriction of physical activity, and no routine repeat ultrasound required",
   "Premenopausal simple cyst 5–7 cm: Watchful waiting with repeat transvaginal ultrasound in 8–12 weeks (ideally in early follicular phase, days 3–7 of cycle) to confirm spontaneous involution",
   "Postmenopausal simple unilocular cyst <3 cm with normal CA-125 (<35 U/mL): conservative surveillance with repeat ultrasound and CA-125 every 4–6 months for 1 year",
   "Symptomatic analgesia: oral NSAIDs (Naproxen 500 mg BD or Ibuprofen 400 mg TDS with food) and Paracetamol 1000 mg QID for mild-to-moderate pelvic discomfort",
   "Clear written safety-netting: immediate attendance at an emergency department if sudden, sharp, agonizing pain, fever, persistent vomiting, or feeling faint occurs"
  ],
  "refer": [
   "Emergency Gynaecology / Emergency Department (Immediate transfer): suspected ovarian torsion (acute unilateral pelvic pain, vomiting, enlarged ovary with absent/reduced venous Doppler flow), ruptured cyst with haemoperitoneum, or acute infected pelvic mass",
   "Gynaecologic Oncology (Urgent within 2 weeks): postmenopausal cyst with RMI >200, elevated CA-125, complex solid/multilocular features, or presence of ascites",
   "General Gynaecology (Elective within 4–6 weeks): persistent simple cyst >7 cm, persistent symptomatic cyst >5 cm over >3 months, complex benign cysts (mature cystic teratoma/dermoid, endometrioma >4 cm), or diagnostic uncertainty"
  ]
 },
 "long": {
  "definition": "A collection of fluid, semi-solid, or solid material within an ovary, exceeding 25–30 mm in maximum diameter (physiological ovarian follicles measure up to 25 mm). Classified into physiological/functional cysts (follicular cysts, corpus luteum cysts, theca lutein cysts) and pathological cysts (benign epithelial neoplasms, germ cell tumours, sex cord-stromal tumours, endometriomas, or malignant neoplasms).",
  "epidemiology": "Extremely common in reproductive-aged females, with a point prevalence of 8–18% on routine sonography. The vast majority (>85%) are functional and benign. In postmenopausal women, unilocular simple cysts occur in 5–17%, but the baseline risk of malignancy is significantly higher (up to 10–15% depending on complex features). Ovarian cancer represents the sixth most common cause of cancer death among Australian women.",
  "causes": [
   "Failure of dominant Graafian follicle to rupture at ovulation (Follicular Cyst)",
   "Failure of corpus luteum to regress after ovulation with subsequent cystic distension by blood or fluid (Corpus Luteum Cyst)",
   "Excessive human chorionic gonadotropin (hCG) stimulation, e.g., in gestational trophoblastic disease, multiple gestations, or ovulation induction therapy (Theca Lutein Cysts)",
   "Ectopic ovarian implantation and bleeding of functioning endometrium forming 'chocolate cysts' (Endometrioma)",
   "Benign neoplastic transformation of ovarian surface epithelium (Serous Cystadenoma, Mucinous Cystadenoma, Brenner Tumour)",
   "Benign germ cell neoplasm containing totipotent cells differentiating into ectodermal, mesodermal, and endodermal tissues (Mature Cystic Teratoma / Dermoid Cyst)",
   "Polycystic Ovary Syndrome (PCOS - multiple small subcapsular follicles 2–9 mm, not true ovarian cysts)",
   "Primary or metastatic ovarian malignancy (High-Grade Serous Ovarian Carcinoma, Clear Cell, Endometrioid, Mucinous, Granulosa Cell, Krukenberg Tumours)"
  ],
  "pathophysiology": "Follicular cysts arise when an unruptured dominant follicle fails to ovulate or regress, continuing to accumulate clear serous fluid lined by granulosa and theca cells. Corpus luteum cysts develop following normal ovulation when the capillary-rich follicular wall bleeds into the lumen, forming a haematoma that becomes enclosed by luteinised granulosa cells producing progesterone. Pathological cysts arise from clonal neoplastic proliferation of surface coelomic mesothelium (cystadenomas), entrapped totipotent germ cells (teratomas), or retrograde menstrual tissue (endometriomas). Expanding cyst volume exerts mass effect on ovarian parenchyma, stretches the tunica albuginea, and predisposes to partial or complete mechanical rotation around the infundibulopelvic and utero-ovarian ligaments (ovarian torsion), compromising venous return, leading to thrombosis, haemorrhagic infarction, and tissue necrosis.",
  "history": [
   "Site: Where is your pain located? Is it strictly one-sided (left or right iliac fossa), or generalized across the lower abdomen?",
   "Onset: How quickly did the pain begin? Was it sudden and explosive (suggesting torsion or acute rupture) or a gradual, dull ache?",
   "Character: Describe the sensation (e.g., sharp, stabbing, deep ache, twisting, or fullness/dragging)?",
   "Radiation: Does the pain radiate into your groin, lower back, or down the upper thigh?",
   "Associated Symptoms: Have you felt nauseous or vomited? Have you had chills, fevers, or felt lightheaded or dizzy?",
   "Timing & Menstrual Relationship: At what point in your menstrual cycle are you? Did the onset correspond to mid-cycle ovulation (Mittelschmerz) or recent sexual intercourse (ruptured corpus luteum)?",
   "Exacerbating & Relieving Factors: Does walking or sudden movement worsen the pain? Does rest or heat provide any relief?",
   "Severity: On a scale of 0 to 10, how severe is the pain right now, and what was it at its worst?",
   "Gynaecological & Menopausal History: What is your age and menopausal status? Are you taking hormonal contraception, tamoxifen, or undergoing fertility treatments?",
   "Family History: Is there any family history of ovarian, breast, bowel, or uterine cancer in first-degree relatives (BRCA1/2, Lynch syndrome)?",
   "Systems Review: Have you noticed progressive abdominal distension, early satiety, loss of appetite, unintended weight loss, or changes in bowel/bladder habits?"
  ],
  "examination": [
   "General appearance: assess for pallor, diaphoresis, distress, or writhing in pain (characteristic of torsion)",
   "Vital signs: check for tachycardia and hypotension (haemodynamic compromise from ruptured haemorrhagic cyst), fever (tubo-ovarian abscess or infarcted twisted ovary)",
   "Abdominal examination: inspect for distension, visible asymmetry, or surgical scars; palpate for localized lower quadrant tenderness, guarding, rebound tenderness (peritonism in rupture/peritonitis), or a palpable pelvic/abdominal mass rising out of the pelvis; assess for shifting dullness (ascites)",
   "Pelvic examination (with informed consent and chaperone): gentle speculum exam to inspect cervix and exclude vaginal discharge or bleeding; bimanual examination to palpate uterine size and assess adnexal fullness, mobile cystic mass vs fixed nodular induration, and cervical motion tenderness (excitation)"
  ],
  "investigations": [
   {
    "test": "Urgent Urine / Serum Pregnancy Test (beta-hCG)",
    "finding": "Mandatory in all reproductive-age females to immediately rule out ruptured ectopic pregnancy or gestational trophoblastic disease.",
    "sn": "Sn >99%",
    "sp": "Sp >99%",
    "lr": "LR+ 100.0"
   },
   {
    "test": "Transvaginal & Transabdominal Pelvic Ultrasound (TVUS)",
    "finding": "First-line imaging. Evaluates: unilocular vs multilocular, cyst diameter, wall regularity, internal echogenicity (anechoic = simple cyst; ground-glass = endometrioma; hyperechoic lines/Rokitansky nodule = dermoid; reticular spider-web lace = haemorrhagic corpus luteum), solid components/papillary projections, acoustic shadowing, and colour Doppler vascularity (whirlpool sign in torsion; peripheral ring of fire in corpus luteum).",
    "sn": "Sn 89–96% (for differentiating benign vs malignant)",
    "sp": "Sp 85–92%",
    "lr": "LR+ 10.5"
   },
   {
    "test": "Serum CA-125",
    "finding": "Essential in all postmenopausal women with ovarian cysts; indicated in premenopausal women only if ultrasound reveals complex/suspicious features. Threshold >35 U/mL in postmenopausal women carries high diagnostic utility for epithelial ovarian carcinoma; non-specific in premenopausal women.",
    "sn": "Sn 80% (postmenopausal)",
    "sp": "Sp 90% (postmenopausal)",
    "lr": "LR+ 8.0"
   },
   {
    "test": "Risk of Malignancy Index (RMI I)",
    "finding": "Calculated as: RMI = U × M × CA-125. (U: ultrasound score = 0 for 0 features, 1 for 1 feature, 3 for 2–5 features [multilocular, solid areas, metastases, ascites, bilateral lesions]; M: menopausal score = 1 for premenopausal, 3 for postmenopausal; CA-125 in U/mL). RMI >200 carries sensitivity ~78% and specificity ~87% for ovarian cancer, indicating urgent gynaecologic oncology referral.",
    "sn": "Sn 78%",
    "sp": "Sp 87%",
    "lr": "LR+ 6.0"
   },
   {
    "test": "Full Blood Examination (FBE)",
    "finding": "Assess haemoglobin/haematocrit for acute intra-abdominal blood loss (ruptured cyst); elevated white cell count (leukocytosis) in ovarian torsion, infected cyst, or abscess."
   },
   {
    "test": "Pelvic Magnetic Resonance Imaging (MRI)",
    "finding": "Indicated when ultrasound is indeterminate (O-RADS 3 or 4) to characterize soft-tissue architecture, fatty tissue in mature teratomas (fat-suppressed T1), or deep invasion without ionising radiation.",
    "sn": "Sn 92–98%",
    "sp": "Sp 91–96%",
    "lr": "LR+ 18.0"
   },
   {
    "test": "Serum Germ Cell Tumour Markers (AFP, beta-hCG, LDH)",
    "finding": "Mandatory in females aged <40 years presenting with complex or solid ovarian masses to screen for malignant dysgerminoma, yolk sac tumour, or immature teratoma."
   }
  ],
  "differentials": [
   "Ectopic Pregnancy (unilateral pain, positive beta-hCG, empty uterine cavity, tubal ring mass)",
   "Acute Ovarian Torsion (sudden agonizing unilateral pain, nausea/vomiting, enlarged oedematous ovary)",
   "Ruptured Ovarian Cyst with Haemoperitoneum (acute peritonism, fluid in pouch of Douglas, falling haematocrit)",
   "Pelvic Inflammatory Disease (PID) / Tubo-Ovarian Abscess (bilateral pelvic tenderness, fever, purulent cervical discharge)",
   "Acute Appendicitis (migrating periumbilical to right iliac fossa pain, McBurney tenderness, anorexia, leukocytosis)",
   "Endometrioma / Deep Infiltrating Endometriosis (cyclic dysmenorrhoea, deep dyspareunia, ground-glass ovarian cyst)",
   "Renal Colic / Nephrolithiasis (flank-to-groin spasmodic pain, microscopic haematuria, normal pelvic organs)",
   "Uterine Leiomyoma / Pedunculated Subserosal Fibroid (solid hypoechoic mass distinct from ovary)",
   "Epithelial Ovarian Cancer / Malignant Adnexal Neoplasm (complex solid/cystic architecture, ascites, elevated RMI/CA-125)"
  ],
  "management": {
   "immediate": [
    "Assess airway, breathing, circulation, and vital signs; secure two large-bore IV lines if haemodynamically unstable",
    "Administer parenteral analgesia (IV paracetamol, IV fentanyl/morphine titration) for severe pain",
    "Nil by mouth in patients with suspected torsion, significant haemoperitoneum, or acute surgical abdomen",
    "Immediate emergency gynaecology consult and transfer for surgical exploration if ovarian torsion or ruptured haemorrhagic cyst with instability is suspected"
   ],
   "nonDrug": [
    "Patient education on the physiological nature of functional ovarian cysts and high spontaneous regression rates (>80%)",
    "Reassurance that simple cysts in premenopausal women carry negligible malignant potential (<1%)",
    "Pelvic rest (avoiding vigorous intercourse or intense bouncing exercise) during acute pain flare or when large (>6 cm) thin-walled cysts are under surveillance",
    "Heat packs applied to the lower abdomen for symptomatic muscular relaxation"
   ],
   "homeCare": [
    "Symptom tracking diary recording pain episodes in relation to menstrual cycle days",
    "Scheduled oral anti-inflammatory analgesics during acute flares",
    "Strict, clear instructions on red-flag symptoms requiring emergency presentation (sudden agonizing pain, persistent vomiting, syncope)"
   ],
   "procedures": [
    "Laparoscopic detorsion and ovarian preservation (untwisting): procedure of choice for ovarian torsion regardless of gross appearance, reserving oophorectomy only for completely necrotic, gangrenous tissue",
    "Laparoscopic ovarian cystectomy: preferred surgical excision technique for persistent symptomatic benign cysts, large simple cysts (>7 cm), mature teratomas (dermoids), or endometriomas ≥4 cm, preserving healthy ovarian cortex and fertility",
    "Laparoscopic or open unilateral salpingo-oophorectomy: indicated in postmenopausal women with complex benign cysts, women with completed childbearing and high-risk lesions, or where cyst wall cannot be safely enucleated without spillage",
    "Staging laparotomy / Laparoscopic oncological staging by a Gynaecologic Oncologist: mandatory if malignancy is suspected (RMI >200, frozen section positive, or solid invasive components)"
   ]
  },
  "drugs": [
   {
    "drug": "Naproxen",
    "dose": "250–500 mg orally twice daily with meals (maximum 1000 mg/day)",
    "sideEffects": "Dyspepsia, epigastric discomfort, nausea, fluid retention, gastrointestinal ulceration",
    "contraindications": "Active peptic ulcer disease, severe renal impairment (eGFR <30), NSAID-induced asthma, third trimester of pregnancy",
    "interactions": "ACE inhibitors/ARBs + diuretics (renal impairment), anticoagulants, antiplatelets, SSRIs",
    "monitoring": "Blood pressure, renal function, symptom control"
   },
   {
    "drug": "Ibuprofen",
    "dose": "400 mg orally three times daily with food as needed",
    "sideEffects": "Gastric irritation, nausea, dizziness, fluid retention",
    "contraindications": "Active gastrointestinal bleeding, severe heart failure, severe renal failure",
    "interactions": "Aspirin, warfarin, DOACs, lithium, methotrexate",
    "monitoring": "Symptom relief, gastrointestinal tolerance"
   },
   {
    "drug": "Paracetamol",
    "dose": "500–1000 mg orally every 4 to 6 hours as needed (maximum 4000 mg in 24 hours)",
    "sideEffects": "Rare at therapeutic doses; hepatotoxicity in acute overdose or chronic severe alcohol excess",
    "contraindications": "Hypersensitivity, severe active hepatic failure",
    "interactions": "Prolonged high-dose paracetamol may modestly enhance warfarin anticoagulation",
    "monitoring": "Confirm maximum daily intake from all combined over-the-counter products"
   },
   {
    "drug": "Morphine (Parenteral - Inpatient Emergency Setting)",
    "dose": "2.5–5 mg IV slowly every 5–15 minutes titrated to pain relief in acute torsion/rupture",
    "sideEffects": "Respiratory depression, sedation, nausea, vomiting, hypotension, pruritus, constipation",
    "contraindications": "Severe respiratory depression, acute airway obstruction, concurrent MAOIs",
    "interactions": "Other CNS and respiratory depressants, sedatives, alcohol",
    "monitoring": "Continuous respiratory rate, oxygen saturation, sedation score, blood pressure"
   },
   {
    "drug": "Ondansetron (Inpatient Setting)",
    "dose": "4–8 mg IV or orally as an antiemetic for acute torsion-induced vomiting",
    "sideEffects": "Headache, constipation, sensation of flushing, transient QTc prolongation",
    "contraindications": "Concurrent apomorphine, congenital long QT syndrome",
    "interactions": "QTc-prolonging drugs (antiarrhythmics, macrolides, psychotropics)",
    "monitoring": "Resolution of nausea, cardiac rhythm if high-risk"
   },
   {
    "drug": "Combined Oral Contraceptive Pills (e.g., Ethinylestradiol 30 mcg + Levonorgestrel 150 mcg)",
    "dose": "One tablet orally daily for contraception and suppression of future physiological cyst formation (Note: COC does NOT accelerate the resolution of an existing ovarian cyst)",
    "sideEffects": "Nausea, breast tenderness, breakthrough bleeding, headache, small increase in venous thromboembolism risk",
    "contraindications": "History of VTE/ATE, migraine with aura, age ≥35 and smoker, breast cancer, active liver disease",
    "interactions": "Enzyme-inducing anticonvulsants, rifampicin, St John's Wort",
    "monitoring": "Blood pressure at baseline and annually, BMI, screening for vascular risk factors"
   }
  ],
  "complications": [
   "Ovarian torsion (ischaemic twist of vascular pedicle leading to haemorrhagic infarction and total loss of ovary)",
   "Cyst rupture (intraperitoneal spillage of fluid/blood triggering chemical peritonitis or life-threatening haemoperitoneum)",
   "Intracystic haemorrhage (sudden expansion of corpus luteum with intense localised pain)",
   "Infection / Abscess formation (secondary bacterial seeding from pelvic infection)",
   "Delayed diagnosis of epithelial ovarian carcinoma or malignant germ cell tumour",
   "Unnecessary surgical oophorectomy in young women causing reduced ovarian reserve or surgical menopause",
   "Chemical peritonitis from rupture of dermoid cyst (mature cystic teratoma leakage of sebum and hair contents)"
  ],
  "referral": [
   "Immediate Emergency Department / On-call Gynaecology: acute severe pain, suspected torsion, haemodynamically unstable cyst rupture, or acute surgical abdomen",
   "Gynaecologic Oncologist: postmenopausal ovarian cyst with RMI >200, elevated CA-125, complex solid components, or ascites",
   "General Gynaecologist: persistent simple cysts >7 cm, symptomatic cysts >5 cm failing to resolve after 3 months, mature teratomas, endometriomas ≥4 cm, or indeterminate imaging (O-RADS 3–4)",
   "Reproductive Endocrinologist / Fertility Specialist: women of reproductive age requiring ovarian surgery where preservation of ovarian reserve (antral follicle count / AMH) is critical"
  ],
  "followUp": [
   "Premenopausal simple cyst <5 cm: no routine imaging follow-up required",
   "Premenopausal simple cyst 5–7 cm: repeat transvaginal ultrasound in 8–12 weeks (early follicular phase) to verify spontaneous resolution",
   "Premenopausal simple cyst >7 cm: gynaecological surgical review or repeat imaging in 6–8 weeks",
   "Postmenopausal simple unilocular cyst <3 cm with normal CA-125: repeat ultrasound and serum CA-125 in 4–6 months; discharge if stable over 12 months",
   "Post-surgical follow-up: clinical wound and pathology review at 4–6 weeks post-laparoscopy"
  ],
  "gpDomains": {
   "screening": [
    "Clarify that routine population-wide screening for ovarian cancer (using ultrasound or CA-125) in asymptomatic, average-risk women is NOT recommended by RACGP/RANZCOG due to high false-positive rates and lack of mortality benefit",
    "Familial cancer assessment: identify women with family history of early-onset breast/ovarian cancer for referral to Familial Cancer Clinics (BRCA1, BRCA2, Lynch syndrome / MMR genes)"
   ],
   "carePlan": [
    "Not applicable for acute, self-limiting functional cysts",
    "General Practice Chronic Condition Management Plan (GPCCMP - MBS Item 965) for women with chronic pelvic pain or complex recurrent endometriosis requiring long-term allied health coordination"
   ],
   "immunisation": [
    "Ensure routine immunisations are up to date as per the Australian National Immunisation Program (Influenza, COVID-19 boosters, dTpa)",
    "Hepatitis B and varicella immunity verification prior to planned surgical interventions"
   ]
  },
  "patientEducation": [
   "Reassure premenopausal patients that the vast majority (>90%) of simple ovarian cysts are normal, natural by-products of monthly ovulation (functional cysts) and dissolve completely on their own within 1 to 3 cycles.",
   "Explain that the birth control pill does not dissolve an existing cyst, but can be used in the future to stop ovulation and prevent new cysts from forming.",
   "Provide clear, actionable red-flag instructions: attend the emergency department immediately if experiencing sudden, agonizing, sharp one-sided belly pain, repeated vomiting, or feeling dizzy or faint.",
   "Clarify that finding a simple, small cyst does not mean ovarian cancer; ovarian cancer has distinct ultrasound features that doctors evaluate meticulously using standardized international criteria (IOTA / RMI).",
   "Reassure postmenopausal women with small, clear cysts that stable simple cysts with normal blood tests are very safe to monitor with interval scans rather than rushing straight to major surgery."
  ],
  "consultScript": "During your ultrasound scan, we identified a small, fluid-filled space on your ovary measuring 4 centimetres, called an ovarian cyst. I know hearing the word 'cyst' can sound alarming, but I want to reassure you that in women who have regular periods, over 90% of these are completely harmless, functional cysts. Every month your ovary naturally grows a small follicle to release an egg; occasionally, a follicle holds onto a bit of extra fluid instead of dissolving away immediately. Your scan looks completely reassuring: the cyst has smooth, thin walls with only clear fluid inside, and no suspicious solid areas. Because it is under 5 centimetres, international and Australian guidelines show that the best approach is watchful waiting—giving your body time to naturally reabsorb it over the next couple of menstrual cycles. You don't need surgery or strong medications right now. However, if you ever develop sudden, severe, sharp pain on one side of your lower abdomen, especially if it makes you feel sick or vomit, you must go directly to the hospital emergency department, as that can indicate the ovary is twisting and needs immediate attention.",
  "references": [
   "RANZCOG: Management of Benign Ovarian Masses (College Statement C-Gyn 30)",
   "Cancer Council Australia: Clinical practice guidelines for the prevention, diagnosis and management of ovarian cancer",
   "Therapeutic Guidelines (eTG): Sexual and Reproductive Health — Benign Ovarian Cysts and Adnexal Masses (2024)",
   "Australian Medicines Handbook (AMH) 2024–2025: Analgesia and Hormonal Contraceptives",
   "International Ovarian Tumor Analysis (IOTA) Group: Simple Ultrasound-based Rules for the Diagnosis of Ovarian Cancer (BMJ / Ultrasound Obstet Gynecol)",
   "American College of Radiology (ACR): Ovarian-Adnexal Reporting and Data System (O-RADS) Ultrasound Risk Stratification",
   "RACGP Red Book (10th edition): Early detection and screening of ovarian cancer"
  ],
  "examNumbers": [
   {
    "sign": "IOTA Simple Rules: Presence of benign features (B-rules: unilocular, solid components <7 mm, acoustic shadows, smooth multilocular <100 mm, no blood flow)",
    "sn": "Sn 95%",
    "sp": "Sp 91%",
    "lr": "LR+ 10.6"
   },
   {
    "sign": "IOTA Simple Rules: Presence of malignant features (M-rules: irregular solid tumour, ascites, at least 4 papillary projections, multilocular solid tumour ≥100 mm, very strong blood flow)",
    "sn": "Sn 92%",
    "sp": "Sp 90%",
    "lr": "LR+ 9.2"
   },
   {
    "sign": "Risk of Malignancy Index (RMI I) score >200 in postmenopausal women",
    "sn": "Sn 78%",
    "sp": "Sp 87%",
    "lr": "LR+ 6.0"
   },
   {
    "sign": "Transvaginal ultrasound: simple unilocular thin-walled anechoic cyst <5 cm (malignancy risk <1%)",
    "sn": "Sn 99%",
    "sp": "Sp 82%",
    "lr": "LR+ 5.5"
   },
   {
    "sign": "Ovarian torsion on Doppler ultrasound: absent or diminished venous intra-ovarian blood flow",
    "sn": "Sn 73%",
    "sp": "Sp 91%",
    "lr": "LR+ 8.1"
   },
   {
    "sign": "Ovarian torsion: 'Whirlpool sign' of twisted vascular pedicle on grey-scale/colour Doppler",
    "sn": "Sn 88%",
    "sp": "Sp 97%",
    "lr": "LR+ 29.3"
   }
  ]
 },
 "mc": {
  "definition": "A pathological or physiological fluid-filled sac situated within or originating from the ovary, measuring greater than 25 to 30 mm in diameter.",
  "incidence": "Occurs in approximately 10% of women during their lifetime; approximately 7% of asymptomatic postmenopausal women harbour unilocular ovarian cysts.",
  "prevalence": "Present in 8% to 18% of premenopausal women and 5% to 17% of postmenopausal women upon routine pelvic sonography.",
  "age": "Affects all age groups; functional cysts predominate in reproductive years (ages 15–45); pathological and malignant cysts increase in prevalence after age 50.",
  "sex": "Exclusively female.",
  "riskFactors": [
   "Ovulatory menstrual cycles (primary driver for functional cysts)",
   "Infertility treatments and ovulation induction agents (clomiphene, gonadotropins)",
   "Previous history of ovarian cysts or endometriosis",
   "Cigarette smoking (associated with increased incidence of functional cysts)",
   "Tamoxifen therapy (induces benign, complex-appearing ovarian cysts)",
   "Hypothyroidism (elevated TSH cross-reacting with FSH receptors, producing multicystic ovaries)",
   "BRCA1/BRCA2 mutations or Lynch syndrome (dramatically elevated risk of epithelial ovarian carcinoma)"
  ],
  "classification": [
   {
    "name": "Functional / Physiological Cysts",
    "items": [
     "Follicular Cyst: failure of dominant follicle ovulation; thin-walled, unilocular, anechoic (<8 cm)",
     "Corpus Luteum Cyst: post-ovulatory haemorrhagic expansion failure to regress; thick echogenic wall, peripheral 'ring of fire' vascularity",
     "Theca Lutein Cysts: bilateral, multicystic ovaries driven by massive hCG stimulation (molar pregnancy, multiple gestation)"
    ]
   },
   {
    "name": "Benign Neoplastic & Inflammatory Cysts",
    "items": [
     "Serous Cystadenoma: unilocular or thin-septated benign epithelial tumour with clear watery fluid",
     "Mucinous Cystadenoma: large, multilocular cyst filled with thick gelatinous glycoprotein material",
     "Mature Cystic Teratoma (Dermoid Cyst): benign germ cell tumour with sebaceous fluid, hair, calcified teeth, Rokitansky nodule",
     "Endometrioma ('Chocolate Cyst'): pseudo-cyst filled with altered degraded haemosiderin, ground-glass echogenicity",
     "Tubo-Ovarian Abscess (TOA): inflammatory multilocular thick-walled complex mass resulting from severe pelvic infection"
    ]
   },
   {
    "name": "Malignant Ovarian Neoplasms",
    "items": [
     "Epithelial Ovarian Carcinoma (High-Grade Serous, Endometrioid, Clear Cell, Mucinous)",
     "Malignant Germ Cell Tumours (Dysgerminoma, Yolk Sac Tumour, Immature Teratoma)",
     "Sex Cord-Stromal Tumours (Granulosa Cell Tumour, Sertoli-Leydig Cell Tumour)",
     "Metastatic Ovarian Malignancy (Krukenberg tumour from gastric, colorectal, or breast primaries)"
    ]
   }
  ]
 },
 "questions": [
  {
   "q": "A 24-year-old woman attends her GP for follow-up of an opportunistic pelvic ultrasound performed during an investigation for mild dysuria. The scan reveals a 4.2 cm unilocular, thin-walled, entirely anechoic cyst on the right ovary with no solid components, no septations, no acoustic shadowing, and normal vascular flow. She has regular 28-day menstrual cycles and is completely asymptomatic. What is the most appropriate next step according to RANZCOG and Australian clinical guidelines?",
   "options": [
    "Immediate laparoscopic ovarian cystectomy to prevent ovarian torsion",
    "Reassurance only; no pharmacological treatment and no routine repeat ultrasound required",
    "Serum CA-125 measurement and repeat ultrasound in 4 weeks",
    "Prescribe combined oral contraceptive pills specifically to dissolve the cyst",
    "Urgent referral to a gynaecologic oncologist"
   ],
   "answer": "Reassurance only; no pharmacological treatment and no routine repeat ultrasound required",
   "explanation": "According to RANZCOG, IOTA, and international consensus guidelines, an asymptomatic, simple, unilocular ovarian cyst measuring <5 cm in a premenopausal woman is almost certainly a physiological/functional cyst with a malignancy risk <1%. It requires neither intervention nor routine follow-up ultrasound surveillance, as >90% resolve spontaneously. Oral contraceptives do not hasten the regression of existing cysts, and CA-125 testing is not indicated in simple cysts in premenopausal women due to poor specificity."
  },
  {
   "q": "A 62-year-old postmenopausal woman presents with a 3-month history of abdominal bloating. A transvaginal ultrasound reveals a 6.5 cm multilocular cystic lesion on the left ovary with thick septations (4 mm), two solid papillary projections measuring 9 mm, and moderate free fluid (ascites) in the pouch of Douglas. Her serum CA-125 is 185 U/mL. What is her Risk of Malignancy Index (RMI I) score, and what is the mandatory management pathway?",
   "options": [
    "RMI = 555; routine gynaecology review in 6 weeks",
    "RMI = 1,665; urgent referral to a certified Gynaecologic Oncologist",
    "RMI = 185; repeat ultrasound and CA-125 in 3 months",
    "RMI = 62; ultrasound-guided percutaneous needle aspiration",
    "RMI = 0; reassurance that simple postmenopausal cysts are benign"
   ],
   "answer": "RMI = 1,665; urgent referral to a certified Gynaecologic Oncologist",
   "explanation": "The Risk of Malignancy Index (RMI I) is calculated as RMI = U × M × CA-125. Here, Ultrasound score U = 3 (presence of multilocular cyst, solid areas, and ascites = ≥2 features); Menopausal score M = 3 (postmenopausal); CA-125 = 185 U/mL. Thus, RMI = 3 × 3 × 185 = 1,665. Any RMI score >200 indicates a high risk of ovarian malignancy and mandates urgent referral to a specialised multidisciplinary Gynaecologic Oncology team for staging laparotomy and primary debulking."
  },
  {
   "q": "A 21-year-old nulliparous woman is brought to the emergency department with a 2-hour history of acute, agonizing, sharp right lower quadrant pelvic pain accompanied by repeated vomiting. She has no fever and her urine pregnancy test is negative. Bedside ultrasound shows a 6 cm enlarged, oedematous right ovary with absent venous flow on colour Doppler. What is the definitive management of choice?",
   "options": [
    "High-dose intravenous broad-spectrum antibiotics and observation for 24 hours",
    "Immediate emergency diagnostic laparoscopy with detorsion (untwisting) and ovarian preservation",
    "Emergency open laparotomy with immediate right oophorectomy to avoid pulmonary thromboembolism",
    "Percutaneous needle aspiration of the ovarian mass under local anaesthetic",
    "Discharge home with oral naproxen and antiemetics with outpatient gynaecology follow-up"
   ],
   "answer": "Immediate emergency diagnostic laparoscopy with detorsion (untwisting) and ovarian preservation",
   "explanation": "Acute ovarian torsion is a gynaecological surgical emergency requiring immediate diagnostic laparoscopy. The surgical procedure of choice is detorsion (untwisting) and ovarian preservation, regardless of whether the ovary appears bluish, congested, or ischaemic, because ovaries have remarkable recovery potential once blood flow is restored. Primary oophorectomy is outdated and contraindicated in young women desiring future fertility unless there is frank gangrenous necrosis with peritonitis."
  }
 ]
}
```