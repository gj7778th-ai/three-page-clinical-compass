import { MORE_DRUGS } from "./allDrugs";
/** Standard GP treatment library (adult, Australian TG/AMH-style first-line). Static — no AI credits. Always check current TG/AMH. */
export type Tx = { tx: string; proc?: string; home?: string; refer?: string; all?: string | undefined };
type Entry = [RegExp, Tx];

// Priority emergency rules: before broader disease matches, without generic drug-list attachment.
// Australian Stroke Clinical Care Standard: https://www.safetyandquality.gov.au/clinical-care-standards/stroke
// ASCIA: https://allergy.org.au/hp/anaphylaxis/acute-management-guidelines/
// Sepsis: https://www.safetyandquality.gov.au/clinical-care-standards/sepsis
// Pregnancy: https://www.safercare.vic.gov.au/best-practice-improvement/clinical-guidance/maternity/hypertension-in-pregnancy
// AKI: https://www.health.qld.gov.au/cpc/kidney-medicinenephrology/acute-decline-in-kidney-function
// Spine: https://aci.health.nsw.gov.au/networks/eci/clinical/tools/orthopaedic-and-musculoskeletal/acute-low-back-pain
// Torsion: https://www.rch.org.au/clinicalguide/guideline_index/Acute_Scrotal_Pain_or_Swelling/
// https://www.healthdirect.gov.au/conditions/female-health/ovarian-torsion
// Heatstroke: https://www.healthdirect.gov.au/healthy-living/weather-and-environment/heatstroke
// CRAO: https://doi.org/10.1161/STR.0000000000000366
const PRIORITY_TX: Entry[] = [
  [/heat[ -]?stroke/i, { tx: "Medical emergency: start rapid active cooling immediately, assess ABCDE and monitor; antipyretics do not treat heatstroke", refer: "Call 000; continue cooling during emergency transfer arrangements" }],
  [/anaphyla/i, { tx: "Give adrenaline IM into lateral thigh immediately (1 mg/mL, 0.01 mg/kg up to 0.5 mg); repeat after 5 min if needed. Assess ABCDE, oxygen and IV fluids as indicated; antihistamines are not first-line", home: "Lay flat; do not stand or walk. If breathing difficult allow sitting with legs extended; left lateral in pregnancy; recovery position if unconscious and breathing", refer: "Call 000; hospital observation at least 4 h after last adrenaline dose, longer if indicated; allergy follow-up and action plan" }],
  [/\bsepsis\b|septic shock/i, { tx: "Activate sepsis pathway; ABCDE, assess organ dysfunction, cultures if no delay. Appropriate antimicrobials within 60 min of recognising infection-related organ dysfunction, sooner in shock; IV fluids with reassessment if indicated", refer: "Urgent hospital transfer; call 000 for unstable or high-risk patients; do not delay for tests" }],
  [/pre[ -]?eclampsia|eclampsia|(?:gestational|pregnancy[ -]induced|postpartum) hypertension|hypertension (?:in|during) pregnancy/i, { tx: "Assess maternal and fetal risk; severe hypertension or eclampsia requires emergency stabilisation, urgent BP treatment and magnesium sulfate when indicated under obstetric protocol. Aspirin prophylaxis is not acute treatment", refer: "Same-day obstetric assessment; call 000 for seizures, severe features or instability" }],
  [/cauda equina|cord compression/i, { tx: "Suspected compressive neurological emergency: document motor, sensory, bladder and bowel findings; do not delay referral for outpatient imaging. Corticosteroids are not routine for disc-related cauda equina syndrome; malignant cord compression requires a specific specialist protocol", proc: "Emergency MRI and spinal surgical assessment", refer: "Immediate emergency department/spinal surgery referral; ambulance if indicated" }],
  [/(?:ovarian|adnexal|adnexa|fallopian tube) torsion|torsion of (?:the )?(?:ovary|adnexa|fallopian tube)/i, { tx: "Suspected ovarian/adnexal torsion: analgesia, nil by mouth pending urgent surgical assessment; normal Doppler flow does not reliably exclude torsion", refer: "Immediate ED and gynaecology assessment; do not delay for outpatient ultrasound" }],
  [/(?:testicular|testis|spermatic cord) torsion|torsion of (?:the )?(?:testicle|testis|spermatic cord)/i, { tx: "Suspected testicular torsion: analgesia and nil by mouth pending emergency surgical review", proc: "Urgent surgical exploration when torsion cannot be excluded; imaging must not delay assessment", refer: "Immediate ED/urology or paediatric surgery transfer" }],
  [/acute kidney injury|\baki\b|acute renal failure/i, { tx: "Assess volume status, urine output, electrolytes, creatinine trend and obstruction; correct cause. Review nephrotoxins and renal dosing; consider temporarily withholding relevant medicines according to haemodynamics and indication. Do not initiate routine CKD therapy during unstable AKI", refer: "Urgent assessment; ED for significant deterioration, hyperkalaemia, oliguria, pulmonary oedema or systemic illness" }],
  [/retinal arter(?:y|ial) occlusion|\b(?:crao|brao)\b|ophthalmic artery occlusion/i, { tx: "Acute retinal arterial ischaemia is a stroke emergency. Record onset; immediate stroke and ophthalmology assessment. Do not delay for ocular massage or other unproven manoeuvres; consider giant cell arteritis in appropriate patients", refer: "Immediate ED/stroke-capable hospital" }],
  [/subarachnoid|intracranial (?:haem|hem)|intracerebral (?:haem|hem)|\b(?:haemorrhagic|hemorrhagic) stroke\b/i, { tx: "Suspected intracranial haemorrhage: ABCDE, urgent neuroimaging, specialist BP and anticoagulant reversal management if indicated; no empirical antiplatelet therapy", refer: "Call 000; emergency stroke/neurosurgical assessment" }],
  [/\btia\b|transient ischaemic attack|transient ischemic attack|amaurosis fugax/i, { tx: "Suspected TIA: urgent stroke pathway assessment, glucose and vascular risk review; antithrombotic choice depends on diagnosis, bleeding risk and local protocol. Treat persistent or recurrent symptoms as acute stroke", refer: "Urgent same-day assessment; call 000 if symptoms persist or recur" }],
  [/\bstroke\b|cerebral infarct/i, { tx: "Suspected acute stroke: ABCDE, check glucose, record last known well, urgent neuroimaging and stroke team assessment. Do not give aspirin for undifferentiated acute stroke before haemorrhage is excluded; reperfusion and subsequent antithrombotics per stroke protocol", refer: "Call 000 immediately" }],
];

// Infection-specific pathways prevent generic UTI, chlamydia, abscess and ear rules
// from supplying incompatible antibiotics. Australian sources checked 15 Dec 2026.
// https://sti.guidelines.org.au/syndromes/pelvic-inflammatory-diseases-pid/
// https://sti.guidelines.org.au/syndromes/epididymo-orchitis/
// https://sti.guidelines.org.au/sexually-transmissible-infections/syphilis/
// https://www.healthdirect.gov.au/conditions/kidney-and-urinary-problems/kidney-infection
// https://australianprescriber.tg.org.au/articles/assessment-and-management-of-lower-urinary-tract-infection-in-adults.html
// https://www.rch.org.au/clinicalguide/guideline_index/Acute_Otitis_Media/
const INFECTION_TX: Entry[] = [
  [/pyelonephritis|kidney infection|upper urinary tract infection|upper uti/i, { tx: "Prompt clinical assessment and urine culture before antibiotics if feasible; start appropriate systemic antibiotics using current local guidance, susceptibility, renal function and pregnancy status. Nitrofurantoin and oral fosfomycin are not treatments for pyelonephritis", refer: "Same-day assessment; hospital for sepsis, suspected obstruction, pregnancy, inability to tolerate oral therapy or significant illness; infected obstruction is an emergency" }],
  [/asymptomatic bacteriuria/i, { tx: "Do not routinely treat bacteriuria without urinary symptoms. Treat in pregnancy and before relevant invasive urological procedures according to culture and specific guidance", refer: "Review pregnancy status and procedural indication; avoid unnecessary antibiotics" }],
  [/prostatitis/i, { tx: "Distinguish acute bacterial, chronic bacterial and chronic pelvic pain syndromes. Acute bacterial: urine culture and prompt systemic treatment guided by susceptibility, severity and local antimicrobial guidance; avoid routine antibiotics for nonbacterial pelvic pain", refer: "Same-day review for acute bacterial prostatitis; ED for sepsis, retention or significant illness; urology if persistent or complicated" }],
  [/pelvic inflammatory|\bpid\b/i, { tx: "Exclude ectopic pregnancy and other emergencies; collect STI tests and treat suspected PID promptly. Nonpregnant mild/moderate outpatient: ceftriaxone 500 mg IM once PLUS metronidazole 400 mg orally twice daily for 14 days PLUS doxycycline 100 mg orally twice daily for 14 days; check allergy and suitability. Pregnancy or breastfeeding: seek specialist advice and use pregnancy-appropriate regimen instead of routine doxycycline", refer: "Hospital assessment for pregnancy, severe illness, suspected abscess or surgical diagnosis; reassess within 48–72 h; contact tracing and STI follow-up" }],
  [/epididym|orchitis/i, { tx: "Exclude testicular torsion urgently if suspected. When STI-related infection is likely: ceftriaxone 500 mg IM once PLUS doxycycline 100 mg orally twice daily for 14 days (alternatives per STI guidance); urinary-source infection requires urine culture and different targeted antibiotics. Do not treat viral orchitis with routine antibiotics", home: "Analgesia, scrotal support and rest", refer: "Immediate surgical assessment if torsion possible; urgent review if severe or not improving; STI follow-up when indicated" }],
  [/neurosyphilis|ocular syphilis|otosyphilis|congenital syphilis|syphilitic (?:uveitis|meningitis)/i, { tx: "Complicated syphilis requires a specialist regimen; standard single-dose intramuscular benzathine benzylpenicillin is not adequate treatment for neurosyphilis. Urgent specialist assessment and appropriate investigation", refer: "Urgent infectious diseases/sexual health; ophthalmology or ENT as indicated; paediatrics for congenital infection" }],
  [/otitis media with effusion|\bome\b|glue ear/i, { tx: "Middle ear effusion without acute infection: observation and hearing assessment as appropriate; no routine antibiotics, decongestants or antihistamines", refer: "Hearing assessment and ENT if persistent beyond 3 months, earlier for significant hearing or developmental risk" }],
  [/mastoiditis/i, { tx: "Suspected acute mastoiditis requires prompt hospital assessment and IV antibiotics under local guidance; assess for intracranial complications", refer: "Urgent ED and ENT assessment" }],
  [/necrotising otitis externa|necrotizing otitis externa|malignant otitis externa/i, { tx: "If necrotising otitis externa is suspected, urgent hospital assessment and specialist antimicrobial management; topical therapy alone is insufficient", refer: "Urgent ED and ENT" }],
];

