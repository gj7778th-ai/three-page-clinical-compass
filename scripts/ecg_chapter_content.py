"""Dedicated ECG chapter supplements. Clinical teaching drafts; no runtime generation."""
# title, pattern keys, source topic, emergency id, pathway
CHAPTERS = [
('Acute coronary syndrome and STEMI','stemi stdep wellens dewinter','stemi-and-its-territories','EMG-013','acute-chest-pain-stratification'),
('Acute pulmonary embolism and RV strain','pe','pulmonary-embolism-patterns','EMG-017','suspected-pulmonary-embolism-pe'),
('Severe hyperkalaemia emergency','hyperk','electrolytes-hyperkalaemia-hypokalaemia-calcium','EMG-103',''),
('Cardiac arrest ECG algorithms','vf vt asystole','ventricular-tachycardia-and-fibrillation','EMG-002',''),
('Unstable tachyarrhythmias','svt af flutter vt torsades','ventricular-tachycardia-and-fibrillation','EMG-015','supraventricular-tachycardia-svt-acute-long-term'),
('Symptomatic bradycardia and high-grade AV block','brady mobitz2 chb','heart-blocks-1st-2nd-3rd-degree','EMG-014','bradycardia-conduction-block-management'),
('Normal sinus rhythm','normal','normal-ecg-and-systematic-reading','',''),
('Sinus bradycardia','brady','rate-rhythm-and-axis','','bradycardia-conduction-block-management'),
('Sinus tachycardia','tachy','rate-rhythm-and-axis','',''),
('Atrial fibrillation','af','atrial-fibrillation-and-flutter','','atrial-fibrillation-anticoagulation'),
('Atrial flutter','flutter','atrial-fibrillation-and-flutter','','atrial-fibrillation-rate-vs-rhythm-strategy'),
('Supraventricular tachycardia and WPW','svt wpw','svt-and-wpw','','supraventricular-tachycardia-svt-acute-long-term'),
('Ventricular tachycardia and torsades','vt torsades','ventricular-tachycardia-and-fibrillation','',''),
('Ventricular fibrillation','vf','ventricular-tachycardia-and-fibrillation','',''),
('Asystole and ventricular standstill','asystole','ventricular-tachycardia-and-fibrillation','',''),
('First-degree AV block and Mobitz I','firstdeg mobitz1','heart-blocks-1st-2nd-3rd-degree','','bradycardia-conduction-block-management'),
('Mobitz II second-degree AV block','mobitz2','heart-blocks-1st-2nd-3rd-degree','','bradycardia-conduction-block-management'),
('Complete third-degree heart block','chb','heart-blocks-1st-2nd-3rd-degree','','bradycardia-conduction-block-management'),
]
# Recognition, assessment, management, special considerations, pitfalls, follow-up.
DETAILS = [
[
'Assess chest discomfort, dyspnoea, diaphoresis, nausea, syncope and atypical presentations. Obtain and transmit a 12-lead ECG promptly without delaying ambulance activation. ST elevation requires contiguous anatomical leads, not one monitor lead.',
'Use J-point elevation of at least 1 mm in two contiguous leads except V2–V3: at least 2.5 mm in men under 40, 2 mm in men 40 or older and 1.5 mm in women. Look for reciprocal changes and evolving hyperacute T waves. New LBBB alone does not establish STEMI; modified Sgarbossa findings and the clinical picture require expert assessment.',
'Call 000 for suspected ongoing ACS. Aspirin 300 mg chewed is an initial adult option unless contraindicated. Monitor rhythm and prepare an AED. Oxygen is for hypoxaemia, not routine use in a normoxic patient. GTN requires adequate blood pressure and exclusion of right ventricular infarction and recent PDE5 inhibitor use. Reperfusion, additional antiplatelets and anticoagulants follow the current regional ACS protocol; do not independently apply a universal fibrinolysis rule.',
'Inferior changes in II, III and aVF: record right-sided leads, especially V4R, if RV infarction is possible. Posterior infarction may present as ST depression with tall R waves in V1–V3: obtain V7–V9. Anterior V1–V4 and lateral I/aVL/V5–V6 changes localise injury, but a single schematic strip cannot establish territory.',
'Normal ECG or initial troponin does not exclude ACS. Wellens and de Winter patterns warrant urgent specialist assessment; do not stress-test suspected Wellens. Older adults, women and people with diabetes may have little chest pain. Do not delay transfer for repeated office tests.',
'Document symptom onset, ECG times, serial changes, allergy history and medicines given. Handover haemodynamics and suspected territory. After discharge reconcile antithrombotics, address bleeding risk, arrange cardiac rehabilitation and review lipids, smoking, blood pressure and diabetes.'
],
[
'Sinus tachycardia is the commonest ECG abnormality. Right precordial/inferior T inversion, new RBBB, right-axis deviation or S1Q3T3 can suggest RV strain; none is sufficiently sensitive or specific to diagnose PE.',
'Assess dyspnoea, pleuritic pain, haemoptysis, syncope and DVT symptoms. Check pulse, blood pressure, respiratory rate and oxygen saturation. Consider surgery, immobilisation, cancer, previous VTE, pregnancy and oestrogen. Use a validated probability pathway; PERC is only for appropriately selected low-risk patients.',
'Call 000 for shock, collapse or severe respiratory compromise. Avoid delaying transfer for a D-dimer in high-probability PE. Stable patients need urgent objective testing through the local PE pathway. Anticoagulation selection, renal dosing and thrombolysis are monitored-care decisions after bleeding-risk assessment; hypotension alone is not a prescription for an unsupervised thrombolytic bolus.',
'Pregnancy requires a pregnancy-appropriate diagnostic pathway and specialist medication choices. Renal impairment changes imaging and anticoagulant options. Recent surgery, intracranial disease and active bleeding substantially alter treatment risk.',
'A normal ECG does not exclude PE. A single lead cannot show S1Q3T3: S in I and Q/T changes in III must be checked separately. Do not diagnose PE solely from an ECG or dismiss it as anxiety on the basis of sinus rhythm.',
'Handover probability assessment, haemodynamic trend, bleeding risks and timing of symptoms. After confirmed PE review anticoagulant adherence, bleeding, renal function and planned duration; investigate persistent dyspnoea for chronic thromboembolic disease through specialist care.'
],
[
'Look for peaked T waves, PR prolongation, reduced P amplitude, QRS widening, bradyarrhythmia or a sine-wave appearance. ECG changes do not reliably track potassium concentration and may be absent even in severe hyperkalaemia.',
'Assess CKD/AKI, missed dialysis, potassium supplements, ACE inhibitors/ARBs, mineralocorticoid antagonists, trimethoprim, NSAIDs, tissue breakdown and acidosis. Obtain urgent potassium, renal function, glucose and blood gas where available. Repeat a haemolysed specimen, but never delay treatment of a clinically dangerous presentation.',
'Severe hyperkalaemia or concerning ECG changes require emergency transfer, continuous monitoring and a current local protocol. IV calcium protects the myocardium but does not lower potassium. Calcium gluconate and calcium chloride are not equivalent volume-for-volume; concentration, elemental calcium and vascular access matter. Insulin with glucose and high-dose nebulised salbutamol shift potassium; measure glucose repeatedly because delayed hypoglycaemia can occur.',
'Definitive potassium removal may require dialysis. Bicarbonate is reserved for selected acidotic patients, not routine treatment. Diuretics require appropriate volume status and kidney function. Potassium binders are not substitutes for urgent stabilisation and should not be presented as reliable immediate rescue therapy.',
'Do not use fixed potassium-to-ECG stages as a decision rule. Do not wait for a sine wave or assume a normal ECG means safety. Avoid decimal or concentration ambiguity in insulin/calcium orders. Rebound hyperkalaemia may follow temporary intracellular shifting.',
'Reassess ECG, potassium and glucose after each intervention according to protocol. Handover sample times, renal function, treatments and dialysis access. After recovery review causative medicines and arrange a dated repeat electrolyte plan with explicit escalation thresholds.'
],
[
'Cardiac arrest is a clinical diagnosis: unresponsive and not breathing normally. Agonal gasps are not normal breathing. Start DRSABCD, call 000, begin CPR and attach an AED. Do not wait for a diagnostic 12-lead ECG.',
'VF and pulseless VT are shockable. Asystole and PEA are not. PEA means electrical activity without effective circulation; the ECG alone cannot establish PEA. Verify apparent asystole with lead connections, gain and another lead without prolonged interruption of compressions.',
'Give high-quality adult CPR at 100–120 compressions/min, depth about 5–6 cm, full recoil and minimal pauses; use 30:2 until an advanced airway protocol applies. Follow AED prompts. In trained manual ALS care, deliver device-recommended unsynchronised shocks for VF/pulseless VT, then immediately resume CPR for two minutes. For non-shockable rhythms give adrenaline promptly; for shockable rhythms use the current ANZCOR sequence, not a mixed overseas algorithm.',
'Advanced airway, IV/IO drugs, amiodarone/lidocaine and post-ROSC care belong to trained resuscitation teams. Children require age/weight-specific CPR and drug guidance; do not reuse adult doses. Consider special pathways for pregnancy, hypothermia, drowning and toxic exposure.',
'Do not shock true asystole or PEA. Do not give synchronised cardioversion for pulseless VT. Seek reversible causes: hypoxia, hypovolaemia, electrolyte/metabolic disturbance, hypothermia; tension pneumothorax, tamponade, toxins and coronary/pulmonary thrombosis.',
'Record collapse time, CPR start, shocks, rhythm checks, drugs and ROSC. Continue airway/oxygenation support and urgent transfer after ROSC. Debrief the team, check equipment readiness and provide follow-up and psychological support for survivors and witnesses.'
],
[
'Check for a pulse first. With a pulse, assess shock, syncope/altered consciousness, ischaemic chest pain and acute heart failure. Instability is clinical, not defined by one rate threshold. Classify regularity and QRS width while preparing treatment.',
'Regular narrow-complex rhythms suggest AVNRT/AVRT or flutter; irregular narrow rhythms often indicate AF. Treat uncertain broad-complex tachycardia as VT. Irregular broad tachycardia may be pre-excited AF or polymorphic VT and needs immediate expert management.',
'Call 000 and provide monitoring, IV access and resuscitation support. Unstable tachyarrhythmia with a pulse generally requires urgent synchronised cardioversion by a trained team, with sedation if feasible without delaying lifesaving treatment. Polymorphic VT cannot be reliably synchronised: use unsynchronised defibrillation when indicated. If pulseless, switch immediately to cardiac arrest care.',
'Stable regular narrow SVT may respond to modified Valsalva. Adenosine is for a monitored appropriate rhythm, with resuscitation equipment; do not use it indiscriminately for irregular broad rhythms. In pre-excited AF avoid AV-nodal blockers, including digoxin, verapamil/diltiazem and beta-blockers; specialist drug/electrical management is required.',
'Do not delay a necessary shock for a complete history or drug trial. Do not cardiovert compensatory sinus tachycardia: treat sepsis, hypovolaemia or other causes. AF duration and anticoagulation matter for elective cardioversion, but haemodynamic collapse requires urgent action.',
'Save pre- and post-treatment ECGs and record rate, blood pressure and adverse signs. Review triggers, electrolytes and medication interactions. Arrange cardiology review for recurrent SVT/VT, pre-excitation and structural disease; review stroke prevention after AF/flutter.'
],
[
'Assess perfusion, mental state, chest pain, breathlessness and syncope rather than treating a number alone. Look for sinus slowing, dropped beats, fixed or changing PR intervals and AV dissociation. A broad slow escape rhythm increases concern for infranodal disease.',
'Record a 12-lead ECG and compare with previous tracings. Check rate-slowing medicines, myocardial ischaemia, hyperkalaemia, hypothermia, hypothyroidism and drug toxicity. Mobitz II, high-grade block and complete block warrant urgent monitored assessment, even if symptoms fluctuate.',
'Call 000 for haemodynamic compromise. Prepare monitoring, IV access and pacing-capable assistance. Adult ANZCOR bradycardia care may use atropine 500 micrograms IV, repeated to a maximum 3 mg under protocol. Do not delay pacing-capable transfer when high-grade/infranodal block is suspected; atropine may fail. Chronotropic infusions and temporary pacing need trained monitored care.',
'Transcutaneous pacing requires both electrical and mechanical capture; visible spikes alone do not prove perfusion. Analgesia/sedation and subsequent transvenous pacing are specialist decisions. Children and pregnant patients need their appropriate emergency protocols.',
'Do not label 2:1 AV block as Mobitz I or II from one short strip. Do not reassure based on transient recovery. Avoid additional AV-nodal blocking drugs in high-grade block. Do not assume every slow pulse is sinus bradycardia.',
'Handover symptoms, pauses, QRS width, drug exposure and response to treatment. Review reversible causes and permanent pacing indications with cardiology. Provide explicit driving/occupation advice according to local standards after syncope or pacemaker assessment.'
],
[
'Sinus rhythm has a consistent P before each QRS, normally upright in I/II and negative in aVR, with regular conduction. Adult resting rate is usually 60–100/min; respiratory sinus arrhythmia can be physiological.',
'Confirm patient identity, recording time, lead placement, calibration and symptoms. Review rate, rhythm, axis, P waves, PR, QRS, ST, T and QTc; compare with previous recordings. Normal PR is 120–200 ms and QRS is usually under 120 ms.',
'No treatment is required for an otherwise normal ECG. Investigate the presenting complaint rather than treating the tracing. Exertional chest pain, syncope or significant dyspnoea may still need urgent assessment despite normal sinus rhythm.',
'Children require age-specific norms; athletes may have training-related slowing, voltage and repolarisation variants. ECG machine interpretation is not a substitute for clinician review.',
'A normal rhythm is not synonymous with a normal ECG: inspect ST-T changes and QT. One short rhythm strip cannot establish normal axis or exclude territorial ischaemia, intermittent AF, PE or conduction disease.',
'Document the systematic interpretation and symptoms at the time. Consider ambulatory monitoring for intermittent symptoms; choose monitoring duration according to event frequency. Give clear escalation advice for collapse, persistent chest pain or severe breathlessness.'
],
[
'Sinus bradycardia is sinus rhythm below 60/min. P waves precede each QRS with a consistent PR. Rates in the 30s can be physiological in some trained athletes during rest, but symptoms change urgency.',
'Assess blood pressure, perfusion, consciousness and syncope; compare with usual resting rate. Review beta-blockers, verapamil/diltiazem, digoxin, ivabradine and other rate-slowing medicines. Consider inferior MI, hypothyroidism, hypothermia and sinus-node disease.',
'Reassure only when the patient is asymptomatic and the context supports a physiological cause. Address reversible contributors. Symptomatic or unexplained daytime bradycardia requires ECG review and appropriate cardiology/ambulatory monitoring. Shock, syncope or ischaemia requires the emergency bradycardia pathway.',
'Tachy-brady syndrome and sinus pauses need specialist assessment; a drug prescribed for a tachyarrhythmia can worsen pauses. Do not abruptly stop essential medicines without a supervised plan.',
'A low ventricular rate with absent/dissociated P waves may be junctional escape or complete block, not sinus bradycardia. Pacemaker decisions depend on symptoms and mechanism, not a single rate threshold.',
'Correlate symptoms with monitoring and reassess after medication changes. Provide return precautions for syncope or worsening exercise intolerance. After unexplained syncope assess fitness to drive and refer according to jurisdictional guidance.'
],
[
'Sinus tachycardia is a sinus rhythm over 100/min with consistent P waves and usually gradual acceleration/deceleration. It is often an appropriate physiological response rather than a primary arrhythmia.',
'Check fever, pain, fluid loss, bleeding, infection, hypoxia, pregnancy and anaemia. Review stimulants, caffeine, decongestants and withdrawal. Consider PE, heart failure and thyrotoxicosis when the rate is persistent or unexplained.',
'Treat the underlying cause, not just the heart rate. Shock, severe hypoxia or suspected serious infection/PE requires emergency escalation. Persistent stable tachycardia warrants tailored blood tests and further assessment after reversible causes are excluded.',
'POTS requires orthostatic symptoms and an appropriate sustained standing-related heart-rate rise without orthostatic hypotension, with exclusion of secondary causes; adult and adolescent criteria differ. Inappropriate sinus tachycardia is a diagnosis of exclusion.',
'Regular tachycardia near 150/min may be flutter with 2:1 conduction. Abrupt onset/offset favours re-entry SVT. Do not use cardioversion or suppress a compensatory rate without addressing the cause.',
'Reassess pulse after treatment of the suspected driver. Arrange a dated review if unexplained or recurrent, consider ambulatory ECG and echocardiography when indicated, and give escalation advice for chest pain, syncope or worsening breathlessness.'
],
[
'AF has no consistent discrete P waves and an irregularly irregular ventricular rhythm. QRS may be broad with pre-existing bundle branch block; rapid irregular broad complexes also raise the possibility of pre-excitation.',
'Assess haemodynamic stability, onset/duration, symptoms and stroke/TIA features. Check blood pressure, electrolytes, thyroid function and structural disease; consider infection, alcohol, sleep apnoea and PE. Record a diagnostic ECG rather than relying solely on a device alert.',
'Unstable AF needs emergency transfer and cardioversion-capable care. Stable care addresses rate/rhythm strategy, stroke prevention and underlying risks. Use the current locally adopted validated stroke-risk framework; CHA₂DS₂-VA is sex-independent. Consider DOACs when eligible; mechanical valves and moderate/severe rheumatic mitral stenosis usually require warfarin-based specialist care.',
'Renal function, age, weight and interactions determine anticoagulant dose. Avoid verapamil/diltiazem in HFrEF. Rhythm-control drugs and pill-in-the-pocket flecainide require specialist selection and prior safety assessment; structural/ischaemic heart disease changes eligibility.',
'Paroxysmal AF still carries stroke risk. Do not equate a restored sinus rhythm with no anticoagulation need. Avoid AV-nodal blockers in pre-excited AF. AF duration/anticoagulation affect elective cardioversion and thromboembolism prevention.',
'Review bleeding, adherence, renal function, symptoms and rate after changes. Address hypertension, obesity, alcohol and sleep apnoea. Provide urgent instructions for FAST symptoms, collapse or severe breathlessness; discuss rhythm control/ablation when appropriate.'
],
[
'Flutter is organised atrial activity, often around 300/min, with sawtooth waves best seen in inferior leads and V1. A 2:1 AV ratio often gives a ventricular rate near 150/min; other ratios and variable block occur.',
'Check stability, symptom duration and associated cardiac disease. Inspect the full 12-lead for hidden flutter waves. Variable block can resemble AF. Review drugs, electrolytes, thyroid disease and precipitating illness.',
'Unstable flutter requires urgent cardioversion-capable care. Stable treatment includes rate control and stroke-prevention assessment as for AF, with cardiology discussion of cardioversion or catheter ablation. Rate control can be difficult despite medication.',
'Adenosine may temporarily reveal flutter activity by blocking AV conduction but does not normally terminate the flutter circuit; its use requires monitoring and appropriate rhythm assessment. Typical flutter often responds well to cavotricuspid isthmus ablation.',
'A regular rate of 150 is a clue, not proof. Do not routinely perform carotid massage without assessing contraindications. Prior flutter ablation does not eliminate future AF or automatically remove the need for anticoagulation.',
'Save ECGs and document conduction ratio. Review rate, symptoms and anticoagulation after treatment. Monitor for subsequent AF, particularly after ablation, and address the same cardiovascular risk factors used in AF care.'
],
[
'Re-entry SVT commonly presents as sudden regular narrow-complex tachycardia with hidden or retrograde P waves. WPW pre-excitation in sinus rhythm shows short PR, delta wave and widened QRS; the mechanism during tachycardia can vary.',
'Assess pulse, blood pressure, symptoms, onset/offset and QRS regularity/width. Record the tachycardia ECG and a post-conversion ECG. Ask about previous episodes, congenital heart disease, family history and stimulants.',
'For a stable appropriate regular narrow SVT, try modified Valsalva if feasible. Adenosine is a monitored-care option with resuscitation equipment and contraindication assessment. Haemodynamic compromise requires urgent electrical treatment/transfer; uncertain broad-complex tachycardia is managed as VT.',
'Irregular broad very rapid rhythm may be pre-excited AF: avoid AV-nodal blockers and seek urgent specialist/electrical management. Asthma, transplantation, drug interactions and central access alter adenosine safety/dosing. Children require age-appropriate protocols.',
'Do not use adenosine blindly for every tachycardia. Sinus tachycardia should prompt treatment of its cause. A normal ECG between episodes does not exclude SVT or a concealed accessory pathway.',
'Teach a safe plan for recurrent episodes, including when to call 000. Refer recurrent symptomatic SVT/pre-excitation for electrophysiology and ablation assessment. Retain rhythm recordings and review occupation/driving implications after syncope.'
],
[
'VT usually produces broad tachycardia; AV dissociation, capture/fusion beats and precordial concordance support the diagnosis. Absence of these signs does not rule it out. Torsades is polymorphic VT associated with prolonged QT.',
'Check pulse immediately, then haemodynamic stability. Obtain a 12-lead only if it will not delay resuscitation. Review prior infarction, cardiomyopathy, family history, electrolyte abnormalities and QT-prolonging drugs.',
'Pulseless VT needs CPR and unsynchronised defibrillation. Unstable monomorphic VT with a pulse requires synchronised cardioversion by a trained team. Polymorphic VT requires unsynchronised shock when electrical treatment is needed. Stable VT still needs urgent monitored specialist care.',
'Torsades treatment includes correcting potassium/magnesium, stopping QT-prolonging drugs and IV magnesium under protocol; pacing may be needed for recurrent pause-dependent episodes. Polymorphic VT with normal QT may be ischaemic and requires a different evaluation.',
'Treat an uncertain broad-complex tachycardia as VT rather than giving verapamil. Do not rely on one morphology rule or describe every polymorphic VT as torsades. Magnesium does not replace defibrillation in arrest.',
'After recovery review structural disease, ischaemia and inherited arrhythmia risks; specialists assess ICD, ablation and medication options. Document triggers, treatments and saved ECGs, and provide activity/driving advice.'
],
[
'VF is chaotic ventricular electrical activity without coordinated QRS complexes or effective cardiac output. Coarse and fine appearances occur. Confirm the patient is unresponsive and not breathing normally while activating resuscitation.',
'Attach an AED/defibrillator promptly; assess for lead artefact only without delaying treatment of true arrest. VF is a shockable rhythm. A rhythm strip alone cannot prove the clinical state; movement/electrode artefact may mimic VF in a conscious patient.',
'Call 000, start high-quality CPR and deliver AED-directed or device-recommended unsynchronised shocks. Resume CPR immediately after each shock and minimise interruptions. Trained ALS teams follow ANZCOR drug timing and reversible-cause treatment.',
'Consider acute coronary occlusion, cardiomyopathy, inherited channelopathy, electrocution, hypoxia and electrolyte disturbance. Children, hypothermia and pregnancy require their special resuscitation pathways.',
'Do not attempt synchronised cardioversion for VF. Do not pause compressions repeatedly to check for a pulse without an organised rhythm/signs of circulation. Fine VF must not be mistaken for true asystole.',
'After ROSC continue monitored support and urgent hospital care. Save defibrillator records and document downtime, shocks and reversible causes. Survivors need secondary-prevention assessment and cardiac rehabilitation/psychological support.'
],
[
'Asystole is absence of ventricular electrical activity; ventricular standstill may show isolated P waves without QRS. Confirm an unresponsive patient who is not breathing normally and begin arrest care immediately.',
'Check electrodes, cable connections, monitor gain and a second lead to distinguish asystole from equipment failure or fine VF, while avoiding prolonged interruption of CPR. An organised rhythm with no circulation is PEA, not asystole.',
'Call 000, provide high-quality CPR and follow the non-shockable ANZCOR pathway. Give adrenaline promptly in trained IV/IO ALS care according to protocol. Identify and treat reversible causes rather than shocking a flat line.',
'Consider hypoxia, hypovolaemia, potassium/metabolic disorders, hypothermia, tension pneumothorax, tamponade, toxins and thrombosis. Pre-existing resuscitation limitations require an accessible valid plan and appropriate clinical/legal interpretation.',
'Do not defibrillate confirmed asystole. Do not confuse a detached cable with death. Routine pacing is not a substitute for arrest resuscitation; isolated P waves merit trained team assessment without interrupting CPR.',
'Record rhythm checks, drug times, reversible-cause actions and outcome. Decisions to stop resuscitation belong to authorised clinicians under local guidance, not a single ECG appearance. Provide family communication and team debriefing.'
],
[
'First-degree AV block: every P conducts with PR over 200 ms. Mobitz I: progressive PR prolongation followed by a non-conducted P, then the cycle resets. Grouped beats are common; careful measurement distinguishes ectopy.',
'Assess symptoms, daytime vs sleep occurrence and QRS width. Review AV-nodal medicines, vagal/athletic physiology, ischaemia and electrolytes. Compare previous ECGs; prolonged symptomatic PR or new symptomatic block warrants review.',
'Asymptomatic physiological first-degree block/Mobitz I often needs observation and medication review rather than immediate treatment. Syncope, hypotension, ischaemia or heart failure changes urgency and requires monitored assessment. Consider ambulatory monitoring to correlate symptoms.',
'In athletes, sleep-related Wenckebach may be physiological; persistent daytime block, exertional symptoms or abnormal accompanying ECG findings need specialist assessment. Broad QRS suggests more distal disease and is less reassuring.',
'2:1 AV block cannot be confidently subclassified as Mobitz I or II from one short strip. Non-conducted premature atrial beats can mimic AV block. Avoid describing every Wenckebach rhythm as harmless.',
'Reassess after reversible contributors are addressed and document a follow-up ECG/monitoring plan. Refer significant symptoms or conduction progression; provide safety-netting for fainting, chest pain and breathlessness.'
],
[
'Mobitz II has intermittent non-conducted P waves with constant PR intervals in conducted beats, without preceding Wenckebach lengthening. Stable sinus timing and exclusion of ectopy are important; QRS is often broad.',
'Assess syncope, presyncope, hypotension and heart failure. Review recent infarction, structural/conduction disease, medicines and potassium. This rhythm can progress suddenly to high-grade or complete block.',
'Arrange urgent monitored ED/cardiology assessment; call 000 for symptoms or instability. Ensure pacing-capable support. Do not wait for a routine Holter or leave an unstable patient unmonitored. Atropine may be ineffective in infranodal block and must not delay pacing.',
'Permanent pacing is generally indicated for acquired Mobitz II/high-grade block when not due to a reversible or physiological cause; cardiology determines the plan. Temporary pacing and chronotropic infusions require a trained monitored setting.',
'Do not diagnose Mobitz II solely because a QRS is dropped. Rule out blocked atrial ectopy, concealed conduction and artefact. A 2:1 tracing is not automatically Mobitz II; its clinical risk still requires appropriate assessment.',
'Handover ECGs, pauses, symptoms, QRS width and reversible-cause workup. After pacing assessment review device follow-up, driving restrictions and medication choices. Provide immediate escalation advice for recurrent syncope.'
],
[
'Complete AV block shows independent atrial and ventricular rhythms with no consistent PR relationship. A junctional escape is often narrower and faster; a ventricular escape is generally broad and slower. Rates vary and should not be treated as rigid diagnostic limits.',
'Assess perfusion, syncope, heart failure and ischaemic symptoms. Compare serial ECGs and identify drugs, infarction, hyperkalaemia, inflammatory/infectious causes or congenital disease. AV dissociation can occur in other rhythms, so evaluate the overall pattern.',
'Arrange urgent monitored transfer and pacing-capable assistance, especially for a broad/slow escape or adverse symptoms. Call 000 for haemodynamic compromise. Follow the bradycardia pathway; do not rely on atropine response or transient recovery to rule out danger.',
'Temporary pacing must show mechanical as well as electrical capture. Cardiology assesses permanent pacing after considering reversible causes. Children with congenital block and pregnancy require specialist pathways rather than adult-rate assumptions.',
'P waves can be hidden within QRS/T complexes; inspect a long strip. Do not mislabel slow AF as complete block without appropriate analysis. Do not delay transfer for office blood tests when the patient is symptomatic.',
'Handover rhythm, rate, pauses, blood pressure, symptoms and drug exposure. After treatment arrange device surveillance, wound/lead precautions and activity/driving advice. Assess and treat the underlying cardiac or systemic disease.'
],
]
