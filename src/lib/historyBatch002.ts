/** Batch 002: P102–P201, presentation-specific history and bedside guidance. */
import type { HistoryBatchEntry } from "./historyBatch001";
export type HistoryBatch002Entry = HistoryBatchEntry & {officeAssessment: string};
export const HISTORY_BATCH_002: readonly HistoryBatch002Entry[] = [
  {
    "number": 102,
    "display": 102,
    "complaint": "I have difficulty swallowing.",
    "framework": "Dysphagia: phase, consistency, aspiration, progression",
    "priority": [
      "Immediate safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and oxygen saturation if respiratory symptoms; assess ability to handle saliva. Do not provoke swallowing if obstruction or aspiration is suspected."
  },
  {
    "number": 103,
    "display": 103,
    "complaint": "Food feels stuck in my throat.",
    "framework": "Food impaction and dysphagia: phase, texture and obstruction",
    "priority": [
      "Immediate safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Check vital signs, hydration and ability to manage secretions. No oral challenge when obstruction is suspected."
  },
  {
    "number": 104,
    "display": 104,
    "complaint": "I feel full after eating small amounts.",
    "framework": "Early satiety: meal volume, symptoms, nutrition and weight",
    "priority": [
      "Vomiting and hydration",
      "Bleeding and anaemia"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record weight and weight trend, vital signs and hydration. No routine point-of-care test replaces indicated further assessment."
  },
  {
    "number": 105,
    "display": 105,
    "complaint": "I have lost my appetite and feel full quickly.",
    "framework": "Appetite and early satiety: intake, weight, obstruction and systemic symptoms",
    "priority": [
      "Intake and hydration",
      "Vomiting and obstruction",
      "Bleeding and swallowing"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record weight trend, vital signs, hydration and intake."
  },
  {
    "number": 106,
    "display": 106,
    "complaint": "I have persistent hiccups.",
    "framework": "Hiccups: onset, persistence, triggers, associated symptoms",
    "priority": [
      "Neurological symptoms",
      "Chest symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Check vital signs and oxygen saturation if breathless; targeted bedside neurological assessment as in Step 3."
  },
  {
    "number": 107,
    "display": 107,
    "complaint": "My skin or eyes have turned yellow.",
    "framework": "Jaundice: cholestasis, infection, liver failure and exposure",
    "priority": [
      "Infection red flags",
      "Liver failure red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and mental state; assess for instability."
  },
  {
    "number": 108,
    "display": 108,
    "complaint": "My urine is dark and my stools are pale.",
    "framework": "Cholestasis: urine/stool colour, pain, infection and exposures",
    "priority": [
      "Infection and instability",
      "Bleeding and liver failure",
      "Paracetamol exposure"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, mental state and hydration; assess for clinical instability."
  },
  {
    "number": 109,
    "display": 109,
    "complaint": "I have been diagnosed with fatty liver.",
    "framework": "Fatty liver review: course, alcohol, metabolic risks and priorities",
    "priority": [
      "Acute symptoms",
      "Decompensation"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Measure weight, BMI, waist circumference and blood pressure as part of metabolic assessment."
  },
  {
    "number": 110,
    "display": 110,
    "complaint": "I have abnormal liver blood tests.",
    "framework": "Abnormal LFTs: pattern, symptoms, exposures and medicine review",
    "priority": [
      "Infection",
      "Liver failure and bleeding",
      "Paracetamol"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Record vital signs and assess mental state, jaundice and hydration."
  },
  {
    "number": 111,
    "display": 111,
    "complaint": "I have gallstones.",
    "framework": "SOCRATES – biliary pain, obstruction and inflammatory symptoms",
    "priority": [
      "Sepsis and cardiac symptoms",
      "Obstruction",
      "Inflammatory symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and hydration; ECG if a cardiac cause is plausible."
  },
  {
    "number": 112,
    "display": 112,
    "complaint": "I have recurrent pancreatitis.",
    "framework": "SOCRATES – recurrent pancreatic pain, attacks and complications",
    "priority": [
      "Urgent symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, hydration and weight; capillary glucose if unwell or diabetes-related symptoms."
  },
  {
    "number": 113,
    "display": 113,
    "complaint": "I have coeliac disease and ongoing symptoms.",
    "framework": "Coeliac follow-up: bowel symptoms, gluten exposure, nutrition and impact",
    "priority": [
      "Pain and obstruction"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record weight, nutritional status and vital signs; assess hydration if symptomatic."
  },
  {
    "number": 114,
    "display": 114,
    "complaint": "I need advice about bowel cancer screening.",
    "framework": "Bowel screening: eligibility, symptoms, family risk and preferences",
    "priority": [
      "Pain and obstruction",
      "Bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review screening eligibility and prior results. Vital signs if symptomatic; no additional office test required solely for a screening discussion."
  },
  {
    "number": 115,
    "display": 115,
    "complaint": "I want to discuss a positive bowel screening test.",
    "framework": "Positive bowel screening: result, symptoms, cancer risk and next steps",
    "priority": [
      "Pain and obstruction",
      "Bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review the actual screening result and symptoms. Clinical observations if bleeding or unwell; do not substitute repeat screening for indicated assessment."
  },
  {
    "number": 1842,
    "display": 116,
    "complaint": "I have constipation or bowel irregularity",
    "framework": "Constipation: stool form, evacuation, obstruction and exposures",
    "priority": [
      "Obstruction",
      "Neurological red flags"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs, hydration and abdominal distension; bedside evaluation for retention or obstruction when indicated."
  },
  {
    "number": 1990,
    "display": 117,
    "complaint": "I’ve been having terrible stomach cramps",
    "framework": "SOCRATES – abdominal cramps with bowel, urinary and reproductive clues",
    "priority": [
      "Bowel obstruction",
      "Bleeding and inflammation",
      "Pregnancy and gynaecological symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and point-of-care urine pregnancy test if pregnancy possible; do not delay referral for concerning acute abdominal pain."
  },
  {
    "number": 1999,
    "display": 118,
    "complaint": "I’m having terrible diarrhoea",
    "framework": "Diarrhoea: stool pattern, hydration, exposures and impact",
    "priority": [
      "Hydration",
      "Pain and systemic symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and hydration assessment; assess orthostatic symptoms when safe."
  },
  {
    "number": 2002,
    "display": 119,
    "complaint": "I’ve got a really bad burning in my stomach",
    "framework": "SOCRATES – epigastric burning, reflux, cardiac and bleeding clues",
    "priority": [
      "Exertion and cardiac symptoms",
      "Bleeding"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs; ECG promptly if cardiac ischaemia is suspected, without delaying transfer."
  },
  {
    "number": 2015,
    "display": 120,
    "complaint": "I have diarrhea",
    "framework": "Diarrhoea: stool frequency, character, timing and exposures",
    "priority": [
      "Hydration",
      "Systemic and inflammatory features"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs and hydration; measure weight if relevant."
  },
  {
    "number": 2016,
    "display": 121,
    "complaint": "I am constipated",
    "framework": "Constipation: frequency, form, emptying and triggers",
    "priority": [
      "Obstruction",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and hydration; no routine bedside test for uncomplicated constipation."
  },
  {
    "number": 2045,
    "display": 122,
    "complaint": "I have acute diarrhoea",
    "framework": "Acute diarrhoea: volume, blood, hydration and exposures",
    "priority": [
      "Hydration",
      "Blood and urgency",
      "Systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and hydration; capillary glucose if clinically unwell or hypoglycaemia is possible."
  },
  {
    "number": 2061,
    "display": 123,
    "complaint": "I am jaundiced after travel",
    "framework": "Post-travel jaundice: itinerary, fever, cholestasis and exposures",
    "priority": [
      "Fever",
      "Neurological and bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and mental state; point-of-care glucose if altered. Urgent assessment of febrile returned travellers."
  },
  {
    "number": 2083,
    "display": 124,
    "complaint": "I have diarrhoea and a fever",
    "framework": "Febrile diarrhoea: severity, hydration, stool and exposures",
    "priority": [
      "Hydration",
      "Fever and systemic symptoms"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs and hydration; capillary glucose if clinically indicated."
  },
  {
    "number": 2783,
    "display": 125,
    "complaint": "Doctor, I have pain under my right ribs",
    "framework": "SOCRATES – right upper quadrant pain",
    "priority": [
      "Systemic infection",
      "Cardiorespiratory symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs; ECG if cardiac disease is suspected."
  },
  {
    "number": 2784,
    "display": 126,
    "complaint": "Doctor, I have pain low down on the right side of my tummy",
    "framework": "SOCRATES – right iliac fossa pain",
    "priority": [
      "Systemic symptoms",
      "Pregnancy and periods",
      "Testicular symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and urine pregnancy test when pregnancy is possible; urgent referral when indicated."
  },
  {
    "number": 2785,
    "display": 127,
    "complaint": "Doctor, my bowel habits have changed",
    "framework": "Altered bowel habit: stool pattern, bleeding, obstruction and exposures",
    "priority": [
      "Obstruction",
      "Bleeding"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs, weight trend and hydration where relevant."
  },
  {
    "number": 2786,
    "display": 128,
    "complaint": "Doctor, I have trouble swallowing – food gets stuck",
    "framework": "Dysphagia: phase, consistency, impaction and aspiration",
    "priority": [
      "Current obstruction",
      "Airway protection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, oxygen saturation if respiratory symptoms, and airway protection. No oral challenge if obstruction suspected."
  },
  {
    "number": 2787,
    "display": 129,
    "complaint": "Doctor, it hurts when I swallow",
    "framework": "SOCRATES – odynophagia, airway, infection and exposures",
    "priority": [
      "Airway",
      "Deep neck infection",
      "Foreign body and caustic exposure"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and airway assessment; oxygen saturation if respiratory compromise; do not delay escalation."
  },
  {
    "number": 2788,
    "display": 130,
    "complaint": "Doctor, I have been vomiting blood",
    "framework": "Haematemesis: circulation, blood appearance, bleeding sources and risks",
    "priority": [
      "Circulation"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and circulation, mental state and oxygen saturation; ECG if cardiac symptoms or significant circulatory compromise, without delaying transfer."
  },
  {
    "number": 2789,
    "display": 131,
    "complaint": "Doctor, I am itchy all over and worried about my liver",
    "framework": "Pruritus: skin distribution, cholestasis, exposures and systemic symptoms",
    "priority": [
      "Infection and obstruction",
      "Decompensation"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs if unwell; assess jaundice, skin changes and mental state."
  },
  {
    "number": 2828,
    "display": 132,
    "complaint": "Doctor, I am losing weight and not eating much",
    "framework": "Weight loss: trajectory, intake, systemic symptoms and nutrition",
    "priority": [
      "Gastrointestinal red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Measure weight, BMI and vital signs; bedside glucose if clinically indicated."
  },
  {
    "number": 2829,
    "display": 133,
    "complaint": "Doctor, my gums bleed and are swollen",
    "framework": "Gum bleeding: distribution, bleeding tendency, dental and systemic clues",
    "priority": [
      "Airway and infection",
      "Systemic bleeding"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs if systemic illness; inspect oral bleeding and airway."
  },
  {
    "number": 2830,
    "display": 134,
    "complaint": "Doctor, my elderly mother is having trouble eating",
    "framework": "Difficulty eating: collateral account, swallowing, oral health and nutrition",
    "priority": [
      "Airway protection",
      "Obstruction",
      "Nutrition and hydration"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record weight, nutrition and hydration; assess airway/aspiration risk; avoid an unsafe swallow trial."
  },
  {
    "number": 2864,
    "display": 135,
    "complaint": "Doctor, I am losing weight, have stomach discomfort and my sugar is high",
    "framework": "Weight loss with hyperglycaemia: symptom sequence, pain and metabolic clues",
    "priority": [
      "Glucose and insulin deficiency",
      "Bleeding and obstruction"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Capillary glucose; ketone assessment when hyperglycaemia with acute illness or suspected insulin deficiency, without delaying escalation."
  },
  {
    "number": 116,
    "display": 136,
    "complaint": "I have a headache.",
    "framework": "SOCRATES – headache, associated symptoms and secondary causes",
    "priority": [
      "Neurological symptoms",
      "Infection and systemic risks",
      "Trauma and bleeding"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure, temperature and focused neurological assessment; visual acuity where indicated."
  },
  {
    "number": 117,
    "display": 137,
    "complaint": "I have a severe or sudden headache.",
    "framework": "SOCRATES – sudden/severe headache and red flags",
    "priority": [
      "Onset",
      "Neurology",
      "Infection",
      "Vision and eye"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, consciousness and focused neurological assessment; bedside glucose if altered; do not delay emergency referral."
  },
  {
    "number": 118,
    "display": 138,
    "complaint": "I have recurrent migraines.",
    "framework": "SOCRATES – migraine pattern, aura, triggers and secondary causes",
    "priority": [
      "Neurological red flags",
      "Infection and trauma"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure and focused neurological examination; review headache diary if appropriate."
  },
  {
    "number": 119,
    "display": 139,
    "complaint": "I have dizziness or vertigo.",
    "framework": "TiTrATE – dizziness: timing, triggers, targeted symptom history",
    "priority": [
      "Neurological red flags",
      "Cardiac symptoms",
      "Headache and neck pain"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Blood pressure, pulse, ECG if indicated and targeted positional/oculomotor examination appropriate to the dizziness syndrome."
  },
  {
    "number": 120,
    "display": 140,
    "complaint": "The room spins when I move my head.",
    "framework": "TiTrATE – positional vertigo: timing, triggers and neurological clues",
    "priority": [
      "Neurological red flags",
      "Head and neck pain"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Targeted positional examination when safe; vital signs and ECG if cardiac cause possible. HINTS only for appropriate acute vestibular syndrome by a trained clinician."
  },
  {
    "number": 123,
    "display": 141,
    "complaint": "I have weakness on one side of my body.",
    "framework": "FAST-focused history: last known well, focal deficit and mimics",
    "priority": [
      "Onset",
      "Cortical symptoms",
      "Posterior circulation",
      "Glucose"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "FAST/MASS assessment, vital signs and capillary glucose if feasible; never delay emergency transfer."
  },
  {
    "number": 124,
    "display": 142,
    "complaint": "My face has suddenly become droopy.",
    "framework": "Acute facial weakness: onset, central versus peripheral signs",
    "priority": [
      "Onset",
      "Stroke symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "FAST/MASS assessment if stroke suspected; vital signs and glucose if feasible without delaying transfer."
  },
  {
    "number": 125,
    "display": 143,
    "complaint": "I have difficulty speaking.",
    "framework": "Speech difficulty: onset, language versus articulation, focal and bulbar symptoms",
    "priority": [
      "Onset and course",
      "Focal neurological symptoms",
      "Swallowing and breathing"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Urgent focal neurological screen, vital signs and capillary glucose if acute; assess airway."
  },
  {
    "number": 126,
    "display": 144,
    "complaint": "I have had a suspected stroke or TIA.",
    "framework": "Stroke/TIA: last known well, symptom sequence and vascular risk",
    "priority": [
      "Time",
      "Motor",
      "Speech",
      "Vision",
      "Posterior circulation"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "FAST/MASS assessment, vital signs, capillary glucose and ECG when feasible without delaying emergency transfer."
  },
  {
    "number": 127,
    "display": 145,
    "complaint": "I have experienced a seizure.",
    "framework": "Seizure timeline: witness, before/during/after, triggers and recovery",
    "priority": [
      "Red flags",
      "Recovery"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Vital signs, capillary glucose and 12-lead ECG for first suspected seizure; do not delay emergency care."
  },
  {
    "number": 128,
    "display": 146,
    "complaint": "I have episodes of unexplained staring or confusion.",
    "framework": "Transient awareness: witness account, episodes, recovery and mimics",
    "priority": [
      "Focal neurological symptoms",
      "Glucose and meals"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, capillary glucose and ECG if transient loss of awareness or arrhythmia suspected."
  },
  {
    "number": 129,
    "display": 147,
    "complaint": "I have tremors in my hands.",
    "framework": "Tremor: activation, distribution, associated neurological signs and exposures",
    "priority": [
      "Acute neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Pulse, blood pressure, observation at rest/posture/action; bedside glucose if acute symptoms suggest hypoglycaemia."
  },
  {
    "number": 130,
    "display": 148,
    "complaint": "My hands shake when I perform tasks.",
    "framework": "Action tremor: task specificity, activation, coordination and triggers",
    "priority": [
      "Acute neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Observe writing, drawing and task-specific tremor; glucose when indicated by acute symptoms."
  },
  {
    "number": 131,
    "display": 149,
    "complaint": "I have difficulty walking steadily.",
    "framework": "Gait instability: onset, pattern, falls, neurological and vestibular clues",
    "priority": [
      "Stroke symptoms",
      "Weakness and breathing",
      "Spinal symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Gait and balance assessment if safe; orthostatic BP if appropriate, glucose if acute neurological symptoms."
  },
  {
    "number": 132,
    "display": 150,
    "complaint": "I keep losing my balance.",
    "framework": "Balance disturbance: timing, triggers, ears, neurological and cardiovascular clues",
    "priority": [
      "Neurological red flags",
      "Cardiovascular symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, gait assessment if safe; orthostatic BP and ECG where cardiac cause is possible."
  },
  {
    "number": 133,
    "display": 151,
    "complaint": "I have memory problems.",
    "framework": "Memory: domains, collateral history, function, safety and trajectory",
    "priority": [
      "Fluctuation and acute illness",
      "Neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Validated cognitive screening appropriate to language, culture and sensory function; review collateral functional history."
  },
  {
    "number": 134,
    "display": 152,
    "complaint": "My family says I am becoming forgetful.",
    "framework": "Forgetfulness: collateral history, cognition, ADLs and progression",
    "priority": [
      "Acute illness and head injury",
      "Safety and support"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Cognitive screening and functional assessment with collateral history; check sensory limitations."
  },
  {
    "number": 135,
    "display": 153,
    "complaint": "I have difficulty concentrating.",
    "framework": "Concentration: time course, function, sleep, mood and exposures",
    "priority": [
      "Acute neurological symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Targeted cognitive and mental-state assessment, vital signs and sensory checks."
  },
  {
    "number": 136,
    "display": 154,
    "complaint": "I have episodes of confusion.",
    "framework": "Confusion: acute versus chronic, baseline, fluctuations and mimics",
    "priority": [
      "Focal neurological symptoms",
      "Illness and infection",
      "Glucose"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, capillary glucose and delirium screen where appropriate; urgent assessment if new confusion."
  },
  {
    "number": 137,
    "display": 155,
    "complaint": "I have burning pain in my feet.",
    "framework": "SOCRATES – burning feet, sensory distribution, systemic and foot risks",
    "priority": [
      "Emergency symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Bedside sensory assessment, monofilament where appropriate, foot inspection and peripheral pulses."
  },
  {
    "number": 139,
    "display": 156,
    "complaint": "I have facial pain.",
    "framework": "SOCRATES – facial pain, neuralgic triggers and head/neck red flags",
    "priority": [
      "Vision and temporal symptoms",
      "Infection and airway"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if unwell; focused cranial nerve and visual assessment as indicated."
  },
  {
    "number": 141,
    "display": 157,
    "complaint": "I have a persistent ringing in my ears.",
    "framework": "Tinnitus: quality, laterality, hearing and vestibular symptoms",
    "priority": [
      "Neurological and visual symptoms",
      "Mood and safety"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Otoscopy and bedside hearing tests; blood pressure if indicated."
  },
  {
    "number": 142,
    "display": 158,
    "complaint": "I have new hearing loss.",
    "framework": "Hearing loss: onset, laterality, pattern and vestibular clues",
    "priority": [
      "Onset and course",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Otoscopy, tuning-fork tests and hearing assessment; new sudden hearing loss requires timely escalation."
  },
  {
    "number": 143,
    "display": 159,
    "complaint": "I have lost consciousness without explanation.",
    "framework": "Loss of consciousness: witness, posture, prodrome, event and recovery",
    "priority": [
      "Cardiorespiratory symptoms",
      "Neurological symptoms",
      "Recovery"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, 12-lead ECG, capillary glucose; orthostatic BP only when clinically safe."
  },
  {
    "number": 144,
    "display": 160,
    "complaint": "I have developed new muscle weakness.",
    "framework": "Weakness: localisation, onset, fatigability and respiratory/bulbar symptoms",
    "priority": [
      "Bulbar and breathing",
      "Stroke symptoms",
      "Spinal red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, oxygen saturation when respiratory involvement suspected, and glucose if acute weakness."
  },
  {
    "number": 145,
    "display": 161,
    "complaint": "I have difficulty coordinating my movements.",
    "framework": "Ataxia: onset, localisation, triggers and functional impact",
    "priority": [
      "Acute red flags",
      "Brainstem symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and targeted coordination/gait testing only if safe; glucose if acute neurological symptoms."
  },
  {
    "number": 146,
    "display": 162,
    "complaint": "I have symptoms suggestive of Parkinson's disease.",
    "framework": "Parkinsonian symptoms: tremor, slowness, rigidity, gait and non-motor symptoms",
    "priority": [
      "Falls and red flags",
      "Swallowing and speech"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Observe motor function and gait; orthostatic BP if symptomatic."
  },
  {
    "number": 148,
    "display": 163,
    "complaint": "I have worsening symptoms of multiple sclerosis.",
    "framework": "MS review: baseline, relapses, triggers, neurological localisation and function",
    "priority": [
      "Bulbar and breathing",
      "Infection"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Assess vital signs if infection possible; vision, motor function and bladder symptoms; bladder scan if retention suspected."
  },
  {
    "number": 149,
    "display": 164,
    "complaint": "I have had a head injury.",
    "framework": "Head injury: time, mechanism, loss of consciousness and neurological symptoms",
    "priority": [
      "Consciousness",
      "Vomiting and seizure",
      "Neurological symptoms",
      "Medicines and bleeding risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, GCS and neurological assessment. Concussion tools only in suitable stable patients and not to exclude serious head injury."
  },
  {
    "number": 150,
    "display": 165,
    "complaint": "I want advice about driving with a neurological condition.",
    "framework": "Driving advice: purpose, licence, condition stability, function and safety",
    "priority": [],
    "sourceQuestions": 14,
    "officeAssessment": "Review relevant medical records and licensing requirements; assess vision, cognition and functional ability as indicated; no routine diagnostic test solely for advice."
  },
  {
    "number": 1847,
    "display": 166,
    "complaint": "I have migraine headaches",
    "framework": "SOCRATES – migraine, aura, triggers and secondary causes",
    "priority": [
      "Systemic and vascular red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure, neurological and visual assessment; review headache diary when appropriate."
  },
  {
    "number": 1963,
    "display": 167,
    "complaint": "I have migraine",
    "framework": "SOCRATES – recurrent migraine symptoms, aura and secondary causes",
    "priority": [
      "Systemic and infectious symptoms",
      "Eyes and vision"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure, neurological and visual assessment; review headache diary when appropriate."
  },
  {
    "number": 2019,
    "display": 168,
    "complaint": "I feel dizzy",
    "framework": "TiTrATE – dizziness: timing, triggers, associated neurological and cardiac symptoms",
    "priority": [
      "Neurological red flags",
      "Cardiac symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, ECG where indicated, targeted positional/oculomotor assessment; orthostatic BP when safe."
  },
  {
    "number": 2539,
    "display": 169,
    "complaint": "I have had a fit (Seizures)",
    "framework": "Seizure timeline: witness account, warning symptoms, event and recovery",
    "priority": [
      "Infection and neurological red flags",
      "Cardiac symptoms",
      "Recovery"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs, capillary glucose and ECG in first suspected seizure or unexplained blackout."
  },
  {
    "number": 2790,
    "display": 170,
    "complaint": "Doctor, one side of my body suddenly went weak or numb",
    "framework": "FAST-focused history: last known well, weakness, speech and vision",
    "priority": [
      "Onset",
      "Speech",
      "Vision and brainstem"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "FAST/MASS assessment and glucose if feasible; immediate emergency escalation."
  },
  {
    "number": 2843,
    "display": 171,
    "complaint": "Doctor, I have lost my sense of smell or taste",
    "framework": "Smell/taste disturbance: onset, modality, sinonasal and neurological clues",
    "priority": [
      "Local red flags",
      "Neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused nasal and cranial nerve assessment; targeted smell testing where available; infection testing only if indicated."
  },
  {
    "number": 2844,
    "display": 172,
    "complaint": "Doctor, I had a brief episode of weakness, numbness or speech trouble",
    "framework": "Transient focal deficit: last known well, symptom sequence and vascular risk",
    "priority": [
      "Onset",
      "Motor and sensory symptoms",
      "Speech",
      "Vision"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "FAST/MASS assessment if symptomatic, vital signs, glucose if feasible, ECG without delaying urgent stroke/TIA pathway."
  },
  {
    "number": 121,
    "display": 173,
    "complaint": "I have numbness in my hands.",
    "framework": "Hand numbness: distribution, character, triggers and motor involvement",
    "priority": [
      "Central neurological symptoms",
      "Circulation"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Bedside sensory and motor testing, with appropriate provocative manoeuvres."
  },
  {
    "number": 122,
    "display": 174,
    "complaint": "I have tingling in my feet.",
    "framework": "Foot tingling: distribution, sensory character, motor and autonomic features",
    "priority": [
      "Weakness and bulbar symptoms",
      "Bladder, bowel and saddle sensation"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Bedside sensory testing, reflexes, gait and peripheral pulses; glucose when relevant."
  },
  {
    "number": 138,
    "display": 175,
    "complaint": "I have sciatica.",
    "framework": "SOCRATES – radicular pain and spinal red flags",
    "priority": [
      "Bladder",
      "Bowel, saddle and sexual function",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused lower-limb neurological examination and nerve provocation if appropriate; urgent referral if cauda equina suspected."
  },
  {
    "number": 140,
    "display": 176,
    "complaint": "I have facial numbness.",
    "framework": "Facial numbness: onset, distribution, associated cranial and focal symptoms",
    "priority": [
      "Associated neurological symptoms",
      "Motor and eye function"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Bedside cranial nerve and focal neurological examination; glucose if acute focal deficit, without delaying transfer."
  },
  {
    "number": 147,
    "display": 177,
    "complaint": "I have symptoms suggestive of peripheral neuropathy.",
    "framework": "Peripheral neuropathy: distribution, sensory/motor/autonomic symptoms",
    "priority": [
      "Respiratory and bulbar symptoms",
      "Spinal red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Bedside sensory, strength, reflex and autonomic assessment; monofilament for relevant foot risk."
  },
  {
    "number": 178,
    "display": 178,
    "complaint": "I have carpal tunnel symptoms.",
    "framework": "Carpal tunnel: distribution, nocturnal symptoms, provocation and function",
    "priority": [
      "Cord red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Bedside sensory and motor assessment, provocative tests as appropriate."
  },
  {
    "number": 190,
    "display": 179,
    "complaint": "I want to reduce the number of diabetes medicines I take.",
    "framework": "Diabetes medication review: goals, glucose pattern, hypoglycaemia, safety",
    "priority": [
      "Hypoglycaemia",
      "Acute illness and ketosis"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review home glucose records; capillary glucose if symptomatic, ketones if acute illness suggests ketosis."
  },
  {
    "number": 195,
    "display": 180,
    "complaint": "I have numbness in my feet due to diabetes.",
    "framework": "Diabetic foot numbness: sensation, circulation, foot injuries and infection",
    "priority": [
      "Hot foot and infection",
      "Circulation",
      "Spinal red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Foot inspection, monofilament, pulses and vascular assessment; ABI or toe pressure testing when indicated and available."
  },
  {
    "number": 307,
    "display": 181,
    "complaint": "I feel emotionally numb.",
    "framework": "Emotional numbness: onset, mood, trauma, dissociation and safety",
    "priority": [
      "Suicide and self-harm",
      "Trauma and safety",
      "Psychosis and catatonia"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Mental-state assessment, safety assessment and suitable validated symptom scales; vital signs and glucose when indicated."
  },
  {
    "number": 512,
    "display": 182,
    "complaint": "I have carpal tunnel symptoms related to my occupation.",
    "framework": "Occupational carpal tunnel: symptom pattern, task exposure and work function",
    "priority": [
      "Acute red flags",
      "Cord symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Sensation and motor testing, appropriate provocation and occupational functional assessment."
  },
  {
    "number": 677,
    "display": 183,
    "complaint": "I have tingling or numbness after a dive.",
    "framework": "Post-dive neurological symptoms: dive timeline, ascent and associated symptoms",
    "priority": [
      "Neurological red flags",
      "Spinal symptoms",
      "Chest symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, oxygen saturation and focused neurological assessment; oxygen and urgent diving-emergency pathway when indicated, without delaying transfer."
  },
  {
    "number": 773,
    "display": 184,
    "complaint": "I have numbness or weakness around a bite wound.",
    "framework": "Bite-associated numbness: exposure, neurological effects and systemic symptoms",
    "priority": [
      "Bulbar and breathing red flags",
      "Systemic envenomation"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, oxygen saturation when indicated and neurological assessment; ECG if systemic envenomation or cardiac effects suspected."
  },
  {
    "number": 846,
    "display": 185,
    "complaint": "I have a painful rash following a nerve distribution.",
    "framework": "Dermatomal rash: onset, pain, distribution, ocular and neurological symptoms",
    "priority": [
      "Eye",
      "Ear and face",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused skin, cranial nerve and visual assessment when indicated; urgent eye assessment if ocular involvement suspected."
  },
  {
    "number": 1846,
    "display": 186,
    "complaint": "I have neuropathic pain in limbs",
    "framework": "SOCRATES – neuropathic limb pain with sensory, motor and autonomic features",
    "priority": [
      "Bladder, bowel and saddle symptoms",
      "Breathing and swallowing"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Bedside sensory, motor and reflex assessment; foot inspection and gait assessment if safe."
  },
  {
    "number": 216,
    "display": 187,
    "complaint": "I have pain when passing urine.",
    "framework": "Dysuria: pain, urinary pattern, systemic and genital symptoms",
    "priority": [
      "Systemic symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs and urine dipstick when indicated; pregnancy test if relevant."
  },
  {
    "number": 217,
    "display": 188,
    "complaint": "I need to urinate frequently.",
    "framework": "Frequency: volume, storage/voiding symptoms and metabolic clues",
    "priority": [
      "Neurological red flags",
      "Pain and infection"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Urine dipstick and bladder diary as appropriate; glucose when polyuria suggests diabetes."
  },
  {
    "number": 218,
    "display": 189,
    "complaint": "I need to urinate urgently.",
    "framework": "Urgency: leakage, frequency, voiding and urinary red flags",
    "priority": [
      "Neurological red flags",
      "Systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Urine dipstick and bladder diary as appropriate; bladder scan if retention suspected."
  },
  {
    "number": 219,
    "display": 190,
    "complaint": "I wake repeatedly at night to urinate.",
    "framework": "Nocturia: night-time urine pattern, sleep and fluid redistribution",
    "priority": [],
    "sourceQuestions": 16,
    "officeAssessment": "Bladder diary, vital signs, urine dipstick where indicated; review fluid and medication timing."
  },
  {
    "number": 220,
    "display": 191,
    "complaint": "I have blood in my urine.",
    "framework": "Haematuria: timing, appearance, pain, bleeding and cancer risks",
    "priority": [
      "Retention",
      "Systemic red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and urine dipstick where indicated; bladder scan if clot retention suspected."
  },
  {
    "number": 221,
    "display": 192,
    "complaint": "My urine is cloudy or smells unusual.",
    "framework": "Cloudy or malodorous urine: appearance, hydration, urinary symptoms and systemic clues",
    "priority": [
      "Severe illness",
      "Stone or obstruction"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and hydration; urine dipstick only when clinically indicated rather than appearance alone."
  },
  {
    "number": 222,
    "display": 193,
    "complaint": "I have lower abdominal pain with urinary symptoms.",
    "framework": "SOCRATES – suprapubic pain with urinary symptoms",
    "priority": [
      "Systemic symptoms",
      "Pregnancy and bleeding"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, urine dipstick and pregnancy test when relevant."
  },
  {
    "number": 223,
    "display": 194,
    "complaint": "I have pain in my flank or kidney area.",
    "framework": "SOCRATES – flank pain, urinary features, infection and vascular clues",
    "priority": [
      "Infection",
      "Vascular symptoms",
      "Urine output"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, urine dipstick and pregnancy test when relevant; urgent escalation if unstable."
  },
  {
    "number": 224,
    "display": 195,
    "complaint": "I think I have a urinary tract infection.",
    "framework": "Suspected UTI: dysuria, storage symptoms, systemic and genital clues",
    "priority": [
      "Systemic symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs; urine dipstick where indicated, pregnancy test when relevant."
  },
  {
    "number": 225,
    "display": 196,
    "complaint": "I have recurrent urinary tract infections.",
    "framework": "Recurrent UTI: episode timing, cultures, triggers and risk factors",
    "priority": [
      "Systemic symptoms",
      "Haematuria and cancer risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs during symptomatic episodes; urine dipstick if indicated; review past cultures."
  },
  {
    "number": 226,
    "display": 197,
    "complaint": "I cannot pass urine.",
    "framework": "Urinary retention: ability to void, symptoms and neurological red flags",
    "priority": [
      "Current symptoms",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and bladder scan when available; do not delay urgent assessment of acute retention."
  },
  {
    "number": 227,
    "display": 198,
    "complaint": "I have a weak urinary stream.",
    "framework": "Weak stream: voiding pattern, incomplete emptying and obstruction risks",
    "priority": [
      "Emptying and retention",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Urine dipstick and bladder scan/post-void residual when indicated and available."
  },
  {
    "number": 228,
    "display": 199,
    "complaint": "I have difficulty starting urination.",
    "framework": "Hesitancy: immediate retention, voiding features and exposures",
    "priority": [
      "Immediate retention",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Bladder scan/post-void residual where available; urgent assessment if unable to void."
  },
  {
    "number": 229,
    "display": 200,
    "complaint": "I feel that my bladder does not empty completely.",
    "framework": "Incomplete emptying: ability to void, storage/voiding and neurological clues",
    "priority": [
      "Ability to void",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Bladder scan/post-void residual when indicated; urine dipstick where clinically relevant."
  },
  {
    "number": 230,
    "display": 201,
    "complaint": "I have urinary incontinence.",
    "framework": "Incontinence: stress, urge, overflow, continuous leakage and functional impact",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Bladder diary, urine dipstick if clinically indicated, post-void residual where appropriate; cough stress test if indicated."
  }
];
export const batch002OfficeAssessment = (number: number) => HISTORY_BATCH_002.find(x=>x.number===number)?.officeAssessment;