const T: Entry[] = [
  // Cardiovascular
  [/acute coronary|myocardial infarct|\bstemi\b|nstemi|unstable angina/i, { tx: "Aspirin 300 mg chewed; GTN 400 microg SL q5min; O2 only if SpO2 <90%; fentanyl/morphine IV titrated", proc: "12-lead ECG within 10 min; PCI/thrombolysis", refer: "Call 000 – ED/cath lab" }],
  [/stable angina|\bangina\b/i, { tx: "GTN spray 400 microg PRN; aspirin 100 mg daily; atorvastatin 40–80 mg; metoprolol 25–50 mg bd", home: "Graded exercise, quit smoking", refer: "Cardiology (routine/urgent if new)" }],
  [/atrial fibrillation|atrial flutter/i, { tx: "Rate: metoprolol 25–100 mg bd or diltiazem CR 180–360 mg; anticoagulate if CHA2DS2-VA ≥2: apixaban 5 mg bd / rivaroxaban 20 mg daily", proc: "Cardioversion if <48 h or anticoagulated ≥3 wk", refer: "Cardiology; ED if unstable" }],
  [/\bsvt\b|supraventricular tachy/i, { tx: "Vagal manoeuvres (modified Valsalva); adenosine 6→12 mg IV rapid push in ED", refer: "ED if not reverting; cardiology for ablation" }],
  [/heart failure|cardiac failure|\bchf\b/i, { tx: "Furosemide 20–40 mg mane titrate; ACEi (ramipril 1.25→10 mg) or ARNI; bisoprolol 1.25→10 mg; spironolactone 25 mg; dapagliflozin 10 mg", home: "Daily weights, fluid 1.5 L, salt <2 g", refer: "Heart failure service" }],
  [/hypertension|high blood pressure/i, { tx: "Perindopril 2.5–10 mg or telmisartan 40–80 mg; add amlodipine 5–10 mg; then indapamide 1.25–2.5 mg", home: "Salt <5 g, DASH diet, weight loss, alcohol ≤10 std/wk", refer: "If resistant/secondary cause" }],
  [/pericarditis/i, { tx: "Ibuprofen 600 mg tds (1–2 wk) + colchicine 500 microg bd (3 mo); PPI cover", home: "Rest from sport until resolved", refer: "Echo; ED if effusion/tamponade" }],
  [/pulmonary embol|\bpe\b/i, { tx: "Apixaban 10 mg bd 7 days then 5 mg bd (3–6 mo) or rivaroxaban 15 mg bd 21 d then 20 mg", refer: "ED for CTPA if Wells high / unstable" }],
  [/deep vein|\bdvt\b/i, { tx: "Apixaban 10 mg bd 7 d then 5 mg bd ≥3 mo or rivaroxaban 15 mg bd 21 d then 20 mg daily", home: "Mobilise, compression stockings for symptoms", refer: "Duplex US same day" }],
  [/aortic dissection|aortic aneurysm|\baaa\b/i, { tx: "Analgesia; IV labetalol in ED (target SBP 100–120)", refer: "Call 000 – vascular/cardiothoracic surgery" }],
  [/peripheral arter|claudication|\bpad\b/i, { tx: "Aspirin 100 mg or clopidogrel 75 mg; atorvastatin 40–80 mg; BP/DM control", home: "Supervised walking 30 min ×3/wk, quit smoking, foot care", refer: "Vascular if rest pain/ulcer/ABI <0.5" }],
  [/varicose/i, { tx: "Compression stockings class 2", home: "Leg elevation, exercise, weight loss", proc: "Sclerotherapy / endovenous ablation", refer: "Vascular if ulcer/bleeding" }],
  [/syncope|vasovagal|postural hypotension|orthostatic/i, { tx: "Review offending drugs; fludrocortisone 50–100 microg if refractory", home: "Fluids 2–3 L, salt, counter-pressure manoeuvres, rise slowly", refer: "Cardiology if exertional/ECG abnormal" }],
  [/valv|aortic stenosis|mitral/i, { tx: "Treat HF/AF; endocarditis prophylaxis if prosthetic valve", proc: "Valve replacement/TAVI", refer: "Cardiology + echo" }],
  [/endocarditis/i, { tx: "IV benzylpenicillin + flucloxacillin + gentamicin (empirical, after 3 blood cultures)", refer: "ED urgent admission" }],
  [/myocarditis|cardiomyopathy/i, { tx: "HF therapy; avoid NSAIDs and sport", refer: "Cardiology urgent" }],
  // Respiratory
  [/asthma/i, { tx: "Budesonide/formoterol 200/6 1–2 puffs PRN (mild) or bd + PRN (MART); acute: salbutamol 4–12 puffs via spacer + prednisolone 37.5–50 mg × 5 d", home: "Written asthma action plan, spacer technique, trigger avoidance", refer: "ED if severe; respiratory if uncontrolled" }],
  // https://copdx.org.au/home/x-manage-exacerbations/
  [/\bcopd\b|emphysema|chronic bronchitis/i, { tx: "Stable COPD: individualise inhaled bronchodilator therapy and assess indication for inhaled corticosteroid. Exacerbation: assess severity, increase short-acting bronchodilators and consider a short systemic corticosteroid course; antibiotics only when clinical features suggest infection or otherwise indicated by guideline", proc: "Pulmonary rehabilitation; assess eligibility for long-term oxygen after stabilisation", home: "Smoking cessation, action plan and indicated vaccinations", refer: "ED for severe dyspnoea, hypoxaemia, confusion or failure of initial treatment; respiratory review as indicated" }],
  [/pneumonia|\bcap\b|chest infection/i, { tx: "Amoxicillin 1 g tds × 5–7 d (+ doxycycline 100 mg bd if atypical); severe: ceftriaxone + azithromycin IV", home: "Fluids, rest, paracetamol", refer: "ED if CORB ≥2 / SpO2 <92%" }],
  // RCH bronchiolitis guideline (Nov 2023): https://www.rch.org.au/clinicalguide/guideline_index/Bronchiolitis_Guideline/
  [/\bbronchiolitis\b/i, { tx: "Infant bronchiolitis: supportive care, assess hydration and oxygenation; no routine salbutamol, corticosteroids or antibiotics", home: "Small frequent feeds, nasal saline if needed; no honey under 12 months", refer: "Paediatric assessment for poor feeding, dehydration, significant work of breathing or high-risk infants; emergency transfer for apnoea, cyanosis or severe distress" }],
  [/acute bronchitis/i, { tx: "Supportive care; antibiotics not routinely indicated; bronchodilators only for a separate indication such as asthma", home: "Fluids, rest, honey only over 12 months", refer: "Assess for pneumonia or other serious causes if breathless, hypoxic or systemically unwell" }],
  [/whooping|pertussis/i, { tx: "Azithromycin 500 mg day 1 then 250 mg × 4 d (child 10 mg/kg); notify", home: "Exclude from school 5 d of abx", refer: "Infants <6 mo to ED" }],
  [/urti|common cold|viral upper|coryza|viral rhinitis|infectious rhinitis/i, { tx: "Symptomatic: paracetamol 1 g qid, saline nasal spray, oxymetazoline ≤3 d", home: "Fluids, rest, honey/lemon, steam" }],
  [/allergic rhinitis|hay fever/i, { tx: "Intranasal mometasone 2 sprays daily ± azelastine; cetirizine 10 mg daily", home: "Allergen avoidance, saline rinse", refer: "Immunotherapy if refractory" }],
  [/sinusitis/i, { tx: "Saline irrigation + intranasal steroid; antibiotics only if >10 d/severe: amoxicillin 500 mg tds × 5 d", home: "Steam, saline", refer: "ENT if recurrent/orbital signs (urgent)" }],
  [/pneumothorax/i, { tx: "O2; analgesia", proc: "Needle aspiration / intercostal drain", refer: "ED" }],
  [/lung cancer|bronchial carcinoma|lung mass|malignan.*lung/i, { tx: "Analgesia, symptom control", refer: "Urgent respiratory/lung cancer clinic (≤2 wk)" }],
  [/tuberculosis|\btb\b/i, { tx: "RHZE regimen via TB service (rifampicin, isoniazid, pyrazinamide, ethambutol)", refer: "State TB service; notify" }],
  [/obstructive sleep apn|\bosa\b/i, { tx: "CPAP", proc: "Mandibular advancement splint", home: "Weight loss, avoid alcohol/sedatives, sleep on side", refer: "Sleep physician; driving review" }],
  [/sarcoid|interstitial|pulmonary fibrosis/i, { tx: "Specialist-led (prednisolone / antifibrotics)", refer: "Respiratory (urgent if hypoxic)" }],
  [/pleural effusion|pleurisy/i, { tx: "NSAID for pleurisy; treat cause", proc: "Diagnostic/therapeutic thoracentesis", refer: "Respiratory/ED if large" }],
  // ENT / eyes
  [/tonsillitis|pharyngitis|sore throat|strep/i, { tx: "Phenoxymethylpenicillin 500 mg bd × 10 d (child 15 mg/kg) if high risk/Centor ≥3; else symptomatic", home: "Warm salt gargles, honey, lozenges, fluids", refer: "Quinsy/airway → ED" }],
  [/quinsy|peritonsillar/i, { tx: "IV benzylpenicillin", proc: "Needle aspiration / I&D", refer: "ED/ENT same day" }],
  [/otitis media/i, { tx: "Confirm acute otitis media with otoscopy and acute inflammatory findings; analgesia first. Most uncomplicated childhood cases resolve without antibiotics. If antibiotics indicated, select age/weight-based regimen per current local guidance; infants under 6 months and high-risk populations require specific assessment", refer: "Urgent assessment for mastoiditis or systemic illness; review persistent symptoms or effusion" }],
  // Lee & Yau, AJGP 2024; doi:10.31128/AJGP-01-24-7096
  [/otitis externa|swimmer.s ear/i, { tx: "Uncomplicated bacterial otitis externa: topical antibacterial drops, guided by tympanic membrane integrity. If perforation, grommet or membrane not visualised, use a suitable non-ototoxic quinolone preparation; avoid aminoglycoside drops such as framycetin. Consider fungal disease and select appropriate therapy; systemic antibiotics not routine", proc: "Aural toilet or wick if indicated and trained", home: "Keep ear dry; avoid instrumentation", refer: "Urgent assessment for severe disproportionate pain, cranial neuropathy, spreading infection or suspected necrotising otitis externa; review non-response" }],
  [/wax|cerumen/i, { tx: "Olive oil or sodium bicarbonate drops 5 d", proc: "Microsuction / irrigation" }],
  [/laryngitis|hoarse|dysphonia|vocal/i, { tx: "Symptomatic; PPI trial if reflux", home: "Voice rest, hydration, steam", refer: "ENT laryngoscopy if >3 wk or smoker" }],
  [/epistaxis|nose ?bleed/i, { tx: "Firm pressure 10–20 min, lean forward; topical vasoconstrictor", proc: "Silver nitrate cautery / nasal packing", refer: "ED if posterior/uncontrolled" }],
  [/vertigo|bppv|vestibular|labyrinthitis|meniere/i, { tx: "BPPV: Epley; neuritis: prednisolone 50 mg × 5 d, prochlorperazine 5–10 mg tds ≤3 d; Ménière: betahistine 16 mg tds", proc: "Epley manoeuvre", home: "Vestibular rehab exercises (Brandt-Daroff)", refer: "ED if central signs (HINTS)" }],
  [/hearing loss|deafness|tinnitus/i, { tx: "Sudden SNHL: prednisolone 1 mg/kg (max 60 mg) × 7 d", refer: "ENT/audiology (urgent if sudden)" }],
  [/conjunctivitis/i, { tx: "Bacterial: chloramphenicol 0.5% 1 drop 2-hrly → qid × 5 d; allergic: olopatadine bd; viral: lubricants", home: "Cool compresses, hand hygiene, no contact lenses" }],
  [/glaucoma/i, { tx: "Acute: acetazolamide 500 mg IV/PO, pilocarpine 2%, timolol 0.5%; chronic: latanoprost nocte", refer: "Acute angle closure → ophthalmology emergency" }],
  [/uveitis|iritis|scleritis|keratitis|corneal ulcer/i, { tx: "Ophthalmology-led (topical steroid/cycloplegic, antimicrobials)", refer: "Ophthalmology same day" }],
  [/retinal detach|vitreous haemorrhage|vitreous hemorrhage|retinal vein occlusion|vitreous detachment/i, { tx: "Assess visual acuity and symptoms; prompt ophthalmology assessment for acute visual loss, new flashes/floaters or field defect. Management depends on confirmed diagnosis", refer: "Same-day ophthalmology for acute symptoms; ED if unavailable" }],
  [/cataract/i, { proc: "Phacoemulsification + IOL", tx: "Update glasses", refer: "Ophthalmology routine" }],
  [/dry eye|blephar/i, { tx: "Carmellose drops qid; lid hygiene", home: "Warm compresses 5 min bd, lid massage, screen breaks" }],
  [/chalazion|stye|hordeol/i, { tx: "Warm compresses qid", proc: "Incision & curettage if persistent" }],
  // GI
  [/gord|gerd|reflux|heartburn|oesophagitis/i, { tx: "Pantoprazole 40 mg daily 4–8 wk then step down; alginate-antacid PRN", home: "Raise bed head, avoid late meals/alcohol/caffeine, weight loss", refer: "Gastroscopy if alarm features" }],
  [/peptic ulcer|gastric ulcer|duodenal|h\.? ?pylori|gastritis|dyspepsia/i, { tx: "H. pylori: esomeprazole 20 mg + amoxicillin 1 g + clarithromycin 500 mg bd × 14 d; PPI 8 wk; stop NSAIDs", refer: "Gastroscopy if >60 or alarm features" }],
  [/gastroenteritis|diarrhoea|food poison/i, { tx: "Oral rehydration (oral rehydration solution); ondansetron 4–8 mg (child ≥6 mo 0.15 mg/kg)", home: "Small frequent fluids, normal diet as tolerated, hand hygiene; exclude 48 h", refer: "If dehydrated/bloody/infant" }],
  [/constipation/i, { tx: "Macrogol 1–2 sachets daily; senna 7.5–15 mg nocte", home: "Fibre 25–30 g, fluids, exercise, toilet routine", refer: "If red flags (weight loss, bleeding)" }],
  [/irritable bowel|\bibs\b/i, { tx: "Antispasmodic mebeverine 135 mg tds; psyllium; amitriptyline 10–25 mg nocte", home: "Low-FODMAP diet with dietitian, stress management" }],
  [/haemorrhoid|anal fissure/i, { tx: "Fissure: GTN 0.2% ointment bd 6–8 wk; haemorrhoids: Proctosedyl", proc: "Rubber band ligation", home: "Fibre, fluids, sitz baths, avoid straining" }],
  [/appendicitis/i, { tx: "Nil by mouth, analgesia", proc: "Appendicectomy", refer: "ED/surgical same day" }],
  [/cholecystitis|biliary colic|gallstone|cholangitis/i, { tx: "Analgesia (NSAID/opioid); cholecystitis: IV antibiotics", proc: "Laparoscopic cholecystectomy", home: "Low-fat diet", refer: "Surgical (ED if fever/jaundice)" }],
  [/pancreatitis/i, { tx: "IV fluids, analgesia, nil by mouth", refer: "ED admission" }],
  [/diverticulitis/i, { tx: "Mild: clear fluids, analgesia, antibiotics only if systemic: amoxicillin/clavulanate 875/125 mg bd × 5 d", home: "High-fibre diet after recovery", refer: "ED if peritonism/abscess" }],
  [/bowel obstruction|volvulus|intussusception|perforat|ischaemic bowel|mesenteric/i, { tx: "Nil by mouth, IV fluids, analgesia", proc: "NG tube / surgery", refer: "Call 000 – surgical emergency" }],
  [/crohn|ulcerative colitis|inflammatory bowel|\bibd\b/i, { tx: "Flare: prednisolone 40 mg tapering; mesalazine 2–4 g daily (UC)", refer: "Gastroenterology (urgent if severe)" }],
  [/coeliac|celiac/i, { tx: "Lifelong strict gluten-free diet", home: "Dietitian, Coeliac Australia", refer: "Gastroscopy biopsy to confirm" }],
  [/colorectal|bowel cancer|colon cancer|gastric cancer|oesophageal cancer|pancreatic cancer|hepatocellular/i, { tx: "Symptom control", refer: "Urgent colonoscopy/endoscopy/surgical (≤2–4 wk)" }],
  [/hepatitis a|hepatitis b|hepatitis c|viral hepatitis/i, { tx: "HCV: sofosbuvir/velpatasvir 1 tab daily × 12 wk; HBV: tenofovir/entecavir per specialist", home: "Avoid alcohol; vaccinate contacts", refer: "Notify; hepatology if cirrhosis" }],
  [/fatty liver|nafld|masld|cirrhosis|alcoholic liver/i, { tx: "Weight loss 7–10%; stop alcohol; cirrhosis: propranolol/spironolactone per specialist", refer: "Hepatology if fibrosis (FIB-4 >1.3)" }],
  [/hernia/i, { proc: "Elective mesh repair", home: "Avoid heavy lifting", refer: "Surgical (ED if irreducible/strangulated)" , tx: "Analgesia"}],
  [/lactose|food intoleran/i, { tx: "Lactase enzyme", home: "Elimination/rechallenge diet, dietitian" }],
  // GU / renal
  [/urinary tract infection|\buti\b|cystitis/i, { tx: "Confirm symptomatic lower UTI; distinguish uncomplicated cystitis from pregnancy, male UTI, childhood infection, catheter-associated infection and upper UTI. Nonpregnant uncomplicated adult cystitis: use current local first-line antibiotic guidance after checking resistance, allergies, renal function and interactions; culture when indicated. Avoid nitrofurantoin for upper UTI and avoid urinary alkalinisers with nitrofurantoin or fosfomycin", home: "Hydration as tolerated and analgesia; seek prompt reassessment for fever, rigors, flank pain or vomiting", refer: "Review if worsening or not improving within 48 h; pregnancy, children and complicated UTI need dedicated assessment" }],
  // Infection-specific rule handled in INFECTION_TX.
  [/renal colic|kidney stone|nephrolith|ureteric/i, { tx: "Indomethacin 100 mg PR or ketorolac; tamsulosin 400 microg daily for stones 5–10 mm", proc: "Lithotripsy / ureteroscopy", home: "Fluids >2.5 L/day, low salt", refer: "ED if infected/obstructed/single kidney" }],
  // Infection-specific rule handled in INFECTION_TX.
  [/benign prostat|\bbph\b|luts/i, { tx: "Tamsulosin 400 microg nocte; add dutasteride 500 microg if >30 mL", proc: "TURP", home: "Reduce evening fluids, caffeine/alcohol, double voiding", refer: "Urology if retention/raised PSA" }],
  [/prostate cancer/i, { tx: "Per urology (surveillance/surgery/ADT)", refer: "Urology" }],
  [/\btorsion\b/i, { tx: "Clarify anatomical site; suspected organ torsion requires urgent site-specific assessment", refer: "Emergency surgical assessment if acute or organ-threatening" }],
  // Infection-specific rule handled in INFECTION_TX.
  [/chronic kidney|\bckd\b|chronic renal failure/i, { tx: "Confirm CKD stage and albuminuria; consider ACEi/ARB and SGLT2i where indicated, monitor renal function and potassium; individualise BP goals", refer: "Nephrology according to CKD stage, albuminuria, progression and complications" }],
  [/renal failure|nephrotic|nephritic|glomerul/i, { tx: "Determine acute versus chronic disease and underlying cause; assess renal function, electrolytes, urinalysis and volume status before treatment", refer: "Urgent renal assessment if acute deterioration, significant oedema, hypertension or systemic illness" }],
  [/incontinence|overactive bladder/i, { tx: "Urge: mirabegron 50 mg or solifenacin 5 mg daily", home: "Bladder training, pelvic floor exercises, reduce caffeine", refer: "Continence physio/urogynae" }],
  [/erectile/i, { tx: "Sildenafil 50–100 mg PRN or tadalafil 5 mg daily", home: "Exercise, weight loss, quit smoking", refer: "Check CVD risk; urology if refractory" }],
  [/bladder cancer|renal cell|kidney cancer|testicular cancer/i, { tx: "Symptom control", refer: "Urgent urology (≤2 wk)" }],
  // Women's / STI
  // ASHM: https://sti.guidelines.org.au/sexually-transmissible-infections/chlamydia/
  // https://sti.guidelines.org.au/sexually-transmissible-infections/gonorrhoea/
  [/gonorr/i, { tx: "Collect gonococcal culture before treatment, plus site-specific NAAT; do not delay treatment for results. Australian uncomplicated genital/anorectal infection: ceftriaxone 500 mg IM once plus azithromycin 1 g orally once. Isolated pharyngeal infection: same ceftriaxone plus azithromycin 2 g orally once. Complicated infection, ocular infection, resistance, allergy and coinfection require site-specific guidance", home: "Contact tracing, abstinence until guideline criteria met, notification, site-specific test of cure and retesting as indicated" }],
  [/chlamydia/i, { tx: "Uncomplicated genital/pharyngeal chlamydia in nonpregnant adults: doxycycline 100 mg orally twice daily for 7 days. Pregnancy: azithromycin 1 g orally once. Symptomatic anorectal infection requires a different duration and assessment for LGV; complicated infections use syndrome-specific guidance", home: "Contact tracing, STI screening, notification, abstinence until treatment completed and symptoms resolved; test of cure in pregnancy at least 4 weeks after treatment; retest at 3 months" }],
  [/urethritis|cervicitis/i, { tx: "Obtain site-specific NAAT and gonococcal culture when indicated; assess pregnancy and PID/epididymo-orchitis. Select empirical or targeted treatment according to syndrome, risk, pathogen and current Australian STI guideline; avoid indiscriminate dual antibiotics", refer: "Sexual health review for persistent or complicated infection" }],
  // Infection-specific rule handled in INFECTION_TX.
  [/syphilis/i, { tx: "Stage infection before selecting treatment. Early syphilis: benzathine benzylpenicillin 2.4 million units IM once; late latent or unknown duration: same dose weekly for 3 doses. Pregnancy requires urgent specialist coordination and appropriate penicillin treatment; neurological, ocular or otic symptoms require urgent specialist assessment and a different regimen", home: "Notify, contact trace, arrange baseline and follow-up serology; follow current Australian STI guidance" }],
  [/herpes|hsv/i, { tx: "Valaciclovir 500 mg bd × 5–10 d (first episode 10 d); suppression 500 mg daily", home: "Salt baths, ice, abstain during lesions" }],
  [/genital wart|hpv/i, { tx: "Imiquimod 5% 3×/wk or podophyllotoxin 0.5%", proc: "Cryotherapy" }],
  [/hiv/i, { tx: "ART per s100 prescriber; PEP within 72 h", refer: "Sexual health/ID" }],
  // https://sti.guidelines.org.au/sexually-transmissible-infections/candidiasis/
  [/(?:vaginal|vulvovaginal) candid|(?:vaginal|vulvovaginal) thrush/i, { tx: "Confirm symptomatic vulvovaginal candidiasis. Topical intravaginal azole or, in suitable nonpregnant adults, oral fluconazole 150 mg once after checking interactions. In pregnancy use a topical azole course; avoid oral fluconazole and boric acid. Recurrent/non-albicans disease requires confirmation and tailored treatment", home: "Avoid irritants; review persistent or recurrent symptoms" }],
  [/bacterial vaginosis/i, { tx: "Metronidazole 400 mg bd × 7 d or clindamycin 2% cream × 7 nights" }],
  [/trichomon/i, { tx: "Metronidazole 2 g single dose or 400 mg bd × 7 d; treat partner" }],
  [/ectopic/i, { tx: "Methotrexate 50 mg/m² IM if stable/criteria met", proc: "Laparoscopic salpingectomy", refer: "Call 000 if unstable; ED same day" }],
  [/miscarriage/i, { tx: "Expectant; misoprostol 800 microg PV; anti-D if Rh-neg", proc: "Suction curettage", home: "Pads not tampons, support", refer: "EPAS" }],
  // Handled in PRIORITY_TX.
  [/hyperemesis|morning sickness|nausea.*pregnan/i, { tx: "Pyridoxine 25 mg tds + doxylamine 12.5–25 mg nocte; metoclopramide 10 mg tds; ondansetron 4–8 mg", home: "Small frequent meals, ginger", refer: "ED if ketotic/dehydrated" }],
  [/endometriosis|adenomyosis|dysmenorrh/i, { tx: "Naproxen 500 mg bd from onset; combined OCP continuous or dienogest 2 mg daily; LNG-IUD", home: "Heat packs, exercise, TENS", refer: "Gynaecology for laparoscopy" }],
  [/menorrhag|heavy menstrual|fibroid/i, { tx: "Tranexamic acid 1–1.5 g tds days 1–4; mefenamic acid 500 mg tds; LNG-IUD", proc: "Endometrial ablation / myomectomy / hysterectomy", refer: "Gynaecology if >45 or failed therapy" }],
  [/pcos|polycystic ovar/i, { tx: "Combined OCP; metformin 500 mg → 1 g bd; letrozole for ovulation induction", home: "5–10% weight loss, exercise", refer: "Fertility/endocrine" }],
  [/menopaus|perimenopaus|vasomotor/i, { tx: "MHT: estradiol 50 microg patch + micronised progesterone 100 mg nocte (if uterus); non-hormonal: venlafaxine 37.5–75 mg", home: "Layered clothing, exercise, limit alcohol/caffeine", refer: "Menopause clinic if complex" }],
  [/vaginal atrophy|atrophic vagin|genitourinary syndrome/i, { tx: "Estriol 0.5 mg cream PV nightly 2 wk then 2×/wk", home: "Vaginal moisturisers/lubricants" }],
  [/mastitis|breast abscess/i, { tx: "Flucloxacillin 500 mg qid or cefalexin 500 mg qid × 5–10 d", proc: "US-guided aspiration (abscess)", home: "Continue feeding/expressing, ice, ibuprofen" }],
  [/breast cancer|breast lump/i, { tx: "Triple assessment", refer: "Breast clinic urgent (≤2 wk)" }],
  [/cervical cancer|ovarian cancer|endometrial cancer|uterine cancer|vulval cancer/i, { tx: "Symptom control", refer: "Gynae-oncology urgent" }],
  // Endocrine
  // Type-specific rules precede nonspecific diabetes. RACGP handbook and Diabetes Australia:
  // https://www.racgp.org.au/getattachment/7c05e922-ab1f-4301-aab7-f4f9b638cb66/Management-of-type-2-diabetes-A-handbook-for-general-practice.aspx
  // https://www.diabetesaustralia.com.au/managing-diabetes/medicines/
  [/\b(?:dka|hhs)\b|ketoacidosis|hyperosmolar hyperglyc/i, { tx: "Suspected DKA/HHS is a medical emergency; check glucose and blood ketones promptly, assess ABCDE; hospital protocol for fluids, electrolytes and insulin", refer: "Urgent emergency transfer; do not delay for confirmatory tests" }],
  [/type[ -]?1 diabet|\bt1dm\b|\blada\b|latent autoimmune diabetes/i, { tx: "Insulin replacement is essential; individualised basal-bolus or pump regimen with specialist team. Suspected new type 1 diabetes: assess glucose and blood ketones immediately", home: "Individual sick-day plan; do not stop basal insulin; hypoglycaemia education", refer: "Urgent same-day diabetes/endocrinology assessment for suspected new type 1; emergency transfer if ketosis or metabolic decompensation suspected" }],
  [/gestational diabet|\bgdm\b|diabetes in pregnancy/i, { tx: "Pregnancy-specific glucose targets, nutrition and monitoring; insulin or other treatment as advised by the antenatal diabetes team", refer: "Antenatal diabetes team; urgent assessment if unwell" }],
  [/type[ -]?2 diabet|\bt2dm\b/i, { tx: "Metformin XR 500 mg → 2 g daily; add empagliflozin 10 mg (CVD/CKD/HF) or semaglutide 0.25→1 mg weekly; insulin glargine 10 U nocte if HbA1c high", home: "Diet, 150 min/wk exercise, foot care, sick-day rules", refer: "Diabetes educator, dietitian, podiatry, annual eyes" }],
  [/\bdiabetes(?: mellitus)?\b/i, { tx: "Establish diabetes type and assess for acute metabolic decompensation before selecting treatment; do not assume type 2 diabetes", refer: "Urgent assessment if symptomatic, ketotic, pregnant or suspected type 1; diabetes team as appropriate" }],
  [/hypoglyc/i, { tx: "15 g fast carbs (e.g. 6 jelly beans) then long-acting carb; glucagon 1 mg IM if unconscious", home: "Carry glucose, review insulin/sulfonylurea" }],
  [/hypothyroid|hashimoto/i, { tx: "Levothyroxine 1.6 microg/kg/day (start 25–50 microg if elderly/IHD); TSH at 6 wk", home: "Take fasting, separate from iron/calcium" }],
  [/hyperthyroid|thyrotox|graves|thyroiditis/i, { tx: "Propranolol 10–40 mg tds; carbimazole 15–30 mg daily (Graves); thyroiditis: NSAID/beta-blocker", refer: "Endocrinology" }],
  [/thyroid nodule|goitre|thyroid cancer/i, { tx: "TSH + US ± FNA", refer: "Endocrine/surgical" }],
  [/addison|adrenal insuff/i, { tx: "Hydrocortisone 10/5/5 mg + fludrocortisone 100 microg; crisis: hydrocortisone 100 mg IM/IV", home: "Steroid card, sick-day doubling", refer: "Endocrinology" }],
  [/cushing/i, { tx: "Wean exogenous steroids", refer: "Endocrinology" }],
  [/hypercalc|hyperparathyroid/i, { tx: "IV saline; zoledronic acid in hospital if severe", refer: "Endocrine/ED if Ca >3.0" }],
  [/osteoporosis|osteopenia/i, { tx: "Alendronate 70 mg weekly or denosumab 60 mg SC 6-monthly; calcium 1200 mg + vitamin D 1000 IU", home: "Weight-bearing exercise, falls prevention" }],
  [/gout/i, { tx: "Acute: colchicine 1 mg then 500 microg 1 h later, or naproxen 750 mg then 250 mg tds, or prednisolone 30 mg × 5 d; prevention: allopurinol 100 mg → titrate to urate <0.36", home: "Reduce alcohol/fructose/purines, fluids, ice the joint" }],
  [/hyperlipid|dyslipid|cholesterol/i, { tx: "Atorvastatin 20–80 mg or rosuvastatin 5–40 mg; add ezetimibe 10 mg", home: "Mediterranean diet, exercise" }],
  [/obesity|overweight/i, { tx: "Semaglutide 2.4 mg weekly or liraglutide 3 mg (if BMI ≥30 or ≥27 + comorbidity)", proc: "Bariatric surgery (BMI ≥40, or ≥35 + comorbidity)", home: "Calorie deficit 500–750 kcal/day, 250 min/wk activity" }],
  [/vitamin b12|b12 defic|pernicious/i, { tx: "Hydroxocobalamin 1000 microg IM alternate days ×6 then 3-monthly" }],
  [/vitamin d/i, { tx: "Cholecalciferol 1000–2000 IU daily (or 50 000 IU monthly)", home: "Safe sun exposure" }],
  // Haematology
  [/iron[ -]defic/i, { tx: "Ferrous sulfate 325 mg (105 mg Fe) or iron polymaltose 100 mg daily/alternate days; IV ferric carboxymaltose if intolerant/severe", home: "Iron-rich diet + vitamin C, avoid tea with meals", refer: "Gastroscopy/colonoscopy if male or postmenopausal" }],
  [/leukaemia|leukemia|lymphoma|myeloma|myeloprolif|polycythaemia|thrombocythaemia|myelofibrosis|myelodysplas/i, { tx: "Supportive; aspirin 100 mg + venesection for PV (per haematologist)", refer: "Haematology urgent (same day if blasts/hypercalcaemia/cord compression)" }],
  [/thrombocytopenia|\bitp\b|haemophilia|von willebrand|bleeding disorder/i, { tx: "Avoid NSAIDs/IM injections; prednisolone 1 mg/kg if ITP with bleeding", refer: "Haematology (ED if platelets <20 or bleeding)" }],
  [/sickle|thalassaemia|haemochromat/i, { tx: "Haemochromatosis: venesection to ferritin 50–100; thalassaemia trait: no iron unless deficient", refer: "Haematology; genetic counselling" }],
  // Neuro
  [/migraine/i, { tx: "Aspirin 900 mg or ibuprofen 400–600 mg + metoclopramide 10 mg; sumatriptan 50–100 mg; prevention: propranolol 40–160 mg, amitriptyline 10–50 mg, topiramate 25–100 mg, candesartan 16 mg", home: "Headache diary, regular sleep/meals, hydration, dark quiet room" }],
  [/tension.?type|tension headache/i, { tx: "Paracetamol 1 g or ibuprofen 400 mg (limit ≤10 d/mo); amitriptyline 10–25 mg nocte prevention", home: "Posture, stretches, relaxation, heat" }],
  [/cluster headache/i, { tx: "High-flow O2 12–15 L/min 15 min; sumatriptan 6 mg SC; verapamil 80 mg tds prevention", refer: "Neurology" }],
  [/medication.?overuse/i, { tx: "Withdraw overused analgesic; start preventive", home: "Diary" }],
  // Handled in PRIORITY_TX.
  [/meningitis|encephalitis/i, { tx: "Benzylpenicillin 2.4 g IV/IM (child 60 mg/kg) pre-hospital if delay; ceftriaxone 2 g IV", refer: "Call 000" }],
  [/temporal arteritis|giant cell/i, { tx: "Prednisolone 40–60 mg daily same day (before biopsy)", refer: "Ophthalmology same day if visual sx; rheumatology" }],
  // RCH: https://www.rch.org.au/clinicalguide/guideline_index/Febrile_seizure/
  [/febrile (?:seizure|convulsion)/i, { tx: "Assess cause of fever and exclude serious infection; simple febrile seizure does not require maintenance antiseizure treatment. Antipyretics for comfort, not seizure prevention", home: "Recovery position, protect from injury, time seizure; call 000 if ongoing at 5 min", refer: "Urgent assessment for first seizure, complex features, persistent altered consciousness or serious infection; emergency transfer if ongoing or unstable" }],
  [/epilep|seizure|convuls/i, { tx: "Acute >5 min: midazolam 10 mg buccal/IM; levetiracetam 500 mg → 1.5 g bd or sodium valproate (not in women of childbearing potential)", home: "Seizure action plan, no driving per Austroads, shower not bath", refer: "Neurology (first seizure clinic)" }],
  [/parkinson/i, { tx: "Levodopa/carbidopa 100/25 mg tds titrate; or pramipexole", home: "Physio, exercise, falls prevention", refer: "Neurology" }],
  [/dementia|alzheimer|cognitive impair/i, { tx: "Donepezil 5→10 mg nocte or rivastigmine patch; avoid anticholinergics", home: "Routine, cognitive activity, carer support, home safety", refer: "Memory clinic, My Aged Care, Dementia Australia" }],
  [/delirium/i, { tx: "Treat cause; haloperidol 0.25–0.5 mg only if severe distress", home: "Reorientation, glasses/hearing aids, sleep routine, family presence", refer: "ED/geriatrics if cause unclear" }],
  [/multiple sclerosis|\bms\b/i, { tx: "Relapse: methylprednisolone 1 g IV ×3 d; DMT per neurologist", refer: "Neurology" }],
  [/bell|facial palsy|facial nerve/i, { tx: "Prednisolone 50 mg × 10 d (within 72 h) ± valaciclovir 1 g tds × 7 d", home: "Eye protection: lubricant drops by day, ointment + taping at night" }],
  [/trigeminal neuralgia/i, { tx: "Carbamazepine 100 mg bd → 200–400 mg bd", refer: "Neurology/neurosurgery if refractory" }],
  [/neuropath|carpal tunnel|ulnar nerve|radiculopathy|sciatica/i, { tx: "Neuropathic pain: pregabalin 75 mg bd → 300 mg bd, amitriptyline 10–50 mg, duloxetine 30–60 mg; CTS: night splint, steroid injection", proc: "Carpal tunnel release / decompression", home: "Splinting, activity modification, foot care if diabetic", refer: "Neurosurgery if motor deficit" }],
  [/guillain|myasthenia|motor neurone/i, { tx: "Specialist-led", refer: "Neurology urgent (ED if respiratory/bulbar involvement)" }],
  [/brain tumou?r|glioma|space.?occupying/i, { tx: "Dexamethasone 4–8 mg if oedema", refer: "Urgent CT/MRI and neurosurgery" }],
  [/restless legs/i, { tx: "Iron if ferritin <75; pramipexole 0.125–0.5 mg nocte", home: "Stretching, avoid caffeine/alcohol" }],
  // MSK
  [/osteoarthritis|\boa\b/i, { tx: "Paracetamol 1 g qid / topical diclofenac; oral NSAID short course", proc: "Intra-articular steroid; joint replacement", home: "Weight loss, strengthening exercise (GLA:D), heat" }],
  [/rheumatoid|inflammatory arthritis|psoriatic arthritis|ankylosing|spondyloarth/i, { tx: "Prednisolone 10–15 mg bridging; methotrexate 10→25 mg weekly + folic acid 5 mg weekly (per rheumatologist)", refer: "Rheumatology urgent (≤6 wk)" }],
  [/polymyalgia/i, { tx: "Prednisolone 15 mg daily, taper over 12–18 mo; bone protection" }],
  [/lupus|\bsle\b|vasculitis|scleroderma|sjogren/i, { tx: "Hydroxychloroquine 200–400 mg daily; steroids per specialist", refer: "Rheumatology" }],
  [/septic arthritis|osteomyelitis/i, { tx: "IV flucloxacillin 2 g 6-hrly after cultures", proc: "Joint aspiration / washout", refer: "ED/orthopaedics same day" }],
  [/low back|lumbar strain|mechanical back|back pain/i, { tx: "Paracetamol/NSAID short course; avoid opioids/benzos", home: "Stay active, heat, graded exercise, ergonomic advice", refer: "Urgent if cauda equina/red flags" }],
  // Handled in PRIORITY_TX.
  [/neck pain|whiplash|cervical spond/i, { tx: "Simple analgesia", home: "Keep moving, posture, heat, exercises" }],
  [/fracture/i, { tx: "Analgesia, immobilise", proc: "Splint/cast; reduction / ORIF", home: "RICE, elevation", refer: "Fracture clinic/ED; check ADT status if open" }],
  [/dislocation/i, { tx: "Analgesia", proc: "Closed reduction then immobilise", refer: "ED if neurovascular compromise" }],
  [/sprain|strain|ligament/i, { tx: "Paracetamol/NSAID", home: "RICE / PEACE & LOVE, early mobilisation, physio", refer: "Ortho if unstable" }],
  [/tendinopath|tendinitis|epicondyl|tennis elbow|golfer|de quervain|plantar fasci|achilles/i, { tx: "Topical NSAID; corticosteroid injection (not Achilles)", proc: "Steroid injection", home: "Load management, eccentric exercises, splint/orthotics, ice" }],
  [/bursitis/i, { tx: "NSAID; aspirate ± steroid if non-septic", home: "Rest, padding, ice" }],
  [/rotator cuff|frozen shoulder|adhesive capsul|impingement|shoulder/i, { tx: "NSAID; subacromial or intra-articular steroid injection", proc: "Hydrodilatation; arthroscopic repair", home: "Physio, pendulum exercises, heat" }],
  [/meniscal|acl|cruciate|knee injury/i, { tx: "Analgesia", home: "RICE, physio", refer: "Ortho/MRI if locking or unstable" }],
  [/fibromyalgia|chronic pain/i, { tx: "Amitriptyline 10–25 mg nocte, duloxetine 30–60 mg or pregabalin", home: "Graded exercise, pacing, sleep hygiene, CBT" }],
  [/compartment syndrome|necrotising/i, { tx: "Analgesia, remove casts", proc: "Fasciotomy / debridement", refer: "Call 000 – surgical emergency" }],
  // Skin
  [/eczema|dermatitis/i, { tx: "Emollients bd; methylprednisolone aceponate 0.1% daily (flare) or hydrocortisone 1% face", home: "Soap substitutes, lukewarm baths, cotton clothes, avoid triggers, wet wraps" }],
  [/psoriasis/i, { tx: "Calcipotriol/betamethasone gel daily; coal tar; phototherapy", home: "Emollients, sun in moderation", refer: "Dermatology for biologics" }],
  [/acne/i, { tx: "Adapalene/benzoyl peroxide gel nocte; doxycycline 50–100 mg daily 3 mo; COCP; isotretinoin via derm", home: "Gentle cleanser, non-comedogenic products" }],
  [/rosacea/i, { tx: "Ivermectin 1% cream or metronidazole 0.75% gel; doxycycline 50 mg daily", home: "Sunscreen, avoid triggers (heat, alcohol, spicy food)" }],
  [/cellulitis|erysipelas/i, { tx: "Cefalexin 500 mg qid or flucloxacillin 500 mg qid × 5–7 d; IV cefazolin if severe", home: "Elevate, mark margin" }],
  [/impetigo/i, { tx: "Mupirocin 2% tds (localised); cefalexin 500 mg qid × 7 d (extensive)", home: "Exclude from school until 24 h of abx, hygiene" }],
  [/abscess|boil|furuncl|carbuncl/i, { tx: "Antibiotics only if cellulitis/systemic", proc: "Incision & drainage", home: "Warm compresses" }],
  [/tinea|fungal|ringworm|pityriasis versic/i, { tx: "Terbinafine 1% cream bd 1–2 wk; nails: terbinafine 250 mg daily 12 wk", home: "Keep dry, separate towels" }],
  [/scabies/i, { tx: "Permethrin 5% neck down, repeat 7 d; ivermectin 200 microg/kg crusted/outbreak", home: "Treat household, hot-wash bedding" }],
  [/head lice|pediculosis/i, { tx: "Dimeticone 4% lotion, repeat 7 d", home: "Wet-combing with conditioner every 2 d" }],
  [/urticaria|hives|angioedema/i, { tx: "Cetirizine 10 mg up to 4× dose; prednisolone 25–50 mg × 3–5 d if severe", refer: "ED if airway; immunology if recurrent" }],
  // Handled in PRIORITY_TX.
  [/shingles|zoster/i, { tx: "Valaciclovir 1 g tds × 7 d (within 72 h); PHN: amitriptyline/pregabalin", home: "Cool compresses, cover lesions; Shingrix vaccine", refer: "Ophthalmology if V1/eye" }],
  [/varicella|chickenpox/i, { tx: "Paracetamol (avoid NSAIDs); aciclovir if adult/immunosuppressed", home: "Calamine, short nails; exclude until crusted" }],
  [/melanoma|basal cell|\bbcc\b|squamous cell|\bscc\b|skin cancer|solar kerat/i, { tx: "AK: cryotherapy / 5-FU cream", proc: "Excision biopsy (2 mm margin); Mohs for face", home: "Sun protection, skin checks", refer: "Melanoma: urgent wide local excision/derm" }],
  [/wart|verruca|molluscum/i, { tx: "Salicylic acid 15–40% nightly", proc: "Cryotherapy" }],
  [/ulcer.*leg|leg ulcer|venous ulcer|pressure (ulcer|injur)/i, { tx: "Moist dressings; compression 40 mmHg if ABI >0.8", home: "Leg elevation, nutrition, repositioning", refer: "Wound clinic/vascular" }],
  [/burn/i, { tx: "Cool running water 20 min; cling wrap; analgesia", proc: "Dressings (silver/hydrocolloid)", refer: "Burns unit if >10% TBSA, face/hands/genitals, full thickness" }],
  [/alopecia|hair loss/i, { tx: "Minoxidil 1–2.5 mg oral or 5% topical; alopecia areata: intralesional triamcinolone", proc: "Intralesional steroid" }],
  [/hyperhidrosis/i, { tx: "Aluminium chloride 20% nocte; oxybutynin 2.5–5 mg bd", proc: "Botulinum toxin" }],
  // Mental health
  [/depress/i, { tx: "Sertraline 50→200 mg or escitalopram 10→20 mg daily; review 2–4 wk", home: "Activity scheduling, exercise, sleep hygiene, social contact", refer: "MHCP: psychologist (FPS/CBT); crisis team if suicidal" }],
  [/anxiety|panic|\bgad\b|phobia|\bocd\b|ptsd/i, { tx: "Sertraline 25→200 mg or escitalopram 5→20 mg; avoid long-term benzodiazepines", home: "Slow breathing, progressive muscle relaxation, limit caffeine, exercise", refer: "MHCP: CBT/exposure therapy" }],
  [/bipolar|mania/i, { tx: "Lithium (level 0.6–0.8) or quetiapine/olanzapine per psychiatrist", refer: "Psychiatry; crisis team if manic" }],
  [/psychos|schizophren/i, { tx: "Olanzapine 5–10 mg or risperidone 1–4 mg", refer: "Mental health team urgent" }],
  [/suicid|self.?harm/i, { tx: "Safety plan, restrict means", refer: "Crisis team / ED; Lifeline 13 11 14" }],
  [/insomnia|sleep disturb|sleeping/i, { tx: "CBT-i first line; short-term temazepam 10 mg ≤2 wk or melatonin 2 mg PR (>55 y)", home: "Sleep hygiene, sleep restriction, stimulus control" }],
  [/alcohol (use|depend|withdraw|misuse)|alcoholism/i, { tx: "Withdrawal: diazepam regimen + thiamine 100 mg tds; relapse: naltrexone 50 mg or acamprosate 666 mg tds", refer: "AOD service" }],
  [/opioid (use|depend)|heroin/i, { tx: "Buprenorphine or methadone (ORT); naloxone take-home", refer: "AOD service" }],
  [/smok|nicotine|tobacco/i, { tx: "Varenicline 0.5 mg → 1 mg bd 12 wk or combination NRT (patch + gum/lozenge)", home: "Quitline 13 7848" }],
  [/adhd|attention deficit/i, { tx: "Methylphenidate/dexamfetamine per specialist", refer: "Paediatrician/psychiatrist" }],
  [/eating disorder|anorexia|bulimia/i, { tx: "Medical monitoring; EDP plan", refer: "Eating disorder service (ED if bradycardia/low K)" }],
  // Infections / tropical / paeds misc
  // Handled in PRIORITY_TX.
  [/influenza|\bflu\b/i, { tx: "Oseltamivir 75 mg bd × 5 d if high risk/<48 h", home: "Rest, fluids, isolate; annual vaccine" }],
  [/covid/i, { tx: "Nirmatrelvir/ritonavir × 5 d if eligible (check interactions)", home: "Isolate, fluids, paracetamol" }],
  [/glandular|mononucleos|ebv/i, { tx: "Symptomatic; avoid amoxicillin", home: "Rest, no contact sport 4 wk" }],
  [/malaria/i, { tx: "Artemether/lumefantrine 4 tabs bd × 3 d (uncomplicated falciparum); IV artesunate if severe", refer: "ED/ID same day" }],
  [/dengue|ross river|barmah|zika|chikungunya/i, { tx: "Paracetamol; avoid NSAIDs (dengue)", home: "Fluids, rest, mosquito avoidance; notify" }],
  [/giardia|amoeb|worm|threadworm|helminth|strongyloid/i, { tx: "Giardia: tinidazole 2 g stat; threadworm: mebendazole 100 mg repeat 2 wk; strongyloides: ivermectin 200 microg/kg ×2", home: "Hand hygiene, treat household" }],
  [/lyme|rickett|typhus|q fever|leptospir|brucell/i, { tx: "Doxycycline 100 mg bd × 7–14 d", refer: "ID if severe; notify" }],
  [/croup/i, { tx: "Dexamethasone 0.15 mg/kg PO single dose; nebulised adrenaline if severe", home: "Calm child, upright", refer: "ED if stridor at rest" }],
  [/hand.?foot.?mouth|roseola|measles|rubella|mumps|slapped cheek|parvovirus|scarlet fever/i, { tx: "Supportive (scarlet fever: penicillin V 10 d); measles: vitamin A", home: "Fluids, paracetamol; exclusion per Staying Healthy" , refer: "Notify measles/mumps/rubella"}],
  [/colic|reflux.*infant|infant reflux/i, { tx: "Reassure; avoid PPIs", home: "Settling techniques, upright feeds, carer rest" }],
  [/kawasaki/i, { tx: "IVIG + aspirin in hospital", refer: "ED paediatrics" }],
  // Febrile seizures are handled before the general epilepsy rule.
  // Injuries / environment
  [/concussion|head injury/i, { tx: "Paracetamol (avoid NSAIDs 48 h)", home: "Relative rest 24–48 h then graded return (learn/sport)", refer: "CT if Canadian CT head rule positive" }],
  [/laceration|wound/i, { tx: "Tetanus booster if >5–10 y (ADT); TIG if tetanus-prone + unimmunised", proc: "Irrigation, sutures/glue/steri-strips", home: "Keep dry 48 h, watch infection" }],
  [/snake ?bite|envenom|spider|funnel.?web|box jelly|irukandji|bee|wasp|sting/i, { tx: "Pressure-immobilisation bandage (snake/funnel-web); vinegar (box jelly); hot water 45 °C (stingray/bluebottle); antivenom in hospital", refer: "Call 000 for snake/funnel-web/box jelly" }],
  [/hyperthermia|hypothermia|frostbite/i, { tx: "Assess severity and cause; appropriate cooling or rewarming; monitor ABCDE", refer: "Emergency transfer for altered consciousness or severe temperature disturbance" }],
  [/altitude|\bams\b|hace|hape/i, { tx: "Descend; acetazolamide 125 mg bd prevention; dexamethasone 8 mg (HACE), nifedipine 30 mg SR (HAPE)", home: "Graded ascent ≤500 m/day" }],
  [/decompression|barotrauma|diving/i, { tx: "100% O2, lie flat, fluids", refer: "Hyperbaric unit (DAN 1800 088 200)" }],
  [/overdose|poisoning|toxic/i, { tx: "ABC; activated charcoal 50 g if <1–2 h & airway safe; antidote (NAC for paracetamol)", refer: "Poisons 13 11 26; ED" }],
  [/drug.?induced|medication side|adverse drug|iatrogenic/i, { tx: "Stop/reduce the offending medicine; switch to alternative", home: "Medication review, Webster pack", refer: "HMR by pharmacist" }],
];

