Summary: The AI continued the autonomous extraction of fellowship-standard Exam Studio content, processing conditions and presentations from the `src/data/cond/` directory.

### 1. MCQs Extracted from Conditions Library
The AI drafted 5 clinical MCQs with detailed rationales:
*   **C0125:** Contraindication of non-selective beta-blockers in Prinzmetal angina.
*   **C0143:** Blood culture protocol for Modified Duke Criteria (Infective Endocarditis).
*   **C0149:** Identification of Kussmaul sign as confirmatory for constrictive pericarditis.
*   **C0156:** Emergency management of immune checkpoint inhibitor-associated myocarditis (high-dose steroids).
*   **C0310:** Use of IV calcium gluconate for cardiac membrane stabilization in severe hyperkalaemia.

### 2. MCQs Extracted from Clinical Presentations Library
The AI drafted 3 medicolegal/statutory MCQs:
*   **P1495:** Mandatory coronial reporting for deaths following trauma-initiated surgical complications.
*   **P1425:** Focus on functional capacity and modified duties in Workers' Compensation.
*   **P1369:** Ethical prohibition of pharmaceutical-sponsored travel linked to prescribing targets.

### 3. Complete EMQ Set (Conduction/Arrhythmia)
The AI generated an 8-vignette EMQ set focusing on management steps for:
*   Mobitz II (PPM referral)
*   AVNRT (Modified Valsalva)
*   Hyperkalaemia (IV Calcium)
*   Torsades de Pointes (IV Magnesium)
*   Brugada Syndrome (Fever control)
*   ICI-Myocarditis (High-dose steroids)
*   Atrial Flutter (DOAC anticoagulation)
*   Vasovagal Syncope (Reassurance/Counter-pressure)

No file changes were made to the codebase. The AI is prepared to continue with further extraction blocks as requested.

Content:
### Section 1: MCQs Extracted from Conditions Library (Part 5: C# Monographs)

---

#### Item 1 (C0125: Vasospastic / Prinzmetal Angina & Contraindicated Medicines)
* **Domain:** Cardiovascular Therapeutics & Ischaemic Heart Disease (RACGP AKT)  
* **Difficulty:** Moderate  
* **Question Type:** Pharmacotherapy & Drug Safety

**Vignette:**  
A 42-year-old female smoker attends your clinic describing recurrent episodes of crushing retrosternal chest tightness that reliably awaken her from sleep between 3:00 AM and 5:00 AM. The episodes last 10–15 minutes and resolve promptly with sublingual glyceryl trinitrate. Daytime exercise tolerance is excellent with no exertional chest tightness. A coronary angiogram performed during a recent hospital admission revealed completely normal, smooth coronary arteries with zero fixed atherosclerotic plaques. A diagnosis of vasospastic (Prinzmetal) angina is confirmed.

**Question:**  
Which class of cardiovascular medication is strictly contraindicated in this patient because it blocks vasodilatory beta-2 receptors and provokes severe coronary vasospasm?

* A. Non-selective beta-blockers (e.g. propranolol)
* B. Dihydropyridine calcium channel blockers (e.g. amlodipine)
* C. Non-dihydropyridine calcium channel blockers (e.g. diltiazem)
* D. Long-acting organic nitrates (e.g. isosorbide mononitrate)
* E. Hydroxymethylglutaryl-CoA reductase inhibitors (e.g. atorvastatin)

* **Correct Answer:** **A. Non-selective beta-blockers (e.g. propranolol)**
* **Fellowship Rationale:**  
  * In vasospastic (variant or Prinzmetal) angina, coronary hyperreactivity causes transient transmural myocardial ischaemia with ST elevation. 
  * **Non-selective beta-blockers** (e.g. propranolol, carvedilol, labetalol) block vascular \(\beta_2\)-receptors that normally mediate coronary vasodilation. This leaves vascular \(\alpha_1\)-adrenergic receptors unopposed, precipitating severe coronary arterial spasm, myocardial infarction, or fatal arrhythmias. 
  * First-line medical therapy consists of **calcium channel blockers** (dihydropyridines like amlodipine or non-dihydropyridines like verapamil/diltiazem) combined with long-acting nitrates and aggressive smoking cessation.

---

#### Item 2 (C0143: Acute Infective Endocarditis & Blood Culture Protocols)
* **Domain:** Infectious Diseases / Cardiology (RACGP AKT / ACRRM StAMPS)  
* **Difficulty:** Difficult  
* **Question Type:** Diagnostic Investigation Sequencing

