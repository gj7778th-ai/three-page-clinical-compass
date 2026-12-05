Summary: The AI continued the autonomous extraction and drafting of fellowship-standard content for the Exam Studio and GP Atlas, focusing on vascular conditions, electrophysiology emergencies, and medicolegal/ethical presentations.

### 1. Key MCQs Extracted
*   **C0018 (Pulmonary Hypertension):** V/Q lung scintigraphy is the mandatory screening test for CTEPH (Group 4 PH).
*   **C0022 (Subclavian Steal):** Pathophysiology involves retrograde flow down the vertebral artery causing vertebrobasilar insufficiency.
*   **C0023 (SVC Syndrome):** Immediate management includes head elevation, IV dexamethasone, and urgent CT/oncology referral.
*   **C0027 (WPW):** AV nodal blockers (verapamil/diltiazem/digoxin) are strictly contraindicated in pre-excited AF due to risk of VF.
*   **P1630 (Non-Fatal Strangulation):** Requires urgent CTA of neck vessels to exclude blunt carotid/vertebral artery dissection.
*   **P1650 (DFV Documentation):** Essential practice safety includes flagging files as high privacy, suppressing automated communication, and opting out of MHR event uploads.
*   **P1640 (Financial Abuse):** Clinicians must conduct private assessments; an EPOA does not override the patient’s right to confidential consultation.

