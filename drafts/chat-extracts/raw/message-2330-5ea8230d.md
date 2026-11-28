Summary: The user said “go on” to continue producing actual monographs rather than topic lists, then said “go” again. The AI checked `src/data/conditions.json` for C2218–C2220 and then C2219–C2226.

It drafted two full clinical JSON sheets in chat, but **did not create or modify any files**:

- **C2218 — Uterine Fibroids**, intended for `src/data/cond/2218.json`. Covers FIGO PALM-COEIN types 0–8, symptoms and red flags, imaging and investigations, medical and procedural management, medication details, referrals, follow-up, patient education, references, exam statistics, and MCQs.
- **C2219 — Uterine Leiomyomas (Fibroids)**, intended for `src/data/cond/2219.json`. Largely duplicates C2218 with similar coverage, including FIGO classification, diagnostic workup, treatment options such as tranexamic acid, LNG-IUD, relugolix combination therapy, UAE and myomectomy/hysterectomy, plus MCQs.

No explicit next-step question was asked.

Content:
### Full Clinical Monograph Sheet: C2218 — Uterine Fibroids

```json
{
 "n": 2218,
 "title": "Uterine Fibroids",
 "system": "Gynaecology & Breast",
 "sub": "Benign Uterine & Pelvic Disorders",
 "short": {
  "summary": "Uterine fibroids (leiomyomas or myomas) are benign monoclonal tumours of uterine smooth muscle cells and extracellular matrix, representing the most common pelvic neoplasm in females. Oestrogen- and progesterone-dependent, their clinical manifestations depend on anatomical location and size according to the FIGO PALM-COEIN classification (Types 0–8). Symptoms centre on heavy menstrual bleeding (HMB), iron deficiency anaemia, pelvic pressure, urinary frequency, dyspareunia, and reproductive compromise. Initial investigation relies on transvaginal ultrasound, with treatment tailored to symptom severity, fertility desires, and lesion location spanning antifibrinolytics, hormonal suppression, uterine artery embolisation (UAE), and myomectomy/hysterectomy.",
  "keyFeatures": [
   "Benign monoclonal smooth muscle neoplasms; symptomatic in 25–50% of affected women",
   "Heavy menstrual bleeding (HMB), flooding, clots, and prolonged menses predisposing to severe microcytic iron deficiency anaemia (predominantly submucosal FIGO 0–2 and intramural FIGO 3–4)",
   "Bulk and pressure symptoms: pelvic heaviness, bladder tenesmus/frequency, hydronephrosis from ureteric compression, and constipation from rectosigmoid compression",
   "Reproductive impacts: recurrent miscarriage, failure of embryo implantation, malpresentation, and post-partum haemorrhage",
   "Enlarged, firm, mobile, non-tender, irregular 'knobby' uterus palpable on bimanual pelvic examination (fundus sized by gestational week equivalents)"
  ],
  "redFlags": [
   "Acute severe heavy menstrual bleeding with haemodynamic instability (hypotension, tachycardia, syncope, acute severe anaemia requiring transfusion)",
   "Rapid progressive uterine enlargement in a postmenopausal woman not on hormone replacement therapy (high suspicion of uterine leiomyosarcoma)",
   "Acute severe focal abdominal/pelvic pain with localized peritonism, fever, and leukocytosis (acute red degeneration during pregnancy or torsion of a pedunculated subserosal fibroid)",
   "Unilateral flank pain or rising serum creatinine indicating obstructive uropathy and hydronephrosis from mechanical ureteric compression",
   "Postmenopausal uterine bleeding with thickened endometrium or irregular vascularized intra-cavitary mass (endometrial carcinoma / carcinosarcoma)"
  ],
  "diagnosis": [
   "High-resolution Transvaginal Ultrasound (TVUS) + transabdominal pelvic ultrasound: primary imaging to determine uterine volume, fibroid number, exact size, and FIGO anatomical classification (submucosal, intramural, subserosal)",
   "Saline Infusion Sonohysterography (SIS / hydrosonography): superior sensitivity for delineating cavity-distorting submucosal fibroids (FIGO Types 0, 1, 2) and planning hysteroscopic resection",
   "Full Blood Examination (FBE) & Iron Studies (Serum Ferritin): mandatory assessment for chronic microcytic anaemia and depleted iron stores",
   "Pelvic Magnetic Resonance Imaging (MRI): gold standard for precise anatomical mapping, multi-fibroid burden evaluation, distinguishing adenomyosis from leiomyoma, and pre-embolisation planning (UAE)",
   "Endometrial Biopsy (Pipelle): essential in women aged ≥45 years, or younger women with risk factors (unopposed oestrogen, obesity, tamoxifen, PCOS), to exclude endometrial hyperplasia or carcinoma"
  ],
  "firstLine": [
   "Non-hormonal medical therapy: Tranexamic acid 1–1.5 g orally TDS/QDS during heavy bleeding days PLUS Mefenamic acid 500 mg TDS or Naproxen 500 mg BD",
   "First-line hormonal suppression: 52 mg Levonorgestrel-releasing intrauterine system (LNG-IUD / Mirena) for cavity-preserving intramural/subserosal fibroids without major intracavitary distortion",
   "Continuous monophasic combined oral contraceptives (COCP) or high-dose oral progestogens (Norethisterone 5 mg TDS or Dienogest 2 mg daily) to reduce bleeding volume",
   "Iron deficiency correction: oral elemental iron (Ferrous sulfate/fumarate) or intravenous iron carboxymaltose/derisomaltose for severe anaemia (Hb <90 g/L or oral intolerance)",
   "Allied health and lifestyle support: nutritional counselling for iron repletion and conservative surveillance for asymptomatic fibroids"
  ],
  "refer": [
   "Emergency Gynaecology / ED transfer: acute severe pelvic haemorrhage with haemodynamic collapse, acute torsion of pedunculated subserosal fibroid, or infected prolapsed submucosal fibroid",
   "Gynaecologist (General / Minimally Invasive): fibroids refractory to medical therapy, severe HMB causing intractable anaemia, submucosal fibroids desiring fertility (hysteroscopic myomectomy), or large pelvic bulk symptoms (>12 weeks gestational size)",
   "Interventional Radiologist: multidisciplinary consideration for Uterine Artery Embolisation (UAE) in women seeking uterine preservation who do not desire future pregnancy",
   "Gynaecologic Oncologist: rapidly expanding pelvic mass in postmenopausal women or biopsy/MRI features suspicious of uterine sarcoma"
  ]
 },
 "long": {
  "definition": "Benign monoclonal neoplasms arising from the smooth muscle cells (myocytes) of the myometrium, accompanied by excessive accumulation of collagenous extracellular matrix. Classified anatomically by the International Federation of Gynecology and Obstetrics (FIGO) PALM-COEIN system into submucosal (Types 0, 1, 2), intramural (Types 3, 4, 5), subserosal (Types 6, 7), and hybrid/other (Type 8; cervical, broad ligament, parasitic).",
  "epidemiology": "The most common benign pelvic tumour in women, affecting up to 70% of Caucasian women and over 80% of women of African ancestry by age 50. Approximately 25–50% of women experience clinically significant symptoms. Peak symptomatic presentation occurs between ages 35 and 50 years during peri-menopausal hormonal fluctuations, followed by natural post-menopausal regression in the absence of exogenous hormone replacement.",
  "causes": [
   "Monoclonal transformation of a single myometrial progenitor stem cell under endocrine and genetic triggers",
   "Somatic genetic mutations: MED12 gene mutations identified in up to 70% of leiomyomas; HMGA2 chromosomal rearrangements (12q14~15)",
   "Oestrogen and progesterone dependence: higher concentration of ER-alpha, ER-beta, and PR receptors than adjacent normal myometrium",
   "Local overexpression of peptide growth factors: TGF-beta, VEGF, basic FGF, and epidermal growth factor (EGF) stimulating matrix deposition and angiogenesis",
   "Positive family history: first-degree relatives have a 2.5- to 3-fold higher lifetime risk"
  ],
  "pathophysiology": "Fibroid growth is hormonally driven by ovarian steroids. Oestrogen promotes cellular hypertrophy and upregulates progesterone receptors; progesterone acts via PR-A and PR-B to promote cellular proliferation and inhibit apoptosis via BCL-2 upregulation. In submucosal and intramural locations, expanding fibroids distort the endometrial cavity architecture, impair myometrial contractility (disrupting physiological haemostasis), cause focal venous engorgement and ulceration of overlying endometrium, and secrete dysregulated angiogenic factors, producing severe heavy menstrual bleeding. Massive expansion causes avascular central necrosis, hyaline degeneration, myxoid degeneration, calcification, or red (haemorrhagic) degeneration (common in pregnancy due to rapid growth outpacing blood supply).",
  "history": [
   "Menstrual Bleeding Pattern: How many days does your bleeding last? Do you experience flooding through clothing or pass large blood clots (>3 cm)? How often do you need to change pads or tampons during peak flow (e.g., hourly)?",
   "Anaemia Symptoms: Do you suffer from persistent exhaustion, breathlessness on mild exertion, dizziness, lightheadedness, or heart palpitations?",
   "Bulk & Pressure Symptoms: Do you feel a constant heaviness or dragging pressure in your lower pelvis? Do you notice visible swelling in your lower abdomen?",
   "Urinary Symptoms: Are you experiencing daytime urinary frequency, waking repeatedly at night to void (nocturia), or having difficulty emptying your bladder completely?",
   "Bowel Symptoms: Do you suffer from chronic constipation, straining at stool, or tenesmus?",
   "Pain & Dyspareunia: Do you have severe period cramping (dysmenorrhoea), dull chronic pelvic ache, or deep pelvic pain during sexual intercourse?",
   "Reproductive History: Have you experienced difficulty getting pregnant (infertility) or had previous miscarriages?",
   "Menopausal Status & Medication: What is your current age? Are you using any hormonal medications, iron supplements, or blood thinners?",
   "Red Flag Screening: Have you had sudden, excruciating pelvic pain or fevers (degeneration/torsion)? In postmenopausal women: is the uterus rapidly enlarging?"
  ],
  "examination": [
   "General appearance: evaluate for conjunctival, mucosal, and palmar crease pallor indicative of significant anaemia; resting tachycardia",
   "Abdominal examination: palpate the lower abdomen and suprapubic region for an enlarged, firm, mobile, lobulated, or irregular mass arising from the pelvis (measured in centimetres above the pubic symphysis or gestational week equivalents, e.g., 12-week or 16-week size); confirm absence of ascites",
   "Speculum examination (with informed consent): inspect the cervix and vaginal vault; look for a prolapsing submucosal fibroid protruding through the external os ('fibroid polyp' / myoma in statu nascendi) with ulceration or contact bleeding",
   "Bimanual pelvic examination: determine uterine size, shape, surface contour (smooth vs bosselated/knobby), mobility, and tenderness (fibroids are characteristically firm, mobile, and non-tender unless undergoing acute degeneration or torsion); palpate adnexa to confirm they are distinct from subserosal fibroids"
  ],
  "investigations": [
   {
    "test": "Transvaginal Ultrasound (TVUS) + Transabdominal Pelvic Ultrasound",
    "finding": "Primary first-line modality. Demonstrates well-circumscribed, hypoechoic, round or oval myometrial masses with edge-shadowing, whorled internal architecture, and peripheral vascularity on colour Doppler. Details total uterine volume, exact size, and FIGO location (submucosal, intramural, subserosal).",
    "sn": "Sn 90–95%",
    "sp": "Sp 91–98%",
    "lr": "LR+ 12.0"
   },
   {
    "test": "Saline Infusion Sonohysterography (SIS)",
    "finding": "Installation of sterile saline into the endometrial cavity during TVUS. Accurately maps cavity distortion, distinguishing pedunculated (FIGO 0), <50% intramural (FIGO 1), and ≥50% intramural (FIGO 2) submucosal fibroids from endometrial polyps.",
    "sn": "Sn 96–100%",
    "sp": "Sp 94–98%",
    "lr": "LR+ 20.0"
   },
   {
    "test": "Full Blood Examination (FBE)",
    "finding": "Determines severity of microcytic hypochromic anaemia secondary to heavy menstrual bleeding (haemoglobin and haematocrit assessment)."
   },
   {
    "test": "Iron Studies & Serum Ferritin",
    "finding": "Quantifies iron deficiency (serum ferritin <30 mcg/L, low transferrin saturation <20%) guiding oral vs intravenous iron replacement."
   },
   {
    "test": "Pelvic Magnetic Resonance Imaging (MRI)",
    "finding": "Superior soft-tissue contrast; displays well-defined masses with characteristic T2 hypointensity and low-to-intermediate T1 signal. Invaluable for mapping multiple myomas (>4), planning laparoscopic/robotic myomectomy, pre-procedure evaluation for Uterine Artery Embolisation (UAE), and differentiating adenomyosis from atypical leiomyosarcoma (sarcomas show irregular infiltrative borders, central high T2 necrosis, and restricted diffusion).",
    "sn": "Sn 98%",
    "sp": "Sp 96%",
    "lr": "LR+ 24.5"
   },
   {
    "test": "Renal Tract Ultrasound & Serum Creatinine",
    "finding": "Indicated in massive fibroids (>16–20 week gestational size) or retroperitoneal cervical fibroids to exclude obstructive hydroureter and hydronephrosis."
   },
   {
    "test": "Endometrial Biopsy (Pipelle / Hysteroscopic Biopsy)",
    "finding": "Mandatory in women aged ≥45 years presenting with abnormal uterine bleeding, or in younger women with risk factors (unopposed oestrogen, obesity, tamoxifen, PCOS), to exclude concurrent endometrial hyperplasia or malignancy."
   }
  ],
  "differentials": [
   "Adenomyosis (globular, symmetrically enlarged tender uterus with myometrial cysts and Venetian-blind acoustic shadowing)",
   "Endometrial Polyp (echogenic focal intracavitary lesion with a single feeding vascular pedicle on colour Doppler)",
   "Uterine Leiomyosarcoma (rare aggressive malignancy [<0.5%]; rapid growth, solitary irregular heterogenous vascular mass, postmenopausal bleeding)",
   "Pregnancy / Ectopic Pregnancy (symmetrically enlarged soft uterus, elevated beta-hCG)",
   "Ovarian Neoplasm / Adnexal Mass (e.g., solid ovarian fibroma/thecoma mimicking a pedunculated subserosal uterine fibroid)",
   "Endometrial Carcinoma (irregular heterogeneous endometrial thickening with invasive myometrial disruption in peri/postmenopausal women)",
   "Pelvic Inflammatory Disease / Tubo-Ovarian Abscess (bilateral adnexal masses with severe pelvic tenderness, purulent discharge, systemic fever)"
  ],
  "management": {
   "immediate": [
    "Assess haemodynamic stability (BP, pulse, oxygen saturation); secure IV access in acute massive menstrual flooding",
    "Administer high-dose oral or IV Tranexamic acid (1000 mg IV slowly over 10 minutes) for acute heavy bleeding episodes",
    "Provide oral NSAID analgesia (Naproxen or Mefenamic acid) for pain and bleeding reduction",
    "In acute red degeneration (common in pregnancy): bed rest, generous hydration, scheduled paracetamol, oral/parenteral opioids (avoiding NSAIDs in late 3rd trimester pregnancy), and close foetal/maternal monitoring"
   ],
   "nonDrug": [
    "Reassurance for asymptomatic fibroids: explain that small or moderate fibroids without symptoms do not require medication or surgery",
    "Dietary iron optimisation and patient education regarding iron-rich nutrition and absorption cofactors (vitamin C)",
    "Pelvic floor physiotherapy for coexisting pelvic floor dysfunction or bladder urgency"
   ],
   "homeCare": [
    "Menstrual diary tracking bleeding days, pad/tampon counts, and flooding episodes (pictorial blood loss assessment chart - PBAC)",
    "Adherence to scheduled oral iron or post-IV iron monitoring",
    "Clear instructions on emergency presentations (soaking ≥2 pads/hour for >2 hours, dizziness, acute severe abdominal pain)"
   ],
   "procedures": [
    "Hysteroscopic Myomectomy: definitive minimally invasive trans-cervical resection of cavity-distorting submucosal fibroids (FIGO Types 0 and 1, select Type 2 <3–4 cm), preserving fertility and resolving HMB",
    "Laparoscopic or Open Abdominal Myomectomy: surgical enucleation and reconstruction of intramural/subserosal fibroids for women desiring uterine preservation or future pregnancy",
    "Uterine Artery Embolisation (UAE): fluoroscopically guided bilateral catheterisation and particle embolisation (PVA/microspheres) of uterine arteries by an Interventional Radiologist, causing selective ischaemic infarction and shrinkage (~50–60% volume reduction) of fibroids; suitable for women seeking uterine preservation who have completed childbearing",
    "Endometrial Ablation (e.g., thermal balloon or radiofrequency): suitable for intractable HMB in women with completed childbearing and small fibroids (<3 cm) without major cavity distortion",
    "Total or Subtotal Hysterectomy (Laparoscopic, Vaginal, or Abdominal): definitive, curative surgical treatment for symptomatic fibroids in women who have completed childbearing, eliminating bleeding and recurrence risk"
   ]
  },
  "drugs": [
   {
    "drug": "Tranexamic acid",
    "dose": "1000–1500 mg orally three to four times daily (maximum 4000 mg/day) commenced at the onset of heavy menstrual bleeding for up to 4–5 days per cycle",
    "sideEffects": "Nausea, vomiting, diarrhoea, dyspepsia, headache",
    "contraindications": "Active thromboembolic disease (DVT, PE), history of arterial thrombosis, subarachnoid haemorrhage, severe renal impairment",
    "interactions": "Combined hormonal contraceptives (theoretical increased thrombotic risk, though widely used together in practice under specialist advice)",
    "monitoring": "Assessment of blood loss reduction (typically reduces menstrual volume by 40–50%)"
   },
   {
    "drug": "Mefenamic acid",
    "dose": "500 mg orally three times daily with meals during bleeding days",
    "sideEffects": "Epigastric discomfort, dyspepsia, nausea, diarrhoea, fluid retention",
    "contraindications": "Active peptic ulceration, gastrointestinal bleeding, severe renal/hepatic impairment, aspirin-exacerbated respiratory disease",
    "interactions": "Anticoagulants, antiplatelets, SSRIs, lithium, methotrexate",
    "monitoring": "Symptom control, gastrointestinal tolerance"
   },
   {
    "drug": "Levonorgestrel intrauterine system (LNG-IUD 52 mg / Mirena)",
    "dose": "One 52 mg device releasing 20 mcg/day initially, licensed for up to 8 years for heavy menstrual bleeding and contraception",
    "sideEffects": "Initial irregular spotting for 3–6 months, amenorrhoea (60–80%), transient functional ovarian cysts, breast tenderness",
    "contraindications": "Significant submucosal fibroid distorting the endometrial cavity (high expulsion rate, risk of malposition), active pelvic infection, unexplained vaginal bleeding",
    "interactions": "Minimal systemic interactions",
    "monitoring": "Post-insertion ultrasound to confirm fundal positioning if cavity irregularity was noted; thread check at 6 weeks"
   },
   {
    "drug": "Relugolix + Estradiol + Norethisterone acetate (Ryeqo)",
    "dose": "One tablet orally once daily (Relugolix 40 mg, Estradiol 1 mg, Norethisterone acetate 0.5 mg) continuously at approximately the same time each day",
    "sideEffects": "Headache, hot flushes, nausea, amenorrhoea, modest reduction in bone mineral density with long-term unmonitored use",
    "contraindications": "Active or previous VTE/ATE, known osteoporosis, sex-hormone-dependent tumours (breast/endometrial cancer), severe hepatic impairment",
    "interactions": "Oral P-gp inhibitors (erythromycin, clarithromycin; administer at least 6 hours apart), combined P-gp and strong CYP3A4 inducers",
    "monitoring": "Baseline blood pressure, liver function tests, bone mineral density (DEXA) after 1 year of continuous therapy"
   },
   {
    "drug": "Goserelin (with add-back Tibolone)",
    "dose": "3.6 mg subcutaneous implant every 28 days for 3 to 6 months pre-operatively PLUS Tibolone 2.5 mg orally daily to prevent hypo-oestrogenic bone loss and hot flushes",
    "sideEffects": "Hot flushes, night sweats, vaginal atrophy, mood changes, loss of bone mineral density",
    "contraindications": "Pregnancy, undiagnosed abnormal vaginal bleeding, hypersensitivity to GnRH analogues",
    "interactions": "Minimal; concurrent add-back therapy mitigates vasomotor and skeletal adverse effects",
    "monitoring": "Fibroid volume shrinkage assessment at 3 months; pre-operative surgical review"
   },
   {
    "drug": "Ferric carboxymaltose (IV Iron)",
    "dose": "1000 mg IV infusion diluted in 100–250 mL 0.9% sodium chloride infused over 15 minutes (or 500 mg if body weight 35–50 kg / Hb calculation)",
    "sideEffects": "Transient hypophosphataemia, headache, dizziness, nausea, injection site discoloration if extravasation occurs, rare hypersensitivity",
    "contraindications": "First trimester of pregnancy, acute severe infection, severe hepatic dysfunction, known iron overload (haemochromatosis)",
    "interactions": "Oral iron should not be taken within 5 days after IV iron",
    "monitoring": "Observe for 30 minutes post-infusion; re-check FBE and serum ferritin at 4–6 weeks"
   }
  ],
  "complications": [
   "Severe chronic iron deficiency anaemia requiring hospitalisation and blood transfusion",
   "Fibroid degeneration (hyaline, myxoid, cystic, and painful red degeneration in pregnancy)",
   "Torsion of pedunculated subserosal fibroid causing acute ischaemic necrosis and acute surgical abdomen",
   "Urinary tract obstruction: ureteric compression leading to hydroureter, hydronephrosis, and obstructive renal dysfunction",
   "Reproductive complications: subfertility, early recurrent pregnancy loss, foetal malpresentation (breech), placental abruption, obstructed labour, and post-partum haemorrhage",
   "Urinary retention from cervical/lower uterine segment fibroid impaction",
   "Uterine leiomyosarcoma (exceedingly rare malignant counterpart [<1 in 1000], arises de novo rather than from malignant transformation of benign fibroids)"
  ],
  "referral": [
   "Urgent Emergency Department: acute severe pelvic haemorrhage with symptomatic anaemia or shock, acute red degeneration with unmanageable pain, or suspected fibroid torsion",
   "General Gynaecologist: symptomatic fibroids causing refractory HMB, iron deficiency anaemia failing oral/medical therapy, fibroids >12-week size, or women desiring surgical discussion (myomectomy vs hysterectomy)",
   "Subspecialist Fertility Gynaecologist / CREI: women with cavity-distorting submucosal fibroids (FIGO 0–2) or intramural fibroids >4 cm actively attempting pregnancy",
   "Interventional Radiologist: women seeking non-surgical uterine preservation through Uterine Artery Embolisation (UAE)",
   "Gynaecologic Oncologist: rapidly enlarging uterine mass in postmenopausal women, or MRI findings suggestive of leiomyosarcoma"
  ],
  "followUp": [
   "Asymptomatic small-to-moderate fibroids: annual clinical review in general practice without mandatory routine repeat imaging unless new symptoms emerge",
   "Medical therapy follow-up: review at 3 months post-initiation of Tranexamic acid, LNG-IUD, or oral GnRH antagonists to assess bleeding control, side effects, and anaemia resolution",
   "Post-IV iron review: re-check FBE and serum ferritin at 4–6 weeks",
   "Post-operative surgical follow-up: clinical wound and symptom check at 6 weeks post-myomectomy or hysterectomy"
  ],
  "gpDomains": {
   "screening": [
    "Cervical Screening Test (CST): ensure up to date (every 5 years for women aged 25–74)",
    "Routine anaemia screening (FBE/Ferritin) in all women presenting with heavy menstrual bleeding or fatigue",
    "Endometrial cancer risk assessment: prompt endometrial biopsy in women aged ≥45 years with abnormal bleeding patterns"
   ],
   "carePlan": [
    "General Practice Chronic Condition Management Plan (GPCCMP - MBS Item 965) for chronic symptomatic fibroids associated with chronic anaemia, chronic pelvic pain, and multidisciplinary allied health needs",
    "GPCCMP Review (MBS Item 967) every 3 to 6 months to maintain coordinated specialist, imaging, and haematological surveillance",
    "Referral to an Accredited Practising Dietitian for nutritional iron optimisation"
   ],
   "immunisation": [
    "Ensure National Immunisation Program schedule is current (Influenza, COVID-19 boosters, dTpa)",
    "Confirm Rubella and Varicella immunity in women of reproductive age considering future pregnancy post-myomectomy"
   ]
  },
  "patientEducation": [
   "Reassure the patient clearly: 'Uterine fibroids are benign, non-cancerous muscular growths in the wall of the womb. They are extraordinarily common and do not turn into cancer.'",
   "Explain that fibroids are fueled by normal female hormones (oestrogen and progesterone), which is why they naturally shrink after menopause.",
   "Clarify that the choice of treatment depends entirely on your symptoms, your childbearing plans, and the size and location of the fibroids—asymptomatic fibroids often need no treatment at all.",
   "Explain how medical options work: Tranexamic acid reduces heavy bleeding by half during period days without altering hormones; a hormonal IUD or modern tablets can significantly reduce or stop bleeding.",
   "Advise on red flags: attend the emergency department if you experience overwhelming bleeding (soaking multiple pads per hour with dizziness), or sudden, agonizing pelvic pain."
  ],
  "consultScript": "Your ultrasound scan confirms that you have uterine fibroids—benign, non-cancerous smooth muscle knots in the wall of your uterus. Fibroids are very common, affecting up to 70% of women, and the most important thing to know is that they are entirely benign and do not turn into cancer. In your case, because you have an intramural fibroid pressing on the lining of the womb, it explains why your periods have become so heavy, why you've been passing clots, and why your blood tests showed low iron. We have very effective ways to manage this together. Our first priority is to stop the heavy bleeding and rebuild your iron levels. We can start you on a non-hormonal tablet called tranexamic acid, which you only take during your heaviest bleeding days to cut the bleeding volume by about half, alongside an anti-inflammatory tablet. We will also arrange an intravenous iron infusion so you can get your energy back quickly. If you want a longer-term solution to lighten your periods without surgery, options like the Mirena IUD or modern once-daily tablets are very effective. If symptoms persist or if you prefer a procedural solution, we can refer you to a gynaecologist to discuss minimally invasive options like myomectomy to remove the fibroid, or a procedure called uterine artery embolisation to shrink it.",
  "references": [
   "ACSQHC: Heavy Menstrual Bleeding Clinical Care Standard (Australian Commission on Safety and Quality in Health Care, 2024 update)",
   "RANZCOG: Heavy Menstrual Bleeding and Uterine Fibroids (College Statement and Guidelines)",
   "Therapeutic Guidelines (eTG): Sexual and Reproductive Health — Heavy Menstrual Bleeding and Fibroids (2024)",
   "Australian Medicines Handbook (AMH) 2024–2025: Gynaecological and Hormonal Modulators",
   "FIGO PALM-COEIN classification system for abnormal uterine bleeding (Munro et al., Int J Gynaecol Obstet)",
   "RACGP Red Book (Guidelines for preventive activities in general practice, 10th edition): Iron deficiency and anaemia",
   "Clinical Practice Guideline on Uterine Artery Embolization for Fibroids (Cardiovascular and Interventional Radiological Society of Europe - CIRSE)"
  ],
  "examNumbers": [
   {
    "sign": "Bimanual palpation: enlarged, firm, mobile, lobulated/knobby uterus",
    "sn": "Sn 67%",
    "sp": "Sp 89%",
    "lr": "LR+ 6.1"
   },
   {
    "sign": "Transvaginal ultrasound: detection of uterine leiomyomas",
    "sn": "Sn 95%",
    "sp": "Sp 94%",
    "lr": "LR+ 15.8"
   },
   {
    "sign": "Saline infusion sonohysterography (SIS): detection of cavity-distorting submucosal fibroids",
    "sn": "Sn 98%",
    "sp": "Sp 96%",
    "lr": "LR+ 24.5"
   },
   {
    "sign": "Pelvic MRI: differentiation of leiomyoma from adenomyosis",
    "sn": "Sn 94%",
    "sp": "Sp 97%",
    "lr": "LR+ 31.3"
   },
   {
    "sign": "Conjunctival pallor: clinical sign for severe anaemia (Hb <90 g/L)",
    "sn": "Sn 53%",
    "sp": "Sp 91%",
    "lr": "LR+ 5.9"
   }
  ]
 },
 "mc": {
  "definition": "Benign monoclonal neoplasms arising from myometrial smooth muscle myocytes and composed of abundant extracellular matrix, hormonally responsive to oestrogen and progesterone.",
  "incidence": "Approximately 12.8 cases per 1000 woman-years; lifetime cumulative incidence exceeds 70% in Caucasian females and 80% in women of African descent.",
  "prevalence": "Present in 20% to 40% of women during active reproductive years, rising to over 70% on histological examination of post-hysterectomy specimens.",
  "age": "Peak clinical detection between ages 35 and 50 years; clinical symptoms regress following physiological menopause.",
  "sex": "Exclusively female.",
  "riskFactors": [
   "Early menarche (<10 years of age)",
   "Nulliparity (pregnancy and parity exert a protective effect)",
   "African ancestry (3-fold increased incidence, earlier age of onset, and larger tumours)",
   "First-degree family history of uterine leiomyomas",
   "Elevated body mass index (BMI) and obesity (increased peripheral aromatisation of androgens to oestrogens)",
   "Hypertension and metabolic syndrome",
   "Dietary factors: high intake of red meat and alcohol; protective effect from green vegetables and citrus fruits"
  ],
  "classification": [
   {
    "name": "FIGO PALM-COEIN Classification for Uterine Leiomyomas",
    "items": [
     "Submucosal Type 0: Pedunculated intracavitary, entirely within the endometrial cavity",
     "Submucosal Type 1: Submucosal with <50% intramural extension",
     "Submucosal Type 2: Submucosal with ≥50% intramural extension",
     "Other Type 3: 100% intramural, contacts endometrium but does not distort cavity",
     "Other Type 4: Intramural, entirely within the myometrium, no contact with endometrium or serosa",
     "Other Type 5: Subserosal with ≥50% intramural extension",
     "Other Type 6: Subserosal with <50% intramural extension",
     "Other Type 7: Subserosal pedunculated",
     "Other Type 8: Other non-myometrial locations (cervical, broad ligament, parasitic)"
    ]
   }
  ]
 },
 "questions": [
  {
   "q": "A 42-year-old G2P2 woman presents with a 9-month history of heavy, prolonged menstrual bleeding with passage of large blood clots, forcing her to change pads hourly on her heaviest days. She feels chronically exhausted. Examination reveals marked conjunctival pallor and a non-tender, firm, irregular uterus enlarged to 14 weeks gestational size. Full blood examination shows Hb 82 g/L, MCV 68 fL, and serum ferritin 8 mcg/L. Transvaginal ultrasound demonstrates an anteverted uterus with a solitary 5.2 cm FIGO Type 4 intramural fibroid in the posterior corpus that does not distort the endometrial cavity. Endometrial thickness is 6 mm and regular. She desires uterine preservation and effective relief from heavy bleeding, but has completed her family. According to current Australian clinical standards (ACSQHC and RANZCOG), what is the most appropriate initial management package?",
   "options": [
    "Immediate total abdominal hysterectomy and bilateral salpingo-oophorectomy",
    "Commence oral Tranexamic acid 1 g TDS during heavy menses, insert a 52 mg Levonorgestrel-releasing IUD (Mirena), and arrange an intravenous ferric carboxymaltose infusion",
    "Oral iron tablets once daily with expectant management and repeat ultrasound in 12 months",
    "Immediate emergency laparoscopic myomectomy",
    "High-dose combined oral contraceptive pills taken continuously without iron replacement"
   ],
   "answer": "Commence oral Tranexamic acid 1 g TDS during heavy menses, insert a 52 mg Levonorgestrel-releasing IUD (Mirena), and arrange an intravenous ferric carboxymaltose infusion",
   "explanation": "In accordance with the ACSQHC Heavy Menstrual Bleeding Clinical Care Standard, first-line medical management for heavy menstrual bleeding caused by intramural fibroids that do not distort the uterine cavity (FIGO 3–5) includes the 52 mg LNG-IUD (Mirena) and oral Tranexamic acid. Because she has severe symptomatic microcytic iron deficiency anaemia (Hb 82 g/L, ferritin 8 mcg/L), intravenous iron (ferric carboxymaltose) is indicated for rapid, reliable replenishment of iron stores. Hysterectomy and myomectomy are invasive surgical interventions reserved for patients who fail or decline first-line medical therapy."
  },
  {
   "q": "A 29-year-old woman undergoing investigation for primary subfertility and recurrent early pregnancy loss undergoes a saline infusion sonohysterography (SIS). The study reveals a solitary 2.8 cm intracavitary lesion that is entirely pedunculated within the uterine cavity with no intramural extension. What is the FIGO classification of this fibroid, and what is the optimal surgical intervention to restore fertility?",
   "options": [
    "FIGO Type 4; Open abdominal myomectomy",
    "FIGO Type 0; Hysteroscopic myomectomy",
    "FIGO Type 2; Laparoscopic subtotal hysterectomy",
    "FIGO Type 7; Uterine artery embolisation",
    "FIGO Type 5; Endometrial ablation"
   ],
   "answer": "FIGO Type 0; Hysteroscopic myomectomy",
   "explanation": "According to the FIGO classification, a submucosal fibroid that is entirely pedunculated within the uterine cavity without intramural extension is designated as FIGO Type 0. Cavity-distorting submucosal fibroids impair endometrial receptivity, sperm transport, and embryo implantation. The definitive, fertility-preserving, minimally invasive procedure of choice is transcervical hysteroscopic myomectomy (resectoscopy). Uterine artery embolisation and endometrial ablation are contraindicated in women desiring future pregnancy."
  },
  {
   "q": "A 32-year-old primigravida at 18 weeks gestation presents to the emergency department with acute onset of severe, localized right lower abdominal pain, low-grade fever (37.9°C), and mild nausea. Abdominal examination reveals focal tenderness and guarding directly over an 8 cm subserosal uterine fibroid previously documented on her 12-week scan. Blood tests show mild leukocytosis (WCC 13.5 × 10^9/L) and a normal urinalysis. Foetal heart rate is reassuring at 145 bpm. What is the most likely diagnosis and the recommended management?",
   "options": [
    "Uterine leiomyosarcoma; immediate emergency exploratory laparotomy and tumour debulking",
    "Red (haemorrhagic) degeneration of the fibroid; supportive care with bed rest, generous hydration, and scheduled paracetamol/opioid analgesia",
    "Acute appendicitis; urgent open appendectomy",
    "Chorioamnionitis; immediate intravenous ampicillin and induction of labour",
    "Fibroid torsion; immediate open myomectomy under general anaesthesia"
   ],
   "answer": "Red (haemorrhagic) degeneration of the fibroid; supportive care with bed rest, generous hydration, and scheduled paracetamol/opioid analgesia",
   "explanation": "Red (haemorrhagic) degeneration is a well-recognized complication of uterine fibroids during pregnancy, typically occurring during the second trimester when rapid hormonal growth outpaces the vascular blood supply, leading to acute ischaemic necrosis and venous thrombosis within the tumour. It presents with focal pain, tenderness over the fibroid, low-grade fever, and mild leukocytosis. Management is conservative and supportive: bed rest, IV hydration, and adequate analgesia (paracetamol, short-term opioids). Surgery is avoided during pregnancy due to catastrophic bleeding risks and high risk of miscarriage or preterm labour."
  }
 ]
}
```