**Vignette:**  
A 54-year-old man with a mechanical prosthetic aortic valve presents with a 2-week history of fluctuating fevers, drenching night sweats, fatigue, and 4 kg weight loss. On examination, temperature is 38.6°C, heart rate is 98 bpm, and a new early diastolic murmur of aortic regurgitation is audible along the left sternal edge. Urinalysis demonstrates microscopic haematuria. Splinter haemorrhages are visible beneath the nail beds of the left hand. Infective endocarditis is strongly suspected.

**Question:**  
Prior to commencing empirical intravenous antimicrobial therapy, what is the mandatory blood culture sampling protocol required to satisfy the Modified Duke Criteria?

* A. Three sets of blood cultures obtained from separate venepuncture sites with at least 30–60 minutes between the first and last draw
* B. A single set of aerobic and anaerobic blood cultures taken from a newly inserted peripheral intravenous cannula
* C. Two sets of blood cultures obtained simultaneously from the same venepuncture puncture site
* D. Serial blood cultures drawn every 2 hours over 24 hours while delaying all hospital transfer
* E. Blood cultures obtained exclusively during the peak height of a febrile rigor

* **Correct Answer:** **A. Three sets of blood cultures obtained from separate venepuncture sites with at least 30–60 minutes between the first and last draw**
* **Fellowship Rationale:**  
  * The **Modified Duke Criteria** require microbiological confirmation of continuous bacteraemia/fungaemia. 
  * Prior to administering antibiotics, at least **three separate sets of blood cultures** (each consisting of an aerobic and anaerobic bottle, \(\ge 10\text{ mL}\) blood per bottle) must be collected from **separate peripheral venepuncture sites**, spaced over at least 30–60 minutes (or over 1 hour). 
  * Cultures must never be drawn from indwelling intravenous lines due to colonisation contamination. Because endocarditis bacteraemia is low-grade and continuous, drawing blood only during febrile spikes is unnecessary and delays urgent therapy.

---

#### Item 3 (C0149: Constrictive Pericarditis vs Cardiac Tamponade)
* **Domain:** Pericardial Diseases & Hemodynamics (RACGP AKT / ACRRM)  
* **Difficulty:** Very Difficult  
* **Question Type:** Physical Signs & Hemodynamic Differentiation

**Vignette:**  
A 61-year-old man with a past history of mediastinal mantle irradiation for Hodgkin lymphoma 20 years ago presents with progressive abdominal distension, peripheral oedema, and fatigue. On examination, he is normotensive (BP 118/76 mmHg) without pulsus paradoxus. His jugular venous pressure (JVP) is elevated to the angle of the jaw and, paradoxically, rises further during inspiration. Inspection of the internal jugular venous waveform demonstrates sharp, prominent *y*-descents. Precordial auscultation reveals an early diastolic sound heard 100 ms after \(S_2\). A plain chest CT demonstrates extensive pericardial calcification encircling the ventricles.

**Question:**  
What is the eponym for the inspiratory rise in jugular venous pressure, and what diagnosis does this physical finding specifically confirm?

* A. Kussmaul sign; Constrictive pericarditis
* B. Beck triad; Acute cardiac tamponade
* C. Carvallo sign; Severe tricuspid regurgitation
* D. Corrigan pulse; Severe aortic regurgitation
* E. Ewart sign; Massive pericardial effusion

* **Correct Answer:** **A. Kussmaul sign; Constrictive pericarditis**
* **Fellowship Rationale:**  
  * Normally, inspiration creates negative intrathoracic pressure, increasing venous return to the right heart and causing the JVP to fall. In **constrictive pericarditis**, the rigid, fibrotic, calcified pericardium prevents the right ventricle from expanding to accommodate this increased venous return. The increased venous blood backs up into the superior vena cava, causing a **paradoxical inspiratory rise in jugular venous pressure (Kussmaul sign)**. 
  * The sharp early diastolic dip in ventricular pressure generates prominent *y*-descents and the characteristic early diastolic **pericardial knock**. 
  * In contrast, acute cardiac tamponade causes *pulsus paradoxus* (an exaggerated expiratory-inspiratory drop in systolic BP >10 mmHg) with blunted or absent *y*-descents, and Kussmaul sign is absent.

---

#### Item 4 (C0156: Immune Checkpoint Inhibitor-Associated Myocarditis)
* **Domain:** Oncology Adverse Events & Acute Pharmacotherapy (RACGP AKT)  
* **Difficulty:** Very Difficult  
* **Question Type:** Immuno-Oncology Emergency Management

