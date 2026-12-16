import cardiovascular_examination_clinical_guide from "@/assets/exam-plates/cardiovascular-examination-clinical-guide.png.asset.json";
import peripheral_nervous_system_examination_guide from "@/assets/exam-plates/peripheral-nervous-system-examination-guide.png.asset.json";
import respiratory_examination_findings_infographic from "@/assets/exam-plates/respiratory-examination-findings-infographic.png.asset.json";
import chest_and_respiratory_examination_guide from "@/assets/exam-plates/chest-and-respiratory-examination-guide.png.asset.json";
import lymphatic_system_examination_infographic from "@/assets/exam-plates/lymphatic-system-examination-infographic.webp.asset.json";
import anterior_segment_eye_exam_guide from "@/assets/exam-plates/anterior-segment-eye-exam-guide.webp.asset.json";
import breast_examination_clinical_approach_infographic from "@/assets/exam-plates/breast-examination-clinical-approach-infographic.webp.asset.json";
import cervical_spine_examination_clinical_guide from "@/assets/exam-plates/cervical-spine-examination-clinical-guide.webp.asset.json";
import clinical_facial_features_reference_chart from "@/assets/exam-plates/clinical-facial-features-reference-chart.webp.asset.json";
import cns_examination_clinical_reference_poster from "@/assets/exam-plates/cns-examination-clinical-reference-poster.webp.asset.json";
import comprehensive_abdominal_examination_infographic from "@/assets/exam-plates/comprehensive-abdominal-examination-infographic.webp.asset.json";
import ankle_exam_key_tests from "@/assets/clinical-plates/08_Clinical_Examination_and_Signs/ankle-examination-key-tests-and-positive-findings.webp.asset.json";
import apophysitis_sites from "@/assets/clinical-plates/08_Clinical_Examination_and_Signs/apophysitis-typical-sites-and-key-points.webp.asset.json";
import comprehensive_ankle_examination_clinical_infographic from "@/assets/exam-plates/comprehensive-ankle-examination-clinical-infographic.webp.asset.json";
import comprehensive_facial_and_ocular_signs_atlas from "@/assets/exam-plates/comprehensive-facial-and-ocular-signs-atlas.webp.asset.json";
import comprehensive_foot_examination_clinical_guide from "@/assets/exam-plates/comprehensive-foot-examination-clinical-guide.webp.asset.json";
import comprehensive_shoulder_examination_infographic from "@/assets/exam-plates/comprehensive-shoulder-examination-infographic.webp.asset.json";
import elbow_examination_key_findings_and_management from "@/assets/exam-plates/elbow-examination-key-findings-and-management.webp.asset.json";
import ent_examination_normal_and_positive_findings from "@/assets/exam-plates/ent-examination-normal-and-positive-findings.webp.asset.json";
import general_vision_tests from "@/assets/uploaded-teaching/general-vision-tests.webp.asset.json";
import eye_examination_positive_findings_guide from "@/assets/exam-plates/eye-examination-positive-findings-guide.webp.asset.json";
import fundoscopy_and_iop_positive_findings_guide from "@/assets/exam-plates/fundoscopy-and-iop-positive-findings-guide.webp.asset.json";
import general_appearance_positive_findings from "@/assets/exam-plates/general-appearance-positive-findings.webp.asset.json";
import head_face_and_neck_examination_guide from "@/assets/exam-plates/head-face-and-neck-examination-guide.webp.asset.json";
import head_scalp_and_face_examination_findings from "@/assets/exam-plates/head-scalp-and-face-examination-findings.webp.asset.json";
import hip_examination_clinical_cheat_sheet from "@/assets/exam-plates/hip-examination-clinical-cheat-sheet.webp.asset.json";
import hip_examination_clinical_infographic from "@/assets/exam-plates/hip-examination-clinical-infographic.webp.asset.json";
import knee_examination_clinical_approach_infographic from "@/assets/exam-plates/knee-examination-clinical-approach-infographic.webp.asset.json";
import lumbosacral_spine_examination_clinical_guide from "@/assets/exam-plates/lumbosacral-spine-examination-clinical-guide.webp.asset.json";
import mouth_throat_and_neck_examination_guide from "@/assets/exam-plates/mouth-throat-and-neck-examination-guide.webp.asset.json";
import obstetric_examination_clinical_infographic from "@/assets/exam-plates/obstetric-examination-clinical-infographic.webp.asset.json";
import paediatric_examination_clinical_guide_infographic from "@/assets/exam-plates/paediatric-examination-clinical-guide-infographic.webp.asset.json";
import paediatric_examination_key_clinical_signs from "@/assets/exam-plates/paediatric-examination-key-clinical-signs.webp.asset.json";
import peripheral_nervous_system_examination_guide_1 from "@/assets/exam-plates/peripheral-nervous-system-examination-guide-1.webp.asset.json";
import peripheral_nervous_system_examination_guide_2 from "@/assets/exam-plates/peripheral-nervous-system-examination-guide-2.webp.asset.json";
import peripheral_vascular_examination_guide from "@/assets/exam-plates/peripheral-vascular-examination-guide.webp.asset.json";
import psychiatric_examination_mental_state_examination_guide from "@/assets/exam-plates/psychiatric-examination-mental-state-examination-guide.webp.asset.json";
import special_senses_examination_guide from "@/assets/exam-plates/special-senses-examination-guide.webp.asset.json";
import thoracic_spine_examination_clinical_guide from "@/assets/exam-plates/thoracic-spine-examination-clinical-guide.webp.asset.json";
import various_facies_in_disease_syndromes from "@/assets/exam-plates/various-facies-in-disease-syndromes.webp.asset.json";
import visual_function_assessment_guide from "@/assets/exam-plates/visual-function-assessment-guide.webp.asset.json";
import wrist_and_hand_examination_clinical_infographic from "@/assets/exam-plates/wrist-and-hand-examination-clinical-infographic.webp.asset.json";
import type { Poster } from "./index";