/** Category fallbacks — specific referral wording instead of generic filler. */
const FALLBACK: Entry[] = [
  [/cancer|carcinoma|malignan|tumou?r|neoplas|metasta|sarcoma/i, { tx: "Analgesia & symptom control", refer: "Urgent specialist/cancer service referral (≤2 wk)" }],
  [/infect|abscess|cellulitis|pneumonia|pyelonephritis|osteomyelitis|septic|sepsis|bacterial/i, { tx: "Empirical antibiotic per Therapeutic Guidelines after cultures", refer: "If septic/no response in 48 h" }],
  [/congenital|chromosom|trisomy|monogenic|inherited|hereditary|muscular dystroph|genetic (disorder|syndrome)/i, { tx: "Supportive care, genetic counselling", refer: "Clinical genetics service (paediatric if a child)" }],
  [/injur|trauma|rupture/i, { tx: "Analgesia, immobilise", refer: "ED/orthopaedics if unstable" }],
  [/psych|disorder|behavio/i, { tx: "Psychological therapy (MHCP)", refer: "Psychiatry if severe" }],
];

/** Full list of drug options by line/indication for common conditions. */
const ALL: [RegExp, string][] = [
  [/migraine/i, "ACUTE – simple: aspirin 900 mg, ibuprofen 400–800 mg, naproxen 500–1000 mg, diclofenac 50 mg, paracetamol 1 g; antiemetic/prokinetic: metoclopramide 10 mg, prochlorperazine 10 mg (or 12.5 mg IM), domperidone 10 mg; triptans: sumatriptan 50–100 mg PO/20 mg nasal/6 mg SC, rizatriptan 10 mg wafer, zolmitriptan 2.5–5 mg, naratriptan 2.5 mg, eletriptan 40–80 mg; ED: chlorpromazine 12.5–25 mg IV, ketorolac, IV fluids, dexamethasone 10 mg (recurrence). PREVENTION – propranolol 40–160 mg, metoprolol 50–200 mg, amitriptyline 10–50 mg, nortriptyline 10–50 mg, pizotifen 0.5–3 mg, topiramate 25–100 mg, sodium valproate 400–1000 mg (not childbearing potential), candesartan 8–16 mg, venlafaxine 75–150 mg, verapamil, magnesium 400–600 mg, riboflavin 400 mg, CGRP mAbs (fremanezumab, galcanezumab, erenumab), botulinum toxin A (chronic). MENSTRUAL – naproxen peri-menstrual, frovatriptan/naratriptan mini-prophylaxis, continuous COCP (no aura). PREGNANCY – paracetamol, metoclopramide, sumatriptan if needed; propranolol prevention."],
  [/iron[ -]defic/i, "Oral (first line, daily or alternate days, with vitamin C, away from tea/calcium/PPI): ferrous sulfate 325 mg (Ferro-Gradual 105 mg Fe), ferrous sulfate + folic acid (Ferro-F-Tab), ferrous fumarate (Ferro-tab 65.7 mg Fe), iron polymaltose (iron polymaltose 100 mg Fe tab/syrup – better tolerated), ferrous gluconate (ferrous sulfate), ferrous sulfate C; children: Ferro-Liquid / iron polymaltose syrup 3–6 mg/kg/day elemental Fe. IV: ferric carboxymaltose 15–20 mg/kg up to 1 g, ferric derisomaltose 20 mg/kg, iron sucrose 200 mg doses; IM iron polymaltose (rarely). Treat cause; folate/B12 if mixed; transfusion only if unstable. Monitor Hb at 2–4 wk (↑10–20 g/L), ferritin after 3 months; continue 3 months after Hb normal."],
  [/b12|pernicious|megaloblastic/i, "Hydroxocobalamin 1000 microg IM alternate days ×6 then every 3 months (neuro: alternate days until no improvement then every 2 months); oral cyanocobalamin 1000–2000 microg daily if dietary; folic acid 5 mg daily ×4 months (only after B12 replete)."],
  [/hypertension/i, "ACEi: perindopril 2.5–10 mg, ramipril 2.5–10 mg, lisinopril 5–40 mg; ARB: candesartan 8–32 mg, irbesartan 150–300 mg, telmisartan 40–80 mg, losartan 50–100 mg; CCB: amlodipine 2.5–10 mg, lercanidipine 10–20 mg, felodipine 2.5–10 mg, diltiazem/verapamil; thiazide-like: indapamide 1.25–2.5 mg, chlortalidone 12.5–25 mg, HCT 12.5–25 mg; resistant: spironolactone 12.5–50 mg; others: beta-blockers (metoprolol, bisoprolol, nebivolol), moxonidine 0.2–0.6 mg, prazosin, hydralazine; pregnancy: labetalol, methyldopa, nifedipine SR."],
  [/type[ -]?2 diabet|\bt2dm\b/i, "Metformin IR/XR (500 mg–2 g); SGLT2i: empagliflozin 10–25 mg, dapagliflozin 10 mg, ertugliflozin; GLP-1 RA: semaglutide 0.25–1(–2) mg weekly, dulaglutide 1.5–4.5 mg weekly, tirzepatide 2.5–15 mg weekly; DPP-4i: sitagliptin 100 mg, linagliptin 5 mg, saxagliptin, alogliptin; sulfonylureas: gliclazide MR 30–120 mg, glimepiride 1–4 mg, glipizide; pioglitazone 15–45 mg; acarbose; insulin: glargine/degludec/detemir (basal), aspart/lispro/glulisine (bolus), premixed (NovoMix 30, insulin lispro Mix)."],
  [/depress/i, "SSRI: sertraline 50–200, escitalopram 10–20, citalopram 20–40, fluoxetine 20–60, paroxetine 20–50, fluvoxamine; SNRI: venlafaxine 75–225, desvenlafaxine 50–100, duloxetine 60–120; mirtazapine 15–45; agomelatine 25–50; vortioxetine 10–20; TCAs: nortriptyline, amitriptyline, clomipramine; moclobemide 300–600; augmentation: aripiprazole 2–10, quetiapine XR 150–300, lithium; esketamine/ECT/rTMS (specialist)."],
  [/anxiety|panic|\bgad\b|phobia|\bocd\b|ptsd/i, "SSRI: sertraline, escitalopram, paroxetine, fluoxetine, fluvoxamine (OCD); SNRI: venlafaxine XR 75–225, duloxetine 60–120; pregabalin 150–600 (GAD); buspirone 15–30; clomipramine (OCD); prazosin 1–10 mg (PTSD nightmares); propranolol 10–40 PRN (performance); short-term diazepam 2–5 mg only."],
  [/asthma/i, "Reliever: salbutamol, terbutaline, budesonide/formoterol (AIR); ICS: budesonide, fluticasone propionate, beclometasone, ciclesonide, mometasone; ICS/LABA: budesonide/formoterol, fluticasone/salmeterol, fluticasone furoate/vilanterol, mometasone/indacaterol; add-on: tiotropium (LAMA), montelukast 10 mg (5 mg child); biologics: omalizumab, mepolizumab, benralizumab, dupilumab, tezepelumab; acute: prednisolone, ipratropium, IV magnesium."],
  [/\bcopd\b|emphysema|chronic bronchitis/i, "Stable therapy: LAMA and/or LABA; ICS-containing therapy for selected patients according to exacerbation history, eosinophils and asthma features. Exacerbation: SABA with or without SAMA, systemic corticosteroids if indicated; amoxicillin or doxycycline for 5 days when infection features warrant antibiotics per COPD-X and patient-specific checks."],
  [/atrial fibrillation|atrial flutter/i, "Rate: metoprolol, bisoprolol, atenolol, diltiazem, verapamil, digoxin 62.5–250 microg; rhythm: flecainide 50–150 mg bd (+ AV-nodal agent; no structural heart disease), sotalol 80–160 mg bd, amiodarone 200 mg; pill-in-pocket flecainide 200–300 mg; anticoagulation: apixaban 5 mg bd, rivaroxaban 20 mg daily (15 mg if CrCl 15–49), dabigatran 150 mg bd, warfarin INR 2–3 (mechanical valve/mod-severe MS)."],
  [/heart failure|cardiac failure|\bchf\b/i, "Four pillars: ARNI sacubitril/valsartan 24/26–97/103 mg bd (or ACEi/ARB); beta-blocker: bisoprolol, carvedilol, metoprolol succinate, nebivolol; MRA: spironolactone, eplerenone; SGLT2i: dapagliflozin, empagliflozin; plus loop diuretic furosemide/bumetanide; ivabradine; digoxin; hydralazine + isosorbide dinitrate; IV iron if iron deficient."],
  [/gord|gerd|reflux|heartburn|oesophagitis/i, "PPI: pantoprazole 20–40, esomeprazole 20–40, omeprazole 20–40, rabeprazole 10–20, lansoprazole 15–30; H2RA: famotidine 20–40 mg bd; alginate/antacid (alginate-antacid, antacid); vonoprazan (if available); prokinetic: domperidone (limited)."],
  [/gout/i, "Acute: colchicine low-dose, NSAID (naproxen, indomethacin, diclofenac, ibuprofen), prednisolone 30–40 mg, intra-articular triamcinolone, methylprednisolone IM; urate-lowering: allopurinol 50–900 mg (HLA-B*5801 in high-risk), febuxostat 40–80 mg, probenecid 250 mg–1 g bd; prophylaxis colchicine 500 microg daily–bd for 6 mo."],
  [/osteoarthritis|\boa\b/i, "Paracetamol; topical NSAID (diclofenac gel); oral NSAID/COX-2: ibuprofen, naproxen, diclofenac, meloxicam 7.5–15, celecoxib 100–200, etoricoxib 30–60; duloxetine 30–60; capsaicin cream; intra-articular corticosteroid; tramadol/tapentadol short-term only; not recommended: glucosamine, opioids long-term."],
  [/epilep|seizure|convuls/i, "Focal: lamotrigine, levetiracetam, carbamazepine, oxcarbazepine, lacosamide, brivaracetam, zonisamide, topiramate, perampanel; generalised: valproate (avoid childbearing), levetiracetam, lamotrigine, topiramate; absence: ethosuximide, valproate; rescue: midazolam buccal/IM/IN 10 mg, diazepam PR, clonazepam; status: levetiracetam/phenytoin/valproate IV."],
  [/parkinson/i, "Levodopa/carbidopa or /benserazide; dopamine agonists: pramipexole, ropinirole, rotigotine patch; MAO-B: rasagiline 1 mg, selegiline, safinamide; COMT: entacapone, opicapone; amantadine (dyskinesia); apomorphine; anticholinergic benztropine (young, tremor)."],
  [/dementia|alzheimer|cognitive impair/i, "Cholinesterase inhibitors: donepezil 5–10, rivastigmine 1.5–6 mg bd or 4.6–13.3 mg patch, galantamine 8–24; NMDA: memantine 5–20 mg; BPSD: non-drug first, risperidone 0.25–1 mg (≤12 wk), citalopram; avoid anticholinergics/benzodiazepines."],
  [/insomnia|sleep disturb|sleeping/i, "CBT-i first; melatonin PR 2 mg (>55 y); temazepam 10–20 mg, zolpidem 5–10 mg, zopiclone 3.75–7.5 mg (≤2–4 wk); low-dose doxepin; mirtazapine 7.5–15 (if depressed); suvorexant/lemborexant/daridorexant (orexin antagonists); avoid antihistamines/quetiapine."],
  [/urinary tract infection|\buti\b|cystitis/i, "Antibiotic choice and duration depend on site, pregnancy, age, renal function, allergy and local resistance. Use current Australian antimicrobial guidance. Trimethoprim, nitrofurantoin and cefalexin are potential lower UTI options in selected adults, not interchangeable with pyelonephritis or prostatitis treatment; check interactions and contraindications before prescribing."],
  [/eczema|dermatitis/i, "Emollients; topical steroids by potency: hydrocortisone 1%, desonide, clobetasone, methylprednisolone aceponate 0.1%, mometasone 0.1%, betamethasone dipropionate 0.05%; calcineurin inhibitors: pimecrolimus 1%, tacrolimus 0.03–0.1%; crisaborole; antiseptic bleach baths; flucloxacillin/cefalexin (infected); sedating antihistamine for sleep; systemic (specialist): dupilumab, tralokinumab, upadacitinib, abrocitinib, methotrexate, ciclosporin."],
  [/acne/i, "Topical: adapalene, tretinoin, benzoyl peroxide 2.5–5%, clindamycin (+BPO), azelaic acid 20%; oral antibiotics: doxycycline 50–100, minocycline 50–100; hormonal: COCP (ethinylestradiol/cyproterone, drospirenone), spironolactone 50–100 mg; isotretinoin 0.25–0.5 mg/kg (specialist, pregnancy prevention)."],
  [/psoriasis/i, "Topical: calcipotriol ± betamethasone, potent steroids, coal tar, salicylic acid, dithranol, tacrolimus (face/flexures); phototherapy NB-UVB; systemic: methotrexate, ciclosporin, acitretin, apremilast; biologics: adalimumab, etanercept, ustekinumab, secukinumab, ixekizumab, guselkumab, risankizumab."],
  [/allergic rhinitis|hay fever/i, "Intranasal steroids: mometasone, fluticasone, budesonide, beclometasone; combination azelastine/fluticasone; antihistamines: cetirizine, loratadine, fexofenadine, desloratadine, bilastine; intranasal ipratropium (rhinorrhoea); montelukast; decongestant ≤3 d; allergen immunotherapy (SLIT/SCIT)."],
  [/hypothyroid|hashimoto/i, "Levothyroxine (levothyroxine, levothyroxine) 25–200 microg; liothyronine (specialist only)."],
  [/hyperthyroid|thyrotox|graves|thyroiditis/i, "Carbimazole 15–40 mg, propylthiouracil (1st trimester/storm), propranolol/atenolol for symptoms, radioactive iodine, thyroidectomy; thyroiditis: NSAID or prednisolone 25–40 mg."],
  [/osteoporosis|osteopenia/i, "Bisphosphonates: alendronate 70 mg weekly, risedronate 35 mg weekly/150 mg monthly, zoledronic acid 5 mg IV yearly; denosumab 60 mg 6-monthly (don't stop abruptly); raloxifene 60 mg; MHT; anabolic: teriparatide, romosozumab (specialist); calcium + vitamin D."],
  [/hyperlipid|dyslipid|cholesterol/i, "Statins: atorvastatin 10–80, rosuvastatin 5–40, simvastatin 10–40, pravastatin 10–80; ezetimibe 10 mg; PCSK9: evolocumab, alirocumab, inclisiran; fenofibrate 145 mg (TG); fish oil (icosapent ethyl); bile acid resins."],
  [/obesity|overweight/i, "Semaglutide 2.4 mg weekly, tirzepatide 5–15 mg weekly, liraglutide 3 mg daily, phentermine 15–40 mg, naltrexone/bupropion, orlistat 120 mg tds; see Bariatrics chapter."],
  [/neuropath|carpal tunnel|ulnar nerve|radiculopathy|sciatica/i, "Pregabalin 75–300 mg bd, gabapentin 300–1200 mg tds, amitriptyline/nortriptyline 10–75 mg, duloxetine 30–60 mg, venlafaxine, topical capsaicin 8% patch or lidocaine 5% plaster, tapentadol/tramadol short-term; carbamazepine (trigeminal); oral prednisolone short course (acute radiculopathy, limited evidence)."],
  [/tonsillitis|pharyngitis|sore throat|strep/i, "Phenoxymethylpenicillin 500 mg bd × 10 d; amoxicillin 50 mg/kg (max 1 g) daily × 10 d; benzathine benzylpenicillin IM (adherence/ARF risk); penicillin allergy: cefalexin 1 g bd, azithromycin 12 mg/kg (max 500 mg) × 5 d, clarithromycin; symptomatic: paracetamol, ibuprofen, benzydamine gargles, lozenges, single-dose dexamethasone 10 mg (severe)."],
];
export function findAllDrugs(condition: string): string | undefined { if (PRIORITY_TX.some(([re]) => re.test(condition)) || INFECTION_TX.some(([re]) => re.test(condition)) || /febrile (?:seizure|convulsion)/i.test(condition)) return undefined; if (/\b(?:dka|hhs|t1dm|lada|gdm)\b|ketoacidosis|hyperosmolar hyperglyc|type[ -]?1 diabet|latent autoimmune diabetes|gestational diabet|diabetes in pregnancy/i.test(condition)) return undefined; if (/\bdiabetes(?: mellitus)?\b/i.test(condition) && !/type[ -]?2 diabet|\bt2dm\b/i.test(condition)) return undefined; if (/anaemia|anemia/i.test(condition) && !/iron[ -]defic/i.test(condition)) return undefined; for (const [re, t] of ALL) if (re.test(condition)) return t; for (const [re, t] of MORE_DRUGS) if (re.test(condition)) return t; return undefined; }