**Vignette:**  
A 63-year-old female receiving combination immunotherapy with nivolumab (anti-PD-1) and ipilimumab (anti-CTLA-4) for metastatic cutaneous melanoma presents 3 weeks after her second cycle with severe fatigue, exertional breathlessness, and mild ptosis. An ECG reveals new bifascicular block (right bundle branch block with left anterior fascicular block). High-sensitivity cardiac troponin T is markedly elevated at 1,420 ng/L (baseline normal). Echocardiogram reveals an ejection fraction of 52% with patchy global hypokinesis.

**Question:**  
What is the immediate, life-saving medical management for this immune-related adverse event?

* A. Immediately withhold immunotherapy and administer high-dose intravenous methylprednisolone (1,000 mg daily)
* B. Continue immunotherapy with reduced doses and initiate oral metoprolol 25 mg daily
* C. Administer intravenous broad-spectrum antibiotics and arrange an outpatient cardiac MRI in 4 weeks
* D. Provide reassurance that troponin elevation is an expected, self-limiting biomarker of immune checkpoint activation
* E. Commence oral aspirin and ticagrelor loading for suspected type 1 acute coronary syndrome

* **Correct Answer:** **A. Immediately withhold immunotherapy and administer high-dose intravenous methylprednisolone (1,000 mg daily)**
* **Fellowship Rationale:**  
  * **Immune checkpoint inhibitor (ICI)-associated myocarditis** is a rare (1–2%) but catastrophic immune-related adverse event carrying a case fatality rate approaching 40–50%. It frequently presents within the first 6–12 weeks of therapy, often overlapping with myasthenia gravis (ptosis) or myositis. 
  * At the earliest clinical or biomarker suspicion of ICI-myocarditis (elevated troponin, conduction block, or arrhythmias), **immunotherapy must be immediately withheld**, and **high-dose intravenous corticosteroid therapy (methylprednisolone 500–1,000 mg IV daily for 3 days)** initiated without delay. 
  * Secondary immunosuppression (e.g. abatacept, mycophenolate, or infliximab) is added if troponin fails to decline within 24–48 hours.

---

#### Item 5 (C0310: Severe Hyperkalaemia & Membrane Stabilisation)
* **Domain:** Nephrology, Fluid & Electrolyte Emergencies (RACGP AKT / ACRRM)  
* **Difficulty:** Moderate  
* **Question Type:** Emergency Medical Management Sequencing

**Vignette:**  
A 68-year-old man with diabetic nephropathy (baseline eGFR 28 mL/min/1.73m²) is started on spironolactone and ramipril by a locum practitioner. He presents to your regional urgent care centre with severe generalised muscular weakness and nausea. An immediate point-of-care venous blood gas reveals a serum potassium of 7.4 mmol/L. A 12-lead ECG demonstrates tall, symmetrical, peaked "tented" T-waves, widening of the QRS complex (142 ms), and flattening of the P-waves.

**Question:**  
What is the first and most urgent medical step to prevent lethal ventricular fibrillation or asystole?

* A. Intravenous calcium gluconate 10% (10 mL over 2–5 minutes) or calcium chloride under cardiac monitoring
* B. Intravenous short-acting insulin 10 units with 50 mL of 50% glucose (or 250 mL of 10% glucose)
* C. Nebulised salbutamol (10–20 mg) via oxygen-driven nebuliser
* D. Oral sodium polystyrene sulfonate (Resonium A) 30 g in water
* E. Intravenous furosemide 80 mg bolus with normal saline hydration

* **Correct Answer:** **A. Intravenous calcium gluconate 10% (10 mL over 2–5 minutes) or calcium chloride under cardiac monitoring**
* **Fellowship Rationale:**  
  * In severe hyperkalaemia (\(K^+ > 6.5\text{ mmol/L}\)) with **electrocardiographic abnormalities** (peaked T waves, QRS widening, PR prolongation), the immediate life-saving priority is **antagonising the cardiac membrane toxicity**. 
  * **Intravenous calcium gluconate 10% (10 mL)** or calcium chloride raises the cardiac action potential threshold, restores the resting membrane potential gradient, and stabilises myocyte excitability, preventing deterioration into ventricular fibrillation. Its onset is instantaneous (1–3 minutes), but its effect lasts only 30–60 minutes. 
  * Importantly, calcium does **not** lower serum potassium. Once membrane stabilisation is achieved, intracellular shifting agents (insulin + dextrose, salbutamol) and potassium-eliminating therapies (dialysis, resonium, loop diuretics) must be administered.

