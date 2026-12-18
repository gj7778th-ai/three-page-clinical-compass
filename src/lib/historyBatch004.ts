/** Batch 004: P302–P401, individually mapped history and bedside guidance. */
import type { HistoryBatchEntry } from "./historyBatch001";
export type HistoryBatch004Entry = HistoryBatchEntry & {officeAssessment?: string};
export const HISTORY_BATCH_004: readonly HistoryBatch004Entry[] = [
  {
    "number": 1152,
    "display": 302,
    "complaint": "I have a suspected muscle strain.",
    "framework": "SOCRATES – muscle injury, mechanism, function and red flags",
    "priority": [
      "Compartment warning signs",
      "Pulmonary embolism",
      "Rhabdomyolysis"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 1153,
    "display": 303,
    "complaint": "I have a suspected ligament tear.",
    "framework": "Ligament injury: mechanism, site, swelling, instability and function",
    "priority": [
      "Neurovascular symptoms",
      "Infection"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Focused ligament and distal neurovascular assessment, weight bearing if safe; use appropriate injury-specific decision rule."
  },
  {
    "number": 1154,
    "display": 304,
    "complaint": "I injured my knee while changing direction.",
    "framework": "Acute pivoting knee injury: mechanism, swelling, pop and instability",
    "priority": [
      "Neurovascular symptoms",
      "Deformity and wounds",
      "Weight-bearing"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1155,
    "display": 305,
    "complaint": "I twisted my ankle during exercise.",
    "framework": "Sports ankle twist: mechanism, pain site, swelling, loading and stability",
    "priority": [
      "Neurovascular symptoms",
      "Weight bearing"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Distal neurovascular assessment, weight bearing if safe and Ottawa ankle/foot criteria where applicable."
  },
  {
    "number": 1156,
    "display": 306,
    "complaint": "I have shoulder pain from throwing or swimming.",
    "framework": "SOCRATES – overhead sport shoulder pain, throwing phase and load",
    "priority": [
      "Vascular symptoms",
      "Neurological symptoms",
      "Trauma"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess shoulder movement, strength and distal neurovascular status; no routine point-of-care test for typical overuse injury."
  },
  {
    "number": 1157,
    "display": 307,
    "complaint": "I have groin pain when running.",
    "framework": "SOCRATES – running-related groin pain, mechanical and other causes",
    "priority": [
      "Infection and systemic symptoms",
      "Hernia",
      "Mobility and impact"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess gait and weight bearing if safe, hip movement and other relevant sources; urgent escalation when fracture, torsion or other acute pathology suspected."
  },
  {
    "number": 1158,
    "display": 308,
    "complaint": "I have shin pain during running.",
    "framework": "SOCRATES – exertional shin pain, load, recovery and vascular clues",
    "priority": [
      "Vascular symptoms",
      "Neurological symptoms",
      "Swelling and thrombosis risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess local tenderness, compartment and neurovascular signs, gait if safe; urgent assessment if acute compartment syndrome suspected."
  },
  {
    "number": 1159,
    "display": 309,
    "complaint": "I have a suspected stress fracture.",
    "framework": "Bone stress injury: local pain, activity, progression, training and bone health",
    "priority": [
      "Neurovascular symptoms",
      "Progression and function"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess focal tenderness, neurovascular status and loading ability without provoking suspected high-risk fracture; no test in clinic excludes a stress fracture."
  },
  {
    "number": 1160,
    "display": 310,
    "complaint": "I have recurrent sports-related concussions.",
    "framework": "Concussion timeline: latest impact, acute signs, previous injury and recovery",
    "priority": [
      "Emergency symptoms",
      "Neck and neurological symptoms",
      "Immediate neurological effects"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, consciousness and focused neurological assessment. Appropriate concussion tool in stable patients only; do not use it to exclude intracranial injury or delay emergency escalation."
  },
  {
    "number": 1161,
    "display": 311,
    "complaint": "I have a headache or dizziness after a sporting head injury.",
    "framework": "Post-impact headache/dizziness: mechanism, consciousness, memory and recovery",
    "priority": [
      "Neurological red flags",
      "Neck and skull",
      "Immediate response"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, consciousness, neurological examination and age-appropriate concussion assessment when stable; emergency escalation for concerning findings."
  },
  {
    "number": 1162,
    "display": 312,
    "complaint": "I want to know when I can return to sport after an injury.",
    "framework": "Return to sport: injury, recovery, function, rehabilitation and readiness",
    "priority": [
      "Red flags",
      "Head injury"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Review documented diagnosis, symptom recovery and functional progress; use relevant injury assessment tools, not an automatic clearance test."
  },
  {
    "number": 1163,
    "display": 313,
    "complaint": "I need a pre-participation sports medical assessment.",
    "framework": "Pre-participation assessment: sport demands, cardiac and injury risk, goals",
    "priority": [
      "Syncope",
      "Chest symptoms",
      "Palpitations",
      "Family cardiac history"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1164,
    "display": 314,
    "complaint": "I develop chest pain or palpitations during exercise.",
    "framework": "SOCRATES/PQRST – exertional chest pain and palpitations",
    "priority": [
      "Syncope",
      "Associated symptoms",
      "Pain character"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 1165,
    "display": 315,
    "complaint": "I faint or nearly faint during sport.",
    "framework": "Exertional syncope: timing, prodrome, witness, recovery and cardiac risk",
    "priority": [
      "Timing",
      "Cardiac symptoms",
      "Recovery"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1166,
    "display": 316,
    "complaint": "I have exercise-induced asthma symptoms.",
    "framework": "Exercise-related respiratory symptoms: timing, triggers and treatment response",
    "priority": [
      "Cardiac red flags",
      "Anaphylaxis"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 1167,
    "display": 317,
    "complaint": "I become unusually breathless during exercise.",
    "framework": "Exertional dyspnoea: exercise threshold, recovery, respiratory and cardiac symptoms",
    "priority": [
      "Chest pain",
      "Syncope and rhythm",
      "Thromboembolic risk"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 1168,
    "display": 318,
    "complaint": "I have muscle cramps during prolonged exercise.",
    "framework": "Exercise cramps: site, timing, load, hydration and systemic features",
    "priority": [
      "Neurological and systemic red flags",
      "Urine",
      "Vascular symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1169,
    "display": 319,
    "complaint": "I have symptoms of dehydration after training.",
    "framework": "Post-training dehydration: fluid balance, environment, losses and severity",
    "priority": [
      "Neurological symptoms",
      "Cardiac symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1170,
    "display": 320,
    "complaint": "I have become unwell while exercising in hot weather.",
    "framework": "Exertional heat illness: exposure, mental state, fluid balance and severity",
    "priority": [
      "Neurological symptoms",
      "Cardiac symptoms",
      "Glucose"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1171,
    "display": 321,
    "complaint": "I am concerned about overtraining.",
    "framework": "Overtraining: load, recovery, performance, energy availability and mood",
    "priority": [
      "Cardiorespiratory red flags",
      "Muscle and urine red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Vital signs, weight and functional assessment as appropriate; glucose or ECG when acute symptoms suggest metabolic or cardiac causes."
  },
  {
    "number": 1172,
    "display": 322,
    "complaint": "I have persistent fatigue following intensive training.",
    "framework": "Training-related fatigue: load, recovery, sleep, nutrition and comorbidity",
    "priority": [
      "Cardiorespiratory red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1173,
    "display": 323,
    "complaint": "I want advice about safe exercise with a chronic illness.",
    "framework": "Exercise counselling: goals, illness stability, exertional symptoms and capacity",
    "priority": [
      "Chest symptoms",
      "Syncope and rhythm",
      "Stability"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1174,
    "display": 324,
    "complaint": "I need a graded exercise or rehabilitation programme.",
    "framework": "Rehabilitation: symptoms, baseline function, goals and exercise tolerance",
    "priority": [
      "Neurological red flags",
      "Bladder, bowel and saddle sensation",
      "Exertional safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Functional assessment, relevant symptom measures and cardiovascular observations as indicated; avoid testing if red flags require escalation."
  },
  {
    "number": 1175,
    "display": 325,
    "complaint": "I need a medical certificate or clearance for sporting participation.",
    "framework": "Administrative sporting clearance: request, recipient, requirements and disclosure",
    "priority": [],
    "sourceQuestions": 13
  },
  {
    "number": 1837,
    "display": 326,
    "complaint": "I have chronic pain affecting daily activities",
    "framework": "Chronic pain: distribution, pattern, function, previous care and safety",
    "priority": [
      "Neurological red flags",
      "Systemic red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1845,
    "display": 327,
    "complaint": "I have chronic back pain",
    "framework": "SOCRATES – chronic back pain, radiation, function and red flags",
    "priority": [
      "Bladder, bowel and saddle sensation",
      "Neurological change",
      "Cancer and infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused neurological and functional examination; no routine investigations for uncomplicated chronic back pain; bladder scan only if indicated and available without delaying acute spinal referral."
  },
  {
    "number": 1848,
    "display": 328,
    "complaint": "I have widespread body pain",
    "framework": "Widespread body pain: distribution, inflammatory and muscular symptoms, function",
    "priority": [
      "Systemic and neurological red flags",
      "Weakness",
      "Urine and muscle injury"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Targeted musculoskeletal, neurological and functional assessment; validated symptom measures may support evaluation, not replace clinical assessment."
  },
  {
    "number": 1849,
    "display": 329,
    "complaint": "I have joint pain affecting mobility",
    "framework": "Joint pain and mobility: distribution, stiffness, triggers, falls and systemic clues",
    "priority": [
      "Infection risk",
      "Eyes and systemic symptoms",
      "Proximal stiffness and cranial symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess gait and falls risk if safe, joint pattern and vital signs if infection suspected; urgent assessment for suspected septic joint."
  },
  {
    "number": 1962,
    "display": 330,
    "complaint": "My knee is very bad",
    "framework": "SOCRATES – severe knee symptoms, loading, swelling and instability",
    "priority": [
      "Infection",
      "Weight bearing and function",
      "Calf and thrombosis"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess weight bearing if safe, neurovascular status and knee radiography decision criteria where appropriate."
  },
  {
    "number": 1966,
    "display": 331,
    "complaint": "I’ve got a problem with my shoulder",
    "framework": "SOCRATES – shoulder concern, injury, movement and referred pain",
    "priority": [
      "Cardiorespiratory symptoms",
      "Neurology and circulation",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2004,
    "display": 332,
    "complaint": "I’ve got a terrible back ache",
    "framework": "SOCRATES – severe back pain, radiation, spinal and systemic red flags",
    "priority": [
      "Bladder, bowel and sexual function",
      "Neurological",
      "Trauma and bone risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs and focused neurological assessment; bladder scan if available and indicated without delaying urgent assessment for suspected cauda equina."
  },
  {
    "number": 2103,
    "display": 333,
    "complaint": "My shoulder hurts when I move it",
    "framework": "SOCRATES – movement-related shoulder pain, mechanical and referred clues",
    "priority": [
      "Cardiorespiratory symptoms",
      "Infection",
      "Trauma"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 2109,
    "display": 334,
    "complaint": "I have hip and groin pain",
    "framework": "SOCRATES – hip/groin pain, loading, instability and referred causes",
    "priority": [
      "Infection",
      "Weight-bearing",
      "Child or adolescent"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess weight-bearing if safe, hip examination, distal neurovascular findings and vital signs if unwell; urgent referral for suspected serious pathology."
  },
  {
    "number": 2556,
    "display": 335,
    "complaint": "I have a broken bone (Fractures)",
    "framework": "Fracture: mechanism, pain, function, skin and distal neurovascular status",
    "priority": [
      "Neurovascular symptoms",
      "Skin and bleeding",
      "Associated trauma"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess and document skin, distal perfusion and neurological status; vital signs if major injury. Do not force movement of suspected fracture."
  },
  {
    "number": 2870,
    "display": 336,
    "complaint": "Doctor, my hands are hurting a lot and I have palpitations",
    "framework": "Hand pain and palpitations: joint pattern, rhythm symptoms and systemic clues",
    "priority": [
      "Cardiac red flags",
      "Acute joint red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 186,
    "display": 337,
    "complaint": "I have diabetes and my blood sugar is high.",
    "framework": "Hyperglycaemia: glucose, ketones, illness, insulin delivery and symptoms",
    "priority": [
      "Emergency symptoms",
      "Ketones",
      "Hydration"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 187,
    "display": 338,
    "complaint": "My blood sugar keeps dropping.",
    "framework": "Hypoglycaemia: confirmation, severity, timing, medicines and triggers",
    "priority": [
      "Severity",
      "Symptoms and awareness"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 188,
    "display": 339,
    "complaint": "I have recently been diagnosed with diabetes.",
    "framework": "New diabetes: diagnosis, symptoms, glycaemic course, treatment and goals",
    "priority": [
      "Emergency symptoms",
      "Hypoglycaemia"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 189,
    "display": 340,
    "complaint": "I want to stop my diabetes medication.",
    "framework": "Diabetes deprescribing: reason, type, glucose, safety and preferences",
    "priority": [
      "Hyperglycaemia and crisis",
      "Hypoglycaemia"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Review glucose monitoring and medicine records; measure capillary glucose or ketones if clinically indicated by symptoms or illness."
  },
  {
    "number": 191,
    "display": 341,
    "complaint": "I need a diabetes medication review.",
    "framework": "Diabetes medicine review: glucose pattern, use, adverse effects and goals",
    "priority": [
      "Acute deterioration",
      "Hypoglycaemia"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review home glucose data and actual medicines; record blood pressure and weight as appropriate; glucose/ketones if symptomatic or clinically indicated."
  },
  {
    "number": 192,
    "display": 342,
    "complaint": "I need advice about insulin.",
    "framework": "Insulin counselling: type, regimen, delivery, storage, monitoring and safety",
    "priority": [
      "Emergency symptoms",
      "Hypoglycaemia"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 193,
    "display": 343,
    "complaint": "I have difficulty remembering my insulin doses.",
    "framework": "Missed insulin: barriers, recent doses, glucose, ketones and supports",
    "priority": [
      "Glucose and ketones",
      "Hypoglycaemia",
      "Mood and safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 194,
    "display": 344,
    "complaint": "I have diabetes and recurrent hypoglycaemia.",
    "framework": "Recurrent hypoglycaemia: immediate safety, confirmation, severity and triggers",
    "priority": [
      "Current safety",
      "Severe episodes"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Immediate capillary glucose if symptoms; review confirmed glucose patterns and monitoring device data. Urgent assessment for severe or recurrent events as indicated."
  },
  {
    "number": 196,
    "display": 345,
    "complaint": "I have a diabetic foot wound.",
    "framework": "Diabetic foot wound: onset, depth, infection, neuropathy, perfusion and care",
    "priority": [
      "Rapid deterioration",
      "Acute ischaemia",
      "Deep infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 197,
    "display": 346,
    "complaint": "I need a diabetes annual cycle-of-care review.",
    "framework": "Diabetes annual review: glucose, complications, treatment, prevention and access",
    "priority": [
      "Acute illness",
      "Hypoglycaemia",
      "Cardiovascular symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review BP, weight, home glucose and foot-screening findings; capillary glucose if clinically indicated, retinal screening as appropriate."
  },
  {
    "number": 198,
    "display": 347,
    "complaint": "I have been told I have prediabetes.",
    "framework": "Prediabetes: results, symptoms, risk, lifestyle and follow-up goals",
    "priority": [
      "Emergency symptoms"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Measure blood pressure and weight as part of metabolic review; point-of-care glucose if symptomatic, not as a substitute for diagnostic laboratory testing."
  },
  {
    "number": 199,
    "display": 348,
    "complaint": "I have high cholesterol.",
    "framework": "Lipid review: results, vascular history, familial risk, secondary causes and therapy",
    "priority": [
      "Urgent symptoms",
      "Pancreatitis"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure, relevant anthropometry and cardiovascular risk history; no routine ECG solely for an abnormal lipid result."
  },
  {
    "number": 200,
    "display": 349,
    "complaint": "I have abnormal thyroid results.",
    "framework": "Thyroid results: pattern, thyroid symptoms, medicine exposures and context",
    "priority": [
      "Cardiac red flags",
      "Severe deterioration"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record pulse and blood pressure; ECG for palpitations, arrhythmia or cardiac symptoms."
  },
  {
    "number": 201,
    "display": 350,
    "complaint": "I think my thyroid is underactive.",
    "framework": "Hypothyroid symptoms: fatigue, temperature, bowel, weight and thyroid history",
    "priority": [
      "Acute illness and red flags",
      "Pituitary symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Record pulse, blood pressure and clinically appropriate anthropometry; no routine office test establishes hypothyroidism."
  },
  {
    "number": 202,
    "display": 351,
    "complaint": "I think my thyroid is overactive.",
    "framework": "Thyrotoxicosis: weight, heat, cardiac, neck/eye symptoms and exposures",
    "priority": [
      "Cardiovascular red flags",
      "Severe illness",
      "Thionamide adverse effects"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 203,
    "display": 352,
    "complaint": "I have a swelling in my neck.",
    "framework": "Neck swelling: site, course, airway, thyroid and cancer clues",
    "priority": [
      "Airway",
      "Systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess vital signs and airway if symptomatic, focused neck examination; urgent escalation for airway compromise."
  },
  {
    "number": 204,
    "display": 353,
    "complaint": "I have unexplained weight gain and cold intolerance.",
    "framework": "Weight gain/cold intolerance: trajectory, fluid retention, endocrine and medicine clues",
    "priority": [
      "Acute deterioration",
      "Fluid retention"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Measure weight trend, pulse and blood pressure; assess fluid status; no routine bedside thyroid diagnosis."
  },
  {
    "number": 205,
    "display": 354,
    "complaint": "I have unexplained weight loss and heat intolerance.",
    "framework": "Weight loss/heat intolerance: trajectory, appetite, thyroid, cardiac and systemic clues",
    "priority": [
      "Cardiac symptoms",
      "Function and urgent deterioration"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Measure weight trend, pulse and BP; ECG if tachycardia, palpitations or suspected arrhythmia; urgent assessment if unstable."
  },
  {
    "number": 206,
    "display": 355,
    "complaint": "I have excessive thirst and urination.",
    "framework": "Polydipsia/polyuria: volume, fluids, glucose, electrolytes and exposures",
    "priority": [
      "Emergency symptoms",
      "Hyperglycaemia"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 208,
    "display": 356,
    "complaint": "I have symptoms of menopause.",
    "framework": "Menopause: menstrual course, vasomotor symptoms, sleep, mood and safety",
    "priority": [
      "Bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure and symptom assessment; pregnancy test if relevant; assess any abnormal bleeding."
  },
  {
    "number": 209,
    "display": 357,
    "complaint": "I have symptoms suggesting an adrenal problem.",
    "framework": "Adrenal symptoms: energy, weight, postural symptoms, episodic attacks and steroid history",
    "priority": [
      "Known disease and stress",
      "Postural symptoms",
      "Blood pressure and potassium"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and capillary glucose when acutely unwell; ECG if electrolyte or rhythm disturbance suspected; do not delay urgent assessment for suspected adrenal crisis."
  },
  {
    "number": 210,
    "display": 358,
    "complaint": "I have vitamin D deficiency.",
    "framework": "Vitamin D review: result, bone symptoms, fractures, risk factors and treatment",
    "priority": [
      "Urgent symptoms",
      "Fractures"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess mobility, falls and bone symptoms; no office test directly confirms vitamin D deficiency."
  },
  {
    "number": 211,
    "display": 359,
    "complaint": "I have vitamin B12 deficiency.",
    "framework": "B12 deficiency: result, anaemia, neurological symptoms, nutrition and absorption",
    "priority": [
      "Emergency symptoms",
      "Progressive neurological symptoms"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Focused neurological examination and vital signs if symptomatic; no office test directly confirms B12 deficiency."
  },
  {
    "number": 212,
    "display": 360,
    "complaint": "I have iron deficiency.",
    "framework": "Iron deficiency: result, symptoms, bleeding, absorption and risk",
    "priority": [
      "Urgent symptoms",
      "Gastrointestinal bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if symptomatic, bleeding assessment and relevant examination; urgent escalation for instability or significant bleeding."
  },
  {
    "number": 213,
    "display": 361,
    "complaint": "I have obesity and want treatment options.",
    "framework": "Weight-management discussion: consent, trajectory, health, eating pattern and goals",
    "priority": [
      "Mood and safety",
      "Loss of control eating"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "With consent, measure weight, height, BMI, waist and BP where appropriate; assess health and preferences without unnecessary testing."
  },
  {
    "number": 214,
    "display": 362,
    "complaint": "I want to discuss weight-loss medication.",
    "framework": "Weight-loss medicine review: goals, trajectory, previous care, eligibility and safety",
    "priority": [
      "Eating disorder",
      "Treatment safety"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "With consent, assess weight/BMI and blood pressure as appropriate; review medicines, treatment risks and relevant clinical history."
  },
  {
    "number": 215,
    "display": 363,
    "complaint": "I want advice about diet and metabolic health.",
    "framework": "Diet and metabolic counselling: goals, intake, preferences, health and access",
    "priority": [
      "Disordered eating",
      "Cardiovascular red flags"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "With consent, review food pattern, relevant vital signs and anthropometry; capillary glucose only if clinically indicated."
  },
  {
    "number": 1852,
    "display": 364,
    "complaint": "I have obesity and weight management concerns",
    "framework": "Weight management: consent, trajectory, health, eating behaviour and circumstances",
    "priority": [
      "Eating disorder",
      "Fluid and cardiovascular symptoms",
      "Mood and safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "With consent, measure height, weight, BMI, waist circumference and blood pressure as relevant; interpret anthropometry in clinical context."
  },
  {
    "number": 1853,
    "display": 365,
    "complaint": "I have type 2 diabetes with obesity",
    "framework": "Type 2 diabetes with obesity: control, complications, treatment and health goals",
    "priority": [
      "Hyperglycaemia and ketosis",
      "Hypoglycaemia"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Review BP, weight, glucose records and foot risk; test glucose/ketones when clinically indicated by acute symptoms."
  },
  {
    "number": 1967,
    "display": 366,
    "complaint": "I can’t believe how much weight I’ve put on",
    "framework": "Weight gain: trajectory, fluid, endocrine, medicines, sleep and eating context",
    "priority": [
      "Cardiorespiratory red flags",
      "Renal symptoms",
      "Mood and safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1992,
    "display": 367,
    "complaint": "I seem to have lost weight",
    "framework": "Unintentional weight loss: trajectory, intake, swallowing, systemic and psychosocial clues",
    "priority": [
      "Swallowing red flags",
      "Bowel and bleeding",
      "Impact and risk"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 2816,
    "display": 368,
    "complaint": "Doctor, I have a swelling or lump in my neck",
    "framework": "Neck lump: site, onset, airway, infection, thyroid and malignancy clues",
    "priority": [
      "Airway and swallowing",
      "Voice",
      "Infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused neck and airway assessment, pulse and BP as indicated; no immediate test replaces indicated neck imaging or urgent escalation."
  },
  {
    "number": 2817,
    "display": 369,
    "complaint": "Doctor, I have a tremor and wonder if it is my thyroid",
    "framework": "Tremor and thyroid concern: activation, systemic symptoms, exposures and function",
    "priority": [
      "Cardiovascular red flags",
      "Severe systemic symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2863,
    "display": 370,
    "complaint": "Doctor, I am going to start fasting in Ramadan but I have diabetes – how do I manage my sugar?",
    "framework": "Ramadan and diabetes: fasting plans, risk, medicines, monitoring and emergency plan",
    "priority": [
      "Hypoglycaemia",
      "Hyperglycaemia and ketones",
      "Current symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 251,
    "display": 371,
    "complaint": "I have blurred vision.",
    "framework": "Blurred vision: acute versus chronic, laterality, field, pain and associated clues",
    "priority": [
      "Retinal symptoms",
      "Glaucoma symptoms",
      "Giant cell arteritis",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 252,
    "display": 372,
    "complaint": "I have suddenly lost vision in one eye.",
    "framework": "Sudden monocular visual loss: onset, duration, pain, retinal and vascular clues",
    "priority": [
      "Onset and course",
      "Giant cell arteritis",
      "Neurological symptoms",
      "Retinal symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 253,
    "display": 373,
    "complaint": "I have double vision.",
    "framework": "Diplopia: monocular/binocular, gaze, fatigability and neurological clues",
    "priority": [
      "Neurological red flags",
      "Bulbar and respiratory symptoms",
      "Headache and pupil"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 254,
    "display": 374,
    "complaint": "I have eye pain.",
    "framework": "SOCRATES – eye pain, vision, photophobia, injury and systemic features",
    "priority": [
      "Vision",
      "Trauma and chemicals",
      "Giant cell arteritis"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 255,
    "display": 375,
    "complaint": "My eyes are red.",
    "framework": "Red eye: laterality, vision, pain, photophobia, discharge and exposure",
    "priority": [
      "Vision",
      "Pain",
      "Injury and chemicals"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 256,
    "display": 376,
    "complaint": "My eyes are itchy and watery.",
    "framework": "Itchy/watery eyes: character, laterality, triggers and associated symptoms",
    "priority": [
      "Red flags",
      "Vision"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 257,
    "display": 377,
    "complaint": "I have discharge from my eyes.",
    "framework": "Eye discharge: character, vision, pain, contact lenses and infection risk",
    "priority": [
      "Vision",
      "Pain and light",
      "Systemic and orbital symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 258,
    "display": 378,
    "complaint": "I have a foreign-body sensation in my eye.",
    "framework": "Foreign-body sensation: mechanism, exposure, vision and contact lens history",
    "priority": [
      "Chemical exposure",
      "Mechanism",
      "Vision",
      "Severe symptoms"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 259,
    "display": 379,
    "complaint": "I see flashes of light.",
    "framework": "Flashes: onset, laterality, visual phenomena, floaters and retinal risk",
    "priority": [
      "Visual loss",
      "Floaters",
      "Giant cell arteritis"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Check visual acuity of each eye, confrontation fields and pupils. New flashes with field loss require same-day specialist assessment; a normal office examination cannot exclude a tear."
  },
  {
    "number": 260,
    "display": 380,
    "complaint": "I see floaters in my vision.",
    "framework": "Floaters: onset, appearance, flashes, field and acuity",
    "priority": [
      "Visual field",
      "Flashes",
      "Acuity"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 261,
    "display": 381,
    "complaint": "I have a curtain-like shadow across my vision.",
    "framework": "Curtain-like shadow: onset, field, flashes, acuity and vascular clues",
    "priority": [
      "Onset and course",
      "Shadow",
      "Neurological symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Check monocular visual acuity, confrontation fields and pupils if feasible, without delaying immediate specialist/ED assessment. A normal office examination does not exclude retinal detachment."
  },
  {
    "number": 262,
    "display": 382,
    "complaint": "I have dry eyes.",
    "framework": "Dry eyes: symptoms, timing, triggers, systemic and exposure clues",
    "priority": [
      "Red flags",
      "Vision"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 263,
    "display": 383,
    "complaint": "My eyelids are swollen.",
    "framework": "Eyelid swelling: distribution, pain, vision, allergy and infection",
    "priority": [
      "Airway",
      "Vision",
      "Systemic illness"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess visual acuity, pupils, ocular movements and systemic status; urgent referral if orbital or airway involvement suspected."
  },
  {
    "number": 264,
    "display": 384,
    "complaint": "I have a lump on my eyelid.",
    "framework": "Eyelid lump: site, pain, appearance, recurrence and symptoms",
    "priority": [
      "Visual symptoms",
      "Orbital symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 265,
    "display": 385,
    "complaint": "I have recurring styes.",
    "framework": "Recurrent styes: pattern, symptoms, lid disease and risk factors",
    "priority": [
      "Visual red flags",
      "Orbital and systemic symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 266,
    "display": 386,
    "complaint": "I have difficulty seeing at night.",
    "framework": "Night vision difficulty: onset, laterality, dark adaptation, field and safety",
    "priority": [
      "Acute eye symptoms",
      "Retinal detachment symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Check monocular acuity and fields, and relevant bedside ocular findings; assess driving safety. Further testing directed by eye specialist."
  },
  {
    "number": 267,
    "display": 387,
    "complaint": "I have diabetes and need an eye examination.",
    "framework": "Diabetic eye review: screening, visual symptoms, metabolic control and access",
    "priority": [
      "Flashes and floaters",
      "Pain and redness"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Screen with available retinal photography where equipped and indicated; measure visual acuity and arrange appropriate eye care."
  },
  {
    "number": 268,
    "display": 388,
    "complaint": "I have glaucoma or raised eye pressure.",
    "framework": "Glaucoma review: eye symptoms, risk, prior pressures and treatment safety",
    "priority": [
      "Pain",
      "Vision",
      "Halos and triggers"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Check visual acuity and intraocular pressure if trained and equipped; acute painful red eye with vision change needs urgent specialist assessment."
  },
  {
    "number": 269,
    "display": 389,
    "complaint": "I need a referral for an eye examination.",
    "framework": "Eye referral: reason, visual symptoms, urgency, risks and access",
    "priority": [
      "Acute glaucoma",
      "Vascular and neurological symptoms",
      "Giant cell arteritis"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 270,
    "display": 390,
    "complaint": "I need advice about driving with impaired vision.",
    "framework": "Driving with impaired vision: licence, acuity/fields, symptoms and safety",
    "priority": [
      "Retinal warning signs",
      "Neurological symptoms",
      "Giant cell arteritis"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 1975,
    "display": 391,
    "complaint": "My eye hurts",
    "framework": "SOCRATES – painful eye, vision, photophobia and danger signs",
    "priority": [
      "Vision",
      "Injury and chemicals",
      "Angle-closure symptoms",
      "Orbital symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1978,
    "display": 392,
    "complaint": "I’ve got a red eye",
    "framework": "Red eye: vision, pain, light sensitivity, contact lenses and injury",
    "priority": [
      "Vision",
      "Pain",
      "Injury and chemicals",
      "Orbit"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 2798,
    "display": 393,
    "complaint": "Doctor, the light hurts my eyes",
    "framework": "Photophobia: site, onset, vision, headache, contact lenses and exposure",
    "priority": [
      "Visual function",
      "Neurological and systemic red flags",
      "Trauma and exposure"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 271,
    "display": 394,
    "complaint": "I have earache.",
    "framework": "SOCRATES – earache, ear triggers, discharge, hearing and referred causes",
    "priority": [
      "Infection and neurological red flags",
      "Mastoid and vesicles"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 272,
    "display": 395,
    "complaint": "My ear feels blocked.",
    "framework": "Blocked ear: laterality, onset, hearing, pressure, exposures and symptoms",
    "priority": [
      "Neurological red flags",
      "Hearing impact"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 273,
    "display": 396,
    "complaint": "I have reduced hearing.",
    "framework": "Hearing loss: onset, laterality, course, ear symptoms and exposures",
    "priority": [
      "Onset and course",
      "Neurological red flags"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 274,
    "display": 397,
    "complaint": "I have sudden hearing loss.",
    "framework": "Sudden hearing loss: onset, laterality, neurological and vestibular symptoms",
    "priority": [
      "Onset and course",
      "Neurological red flags"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 275,
    "display": 398,
    "complaint": "I have ringing in my ears.",
    "framework": "Tinnitus: onset, character, pulsatility, hearing and neurological symptoms",
    "priority": [
      "Neurological symptoms",
      "Headache and vision"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 276,
    "display": 399,
    "complaint": "I feel pressure in my ears.",
    "framework": "Ear pressure: sidedness, hearing, triggers, barotrauma and nasal symptoms",
    "priority": [
      "Balance and neurological symptoms",
      "Cancer symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 277,
    "display": 400,
    "complaint": "I have discharge from my ear.",
    "framework": "Otorrhoea: discharge, pain, hearing, injury and infection risk",
    "priority": [
      "Severe pain",
      "Neurological symptoms",
      "Systemic and mastoid symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 278,
    "display": 401,
    "complaint": "I have recurrent ear infections.",
    "framework": "Recurrent ear infection: pattern, complications, hearing and prior treatment",
    "priority": [
      "Emergency symptoms",
      "Adult unilateral symptoms"
    ],
    "sourceQuestions": 14
  }
];
export const batch004OfficeAssessment = (number: number) => HISTORY_BATCH_004.find(x=>x.number===number)?.officeAssessment;