/** Examination picture plates (owner-supplied teaching images), keyed by system poster. */
type Plate = { src: string; caption: string };
const pl = (a: { url: string }, caption: string): Plate => ({ src: a.url, caption });

export const PLATES: Record<string, Plate[]> = {
  cvs: [pl(cardiovascular_examination_clinical_guide, "Cardiovascular examination – clinical guide"), pl(peripheral_vascular_examination_guide, "Peripheral vascular examination – pulses, ischaemia and venous signs")],
  resp: [pl(respiratory_examination_findings_infographic, "Respiratory examination – findings"), pl(chest_and_respiratory_examination_guide, "Chest and respiratory examination guide")],
  abdo: [pl(comprehensive_abdominal_examination_infographic, "Abdominal examination – inspection to special tests")],
  ent: [pl(ent_examination_normal_and_positive_findings, "Ear, nose and throat – normal vs positive findings"), pl(mouth_throat_and_neck_examination_guide, "Mouth, throat and neck examination"), pl(special_senses_examination_guide, "Special senses – hearing, smell and taste")],
  neuro: [pl(cns_examination_clinical_reference_poster, "Central nervous system examination – cranial nerves, cerebellum, higher function")],
  pns: [pl(peripheral_nervous_system_examination_guide, "Peripheral nervous system examination guide"), pl(peripheral_nervous_system_examination_guide_1, "Peripheral nervous system – tone, power, reflexes"), pl(peripheral_nervous_system_examination_guide_2, "Peripheral nervous system – sensation, coordination, gait")],
  eye: [pl(general_vision_tests, "General vision tests – acuity, fields and core eye assessment"), pl(visual_function_assessment_guide, "Visual function – acuity, fields, colour, pupils"), pl(anterior_segment_eye_exam_guide, "Anterior segment – lids, conjunctiva, cornea, iris"), pl(eye_examination_positive_findings_guide, "Eye examination – positive findings"), pl(fundoscopy_and_iop_positive_findings_guide, "Fundoscopy and intraocular pressure – positive findings"), pl(special_senses_examination_guide, "Special senses overview")],
  face: [pl(general_appearance_positive_findings, "General appearance – positive findings"), pl(head_scalp_and_face_examination_findings, "Head, scalp and face findings"), pl(head_face_and_neck_examination_guide, "Head, face and neck examination"), pl(comprehensive_facial_and_ocular_signs_atlas, "Facial and ocular signs atlas"), pl(various_facies_in_disease_syndromes, "Facies in disease and syndromes"), pl(clinical_facial_features_reference_chart, "Clinical facial features reference")],
  breast: [pl(breast_examination_clinical_approach_infographic, "Breast examination – clinical approach")],
  paeds: [pl(paediatric_examination_clinical_guide_infographic, "Paediatric examination – approach by age"), pl(paediatric_examination_key_clinical_signs, "Paediatric examination – key clinical signs")],
  obs: [pl(obstetric_examination_clinical_infographic, "Obstetric examination – fundal height, lie, presentation")],
  mse: [pl(psychiatric_examination_mental_state_examination_guide, "Mental state examination guide")],
  foot: [pl(comprehensive_foot_examination_clinical_guide, "Foot examination incl. diabetic foot")],
  lymph: [pl(lymphatic_system_examination_infographic, "Lymphatic system – node groups and examination")],
  msk: [pl(cervical_spine_examination_clinical_guide, "Cervical spine"), pl(thoracic_spine_examination_clinical_guide, "Thoracic spine"), pl(lumbosacral_spine_examination_clinical_guide, "Lumbosacral spine"), pl(comprehensive_shoulder_examination_infographic, "Shoulder"), pl(elbow_examination_key_findings_and_management, "Elbow"), pl(wrist_and_hand_examination_clinical_infographic, "Wrist and hand"), pl(hip_examination_clinical_infographic, "Hip"), pl(hip_examination_clinical_cheat_sheet, "Hip – cheat sheet"), pl(knee_examination_clinical_approach_infographic, "Knee"), pl(comprehensive_ankle_examination_clinical_infographic, "Ankle"), pl(ankle_exam_key_tests, "Ankle – key tests and positive findings"), pl(apophysitis_sites, "Apophysitis – typical sites")],
};