/** Acquired compression neuropathies get conservative care and surgical referral, never genetics. */
const ENTRAPMENT: Entry[] = [
  [/pronator (teres )?syndrome/i, { tx: "Relative rest; avoid repetitive pronation and forceful gripping; physiotherapy with median nerve gliding; short-term splinting; simple analgesia or a short NSAID course", proc: "Nerve conduction studies/EMG when diagnosis unclear; ultrasound or MRI in selected cases", refer: "Hand or upper-limb surgeon if progressive weakness, thenar wasting or no improvement after 3–6 months" }],
  [/anterior interosseous/i, { tx: "Observation with activity modification and physiotherapy; most recover in months", proc: "Nerve conduction studies/EMG; MRI or ultrasound of forearm", refer: "Hand surgeon or neurology if no recovery at 3–6 months or a mass is found" }],
  [/cubital tunnel|ulnar (nerve )?(entrapment|neuropathy)/i, { tx: "Avoid prolonged elbow flexion and leaning on the elbow; night extension splint; elbow padding; nerve gliding physiotherapy", proc: "Nerve conduction studies/EMG", refer: "Hand or upper-limb surgeon if intrinsic wasting, weakness or failed 3–6 months conservative care" }],
  [/guyon|radial tunnel|posterior interosseous|wartenberg|tarsal tunnel|meralgia|peroneal (nerve )?(palsy|entrapment)|entrapment neuropath/i, { tx: "Remove the compressing cause (tight straps, posture, leaning); activity modification; physiotherapy and nerve gliding; simple analgesia", proc: "Nerve conduction studies/EMG; ultrasound or MRI if a space-occupying lesion is suspected", refer: "Hand, orthopaedic or neurology review if motor weakness, wasting or no improvement after 3–6 months" }],
];