---

### Section 2: MCQs Extracted from Clinical Presentations Library (Part 1: P# Sheets)

---

#### Item 6 (P1495 / Death Certification: Reportable Deaths to the State Coroner)
* **Domain:** Statutory Medicolegal Practice & Death Certification (RACGP AKT / ACRRM)  
* **Difficulty:** Moderate  
* **Question Type:** Legal Mandates & Coronial Jurisdiction

**Vignette:**  
An 86-year-old woman with severe Alzheimer dementia, osteoporosis, and atrial fibrillation slips on a wet bathroom floor at her residential aged care facility, sustaining a displaced fracture of the left femoral neck. She undergoes successful surgical hemiarthroplasty under general anaesthesia. Three days post-operatively, she develops hospital-acquired aspiration pneumonia and dies in the ward. Her daughter asks the treating doctor to complete a standard Medical Certificate of Cause of Death (MCCD) so the family can proceed with funeral arrangements.

**Question:**  
Under Australian state and territory Coroners Acts, what is the legal obligation of the medical practitioner?

* A. The death must be reported to the Coroner; the doctor cannot legally issue a Medical Certificate of Cause of Death
* B. The doctor can issue the death certificate listing "hypostatic pneumonia due to dementia" as the primary cause
* C. The doctor may issue the death certificate if the operating orthopaedic surgeon gives written verbal consent
* D. The death is not reportable because the patient died from natural pneumonia more than 24 hours after anaesthesia
* E. The doctor issues the death certificate after obtaining written indemnity from the nursing home director

* **Correct Answer:** **A. The death must be reported to the Coroner; the doctor cannot legally issue a Medical Certificate of Cause of Death**
* **Fellowship Rationale:**  
  * Under Australian Coroners legislation, a death is legally a **"reportable death"** if it: (1) occurred as a result of an accident, injury, or trauma (even if the immediate fatal mechanism was a complication like pneumonia or pulmonary embolism), (2) occurred during or following an invasive procedure where the procedure contributed, (3) was unnatural, violent, or unexpected, or (4) occurred in care or custody. 
  * Because the fractured neck of femur was caused by a fall (an unnatural traumatic event) that initiated the unbroken sequence of events leading to surgery, immobilisation, and terminal pneumonia, it is a **coronial case**. 
  * When a death is reportable, a medical practitioner is **statutorily prohibited from completing a death certificate**; the Coroner must be formally notified.

---

#### Item 7 (P1425: Workers' Compensation & Initial Certificate of Capacity)
* **Domain:** Occupational Medicine & Workers' Compensation (RACGP AKT)  
* **Difficulty:** Moderate  
* **Question Type:** Statutory Certification & Functional Capacity

**Vignette:**  
A 34-year-old warehouse logistics worker presents 24 hours after lifting a 25 kg box, reporting acute mechanical lumbar pain radiating into both buttocks with no neurological signs or red flags. He requests a WorkCover Certificate of Capacity stating *"unfit for any work whatsoever for 4 weeks"*. His employer contacts your practice stating they have immediate seated administrative duties available (inventory data entry) requiring no lifting, bending, or prolonged standing.

**Question:**  
In accordance with Australian clinical guidelines for the diagnosis and management of work-related musculoskeletal injuries and state workers' compensation legislation, what is the best practice approach to completing the initial Certificate of Capacity?

* A. Focus on functional capacities, specify safe physical restrictions (e.g. lift <5 kg, seated desk work), and certify fitness for suitable modified duties
* B. Comply with the patient's request for 4 weeks of total work incapacity to allow complete passive bed rest
* C. Advise the patient to resign from his employment to prevent exacerbating his spinal pathology
* D. Order an immediate non-urgent lumbar spine MRI before formulating any work capacity recommendations
* E. Refuse to issue any workers' compensation documentation until an employer representative attends the consultation

* **Correct Answer:** **A. Focus on functional capacities, specify safe physical restrictions (e.g. lift <5 kg, seated desk work), and certify fitness for suitable modified duties**
* **Fellowship Rationale:**  
  * Modern workers' compensation systems operate under the **"Health Benefits of Good Work"** consensus framework. Prolonged absence from the workplace is clinically proven to lead to chronic disability, psychological morbidity, and long-term unemployment. 
  * The Certificate of Capacity is a medical document designed to highlight **what the worker CAN do (capacities)** rather than solely what they cannot do. 
  * The GP should certify the patient as fit for **suitable modified duties**, specifying clear, safe functional parameters (e.g. max lifting weight, sitting/standing breaks, no awkward postures). Prolonged total incapacity for acute mechanical back pain without neurological deficit is counter-therapeutic and breaches best practice guidelines.