### Full Clinical Monograph Sheet: C2219 — Uterine Leiomyomas (Fibroids)

```json
{
 "n": 2219,
 "title": "Uterine Leiomyomas (Fibroids)",
 "system": "Gynaecology & Breast",
 "sub": "Benign Uterine Conditions",
 "short": {
  "summary": "Uterine leiomyomas (fibroids, myomas) are benign smooth muscle tumours of the myometrium, characterized by excessive extracellular matrix deposition and variable cellularity. Classified according to the FIGO PALM-COEIN subclassification (Types 0–8), they represent the leading indication for hysterectomy in Australia. Symptoms correlate directly with anatomical location, manifesting as heavy menstrual bleeding, bulk/pressure effects on bladder and rectum, and fertility impairment. Management is tailored to symptom severity, fertility goals, and anatomical mapping, spanning tranexamic acid, oral GnRH receptor antagonists (relugolix), levonorgestrel-IUD, uterine artery embolisation, hysteroscopic/laparoscopic myomectomy, and hysterectomy.",
  "keyFeatures": [
   "Benign monoclonal smooth muscle neoplasms; most prevalent benign solid pelvic tumour in females",
   "Heavy menstrual bleeding (HMB), flooding, and iron deficiency anaemia driven by submucosal (Types 0–2) and transmural intramural (Types 3–4) lesions",
   "Pelvic bulk symptoms: lower abdominal distension, urinary frequency/urgency, hydronephrosis, constipation, and pelvic floor dragging",
   "Reproductive sequelae: cavity distortion, implantation failure, recurrent miscarriage, malpresentation, and post-partum haemorrhage",
   "Characterised on examination by an enlarged, non-tender, firm, lobulated uterus palpable bimanually or abdominally"
  ],
  "redFlags": [
   "Severe acute pelvic haemorrhage with symptomatic hypovolaemia, tachycardia, syncope, or haemoglobin drop <80 g/L",
   "Rapid progressive uterine enlargement in a postmenopausal woman not on hormone replacement therapy (suspicion of uterine leiomyosarcoma)",
   "Acute severe lower abdominal pain with guarding, fever, and leukocytosis (acute red degeneration during pregnancy or torsion of pedunculated subserosal fibroid)",
   "Flank pain, hydronephrosis, or rising serum creatinine from mechanical ureteric compression by large intraligamentary or cervical fibroids",
   "Postmenopausal abnormal uterine bleeding (requires urgent exclusion of endometrial carcinoma or sarcoma)"
  ],
  "diagnosis": [
   "High-resolution Transvaginal Ultrasound (TVUS) + Transabdominal Ultrasound: primary diagnostic test to evaluate uterine dimensions, fibroid count, individual diameters, and precise FIGO type",
   "Saline Infusion Sonohysterography (SIS): superior sensitivity for identifying intracavitary submucosal lesions (FIGO 0, 1, 2) and assessing the percentage of intramural extension prior to hysteroscopic surgery",
   "Full Blood Examination (FBE) & Iron Studies (Serum Ferritin): mandatory assessment for microcytic anaemia and iron deficiency in all women with HMB",
   "Pelvic Magnetic Resonance Imaging (MRI): definitive imaging for multiple fibroids (>4), large uteri (>16-week size), differentiation from adenomyosis, and planning uterine artery embolisation (UAE)",
   "Endometrial Biopsy (Pipelle): indicated in women aged ≥45 years, or younger women with risk factors (unopposed oestrogen, obesity, PCOS, tamoxifen), to rule out endometrial hyperplasia or malignancy"
  ],
  "firstLine": [
   "Non-hormonal medical therapy: Tranexamic acid 1–1.5 g orally TDS/QDS during heavy menses PLUS oral NSAIDs (Mefenamic acid 500 mg TDS or Naproxen 500 mg BD)",
   "Hormonal suppression: 52 mg Levonorgestrel-releasing intrauterine system (LNG-IUD / Mirena) for cavity-preserving intramural/subserosal fibroids without major intracavitary distortion",
   "Oral GnRH receptor antagonist with add-back therapy: Relugolix 40 mg + Estradiol 1 mg + Norethisterone acetate 0.5 mg (Ryeqo) once daily for moderate-to-severe fibroid symptoms",
   "Iron replacement: oral iron therapy or intravenous ferric carboxymaltose (1000 mg IV) for severe iron deficiency anaemia (Hb <90 g/L or oral intolerance)",
   "Expectant conservative surveillance: routine monitoring for asymptomatic, stable fibroids"
  ],
  "refer": [
   "Urgent Gynaecology / ED transfer: acute severe uterine haemorrhage with hemodynamic compromise, acute torsion of a pedunculated subserosal fibroid, or infected prolapsed myoma",
   "General Gynaecologist: symptomatic fibroids refractory to medical therapy, severe HMB causing recurrent anaemia, fibroids >12-week gestational size, or discussion of surgical options (myomectomy vs hysterectomy)",
   "Interventional Radiologist: consideration of Uterine Artery Embolisation (UAE) for women desiring uterine preservation who have completed childbearing",
   "Reproductive Specialist / CREI Gynaecologist: women with cavity-distorting submucosal fibroids or large intramural fibroids actively attempting conception",
   "Gynaecologic Oncologist: postmenopausal women with a rapidly enlarging pelvic mass or MRI features concerning for uterine sarcoma"
  ]
 },
 "long": {
  "definition": "Benign monoclonal neoplasms arising from the smooth muscle cells (myocytes) of the uterine myometrium, accompanied by extensive collagenous and proteoglycan extracellular matrix deposition. Anatomically categorized by the FIGO PALM-COEIN classification into submucosal (Types 0, 1, 2), intramural (Types 3, 4, 5), subserosal (Types 6, 7), and hybrid/other (Type 8; cervical, intraligamentary, parasitic).",
  "epidemiology": "The most common benign pelvic neoplasm in women, present in >70% of Caucasian women and >80% of women of African descent by age 50. Symptomatic in 25–50% of affected individuals. Represents the single most common indication for hysterectomy in Australia. Prevalence peaks during the perimenopausal transition (ages 40–50), followed by spontaneous post-menopausal involution due to oestrogen and progesterone withdrawal.",
  "causes": [
   "Clonal neoplastic expansion of a single myometrial progenitor stem cell",
   "Somatic mutations in the MED12 gene (identified in ~70% of cases) and HMGA2 rearrangements (chromosomal region 12q14~15)",
   "Oestrogen and progesterone dependence: overexpression of oestrogen receptor alpha (ER-alpha) and progesterone receptors (PR-A, PR-B)",
   "Paracrine growth factor dysregulation: overexpression of transforming growth factor-beta (TGF-beta), vascular endothelial growth factor (VEGF), and basic fibroblast growth factor (bFGF)",
   "Familial predisposition: 2.5- to 3-fold increased risk among first-degree relatives of affected women"
  ],
  "pathophysiology": "Leiomyoma myocytes demonstrate enhanced proliferative signaling in response to cyclical ovarian steroids. Oestrogen promotes cellular hypertrophy and upregulates progesterone receptor expression; progesterone activates downstream proliferative pathways and inhibits apoptosis via BCL-2 upregulation. In submucosal and intramural locations, expanding tumours disrupt the regular architectural contractility of the myometrium, expand the total endometrial surface area, trigger local vascular ectasia and mucosal ulceration, and release angiogenic mediators, producing heavy menstrual bleeding and clotting. When fibroids outgrow their vascular supply (such as during the second trimester of pregnancy or rapid growth), they undergo ischaemic degeneration—most commonly hyaline degeneration, myxoid change, cystic necrosis, or painful red (haemorrhagic) degeneration.",
  "history": [
   "Bleeding Characteristics: How many days does your period last? Do you experience flooding through outer garments or pass large blood clots (>3 cm)? How frequently do you need to change sanitary products during peak flow?",
   "Anaemia Symptoms: Do you suffer from persistent exhaustion, shortness of breath on exertion, lightheadedness, or palpitations?",
   "Pelvic Bulk & Pressure: Do you experience a continuous feeling of fullness, heaviness, or dragging in your lower abdomen? Have you noticed an increasing waistline or visible lower abdominal swelling?",
   "Urinary Symptoms: Are you experiencing increased daytime frequency, waking multiple times at night to urinate (nocturia), or having difficulty completely emptying your bladder?",
   "Bowel Symptoms: Do you suffer from chronic constipation, hard stools, or painful defecation (tenesmus)?",
   "Pain & Dyspareunia: Do you have severe menstrual cramping (dysmenorrhoea), chronic non-cyclical pelvic pain, or deep pain during sexual intercourse?",
   "Reproductive & Fertility History: Have you been actively attempting conception without success, or have you experienced miscarriages?",
   "Menopausal & Medication Review: What is your current age? Are you using hormonal contraception, HRT, or iron supplements?",
   "Red Flag Screening: Have you had sudden, agonizing pelvic pain or fevers (degeneration/torsion)? In postmenopausal women: is the uterus continuing to grow?"
  ],
  "examination": [
   "General appearance: assess for conjunctival, mucosal, and palmar crease pallor indicating significant iron deficiency anaemia; resting tachycardia",
   "Abdominal palpation: inspect for lower abdominal asymmetry; palpate the suprapubic and umbilical regions for a firm, mobile, lobulated or irregular mass arising from the pelvis (measured in centimetres or gestational week equivalents, e.g., 12-week or 16-week size); confirm absence of ascites",
   "Speculum examination (with informed consent): inspect the ectocervix and os; assess for a prolapsing submucosal fibroid polyp through the external os ('myoma in statu nascendi') with surface ulceration or active bleeding",
   "Bimanual pelvic examination: determine uterine size, mobility, surface contour (smooth vs bosselated/knobby), and tenderness (typical leiomyomas are firm, mobile, and non-tender unless undergoing acute red degeneration or torsion); palpate adnexa to confirm they are distinct from subserosal fibroid masses"
  ],
  "investigations": [
   {
    "test": "Transvaginal & Transabdominal Pelvic Ultrasound (TVUS)",
    "finding": "First-line imaging. Displays well-circumscribed, hypoechoic, round or oval myometrial masses with characteristic posterior acoustic shadowing and peripheral Doppler blood flow. Quantifies total uterine volume, number, size, and FIGO location (submucosal, intramural, subserosal).",
    "sn": "Sn 92–96%",
    "sp": "Sp 93–98%",
    "lr": "LR+ 15.3"
   },
   {
    "test": "Saline Infusion Sonohysterography (SIS)",
    "finding": "Instillation of sterile saline into the endometrial cavity during TVUS. Accurately maps intracavitary submucosal fibroids, classifying them into FIGO Type 0 (100% intracavitary), Type 1 (<50% intramural), and Type 2 (≥50% intramural), crucial for determining hysteroscopic resectability.",
    "sn": "Sn 96–100%",
    "sp": "Sp 95–98%",
    "lr": "LR+ 20.0"
   },
   {
    "test": "Full Blood Examination (FBE)",
    "finding": "Assesses microcytic hypochromic anaemia secondary to chronic heavy menstrual blood loss (Hb, MCV, haematocrit)."
   },
   {
    "test": "Iron Studies & Serum Ferritin",
    "finding": "Quantifies iron deficiency (serum ferritin <30 mcg/L, transferrin saturation <20%) to guide oral vs intravenous iron therapy."
   },
   {
    "test": "Pelvic Magnetic Resonance Imaging (MRI)",
    "finding": "Gold-standard mapping modality for multiple myomas, large uteri (>16-week size), pre-procedure evaluation for Uterine Artery Embolisation (UAE), and distinguishing leiomyomas from adenomyosis. Invaluable for identifying features of uterine leiomyosarcoma (irregular borders, central necrosis, high T2 signal, restricted diffusion).",
    "sn": "Sn 98%",
    "sp": "Sp 96%",
    "lr": "LR+ 24.5"
   },
   {
    "test": "Renal Tract Ultrasound & Serum Creatinine",
    "finding": "Indicated in large fibroids (>16–20 week gestational size) or retroperitoneal/cervical fibroids to exclude obstructive hydroureter and hydronephrosis."
   },
   {
    "test": "Endometrial Biopsy (Pipelle / Hysteroscopic Biopsy)",
    "finding": "Mandatory in women aged ≥45 years with abnormal uterine bleeding, or younger women with obesity, chronic anovulation, or PCOS, to exclude concurrent endometrial hyperplasia or adenocarcinoma."
   }
  ],
  "differentials": [
   "Adenomyosis (asymmetrically/globularly enlarged tender uterus with myometrial cysts and fan-shaped acoustic shadowing)",
   "Endometrial Polyp (echogenic intracavitary lesion with a single feeding vascular stalk on colour Doppler)",
   "Uterine Leiomyosarcoma (rare aggressive malignancy [<0.5%]; rapid enlargement, heterogeneous mass, postmenopausal bleeding)",
   "Pregnancy / Ectopic Pregnancy (enlarged soft uterus, positive beta-hCG)",
   "Ovarian / Adnexal Neoplasm (e.g., solid ovarian fibroma/thecoma mimicking a pedunculated subserosal fibroid)",
   "Endometrial Carcinoma (irregular heterogeneous endometrial thickening with invasive myometrial disruption in peri/postmenopausal women)",
   "Pelvic Inflammatory Disease / Tubo-Ovarian Abscess (bilateral adnexal tenderness, purulent discharge, systemic inflammatory signs)"
  ],
  "management": {
   "immediate": [
    "Assess hemodynamic stability (BP, pulse, oxygen saturation); secure large-bore IV access in acute massive menstrual flooding",
    "Administer high-dose oral or IV Tranexamic acid (1000 mg IV over 10 minutes) for acute heavy bleeding episodes",
    "Provide oral NSAID analgesia (Naproxen or Mefenamic acid) for pain and bleeding reduction",
    "In acute red degeneration (common in pregnancy): bed rest, generous hydration, scheduled paracetamol, oral/parenteral opioids (avoiding NSAIDs in late 3rd trimester pregnancy), and close foetal/maternal monitoring"
   ],
   "nonDrug": [
    "Reassurance for asymptomatic fibroids: explain that small or moderate fibroids without symptoms do not require medication or surgery",
    "Dietary iron optimisation and patient education regarding iron-rich nutrition and absorption cofactors (vitamin C)",
    "Pelvic floor physiotherapy for coexisting pelvic floor dysfunction or bladder urgency"
   ],
   "homeCare": [
    "Menstrual diary tracking bleeding days, pad/tampon counts, and flooding episodes (pictorial blood loss assessment chart - PBAC)",
    "Adherence to scheduled oral iron or post-IV iron monitoring",
    "Clear instructions on emergency presentations (soaking ≥2 pads/hour for >2 hours, dizziness, acute severe abdominal pain)"
   ],
   "procedures": [
    "Hysteroscopic Myomectomy: definitive minimally invasive trans-cervical resection of cavity-distorting submucosal fibroids (FIGO Types 0 and 1, select Type 2 <3–4 cm), preserving fertility and resolving HMB",
    "Laparoscopic or Open Abdominal Myomectomy: surgical enucleation and reconstruction of intramural/subserosal fibroids for women desiring uterine preservation or future pregnancy",
    "Uterine Artery Embolisation (UAE): fluoroscopically guided bilateral catheterisation and particle embolisation (PVA/microspheres) of uterine arteries by an Interventional Radiologist, causing selective ischaemic infarction and shrinkage (~50–60% volume reduction) of fibroids; suitable for women seeking uterine preservation who have completed childbearing",
    "Endometrial Ablation (e.g., thermal balloon or radiofrequency): suitable for intractable HMB in women with completed childbearing and small fibroids (<3 cm) without major cavity distortion",
    "Total or Subtotal Hysterectomy (Laparoscopic, Vaginal, or Abdominal): definitive, curative surgical treatment for symptomatic fibroids in women who have completed childbearing, eliminating bleeding and recurrence risk"
   ]
  },
  "drugs": [
   {
    "drug": "Tranexamic acid",
    "dose": "1000–1500 mg orally three to four times daily (maximum 4000 mg/day) commenced at the onset of heavy menstrual bleeding for up to 4–5 days per cycle",
    "sideEffects": "Nausea, vomiting, diarrhoea, dyspepsia, headache",
    "contraindications": "Active thromboembolic disease (DVT, PE), history of arterial thrombosis, subarachnoid haemorrhage, severe renal impairment",
    "interactions": "Combined hormonal contraceptives (theoretical increased thrombotic risk, though widely used together in practice under specialist advice)",
    "monitoring": "Assessment of blood loss reduction (typically reduces menstrual volume by 40–50%)"
   },
   {
    "drug": "Mefenamic acid",
    "dose": "500 mg orally three times daily with meals during bleeding days",
    "sideEffects": "Epigastric discomfort, dyspepsia, nausea, diarrhoea, fluid retention",
    "contraindications": "Active peptic ulceration, gastrointestinal bleeding, severe renal/hepatic impairment, aspirin-exacerbated respiratory disease",
    "interactions": "Anticoagulants, antiplatelets, SSRIs, lithium, methotrexate",
    "monitoring": "Symptom control, gastrointestinal tolerance"
   },
   {
    "drug": "Levonorgestrel intrauterine system (LNG-IUD 52 mg / Mirena)",
    "dose": "One 52 mg device releasing 20 mcg/day initially, licensed for up to 8 years for heavy menstrual bleeding and contraception",
    "sideEffects": "Initial irregular spotting for 3–6 months, amenorrhoea (60–80%), transient functional ovarian cysts, breast tenderness",
    "contraindications": "Significant submucosal fibroid distorting the endometrial cavity (high expulsion rate, risk of malposition), active pelvic infection, unexplained vaginal bleeding",
    "interactions": "Minimal systemic interactions",
    "monitoring": "Post-insertion ultrasound to confirm fundal positioning if cavity irregularity was noted; thread check at 6 weeks"
   },
   {
    "drug": "Relugolix + Estradiol + Norethisterone acetate (Ryeqo)",
    "dose": "One tablet orally once daily (Relugolix 40 mg, Estradiol 1 mg, Norethisterone acetate 0.5 mg) continuously at approximately the same time each day",
    "sideEffects": "Headache, hot flushes, nausea, amenorrhoea, modest reduction in bone mineral density with long-term unmonitored use",
    "contraindications": "Active or previous VTE/ATE, known osteoporosis, sex-hormone-dependent tumours (breast/endometrial cancer), severe hepatic impairment",
    "interactions": "Oral P-gp inhibitors (erythromycin, clarithromycin; administer at least 6 hours apart), combined P-gp and strong CYP3A4 inducers",
    "monitoring": "Baseline blood pressure, liver function tests, bone mineral density (DEXA) after 1 year of continuous therapy"
   },
   {
    "drug": "Goserelin (with add-back Tibolone)",
    "dose": "3.6 mg subcutaneous implant every 28 days for 3 to 6 months pre-operatively PLUS Tibolone 2.5 mg orally daily to prevent hypo-oestrogenic bone loss and hot flushes",
    "sideEffects": "Hot flushes, night sweats, vaginal atrophy, mood changes, loss of bone mineral density",
    "contraindications": "Pregnancy, undiagnosed abnormal vaginal bleeding, hypersensitivity to GnRH analogues",
    "interactions": "Minimal; concurrent add-back therapy mitigates vasomotor and skeletal adverse effects",
    "monitoring": "Fibroid volume shrinkage assessment at 3 months; pre-operative surgical review"
   },
   {
    "drug": "Ferric carboxymaltose (IV Iron)",
    "dose": "1000 mg IV infusion diluted in 100–250 mL 0.9% sodium chloride infused over 15 minutes (or 500 mg if body weight 35–50 kg / Hb calculation)",
    "sideEffects": "Transient hypophosphataemia, headache, dizziness, nausea, injection site discoloration if extravasation occurs, rare hypersensitivity",
    "contraindications": "First trimester of pregnancy, acute severe infection, severe hepatic dysfunction, known iron overload (haemochromatosis)",
    "interactions": "Oral iron should not be taken within 5 days after IV iron",
    "monitoring": "Observe for 30 minutes post-infusion; re-check FBE and serum ferritin at 4–6 weeks"
   }
  ],
  "complications": [
   "Severe chronic iron deficiency anaemia requiring hospitalisation and blood transfusion",
   "Fibroid degeneration (hyaline, myxoid, cystic, and painful red degeneration in pregnancy)",
   "Torsion of pedunculated subserosal fibroid causing acute ischaemic necrosis and acute surgical abdomen",
   "Urinary tract obstruction: ureteric compression leading to hydroureter, hydronephrosis, and obstructive renal dysfunction",
   "Reproductive complications: subfertility, early recurrent pregnancy loss, foetal malpresentation (breech), placental abruption, obstructed labour, and post-partum haemorrhage",
   "Urinary retention from cervical/lower uterine segment fibroid impaction",
   "Uterine leiomyosarcoma (exceedingly rare malignant counterpart [<1 in 1000], arises de novo rather than from malignant transformation of benign fibroids)"
  ],
  "referral": [
   "Urgent Emergency Department: acute severe pelvic haemorrhage with symptomatic anaemia or shock, acute red degeneration with unmanageable pain, or suspected fibroid torsion",
   "General Gynaecologist: symptomatic fibroids causing refractory HMB, iron deficiency anaemia failing oral/medical therapy, fibroids >12-week size, or women desiring surgical discussion (myomectomy vs hysterectomy)",
   "Subspecialist Fertility Gynaecologist / CREI: women with cavity-distorting submucosal fibroids (FIGO 0–2) or intramural fibroids >4 cm actively attempting pregnancy",
   "Interventional Radiologist: women seeking non-surgical uterine preservation through Uterine Artery Embolisation (UAE)",
   "Gynaecologic Oncologist: rapidly enlarging uterine mass in postmenopausal women, or MRI findings suggestive of leiomyosarcoma"
  ],
  "followUp": [
   "Asymptomatic small-to-moderate fibroids: annual clinical review in general practice without mandatory routine repeat imaging unless new symptoms emerge",
   "Medical therapy follow-up: review at 3 months post-initiation of Tranexamic acid, LNG-IUD, or oral GnRH antagonists to assess bleeding control, side effects, and anaemia resolution",
   "Post-IV iron review: re-check FBE and serum ferritin at 4–6 weeks",
   "Post-operative surgical follow-up: clinical wound and symptom check at 6 weeks post-myomectomy or hysterectomy"
  ],
  "gpDomains": {
   "screening": [
    "Cervical Screening Test (CST): ensure up to date (every 5 years for women aged 25–74)",
    "Routine anaemia screening (FBE/Ferritin) in all women presenting with heavy menstrual bleeding or fatigue",
    "Endometrial cancer risk assessment: prompt endometrial biopsy in women aged ≥45 years with abnormal bleeding patterns"
   ],
   "carePlan": [
    "General Practice Chronic Condition Management Plan (GPCCMP - MBS Item 965) for chronic symptomatic fibroids associated with chronic anaemia, chronic pelvic pain, and multidisciplinary allied health needs",
    "GPCCMP Review (MBS Item 967) every 3 to 6 months to maintain coordinated specialist, imaging, and haematological surveillance",
    "Referral to an Accredited Practising Dietitian for nutritional iron optimisation"
   ],
   "immunisation": [
    "Ensure National Immunisation Program schedule is current (Influenza, COVID-19 boosters, dTpa)",
    "Confirm Rubella and Varicella immunity in women of reproductive age considering future pregnancy post-myomectomy"
   ]
  },
  "patientEducation": [
   "Reassure the patient clearly: 'Uterine fibroids are benign, non-cancerous muscular growths in the wall of the womb. They are extraordinarily common and do not turn into cancer.'",
   "Explain that fibroids are fueled by normal female hormones (oestrogen and progesterone), which is why they naturally shrink after menopause.",
   "Clarify that the choice of treatment depends entirely on your symptoms, your childbearing plans, and the size and location of the fibroids—asymptomatic fibroids often need no treatment at all.",
   "Explain how medical options work: Tranexamic acid reduces heavy bleeding by half during period days without altering hormones; a hormonal IUD or modern tablets can significantly reduce or stop bleeding.",
   "Advise on red flags: attend the emergency department if you experience overwhelming bleeding (soaking multiple pads per hour with dizziness), or sudden, agonizing pelvic pain."
  ],
  "consultScript": "Your ultrasound scan confirms that you have uterine fibroids (leiomyomas)—benign, non-cancerous knots of smooth muscle in the wall of your uterus. These are very common and do not turn into cancer. In your situation, because an intramural fibroid is pressing directly on the inner lining of your womb, it explains why your periods have been so heavy, why you've noticed blood clots, and why your recent tests showed low iron. We have very effective, safe ways to manage this together. Our immediate priority is to control the heavy bleeding and replenish your iron levels. We can start you on tranexamic acid, an oral tablet you take only during your heaviest period days to cut the bleeding volume by about half, alongside an anti-inflammatory medication. We can also arrange an intravenous iron infusion so you can regain your energy quickly. For long-term control, options like the Mirena IUD or newer daily tablets can substantially lighten or stop the bleeding. If medical options don't give you complete relief, or if you prefer a procedural solution, we can refer you to a gynaecologist to discuss minimally invasive options like myomectomy to remove the fibroid, or a procedure called uterine artery embolisation to shrink it.",
  "references": [
   "ACSQHC: Heavy Menstrual Bleeding Clinical Care Standard (Australian Commission on Safety and Quality in Health Care, 2024 update)",
   "RANZCOG: Heavy Menstrual Bleeding and Uterine Fibroids (College Statement and Guidelines)",
   "Therapeutic Guidelines (eTG): Sexual and Reproductive Health — Heavy Menstrual Bleeding and Fibroids (2024)",
   "Australian Medicines Handbook (AMH) 2024–2025: Gynaecological and Hormonal Modulators",
   "FIGO PALM-COEIN classification system for abnormal uterine bleeding (Munro et al., Int J Gynaecol Obstet)",
   "RACGP Red Book (Guidelines for preventive activities in general practice, 10th edition): Iron deficiency and anaemia",
   "CIRSE Guidelines: Uterine Artery Embolization for Fibroids"
  ],
  "examNumbers": [
   {
    "sign": "Bimanual palpation: enlarged, firm, mobile, lobulated/knobby uterus",
    "sn": "Sn 67%",
    "sp": "Sp 89%",
    "lr": "LR+ 6.1"
   },
   {
    "sign": "Transvaginal ultrasound: detection of uterine leiomyomas",
    "sn": "Sn 95%",
    "sp": "Sp 94%",
    "lr": "LR+ 15.8"
   },
   {
    "sign": "Saline infusion sonohysterography (SIS): detection of cavity-distorting submucosal fibroids",
    "sn": "Sn 98%",
    "sp": "Sp 96%",
    "lr": "LR+ 24.5"
   },
   {
    "sign": "Pelvic MRI: differentiation of leiomyoma from adenomyosis",
    "sn": "Sn 94%",
    "sp": "Sp 97%",
    "lr": "LR+ 31.3"
   },
   {
    "sign": "Conjunctival pallor: clinical sign for severe anaemia (Hb <90 g/L)",
    "sn": "Sn 53%",
    "sp": "Sp 91%",
    "lr": "LR+ 5.9"
   }
  ]
 },
 "mc": {
  "definition": "Benign monoclonal neoplasms arising from myometrial smooth muscle myocytes and composed of abundant extracellular matrix, hormonally responsive to oestrogen and progesterone.",
  "incidence": "Approximately 12.8 cases per 1000 woman-years; lifetime cumulative incidence exceeds 70% in Caucasian females and 80% in women of African descent.",
  "prevalence": "Present in 20% to 40% of women during active reproductive years, rising to over 70% on histological examination of post-hysterectomy specimens.",
  "age": "Peak clinical detection between ages 35 and 50 years; clinical symptoms regress following physiological menopause.",
  "sex": "Exclusively female.",
  "riskFactors": [
   "Early menarche (<10 years of age)",
   "Nulliparity (pregnancy and parity exert a protective effect)",
   "African ancestry (3-fold increased incidence, earlier age of onset, and larger tumours)",
   "First-degree family history of uterine leiomyomas",
   "Elevated body mass index (BMI) and obesity (increased peripheral aromatisation of androgens to oestrogens)",
   "Hypertension and metabolic syndrome",
   "Dietary factors: high intake of red meat and alcohol; protective effect from green vegetables and citrus fruits"
  ],
  "classification": [
   {
    "name": "FIGO PALM-COEIN Classification for Uterine Leiomyomas",
    "items": [
     "Submucosal Type 0: Pedunculated intracavitary, entirely within the endometrial cavity",
     "Submucosal Type 1: Submucosal with <50% intramural extension",
     "Submucosal Type 2: Submucosal with ≥50% intramural extension",
     "Other Type 3: 100% intramural, contacts endometrium but does not distort cavity",
     "Other Type 4: Intramural, entirely within the myometrium, no contact with endometrium or serosa",
     "Other Type 5: Subserosal with ≥50% intramural extension",
     "Other Type 6: Subserosal with <50% intramural extension",
     "Other Type 7: Subserosal pedunculated",
     "Other Type 8: Other non-myometrial locations (cervical, broad ligament, parasitic)"
    ]
   }
  ]
 },
 "questions": [
  {
   "q": "A 43-year-old woman with known uterine fibroids presents with worsening menorrhagia and fatigue. Pelvic ultrasound shows a 6 cm FIGO Type 4 intramural fibroid in the fundus. She does not desire future pregnancy and prefers medical management before considering surgery. Blood tests reveal Hb 86 g/L and ferritin 6 mcg/L. According to the ACSQHC Heavy Menstrual Bleeding Clinical Care Standard, which medical treatment offers the most effective reduction in menstrual blood loss while preserving the uterus?",
   "options": [
    "Combined oral contraceptive pills taken cyclically with 7 sugar pill days",
    "Levonorgestrel 52 mg intrauterine system (Mirena) combined with oral Tranexamic acid and parenteral iron replacement",
    "Oral iron monotherapy with annual repeat ultrasound",
    "Immediate emergency abdominal hysterectomy",
    "Oral cyclical progesterone on days 15 to 26 of the menstrual cycle"
   ],
   "answer": "Levonorgestrel 52 mg intrauterine system (Mirena) combined with oral Tranexamic acid and parenteral iron replacement",
   "explanation": "The 52 mg LNG-IUD (Mirena) is endorsed by the ACSQHC and RANZCOG as the most effective first-line medical therapy for heavy menstrual bleeding in women with non-cavity distorting intramural fibroids (FIGO 3–5), reducing menstrual blood loss by over 80–90% by 12 months. Concomitant tranexamic acid during acute bleeding days and parenteral iron replacement for severe microcytic anaemia provide rapid symptom control and haematological recovery."
  },
  {
   "q": "A 35-year-old woman presents with secondary subfertility. Saline infusion sonohysterography (SIS) demonstrates a solitary 3.2 cm intracavitary fibroid that is over 50% intramural (FIGO Type 2). What is the primary clinical significance of this fibroid regarding her reproductive outcomes?",
   "options": [
    "FIGO Type 2 submucosal fibroids have no impact on implantation and should be observed",
    "Submucosal fibroids distort the endometrial cavity, significantly reducing embryo implantation rates and increasing early miscarriage risks",
    "Submucosal fibroids carry a >15% risk of malignant transformation into leiomyosarcoma",
    "Intracavitary fibroids cause irreversible tubal damage requiring immediate IVF",
    "FIGO Type 2 fibroids can be completely resected in a single outpatient office hysteroscopy without pre-treatment"
   ],
   "answer": "Submucosal fibroids distort the endometrial cavity, significantly reducing embryo implantation rates and increasing early miscarriage risks",
   "explanation": "Cavity-distorting submucosal fibroids (FIGO Types 0, 1, and 2) interfere directly with endometrial receptivity, disrupt sperm migration, and impair blastocyst implantation, doubling the risk of early pregnancy loss. Surgical resection (hysteroscopic myomectomy, often staged for Type 2) significantly improves clinical pregnancy and live birth rates in subfertile women."
  },
  {
   "q": "Which medication is an orally administered gonadotropin-releasing hormone (GnRH) receptor antagonist formulated with add-back oestradiol and norethisterone acetate, approved in Australia for the once-daily medical management of moderate-to-severe symptoms of uterine fibroids?",
   "options": [
    "Dienogest",
    "Relugolix + Estradiol + Norethisterone acetate (Ryeqo)",
    "Ulipristal acetate",
    "Danazol",
    "Medroxyprogesterone acetate"
   ],
   "answer": "Relugolix + Estradiol + Norethisterone acetate (Ryeqo)",
   "explanation": "Relugolix combined with estradiol and norethisterone acetate (Ryeqo) is an oral once-daily GnRH receptor antagonist approved in Australia for treating moderate-to-severe symptoms of uterine fibroids in adult women of reproductive age. The oral antagonist rapidly suppresses pituitary LH and FSH release to suppress fibroid bleeding and volume, while the low-dose hormone add-back therapy prevents oestrogen-deficiency bone loss and hot flushes."
  }
 ]
}
```