const H = (h: string, icon: string, items: string[]) => ({ h, icon, items });
const F = (f: string, icon: string, sig: string, lr?: string) => (lr ? { f, icon, sig, lr } : { f, icon, sig });

export const EXTRA_POSTERS: Record<string, Poster> = {
  ent: {
    title: "Ear, Nose, Throat, Mouth & Neck", icon: "👂",
    history: [H("Presenting symptoms", "👂", ["Otalgia, discharge, hearing loss, tinnitus, vertigo (SOCRATES)", "Nasal obstruction, rhinorrhoea, epistaxis, anosmia", "Sore throat, dysphagia, odynophagia, hoarseness >3 weeks", "Neck lump – duration, growth, pain"]), H("Associated & risk", "🚬", ["Fever, weight loss, night sweats", "Smoking, alcohol, HPV, betel nut", "Noise exposure, ototoxic drugs (aminoglycosides, loop diuretics, cisplatin)"])],
    exam: [H("Ears", "👂", ["Pinna, mastoid, otoscopy (TM colour, light reflex, perforation)", "Whisper test; Rinne and Weber at 512 Hz"]), H("Nose", "👃", ["External deformity, septum, turbinates, polyps", "Little's area for bleeding point"]), H("Mouth & throat", "👄", ["Tonsils, uvula position, ulcers, leukoplakia, dentition", "Floor of mouth bimanual palpation"]), H("Neck", "🔵", ["Lymph node levels I–VI from behind", "Thyroid – swallow, tongue protrusion (thyroglossal cyst)"])],
    findings: [F("Bulging red TM", "🔴", "Acute otitis media"), F("Conductive loss: Rinne negative, Weber to affected ear", "🎵", "Wax, effusion, otosclerosis, perforation"), F("Sensorineural loss: Weber to good ear", "🎵", "Sudden SNHL – same-day ENT; asymmetric – MRI for vestibular schwannoma"), F("Uvula deviation + trismus", "⚠️", "Peritonsillar abscess (quinsy)"), F("Hard fixed neck node >1.5 cm", "🔵", "Malignancy until excluded – FNA/ultrasound"), F("Persistent leukoplakia/erythroplakia", "⬜", "Oral premalignancy – biopsy")],
    presentations: [{ t: "Ear pain", q: "ear" }, { t: "Hearing loss", q: "hearing" }, { t: "Sore throat", q: "throat" }, { t: "Neck lump", q: "neck lump" }, { t: "Epistaxis", q: "epistaxis" }],
    ddx: ["Otitis externa/media, effusion, cholesteatoma", "Rhinosinusitis, allergic rhinitis, polyps", "Tonsillitis, quinsy, glandular fever", "Head and neck cancer", "Thyroid nodule, branchial/thyroglossal cyst"],
    tests: ["Audiometry, tympanometry", "Throat swab (Strep A where indicated)", "Neck ultrasound ± FNA", "Nasendoscopy (ENT)"],
    redFlags: ["Sudden sensorineural hearing loss", "Stridor, drooling, trismus", "Unilateral nasal obstruction with bleeding", "Hoarseness >3 weeks in a smoker", "Facial nerve palsy with ear disease"],
  },
  neuro: {
    title: "Nervous System (Central & Peripheral)", icon: "🧠",
    history: [H("Presenting symptoms", "🧠", ["Headache (SOCRATES), seizures, blackouts", "Weakness, numbness, tingling – distribution, onset", "Speech, vision, gait, memory changes"]), H("Onset pattern", "⏱️", ["Sudden (vascular), subacute (inflammatory/infective), progressive (degenerative/tumour)"]), H("Risk & social", "🚗", ["Vascular risk factors, alcohol, B12/diabetes", "Driving and work safety"])],
    exam: [H("Higher function & speech", "🗣️", ["Orientation, cognition screen, dysphasia vs dysarthria"]), H("Cranial nerves", "👁️", ["II–XII incl. fields, pupils, fundi, facial weakness pattern"]), H("Upper and lower limbs", "💪", ["Inspection, tone, power (MRC 0–5), reflexes, plantars", "Sensation by dermatome and modality"]), H("Coordination & gait", "🚶", ["Finger–nose, heel–shin, dysdiadochokinesis", "Romberg, tandem gait"])],
    findings: [F("UMN signs: spasticity, hyperreflexia, upgoing plantar", "⬆️", "Brain or spinal cord lesion"), F("LMN signs: wasting, fasciculation, areflexia", "⬇️", "Root, plexus, nerve or anterior horn cell"), F("Forehead-sparing facial weakness", "😐", "UMN (stroke); forehead involved = Bell palsy"), F("Glove-and-stocking sensory loss", "🧦", "Peripheral neuropathy – diabetes, B12, alcohol"), F("Positive Romberg", "🧍", "Sensory ataxia (dorsal column)"), F("Cerebellar signs (DANISH)", "🎯", "Stroke, alcohol, MS, drugs (phenytoin)")],
    presentations: [{ t: "Headache", q: "headache" }, { t: "Weakness", q: "weak" }, { t: "Numbness", q: "numb" }, { t: "Seizure", q: "seiz" }, { t: "Dizziness", q: "dizz" }],
    ddx: ["Stroke/TIA", "Migraine, tension-type headache", "Epilepsy, syncope", "MS, Parkinson disease, MND", "Neuropathy, radiculopathy, myelopathy", "Space-occupying lesion"],
    tests: ["BSL, FBC, UEC, B12, TFT, HbA1c", "CT/MRI brain or spine", "Nerve conduction studies, EEG (specialist)"],
    redFlags: ["Sudden focal deficit – stroke: 000", "Thunderclap headache", "Cauda equina symptoms", "Rapidly ascending weakness (Guillain–Barré)", "Papilloedema"],
  },
  eye: {
    title: "Eye & Vision", icon: "👁️",
    history: [H("Presenting symptoms", "👁️", ["Red eye, pain, photophobia, discharge", "Visual loss – sudden/gradual, one/both eyes", "Floaters, flashes, curtain, diplopia"]), H("Background", "📋", ["Contact lenses, trauma, chemicals, welding", "Diabetes, hypertension, autoimmune disease, steroids"])],
    exam: [H("Visual function", "🔤", ["Acuity with pinhole, fields to confrontation, colour (Ishihara)"]), H("Pupils & movements", "⚫", ["RAPD (swinging torch), eye movements, nystagmus"]), H("Anterior segment", "🔦", ["Lids, conjunctiva, cornea with fluorescein, anterior chamber"]), H("Fundus", "🔭", ["Red reflex, disc, cup–disc ratio, vessels, macula"])],
    findings: [F("Ciliary flush + small irregular pupil", "🔴", "Anterior uveitis – same-day ophthalmology"), F("Fixed mid-dilated pupil, hazy cornea, high IOP", "⚠️", "Acute angle-closure glaucoma – emergency"), F("Dendritic ulcer on fluorescein", "🌿", "Herpes simplex keratitis – no topical steroid"), F("RAPD", "⚫", "Optic nerve or extensive retinal disease"), F("Cherry-red spot, pale retina", "🍒", "Central retinal artery occlusion"), F("Blot haemorrhages, exudates", "🩸", "Diabetic retinopathy – grade and refer")],
    presentations: [{ t: "Red eye", q: "red eye" }, { t: "Visual loss", q: "vision" }, { t: "Eye pain", q: "eye pain" }],
    ddx: ["Conjunctivitis, keratitis, uveitis, scleritis", "Glaucoma (open/closed angle)", "Retinal detachment, vascular occlusion", "Cataract, macular degeneration", "Giant cell arteritis, optic neuritis"],
    tests: ["Fluorescein, IOP", "ESR/CRP (GCA)", "Optometry/OCT, urgent ophthalmology"],
    redFlags: ["Sudden visual loss", "Painful red eye with reduced acuity", "Chemical injury – irrigate now", "Penetrating injury", "Jaw claudication + visual symptoms (GCA)"],
  },
  face: {
    title: "General Appearance, Head & Face", icon: "🧑",
    history: [H("Observations to ask about", "🪞", ["Change in facial appearance (old photos)", "Weight, hair, skin, voice changes", "Family history of syndromes"])],
    exam: [H("General inspection", "🧍", ["Well/unwell, distress, body habitus, hydration, gait"]), H("Head & scalp", "💇", ["Hair loss pattern, scalp lesions, skull shape"]), H("Face", "🧑", ["Symmetry, facies, skin colour, rashes, eyes and mouth"]), H("Neck", "🔵", ["Lymph nodes, thyroid, JVP"])],
    findings: [F("Moon face, plethora, supraclavicular fat", "🌕", "Cushing syndrome / exogenous steroids"), F("Coarse features, large jaw and hands", "🗿", "Acromegaly"), F("Exophthalmos, lid lag", "👀", "Graves disease"), F("Mask-like expressionless face", "😶", "Parkinson disease"), F("Malar (butterfly) rash sparing nasolabial folds", "🦋", "Systemic lupus erythematosus"), F("Unilateral facial droop", "😐", "Stroke or Bell palsy"), F("Myxoedematous facies, loss of outer eyebrows", "🧊", "Hypothyroidism")],
    presentations: [{ t: "Facial swelling", q: "facial" }, { t: "Hair loss", q: "hair" }, { t: "Fatigue", q: "fatigue" }],
    ddx: ["Endocrine disease (thyroid, Cushing, acromegaly)", "Neurological (stroke, Parkinson, myopathy)", "Connective tissue disease", "Genetic syndromes (Down, Turner, fetal alcohol spectrum disorder)"],
    tests: ["TFT, cortisol studies, IGF-1 where indicated", "ANA, ENA", "Genetic testing (paediatric/genetics referral)"],
    redFlags: ["Acute facial droop – stroke", "Rapidly enlarging facial or neck mass", "Angioedema with airway compromise"],
  },
  breast: {
    title: "Breast", icon: "🎀",
    history: [H("Presenting symptoms", "🎀", ["Lump, pain, nipple discharge (blood?), skin change", "Relation to menstrual cycle"]), H("Risk", "🧬", ["Family history (BRCA, iPrevent risk tool), prior breast disease", "HRT, age, BreastScreen history (50–74 two-yearly)"])],
    exam: [H("Consent & chaperone", "🤝", ["Explain, offer chaperone, private space"]), H("Inspection", "👁️", ["Arms down, hands on hips, arms raised – dimpling, nipple change"]), H("Palpation", "✋", ["All quadrants and axillary tail, nipple, axillary and supraclavicular nodes"])],
    findings: [F("Hard, irregular, fixed lump", "⚠️", "Carcinoma until excluded – triple test"), F("Smooth, mobile, rubbery lump (young)", "🟢", "Fibroadenoma – still triple test"), F("Peau d'orange, skin tethering", "🍊", "Locally advanced or inflammatory carcinoma"), F("Single-duct bloody discharge", "🩸", "Intraductal papilloma or carcinoma"), F("Eczematous nipple not settling", "🔴", "Paget disease of the nipple")],
    presentations: [{ t: "Breast lump", q: "breast" }],
    ddx: ["Fibroadenoma, cyst, fibrocystic change", "Mastitis, abscess", "Breast cancer", "Duct ectasia, papilloma"],
    tests: ["Triple test: clinical exam, imaging (mammogram ± ultrasound), core biopsy"],
    redFlags: ["Any new discrete lump over 35 years", "Skin or nipple changes", "Bloody discharge", "Axillary mass"],
  },
  paeds: {
    title: "Children (Paediatric Examination)", icon: "🧸",
    history: [H("Presenting history", "🧸", ["Symptoms from parent and child, feeding, wet nappies, activity", "Fever pattern, sick contacts"]), H("Background", "📒", ["Pregnancy, birth, neonatal history", "Growth and development milestones", "Immunisation (Blue Book / AIR)", "Family and social; safety concerns"])],
    exam: [H("Observe first", "👀", ["Colour, tone, alertness, work of breathing, play"]), H("Vital signs", "🌡️", ["Age-specific HR and RR, capillary refill, temperature, weight centile"]), H("Opportunistic order", "🔄", ["Quiet exams first (heart, lungs), ears and throat last"])],
    findings: [F("Non-blanching rash with fever", "🔴", "Meningococcal disease – IV/IM antibiotics and 000"), F("Tracheal tug, recession, grunting", "🫁", "Respiratory distress"), F("Sunken fontanelle, dry mucosa, CRT >2 s", "💧", "Dehydration"), F("Bulging fontanelle", "⚠️", "Raised intracranial pressure / meningitis"), F("Weight falling across centiles", "📉", "Faltering growth"), F("Absent red reflex", "⚫", "Cataract or retinoblastoma – urgent referral")],
    presentations: [{ t: "Fever in a child", q: "fever" }, { t: "Rash", q: "rash" }, { t: "Cough", q: "cough" }],
    ddx: ["Viral illness, bronchiolitis, croup", "UTI, otitis media, pneumonia", "Sepsis, meningitis", "Non-accidental injury"],
    tests: ["Urine (clean catch) in febrile infant", "BSL, FBC, CRP, cultures when unwell"],
    redFlags: ["Infant under 3 months with fever ≥38 °C", "Lethargy, poor feeding, mottled skin", "Non-blanching rash", "Injury inconsistent with history or development"],
  },
  obs: {
    title: "Pregnancy (Obstetric Examination)", icon: "🤰",
    history: [H("Pregnancy details", "📅", ["LMP, EDD, gravidity and parity, dating scan", "Fetal movements, bleeding, fluid loss, pain"]), H("Risk", "⚠️", ["BP history, diabetes, previous caesarean, mental health (EPDS)", "Family violence screening alone with the woman"])],
    exam: [H("General", "🧍", ["BP, urinalysis (protein), weight, oedema"]), H("Abdomen", "🤰", ["Symphysis–fundal height (cm ≈ weeks after 24 weeks)", "Leopold manoeuvres: lie, presentation, engagement (fifths palpable)", "Fetal heart rate with Doppler (normal 110–160 bpm)"])],
    findings: [F("SFH >2 cm smaller than dates", "📏", "Growth restriction, oligohydramnios – ultrasound"), F("SFH >2 cm larger than dates", "📏", "Macrosomia, polyhydramnios, twins, dating error"), F("BP ≥140/90 + proteinuria after 20 weeks", "🩺", "Pre-eclampsia"), F("Non-cephalic presentation at 36 weeks", "🔄", "Discuss external cephalic version"), F("Tender, hard uterus with bleeding", "🩸", "Placental abruption – emergency")],
    presentations: [{ t: "Bleeding in pregnancy", q: "pregnan" }],
    ddx: ["Pre-eclampsia", "Placenta praevia, abruption", "Preterm labour", "Gestational diabetes"],
    tests: ["Ultrasound for growth and liquor", "FBC, UEC, LFT, urate, urine protein:creatinine ratio", "CTG (birthing unit)"],
    redFlags: ["Reduced fetal movements", "Antepartum haemorrhage", "Severe headache, visual change, RUQ pain", "Ruptured membranes before 37 weeks"],
  },
  mse: {
    title: "Mental State Examination", icon: "🧩",
    history: [H("Psychiatric history", "🗣️", ["Presenting concerns in the person's words", "Past episodes, treatments, admissions", "Substance use, forensic history, supports"]), H("Risk assessment", "⚠️", ["Suicidal thoughts, plans, intent, means, protective factors", "Harm to others, vulnerability, child safety"])],
    exam: [H("Appearance & behaviour", "🧍", ["Self-care, eye contact, agitation, rapport"]), H("Speech, mood & affect", "🗣️", ["Rate, volume; reported mood; observed affect and congruence"]), H("Thought & perception", "💭", ["Form, content (delusions, suicidal ideation), hallucinations"]), H("Cognition, insight & judgement", "🧠", ["Orientation, attention, memory; understanding of illness; decision-making capacity"])],
    findings: [F("Pressured speech, flight of ideas", "⚡", "Mania/hypomania"), F("Psychomotor slowing, flat affect, hopelessness", "🌧️", "Major depression – assess suicide risk"), F("Fixed false beliefs, hallucinations", "👂", "Psychosis"), F("Fluctuating attention, disorientation", "🌀", "Delirium – find the medical cause")],
    presentations: [{ t: "Low mood", q: "mood" }, { t: "Anxiety", q: "anxi" }, { t: "Confusion", q: "confus" }],
    ddx: ["Depression, bipolar disorder", "Anxiety disorders", "Psychosis, schizophrenia", "Delirium, dementia", "Substance-induced disorders"],
    tests: ["Organic screen when indicated: FBC, UEC, TFT, BSL, B12, drug screen", "Validated tools (K10, PHQ-9, EPDS)"],
    redFlags: ["Suicidal intent or plan", "Command hallucinations", "Delirium", "Lacks capacity and at serious risk – Mental Health Act pathway"],
  },
  foot: {
    title: "Foot (incl. Diabetic Foot)", icon: "🦶",
    history: [H("Symptoms", "🦶", ["Pain (SOCRATES), numbness, ulcers, swelling", "Claudication or rest pain, footwear"]), H("Risk", "🩺", ["Diabetes duration and control, smoking, previous ulcer or amputation"])],
    exam: [H("Inspection", "👁️", ["Skin, nails, callus, deformity, between toes"]), H("Vascular", "💓", ["Dorsalis pedis and posterior tibial pulses, capillary refill, ABI/TBI"]), H("Neurological", "🪶", ["10 g monofilament, vibration (128 Hz), ankle reflex"])],
    findings: [F("Loss of protective sensation", "🪶", "Neuropathy – high risk, podiatry and education"), F("Absent pulses, pale cool foot", "❄️", "Peripheral arterial disease – vascular assessment"), F("Neuropathic ulcer under metatarsal head", "🕳️", "Offload, debride, high-risk foot service"), F("Hot, swollen, red foot with intact skin", "🔥", "Active Charcot foot – immobilise, urgent referral"), F("Probe-to-bone positive", "🦴", "Osteomyelitis likely")],
    presentations: [{ t: "Foot pain", q: "foot" }],
    ddx: ["Diabetic neuropathy, ulcer", "PAD", "Plantar fasciitis, gout", "Charcot neuroarthropathy", "Cellulitis, osteomyelitis"],
    tests: ["HbA1c, FBC, CRP", "X-ray ± MRI", "Arterial Doppler"],
    redFlags: ["Spreading infection or gangrene", "Acute limb ischaemia", "Suspected active Charcot foot"],
  },
  lymph: {
    title: "Lymphatic System", icon: "🔵",
    history: [H("Presenting symptoms", "🔵", ["Lump – site, duration, size change, pain, tenderness", "B symptoms: fever, drenching night sweats, weight loss >10% in 6 months", "Itch, alcohol-induced node pain"]), H("Exposures", "🐈", ["Recent infection, cat scratch, travel, TB contacts", "Sexual history and BBV risk (HIV, syphilis)", "Medicines (phenytoin, allopurinol)"])],
    exam: [H("Head & neck", "🧑", ["Submental, submandibular, pre/post-auricular, occipital, cervical chains, supraclavicular"]), H("Axillae & groins", "✋", ["Five axillary groups; inguinal horizontal and vertical chains"]), H("Each node", "📏", ["Size, consistency, tenderness, mobility/fixation, matting, overlying skin"]), H("Look elsewhere", "🔍", ["Liver and spleen, drainage area for a primary, skin and throat"])],
    findings: [F("Tender, mobile, soft node with infection", "🟢", "Reactive lymphadenitis – review in 2–4 weeks"), F("Hard, fixed, non-tender node", "⚠️", "Metastatic carcinoma"), F("Rubbery, matted nodes", "🟣", "Lymphoma"), F("Left supraclavicular node (Virchow)", "🔵", "Abdominal or gastric malignancy"), F("Generalised lymphadenopathy + splenomegaly", "🟪", "Lymphoma, leukaemia, EBV, HIV"), F("Node >2 cm or persisting >4–6 weeks", "📏", "Investigate – ultrasound ± biopsy")],
    presentations: [{ t: "Lump in neck", q: "neck lump" }, { t: "Lymphadenopathy", q: "lymph" }, { t: "Night sweats", q: "sweat" }],
    ddx: ["Reactive (viral, bacterial)", "EBV, CMV, toxoplasmosis, HIV, TB, syphilis, cat-scratch disease", "Lymphoma, leukaemia", "Metastatic cancer", "Sarcoidosis, SLE, drug reaction"],
    tests: ["FBC and film, LDH, CRP/ESR", "EBV/CMV serology, HIV, syphilis", "Ultrasound; excision or core biopsy (not FNA alone for lymphoma)", "CXR"],
    redFlags: ["Supraclavicular node at any age", "B symptoms", "Hard fixed or rapidly growing node", "Node with stridor or SVC obstruction"],
  },
  msk: {
    title: "Musculoskeletal (Spine & Joints)", icon: "🦴",
    history: [H("Symptoms", "🦴", ["Pain (SOCRATES), stiffness (morning >30 min suggests inflammatory)", "Swelling, locking, giving way, mechanism of injury"]), H("Function", "🧑‍🔧", ["Work, sport, ADLs, sleep"]), H("Red flags", "⚠️", ["Cancer history, fever, weight loss, trauma, neurological symptoms"])],
    exam: [H("Look, feel, move", "👀", ["Deformity, wasting, swelling; warmth, tenderness; active then passive range"]), H("Special tests", "🧪", ["Spine: SLR, slump; shoulder: Hawkins, empty can; knee: Lachman, McMurray; hip: FABER, FADIR; ankle: Ottawa rules"]), H("Neurovascular", "⚡", ["Myotomes, dermatomes, reflexes, distal pulses"])],
    findings: [F("Positive straight leg raise 30–70°", "🦵", "Lumbar radiculopathy (L5/S1)"), F("Painful arc 60–120°", "💪", "Subacromial pain / rotator cuff"), F("Positive Lachman", "🦵", "ACL tear", "LR+ ~10"), F("Ottawa ankle criteria positive", "🦶", "X-ray indicated"), F("Pain on FADIR", "🔄", "Femoroacetabular impingement / labral pathology"), F("Hot, swollen single joint", "🔥", "Septic arthritis until excluded – aspirate")],
    presentations: [{ t: "Back pain", q: "back pain" }, { t: "Neck pain", q: "neck pain" }, { t: "Shoulder pain", q: "shoulder" }, { t: "Knee pain", q: "knee" }, { t: "Hip pain", q: "hip" }],
    ddx: ["Mechanical back/neck pain", "Radiculopathy, spinal stenosis", "Rotator cuff disease, adhesive capsulitis", "Osteoarthritis, inflammatory arthritis, gout", "Ligament and meniscal injury", "Fracture, malignancy, infection"],
    tests: ["X-ray (targeted)", "CRP/ESR, urate, RF/anti-CCP where indicated", "Ultrasound/MRI when it changes management"],
    redFlags: ["Cauda equina syndrome", "Suspected septic arthritis", "Night pain with cancer history or weight loss", "Progressive neurological deficit"],
  },
};