---

#### Item 8 (P1369: Pharmaceutical Industry Interactions & Mandatory Transparency)
* **Domain:** Professional Ethics, Dual Agency & Conflicts of Interest (RACGP AKT)  
* **Difficulty:** Moderate  
* **Question Type:** Conflict of Interest Management

**Vignette:**  
A medical representative from a multinational pharmaceutical manufacturer visits your general practice to promote a newly PBS-listed Sodium-Glucose Co-Transporter-2 (SGLT2) inhibitor. At the end of the presentation, the representative offers to fully fund your registration, 5-star hotel accommodation, and business-class flights to attend an upcoming 3-day cardiology masterclass in Hawaii, on the condition that your practice participates in an unblinded post-marketing "clinical experience audit" by initiating 20 new patients on their specific brand of SGLT2 inhibitor.

**Question:**  
Under Medicines Australia Code of Conduct and the Medical Board Code of Conduct, what is the ethical and regulatory status of this offer?

* A. The offer is an unethical financial inducement linked directly to prescribing targets and must be declined
* B. The offer may be accepted provided the educational sessions are accredited for CPD points by the RACGP
* C. The offer is acceptable if the general practitioner donates 50% of the travel costs to a local health foundation
* D. The offer is acceptable provided the doctor discloses the financial sponsorship to each patient initiated on the medicine
* E. The offer is permitted under Australian law because the medication is subsidised on the Pharmaceutical Benefits Scheme

* **Correct Answer:** **A. The offer is an unethical financial inducement linked directly to prescribing targets and must be declined**
* **Fellowship Rationale:**  
  * The Medicines Australia Code of Conduct and Medical Board of Australia standards strictly forbid pharmaceutical companies and doctors from entering into arrangements where **hospitality, travel, accommodation, or financial benefits are tied directly or indirectly to prescribing volumes or product switching**. 
  * A "clinical experience audit" that requires initiating a specific quota of patients on a commercial drug in exchange for luxury travel constitutes an unlawful kickback and commercial inducement. 
  * Clinical prescribing must be based entirely on objective medical evidence, clinical need, and patient benefit, completely free from commercial conflicts of interest.

---

### Section 3: Complete Fellowship EMQ Set (8 Vignettes)

* **Theme:** Conduction Disorders, Syncope & Arrhythmias (RACGP AKT / ACRRM Fellowship)  
* **Question Kind:** Most Appropriate Management  
* **Lead-in:** For each of the following patients presenting with arrhythmias, conduction abnormalities, or syncope, select the single most appropriate initial management step from the option list. Each option may be used once, more than once, or not at all.

#### Option List (14 Homogeneous Choices)
* **A.** Immediate intravenous adenosine (6 mg rapid bolus)
* **B.** Immediate intravenous calcium gluconate 10% (10 mL)
* **C.** Immediate intravenous magnesium sulfate (2 g over 10–15 minutes)
* **D.** Immediate intravenous atropine (500 mcg)
* **E.** Immediate unsynchronised electrical defibrillation (200 J biphasic)
* **F.** Immediate synchronised DC cardioversion (100–200 J)
* **G.** Modified Valsalva manoeuvre (semi-recumbent strain + passive leg raise)
* **H.** Urgent elective referral for permanent pacemaker (PPM) implantation
* **I.** Immediate withdrawal of culprit medicines and aggressive fever reduction (paracetamol)
* **J.** High-dose intravenous methylprednisolone (1,000 mg daily)
* **K.** Oral anticoagulation with a direct oral anticoagulant (DOAC, e.g. apixaban)
* **L.** Oral verapamil (180 mg sustained release daily)
* **M.** Reassurance and advice regarding physical counter-pressure manoeuvres
* **N.** Intravenous normal saline infusion and observation

---

#### Case Vignettes

##### Vignette 1
A 76-year-old retired farmer with exertional lightheadedness has an ECG showing sinus rhythm with constant, fixed PR intervals of 180 ms. Every third P wave fails to conduct to the ventricles, resulting in a dropped QRS complex. The QRS duration is 138 ms with a right bundle branch block pattern. He is hemodynamically stable.  
* **Answer:** **H. Urgent elective referral for permanent pacemaker (PPM) implantation**  
* *Explanation:* Mobitz Type II second-degree AV block carries an unpredictable risk of sudden progression to complete heart block and asystole. Permanent pacemaker implantation is mandatory even if asymptomatic.