### 2. Complete EMQ Set: Tachyarrhythmias & Syncope
The AI generated an 8-vignette EMQ set focused on the differential diagnosis of syncope and palpitations, covering:
*   **AVNRT** (Pseudo-r' in V1), **WPW with pre-excited AF** (contraindication of nodal blockers), **Brugada Syndrome** (Type 1 coved ST elevation), **Sinus Node Dysfunction** (Tachy-brady syndrome), **Monomorphic VT** (AV dissociation/concordance), **3rd-degree Heart Block** (cannon 'a' waves), **Torsades de Pointes** (drug-induced QT prolongation), and **Vasovagal Syncope** (situational triggers).

### 3. Repository Updates
*   Executed Python scripts to audit monograph files (C0016–C0030) and presentation files (P1610–P1650).
*   Updated the backup archive `/tmp/GP_Atlas_Chat_Extracts_and_Guides_Archive.zip` with the new content.
*   No codebase changes were made.

The AI is continuing the autonomous extraction process.

Content:
### Part A: Conditions-Derived Fellowship MCQs (Part 5 Monographs: Vascular & Electrophysiology)

---

#### Item 1: Pulmonary Vascular Disease — Pulmonary Hypertension Workup
*From Condition Monograph C0018 (Pulmonary Hypertension)*

A 58-year-old woman presents to general practice with a 6-month history of progressive exertional breathlessness and fatigue. She has a past history of deep vein thrombosis 3 years ago following an ankle fracture, for which she completed 6 months of apixaban. On examination, blood pressure is 122/76 mmHg, heart rate is 78 beats/min regular, and room air oxygen saturation is 94% at rest, dropping to 88% after walking 50 metres. Cardiac auscultation reveals an accentuated, loud pulmonary component of the second heart sound (P2) and a soft pansystolic murmur at the left lower sternal border that increases with inspiration. Jugular venous pressure is elevated 4 cm above the sternal angle with prominent v waves. Transthoracic echocardiography demonstrates right ventricular enlargement, flattened interventricular septum, and an estimated right ventricular systolic pressure (RVSP) of 58 mmHg with normal left ventricular systolic and diastolic function.

According to Australian and international pulmonary hypertension guidelines, which of the following investigations is mandatory as the next step to definitively rule out Chronic Thromboembolic Pulmonary Hypertension (CTEPH, Group 4 PH)?

- **A.** Contrast-enhanced CT pulmonary angiogram (CTPA).
- **B.** Radionuclide ventilation-perfusion (V/Q) lung scintigraphy.
- **C.** High-resolution computed tomography (HRCT) of the chest.
- **D.** 6-minute walk test paired with continuous pulse oximetry.
- **E.** Cardiopulmonary exercise testing (CPET) with arterial line sampling.

**Correct Answer:** **B**

**Clinical Explanation:**
In the diagnostic evaluation of unexplained pulmonary hypertension (PH), **ventilation-perfusion (V/Q) scintigraphy** is the mandatory, gold-standard screening test of choice to evaluate for Chronic Thromboembolic Pulmonary Hypertension (CTEPH, WHO Group 4). A completely normal V/Q scan rules out CTEPH with a sensitivity approaching 96–100% and negative predictive value near 100%. CTPA (A), while highly sensitive for acute proximal pulmonary embolism, has a significantly lower sensitivity (~70–80%) for chronic organized, web-like, or microvascular thromboembolic disease in distal pulmonary arteries and can falsely miss operable CTEPH. Diagnosing CTEPH is crucial because it is the only form of pulmonary hypertension that is potentially curable via pulmonary endarterectomy (PEA) or balloon pulmonary angioplasty (BPA). HRCT (C) evaluates Group 3 (interstitial lung disease) but does not rule out thromboembolic disease.

---

#### Item 2: Vascular Medicine — Subclavian Steal Syndrome
*From Condition Monograph C0022 (Subclavian Steal Syndrome)*

A 64-year-old male bricklayer presents with recurrent episodes of vertigo, ataxia, and blurred vision occurring exclusively while performing overhead masonry work with his left arm. He also notes a heavy, aching fatigue in his left forearm during vigorous lifting that resolves within 5 minutes of resting. On physical examination, the left radial pulse is delayed and diminished compared to the right. Brachial blood pressure is 148/86 mmHg in the right arm and 118/74 mmHg in the left arm (inter-arm systolic blood pressure difference of 30 mmHg). A harsh systolic bruit is audible over the left supraclavicular fossa. Cardiac auscultation and cranial nerve examination are otherwise normal.

What is the underlying pathophysiology responsible for his transient neurological symptoms?

- **A.** Transient compression of the anterior inferior cerebellar artery (AICA) by the scalene anterior muscle.
- **B.** Microembolization of cholesterol crystals from the ascending aorta to the left posterior cerebral artery.
- **C.** Retrograde blood flow down the left vertebral artery to supply the post-stenotic left subclavian artery, stealing perfusion from the basilar artery.
- **D.** Intermittent kinking of the left internal carotid artery during left shoulder abduction.
- **E.** Vasospastic Raynaud phenomenon involving the vertebrobasilar junction.

**Correct Answer:** **C**

**Clinical Explanation:**
Subclavian Steal Syndrome (SSS) occurs when severe stenosis or occlusion of the proximal subclavian artery (most commonly the left subclavian, proximal to the origin of the vertebral artery) causes a significant pressure drop distal to the obstruction. When the ipsilateral upper extremity exercises, metabolic vasodilation lowers vascular resistance in the arm. Blood is consequently **diverted in a retrograde direction down the ipsilateral vertebral artery** (drawing blood away from the basilar artery and circle of Willis) to perfuse the exercising limb ("stealing" posterior cerebral circulation). This leads to classic vertebrobasilar insufficiency symptoms (vertigo, diplopia, ataxia, syncope) triggered by arm exertion, accompanied by ipsilateral upper-limb claudication, pulse deficit, and a marked inter-arm systolic blood pressure discrepancy (>15–20 mmHg). Diagnosis is confirmed by Doppler ultrasonography demonstrating reversed flow in the vertebral artery, followed by CTA/MRA for surgical or endovascular planning.

---

#### Item 3: Oncological Emergencies — Superior Vena Cava (SVC) Syndrome
*From Condition Monograph C0023 (Superior Vena Cava Syndrome)*

A 61-year-old man with a 45-pack-year smoking history presents to the emergency department with a 2-week history of progressive shortness of breath, fullness in his head, and swelling of his face, neck, and both arms. He notes that the facial swelling is worst in the morning upon waking and when bending forwards to tie his shoelaces. On examination, there is striking periorbital oedema, plethoric cyanotic facial discolouration, and prominent, non-pulsatile distended superficial veins across the anterior chest wall and neck. When he is asked to elevate both arms above his head for 1 minute, his facial congestion rapidly intensifies and he develops audible inspiratory stridor and dizziness (positive Pemberton sign).

Which of the following is the most appropriate immediate medical management step?

- **A.** Place the patient in the supine position with bilateral leg elevation to improve preload, and administer intravenous furosemide 80 mg.
- **B.** Elevate the head of the bed to >45 degrees, administer high-flow oxygen, give intravenous dexamethasone (e.g., 8–16 mg), and arrange an urgent contrast CT chest and radiation oncology/interventional radiology consultation.
- **C.** Perform immediate emergent cricothyroidotomy at the bedside.
- **D.** Initiate urgent therapeutic anticoagulation with therapeutic enoxaparin 1.5 mg/kg SC as the sole definitive intervention.
- **E.** Administer intravenous mannitol 20% 500 mL over 15 minutes.

**Correct Answer:** **B**

**Clinical Explanation:**
The patient has acute Superior Vena Cava (SVC) Syndrome with impending airway compromise (stridor and dizziness on arm elevation, demonstrating severe laryngeal and cerebral oedema). The most common etiology is intrathoracic malignancy (small-cell or non-small cell lung carcinoma, or high-grade lymphoma). Immediate initial stabilization requires:
1. **Head-of-bed elevation (>45 degrees)** to reduce hydrostatic venous pressure in the head, neck, and upper airway.
2. **Supplemental oxygen** to treat hypoxaemia.
3. **High-dose intravenous corticosteroids (e.g., Dexamethasone 8–16 mg IV)** to reduce peritumoral oedema and mitigate acute airway obstruction, particularly if lymphoma or radiation therapy is planned.
4. Urgent contrast-enhanced CT chest to identify the anatomical site of obstruction and guide emergency endovascular stenting (which provides rapid symptomatic relief in >90% of cases within 24–48 hours) or urgent radiotherapy. Supine positioning (A) worsens cerebral venous congestion and airway compromise. Cricothyroidotomy (C) is reserved for complete, un-intubatable airway loss; non-invasive positional and medical measures should precede invasive airway procedures.

---

#### Item 4: Emergency Electrophysiology — WPW Syndrome with Atrial Fibrillation
*From Condition Monograph C0027 (Wolff-Parkinson-White Syndrome)*

A 26-year-old man with known Wolff-Parkinson-White (WPW) syndrome presents to the emergency department feeling acutely unwell with rapid, pounding palpitations, chest tightness, and lightheadedness. On examination, blood pressure is 105/70 mmHg, heart rate is irregular at 190–220 beats/min, and respiratory rate is 22 breaths/min. The 12-lead ECG reveals an irregularly irregular wide-complex tachycardia with marked beat-to-beat variability in QRS morphology, width, and RR intervals, with ventricular rates occasionally exceeding 250 beats/min (pre-excited atrial fibrillation).

Which of the following pharmacological agents is **strictly contraindicated** because it risks precipitating ventricular fibrillation and cardiac arrest?

- **A.** Intravenous procainamide.
- **B.** Intravenous ibutilide.
- **C.** Intravenous verapamil.
- **D.** Intravenous flecainide.
- **E.** Intravenous amiodarone (with electrical cardioversion on standby).

**Correct Answer:** **C**

**Clinical Explanation:**
In pre-excited atrial fibrillation (AF conducting over an accessory pathway in WPW syndrome), impulses bypass the normal decremental delay of the AV node and conduct 1:1 down the accessory pathway at extremely rapid rates. Administering **AV nodal blocking agents—specifically verapamil, diltiazem, digoxin, adenosine, and beta-blockers—is strictly contraindicated**. Blocking the AV node blocks normal conduction down the His-Purkinje system, which paradoxically forces all electrical impulses preferentially down the accessory pathway. Furthermore, calcium channel blockers cause peripheral vasodilation and reflex sympathetic discharge, which shortens the refractory period of the accessory pathway. This can accelerate the ventricular rate into 1:1 conduction >300 bpm, degenerating into **ventricular fibrillation and sudden cardiac death**. Hemodynamically unstable pre-excited AF requires immediate direct current cardioversion (DCCV). If hemodynamically stable, intravenous antiarrhythmics that prolong accessory pathway refractoriness (such as **procainamide** or **ibutilide**) are preferred.

---

### Part B: Presentations-Derived Fellowship MCQs (Part 1 Chapters: Family Violence & Medicolegal Care)

---

#### Item 5: Domestic & Family Violence — Non-Fatal Strangulation Screening
*From Presentation P1630 (Domestic Physical Assault & Non-Fatal Strangulation)*

A 31-year-old woman attends your general practice accompanied by her sister. She discloses that last night her ex-partner assaulted her by pinning her against the wall and placing both hands firmly around her throat, squeezing until "everything went black and I passed out." She regained consciousness on the floor with involuntary urinary incontinence. This morning, she notices painful swallowing (odynophagia) and hoarseness of her voice. On examination, she is afebrile with normal vital signs. You note faint petechiae over both eyelids and the soft palate, subtle linear contusions on the lateral neck, and mild tenderness over the thyroid cartilage.

According to the RACGP Guidelines (*Abuse and Violence: Working with our patients in general practice*, the "White Book") and Australian emergency trauma protocols, which of the following is the most critical immediate medical investigation and escalation?

- **A.** Reassure her that soft tissue neck bruising resolves spontaneously, prescribe paracetamol-codeine, and review in 1 week.
- **B.** Perform an urgent in-clinic flexible nasendoscopy and discharge with an ice pack.
- **C.** Arrange immediate emergency department transfer for urgent CT Angiography (CTA) of the neck vessels to rule out blunt carotid/vertebral artery dissection and occult laryngeal fracture.
- **D.** Order an outpatient plain soft tissue lateral neck X-ray to be completed within 14 days.
- **E.** Prescribe empirical prophylactic broad-spectrum oral antibiotics for mucosal contamination.

**Correct Answer:** **C**

**Clinical Explanation:**
Non-fatal strangulation (NFS) in intimate partner violence is a recognized marker of extreme lethality, multiplying the victim's subsequent risk of attempted or completed homicide by >700% (7-fold). Strangulation involving loss of consciousness, incontinence, petechiae, dysphonia/hoarseness, odynophagia, or laryngeal tenderness represents severe mechanical trauma. The most dangerous occult complications include:
1. **Blunt traumatic cerebrovascular injury (TCVI):** Carotid or vertebral artery intimal tears, dissection, thrombosis, and delayed embolic stroke, which can manifest hours to weeks after the assault.
2. **Fractured hyoid bone or thyroid/cricoid cartilage** with delayed progressive soft tissue haematoma and catastrophic airway compromise.
Emergency transfer for **CT Angiography (CTA) of the neck (carotid/vertebral arteries)** is the standard of care to exclude dissection, pseudoaneurysm, and laryngeal disruption. Outpatient radiographs (D) miss arterial dissections, and delaying care (A) risks preventable fatal stroke.

---

#### Item 6: Clinical Governance & Privacy — Electronic Health Record Safety in DFV
*From Presentation P1650 (DFV Documentation & Confidentiality)*

A 34-year-old female patient presents to your practice for medical management and documentation of facial and torso injuries sustained during an assault by her husband. She explicitly shares that her husband monitors her telephone, has access to her shared email account, frequently reviews her credit card statements, and has access to their linked family Medicare account. She plans to leave the home with her two young children next week once safe accommodation is secured.

Which of the following actions is essential within the practice electronic medical record and practice management software to ensure her ongoing safety?

- **A.** Upload a detailed clinical summary titled "Domestic Violence Assault Report" directly to her My Health Record so emergency departments have access.
- **B.** Flag the file as "Record Confidential / High Privacy," suppress automated SMS appointment reminders and telehealth links, bill the consultation privately without sending a receipt, and document factual, objective descriptions without subjective character judgments.
- **C.** Send a certified letter detailing the abuse to her home postal address for her legal records.
- **D.** Refuse to document the assault in her medical notes to prevent the husband's lawyer from subpoenaing the records.
- **E.** Call the husband directly to advise him that the clinic is aware of the assault and warn him to cease.

**Correct Answer:** **B**

**Clinical Explanation:**
In domestic and family violence (DFV), clinical records and practice communication channels pose severe safety risks if breached by an abusive partner with coercive control. Essential primary care safety actions include:
1. **EHR Confidentiality:** Setting the file to restricted/confidential access, preventing unauthorised staff viewing.
2. **Communication suppression:** Suppressing automated SMS appointment reminders, survey messages, and email notifications that the perpetrator could intercept.
3. **My Health Record (MHR) management:** Restricting or opting out of automatic upload of event summaries, pathology requests, or prescription records to MHR, which linked family members or shared portal access could expose.
4. **Billing safety:** Ensuring Medicare item codes or receipts do not inadvertently reveal appointment times or clinic locations.
5. **Objective documentation:** Recording verbatim quotes ("Patient states: 'My partner punched me...'"), objective injury maps, and body diagrams rather than emotional opinions. Calling the perpetrator (E) drastically escalates lethality and places the patient in imminent mortal danger.

---

#### Item 7: Elder Abuse & Financial Coercion — Capacity and Protective Safeguards
*From Presentation P1640 (Financial Abuse by Family Member)*

An 84-year-old widow who lives alone attends your clinic accompanied by her son, who recently moved into her home following his divorce. The son does all the talking, insisting that his mother has severe dementia and demands that you immediately sign a statutory declaration certifying that she permanently lacks legal and financial decision-making capacity so he can activate her Enduring Power of Attorney (EPOA). When you request to speak with the patient alone in the consulting room, the son becomes angry, stating: "I am her power of attorney, you cannot legally exclude me from her consultation!" You observe that the patient appears anxious, unkempt, and hesitant to contradict her son.

According to Australian medicolegal guidelines and elder abuse safeguarding frameworks, which of the following is the most appropriate approach?

- **A.** Accede to the son's demand and immediately sign the certificate of permanent incapacity to avoid clinic conflict.
- **B.** Politely but firmly insist on examining and interviewing the patient alone to assess her cognitive capacity, screen for financial exploitation/coercion, and seek advice from the state Elder Abuse Helpline / Older Persons Advocacy Network (OPAN) if concerns arise.
- **C.** Call the police immediately to have the son arrested for criminal trespassing in the practice waiting room.
- **D.** Notify the son that an Enduring Power of Attorney automatically extinguishes the patient's right to doctor-patient confidentiality.
- **E.** Refuse to ever see the patient again in the practice.

**Correct Answer:** **B**

**Clinical Explanation:**
In suspected elder abuse—particularly financial exploitation and premature or coerced activation of an Enduring Power of Attorney (EPOA)—the clinician's paramount legal and ethical duty is to the patient. An EPOA only becomes operational if and when the principal **actually loses decision-making capacity**, and holding an EPOA does not strip an individual of their right to private medical consultation, confidentiality, or autonomous decision-making. Clinicians must insist on a private consultation alone with the patient to:
1. Conduct an uncoerced, objective assessment of decision-making capacity regarding finances (understanding the nature and effect of financial decisions).
2. Screen for psychological intimidation, isolation, or financial deprivation (withholding funds for groceries, heating, medications).
3. Provide confidential support resources, such as the state Elder Abuse Prevention Service, Older Persons Advocacy Network (OPAN), or state civil and administrative tribunals (e.g., NCAT, VCAT, QCAT) if an EPOA is being abused. An attorney has no legal authority to compel a doctor to sign an incapacity certificate (eliminating A).

---

### Part C: Extended Matching Questions (EMQ)

#### Theme: Tachyarrhythmias, Conduction Abnormalities & Syncope

**Question Options:**
- **A.** Atrial fibrillation with rapid ventricular response
- **B.** Atrioventricular nodal re-entrant tachycardia (AVNRT)
- **C.** Wolff-Parkinson-White syndrome with orthodromic AV re-entrant tachycardia (AVRT)
- **D.** Wolff-Parkinson-White syndrome with pre-excited atrial fibrillation
- **E.** Ventricular tachycardia (monomorphic)
- **F.** Torsades de pointes (polymorphic ventricular tachycardia)
- **G.** Complete (third-degree) heart block
- **H.** Sinus node dysfunction (Sick Sinus Syndrome / Tachy-brady syndrome)
- **I.** Brugada syndrome (Type 1 coved-type ST elevation)
- **J.** Vasovagal (neurocardiogenic) syncope with cardioinhibitory response

---

**Lead-in:**
For each of the following patients presenting with palpitations, dizziness, or syncope, select the most likely underlying electrocardiographic or electrophysiological diagnosis from the options list above. Each option may be used once, more than once, or not at all.

---

#### Case 1
A 24-year-old woman presents to the clinic with sudden-onset, rapid, regular fluttering in her chest that began abruptly while tying her shoes. She feels lightheaded. Blood pressure is 112/74 mmHg and heart rate is 176 beats/min regular. 12-lead ECG shows a regular, narrow-complex tachycardia (QRS 84 ms) at 176 bpm with retrograde P waves buried within the terminal portion of the QRS complex, producing pseudo-r' deflections in lead V1 and pseudo-S waves in leads II, III, and aVF. Performing a modified Valsalva manoeuvre abruptly terminates the arrhythmia, restoring normal sinus rhythm at 68 bpm.

#### Case 2
A 22-year-old man presents to the emergency department after collapsing at a football match. On arrival, he is pale and lightheaded. Blood pressure is 98/62 mmHg and heart rate is irregularly irregular at 210–240 beats/min. 12-lead ECG demonstrates a wide-complex, irregularly irregular tachycardia with marked variation in QRS morphology and width from beat to beat, with occasional narrow complexes and delta waves evident during slower intervals.

#### Case 3
A 42-year-old Southeast Asian man is brought to the emergency department after experiencing nocturnal agonal respirations and syncope witnessed by his wife. He is now conscious and asymptomatic with normal vital signs. A baseline 12-lead ECG reveals >2 mm "coved-type" ST-segment elevation in leads V1 and V2 followed by negative T waves, with an incomplete right bundle branch block morphology. Echocardiogram reveals completely normal cardiac structure and biventricular function.

#### Case 4
A 68-year-old woman with a history of recurrent syncope is admitted after collapsing while gardening. Her resting ECG demonstrates sinus bradycardia at 38 beats/min. During 24-hour ambulatory Holter monitoring, she experiences sudden bursts of paroxysmal atrial fibrillation at 140 bpm lasting several minutes, which terminate abruptly and are immediately followed by a 4.8-second sinus arrest pause accompanied by presyncopal dizziness.

#### Case 5
A 62-year-old man with a past history of an anterior myocardial infarction 5 years ago presents with sudden palpitations, presyncope, and diaphoresis. Blood pressure is 90/56 mmHg and heart rate is 160 beats/min regular. The 12-lead ECG shows a regular wide-complex tachycardia (QRS duration 160 ms) with left bundle branch block morphology, positive precordial concordance (all V1–V6 complexes showing upright R waves), and intermittent independent P waves marching through the rhythm strip (AV dissociation).

#### Case 6
A 79-year-old woman is admitted following a fall with a laceration to her forehead. She reports recurrent episodes of sudden dizziness over the past 3 weeks. On examination, blood pressure is 154/62 mmHg and pulse is 34 beats/min regular. Auscultation reveals variable intensity of the first heart sound and intermittent cannon 'a' waves visible in the internal jugular venous pulsation. ECG shows regular P waves at 84 bpm and regular wide QRS complexes at 34 bpm, with no temporal relationship between the P waves and QRS complexes.

#### Case 7
A 56-year-old woman with chronic depression and alcohol use disorder is prescribed high-dose citalopram (60 mg daily) and erythromycin for a severe dental abscess. Three days later, she experiences sudden syncope while standing at the kitchen sink. In the emergency department, she suddenly collapses into pulselessness. The cardiac monitor shows a rapid, polymorphic wide-complex tachycardia where the QRS complexes appear to continuously twist around the isoelectric baseline at a rate of 240 bpm. Her baseline QTc measured immediately prior to the event was 540 ms.

#### Case 8
A 19-year-old male soldier experiences sudden lightheadedness, nausea, and diaphoresis after standing at rigid military parade rest in hot weather for 45 minutes. He loses consciousness for 30 seconds with no jerking movements. Upon recovery, his blood pressure is 108/68 mmHg, pulse is 64 beats/min regular, and physical and neurological examinations are completely normal. Resting 12-lead ECG is entirely unremarkable.

---

#### EMQ Answer Key & Explanations

- **Case 1: B (AV nodal re-entrant tachycardia [AVNRT])**
  *Distinguishing features:* Classic abrupt-onset paroxysmal SVT in a young female, regular narrow-complex rate (160–180 bpm), pseudo-r' in V1 due to retrograde fast-pathway conduction buried in the terminal QRS, and immediate termination with vagal manoeuvres (modified Valsalva).
- **Case 2: D (WPW syndrome with pre-excited atrial fibrillation)**
  *Distinguishing features:* Irregularly irregular wide-complex tachycardia with marked beat-to-beat QRS variability and rates >200–250 bpm in a young patient. AV nodal blocking drugs are strictly contraindicated due to risk of ventricular fibrillation.
- **Case 3: I (Brugada syndrome — Type 1 coved-type ST elevation)**
  *Distinguishing features:* Southeast Asian male, nocturnal agonal syncope, structurally normal heart on echo, and classic Type 1 ECG pattern (>2 mm coved ST elevation in V1–V2 followed by negative T waves). High risk of sudden cardiac death from ventricular fibrillation; indicates ICD evaluation.
- **Case 4: H (Sinus node dysfunction / Sick Sinus Syndrome / Tachy-brady syndrome)**
  *Distinguishing features:* Alternating episodes of paroxysmal atrial tachyarrhythmias (AF) and profound sinus bradycardia with prolonged sinus pauses (>3 seconds) upon tachycardia termination causing syncope. Typically managed with dual-chamber permanent pacing plus rate-control medications.
- **Case 5: E (Ventricular tachycardia — monomorphic)**
  *Distinguishing features:* Prior myocardial infarction with scar, regular wide-complex tachycardia, precordial concordance, and pathognomonic AV dissociation with independent P waves.
- **Case 6: G (Complete / third-degree heart block)**
  *Distinguishing features:* Complete dissociation between atrial rate (P waves 84 bpm) and ventricular escape rhythm (QRS 34 bpm), variable S1 intensity, and intermittent cannon 'a' waves (atria contracting against closed tricuspid valves). Requires permanent pacemaker implantation.
- **Case 7: F (Torsades de pointes)**
  *Distinguishing features:* Drug-induced marked QT prolongation (citalopram + macrolide antibiotic with QTc >500 ms) precipitating polymorphic VT with QRS complexes twisting around the baseline. Treated acutely with IV magnesium sulfate and defibrillation if pulseless.
- **Case 8: J (Vasovagal syncope with cardioinhibitory/vasodepressor response)**
  *Distinguishing features:* Classic situational trigger (prolonged motionless standing in warm conditions), prominent autonomic prodrome (pallor, nausea, diaphoresis), rapid recovery of consciousness (<1 minute), and completely normal post-event examination and ECG.

---

The offline chat extracts and backup repository in `/tmp/GP_Atlas_Chat_Extracts_and_Guides_Archive.zip` have been updated with this batch.