export function findStandardTx(condition: string): Tx | undefined {
  for (const [re, tx] of PRIORITY_TX) if (re.test(condition)) return tx;
  for (const [re, tx] of INFECTION_TX) if (re.test(condition)) return tx;
  for (const [re, tx] of ENTRAPMENT) if (re.test(condition)) return tx;
  for (const [re, tx] of T) if (re.test(condition)) return { ...tx, all: findAllDrugs(condition) };
  for (const [re, tx] of FALLBACK) if (re.test(condition)) return tx;
  return undefined;
}

/** Ready-made special-action bundles triggered by words anywhere on the sheet. */
export const SPECIAL_ACTIONS: { key: string; triggers: RegExp; items: string[] }[] = [
  { key: "Sleep hygiene", triggers: /insomnia|sleep|fatigue|tired|depress|anxiety|apnoea|menopaus/i, items: ["Fixed wake time 7 days/wk", "Bed only for sleep/sex; leave bed if awake >20 min", "No screens 1 h before bed; dark, cool, quiet room", "No caffeine after midday, limit alcohol", "Daytime light & exercise; no naps >20 min"] },
  { key: "Voice hygiene", triggers: /hoarse|voice|dysphonia|laryng|vocal|throat/i, items: ["Voice rest; avoid shouting & whispering", "Sip water 2 L/day; steam inhalation", "Stop smoking, limit alcohol/caffeine", "Treat reflux; avoid throat clearing", "Use amplification if voice user"] },
  { key: "Bladder training", triggers: /incontinen|urgency|frequency|overactive bladder|nocturia|bladder/i, items: ["Bladder diary 3 days", "Delay voiding by 5–15 min, extend gradually", "Fluids 1.5–2 L; cut caffeine/fizzy drinks", "Pelvic floor exercises 3×10 daily"] },
  { key: "Bowel routine", triggers: /constipat|bowel|haemorrhoid|fissure|ibs|irritable/i, items: ["Fibre 25–30 g/day; fluids 2 L", "Toilet after breakfast, feet on footstool", "Don't ignore urge; no straining", "Daily walk"] },
  { key: "Back care", triggers: /back|spine|sciatica|lumbar|neck/i, items: ["Stay active; avoid bed rest", "Heat packs; lift with knees", "Core & stretching exercises", "Ergonomic desk & breaks every 30 min"] },
  { key: "Eye care", triggers: /eye|conjunctiv|vision|blephar|dry eye/i, items: ["Warm compress & lid hygiene bd", "20-20-20 screen rule", "No rubbing; hand hygiene", "Sunglasses outdoors"] },
  { key: "Ear care", triggers: /\bear\b|otitis|hearing|tinnitus|wax/i, items: ["Keep ears dry; earplugs swimming", "No cotton buds", "Avoid loud noise; hearing protection"] },
  { key: "Skin care", triggers: /eczema|dermatitis|itch|rash|psoriasis|dry skin|pruritus/i, items: ["Emollient twice daily & after bathing", "Soap-free wash, lukewarm short showers", "Cotton clothing; avoid irritants", "Short nails; cool compress for itch"] },
  { key: "Diet & fluids", triggers: /diarrh|vomit|gastro|dehydrat|nausea|diabet|obes|weight/i, items: ["Small frequent meals", "Oral rehydration if losses", "Limit sugar, processed foods, alcohol", "Dietitian referral if needed"] },
  { key: "Activity pacing", triggers: /fatigue|chronic pain|fibromyalg|long covid|post.?viral|weak/i, items: ["Plan activity–rest cycles", "Increase activity 10% per week", "Prioritise; avoid boom–bust"] },
  { key: "Breathing exercises", triggers: /breath|dyspnoea|asthma|copd|panic|hyperventil|anxiety/i, items: ["Slow breathing 4-in / 6-out for 5 min", "Pursed-lip breathing", "Check inhaler/spacer technique", "Smoke-free home"] },
  { key: "Pelvic floor", triggers: /pelvic|prolapse|incontinen|postnatal|pregnan|prostat/i, items: ["Squeeze & lift 10 s, ×10, three times daily", "Continence physio", "Avoid heavy lifting & straining"] },
  { key: "Foot care", triggers: /diabet|neuropath|foot|ulcer|peripheral arter/i, items: ["Check feet daily (mirror)", "Well-fitting shoes; never barefoot", "Moisturise, not between toes", "Podiatry review"] },
  { key: "Sick-day rules", triggers: /diabet|kidney|ckd|heart failure|addison|steroid|lithium/i, items: ["If vomiting/diarrhoea: pause SADMANS (SGLT2i, ACEi/ARB, diuretics, metformin, NSAIDs, sulfonylureas)", "Check glucose 4-hrly; keep fluids up", "Double hydrocortisone if adrenal insufficiency", "Seek help if unable to keep fluids down"] },
];

export function specialActionsFor(text: string) {
  return SPECIAL_ACTIONS.filter((s) => s.triggers.test(text));
}