##### Vignette 2
A 27-year-old female presents with sudden-onset regular palpitations (185 bpm) that started while at her desk. BP is 118/74 mmHg and oxygen saturation is 99%. An ECG confirms a narrow-complex regular tachycardia (AVNRT) without ischaemic ST changes. She is fully alert and hemodynamically stable.  
* **Answer:** **G. Modified Valsalva manoeuvre (semi-recumbent strain + passive leg raise)**  
* *Explanation:* In stable SVT/AVNRT, the modified Valsalva manoeuvre is the first-line non-pharmacological procedure, with a cardioversion success rate exceeding 40%.

##### Vignette 3
A 68-year-old male with end-stage renal disease misses two hemodialysis sessions. Point-of-care potassium is 7.6 mmol/L. The 12-lead ECG shows widening of the QRS complexes (148 ms) and tall, peaked, symmetrical T waves. BP is 98/58 mmHg.  
* **Answer:** **B. Immediate intravenous calcium gluconate 10% (10 mL)**  
* *Explanation:* Severe hyperkalaemia with ECG conduction widening requires immediate membrane stabilisation with IV calcium to prevent catastrophic ventricular fibrillation or asystolic arrest.

##### Vignette 4
A 71-year-old woman taking citalopram and indapamide develops torsades de pointes with a measured baseline QTc of 550 ms. She is conscious with a pulse, and the polymorphic VT terminates spontaneously after 10-second runs. Serum magnesium is 0.82 mmol/L (normal).  
* **Answer:** **C. Immediate intravenous magnesium sulfate (2 g over 10–15 minutes)**  
* *Explanation:* IV magnesium sulfate is the definitive emergency treatment of choice for torsades de pointes associated with acquired QT prolongation, regardless of baseline serum magnesium.

##### Vignette 5
A 31-year-old man with a known family history of sudden nocturnal death presents with a high fever (39.5°C) and cough. A 12-lead ECG reveals a prominent coved ST-segment elevation >2 mm followed by an inverted T-wave in leads V1 and V2 (Type 1 Brugada pattern).  
* **Answer:** **I. Immediate withdrawal of culprit medicines and aggressive fever reduction (paracetamol)**  
* *Explanation:* Hyperthermia dramatically alters mutant SCN5A sodium channel gating kinetics in Brugada syndrome, triggering ventricular fibrillation. Immediate, aggressive fever control with paracetamol is life-saving.

##### Vignette 6
A 59-year-old female receiving nivolumab and ipilimumab for metastatic melanoma presents with progressive dyspnoea, fatigue, and new complete right bundle branch block. Troponin T is markedly elevated at 1,180 ng/L and echocardiogram reveals new global LV hypokinesis.  
* **Answer:** **J. High-dose intravenous methylprednisolone (1,000 mg daily)**  
* *Explanation:* Immune checkpoint inhibitor-induced myocarditis is a fulminant emergency requiring immediate cessation of immunotherapy and high-dose intravenous corticosteroid pulse therapy.

##### Vignette 7
A 69-year-old male with long-standing essential hypertension and well-controlled type 2 diabetes presents for review. A routine 12-lead ECG reveals typical atrial flutter with a 4:1 AV block and a ventricular rate of 72 bpm. He is asymptomatic, with normal renal function and a calculated \(CHA_2DS_2\text{-VA}\) score of 3.  
* **Answer:** **K. Oral anticoagulation with a direct oral anticoagulant (DOAC, e.g. apixaban)**  
* *Explanation:* Atrial flutter carries a thromboembolic stroke risk identical to atrial fibrillation. In a patient with a \(CHA_2DS_2\text{-VA}\) score \(\ge 2\), oral anticoagulation with a DOAC is indicated.

##### Vignette 8
A 19-year-old female medical student faints while observing a surgical venepuncture. She experienced 60 seconds of lightheadedness, nausea, and diaphoresis prior to collapsing. Recovery was immediate upon lying supine. Examination and ECG are completely normal.  
* **Answer:** **M. Reassurance and advice regarding physical counter-pressure manoeuvres**  
* *Explanation:* Classic vasovagal (neurocardiogenic) syncope with a clear autonomic prodrome and situational trigger requires reassurance, avoidance of triggers, and physical counter-pressure techniques.