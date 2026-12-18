/** Batch 003: P202–P301, individually mapped history and bedside guidance. */
import type { HistoryBatchEntry } from "./historyBatch001";
export type HistoryBatch003Entry = HistoryBatchEntry & {officeAssessment?: string};
export const HISTORY_BATCH_003: readonly HistoryBatch003Entry[] = [
  {
    "number": 231,
    "display": 202,
    "complaint": "I leak urine when coughing or exercising.",
    "framework": "Stress incontinence: leakage triggers, other urinary symptoms and pelvic history",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 232,
    "display": 203,
    "complaint": "I cannot reach the toilet in time.",
    "framework": "Urgency incontinence: timing, volume, voiding, triggers and function",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 233,
    "display": 204,
    "complaint": "I have kidney stones.",
    "framework": "SOCRATES – renal colic, obstruction and infection",
    "priority": [
      "Infection",
      "Urine output",
      "Vascular red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 234,
    "display": 205,
    "complaint": "I have chronic kidney disease.",
    "framework": "CKD review: function, trajectory, fluid symptoms, medicines and goals",
    "priority": [
      "Emergency symptoms",
      "Fluid overload"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 235,
    "display": 206,
    "complaint": "My kidney function blood test is abnormal.",
    "framework": "Abnormal renal results: baseline, urine output, acute illness and medicines",
    "priority": [
      "Emergency symptoms",
      "Urine output"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 236,
    "display": 207,
    "complaint": "I have protein in my urine.",
    "framework": "Proteinuria: result, urine characteristics, oedema and systemic clues",
    "priority": [
      "Oedema and breathing",
      "Pregnancy"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 237,
    "display": 208,
    "complaint": "I have swollen legs and reduced urine output.",
    "framework": "Oedema and oliguria: onset, volume, cardiorespiratory and renal symptoms",
    "priority": [
      "Breathing and cardiac symptoms",
      "Urine volume"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 239,
    "display": 209,
    "complaint": "I have recurrent kidney infections.",
    "framework": "Recurrent pyelonephritis: current episode, cultures, risk factors and treatments",
    "priority": [
      "Systemic symptoms",
      "Current episode",
      "Pregnancy"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, urine dipstick when clinically indicated; collect urine for culture without delaying urgent sepsis management."
  },
  {
    "number": 240,
    "display": 210,
    "complaint": "I need a medication review because of kidney disease.",
    "framework": "CKD medication review: reconciliation, renal function, adverse effects and sick-day plan",
    "priority": [
      "Fluid overload and urgent symptoms",
      "Acute illness and triggers"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Measure blood pressure and weight, assess volume status, reconcile medicines and review recent renal results. ECG if arrhythmia or significant electrolyte disturbance suspected."
  },
  {
    "number": 1840,
    "display": 211,
    "complaint": "I have incontinence or urinary issues",
    "framework": "Incontinence: stress, urgency, overflow and functional symptoms",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2551,
    "display": 212,
    "complaint": "I have stinging when I pee (Urinary Tract Infection)",
    "framework": "Dysuria: pain, urinary pattern, systemic and genital symptoms",
    "priority": [
      "Systemic symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2801,
    "display": 213,
    "complaint": "Doctor, it burns when I pass urine",
    "framework": "Dysuria: site, voiding, obstruction, infection and sexual health",
    "priority": [
      "Obstruction and retention",
      "Systemic and upper-tract symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2802,
    "display": 214,
    "complaint": "Doctor, there is blood in my urine",
    "framework": "Haematuria: colour, clots, voiding, pain and risk factors",
    "priority": [
      "Voiding and retention",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2803,
    "display": 215,
    "complaint": "Doctor, I have severe pain in my side coming in waves",
    "framework": "SOCRATES – acute renal colic and vascular mimics",
    "priority": [
      "Circulatory symptoms",
      "Infection",
      "Urine output"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2804,
    "display": 216,
    "complaint": "Doctor, I am thirsty all the time and passing lots of urine",
    "framework": "Polydipsia/polyuria: urine volume, thirst, hyperglycaemia and exposures",
    "priority": [
      "Emergency symptoms",
      "Hyperglycaemia"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Point-of-care blood glucose and ketones when clinically indicated; assess vital signs, hydration and consciousness. Urgent escalation for suspected metabolic emergency."
  },
  {
    "number": 2840,
    "display": 217,
    "complaint": "Doctor, I was told my sodium is low and I feel unwell",
    "framework": "Hyponatraemia: result, acuity, neurological symptoms, fluid balance and medicines",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, mental state and capillary glucose if altered; ECG for clinically significant electrolyte disturbance or cardiac symptoms. Do not delay emergency transfer for neurological symptoms."
  },
  {
    "number": 2841,
    "display": 218,
    "complaint": "Doctor, I was told my kidneys are not working properly",
    "framework": "Renal dysfunction: baseline, urine output, obstruction, illness and nephrotoxins",
    "priority": [
      "Fluid overload and uraemia",
      "Urine output",
      "Urinary obstruction"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 2842,
    "display": 219,
    "complaint": "Doctor, I have new swelling and my kidneys may be the cause",
    "framework": "New oedema: onset, distribution, urine, BP and cardiorespiratory symptoms",
    "priority": [
      "Respiratory and cardiac symptoms",
      "Blood pressure and neurological symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 207,
    "display": 220,
    "complaint": "I have low testosterone symptoms.",
    "framework": "Low testosterone symptoms: sexual function, androgen deficiency, fertility and exposures",
    "priority": [
      "Pituitary red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure, weight and BMI as appropriate; assess examination findings and review medicine records before laboratory testing."
  },
  {
    "number": 238,
    "display": 221,
    "complaint": "I have been diagnosed with an enlarged prostate.",
    "framework": "BPH review: storage and voiding symptoms, retention, complications and goals",
    "priority": [
      "Retention",
      "Neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Urine dipstick if clinically appropriate, bladder diary, and bladder scan/post-void residual when indicated and available."
  },
  {
    "number": 483,
    "display": 222,
    "complaint": "I have erectile dysfunction.",
    "framework": "Erectile dysfunction: onset, rigidity, context, cardiovascular and medicine factors",
    "priority": [
      "Cardiovascular symptoms",
      "Neurological red flags"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Blood pressure, cardiovascular risk assessment and targeted bedside glucose if clinically indicated; ECG if cardiac symptoms or other clinical indication."
  },
  {
    "number": 484,
    "display": 223,
    "complaint": "I have premature ejaculation or another sexual-function concern.",
    "framework": "Sexual-function concern: timing, ejaculation, erections, context and goals",
    "priority": [
      "Neurological red flags",
      "Cardiovascular symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 485,
    "display": 224,
    "complaint": "I have testicular pain, swelling or a lump.",
    "framework": "SOCRATES – acute or chronic testicular symptoms, torsion and mass clues",
    "priority": [
      "Onset",
      "Associated symptoms",
      "Skin changes"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 909,
    "display": 225,
    "complaint": "I have a lump in my testicle.",
    "framework": "Testicular lump: onset, site, progression, pain and cancer clues",
    "priority": [
      "Acute associated symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 963,
    "display": 226,
    "complaint": "I have penile discharge.",
    "framework": "Penile discharge: site, character, dysuria, exposures and complications",
    "priority": [
      "Systemic and perineal red flags",
      "Scrotal symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if systemically unwell; targeted examination and collect appropriate specimens for laboratory testing. No routine immediate test in uncomplicated presentations."
  },
  {
    "number": 968,
    "display": 227,
    "complaint": "I have testicular pain after a possible sexual infection.",
    "framework": "SOCRATES – testicular pain after possible STI, torsion and infection",
    "priority": [
      "Onset and course",
      "Associated symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, urgent scrotal assessment for possible torsion; urine dipstick if indicated but do not delay urgent referral or specialist assessment."
  },
  {
    "number": 1263,
    "display": 228,
    "complaint": "I have erectile or ejaculatory difficulties affecting conception.",
    "framework": "Conception-related sexual function: erection, ejaculation, intercourse timing and fertility",
    "priority": [
      "Cardiovascular symptoms",
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1976,
    "display": 229,
    "complaint": "I think I should get this prostate test, doctor",
    "framework": "PSA discussion: indication, urinary symptoms, risk, confounders and preferences",
    "priority": [
      "Bleeding",
      "Cancer red flags",
      "Neurological red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Review previous PSA results, screening purpose and risk; urine dipstick if urinary symptoms. No automatic PSA testing solely because requested without shared decision-making."
  },
  {
    "number": 1993,
    "display": 230,
    "complaint": "I’m worried about my erection",
    "framework": "Erectile difficulty: quality, context, desire, vascular risk and interactions",
    "priority": [
      "Priapism",
      "Cardiovascular symptoms",
      "Neurological red flags"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Measure blood pressure and assess cardiovascular risk; ECG when a cardiac indication is present, not routinely for erectile dysfunction alone."
  },
  {
    "number": 2756,
    "display": 231,
    "complaint": "Doctor, I am exhausted all the time and have no energy.",
    "framework": "Fatigue: character, duration, sleep, exertion, mood and systemic symptoms",
    "priority": [
      "Systemic red flags",
      "Cardiorespiratory",
      "Bleeding",
      "Mood and safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2757,
    "display": 232,
    "complaint": "Doctor, I think my testosterone is low.",
    "framework": "Possible testosterone deficiency: symptoms, fertility, pituitary and testicular history",
    "priority": [
      "Pituitary red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure, weight and targeted examination; review medicine and androgen use. No routine immediate office test establishes deficiency."
  },
  {
    "number": 2758,
    "display": 233,
    "complaint": "Doctor, I am using (or want to start) anabolic steroids.",
    "framework": "Anabolic steroid use: goals, substances, exposure, complications and harm reduction",
    "priority": [
      "Cardiovascular symptoms",
      "Thromboembolic symptoms",
      "Mood and safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2759,
    "display": 234,
    "complaint": "Doctor, I have testicular pain.",
    "framework": "SOCRATES – acute scrotal pain and torsion-focused symptoms",
    "priority": [
      "Onset",
      "Associated symptoms",
      "Scrotal changes"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Vital signs and urgent scrotal assessment; urine dipstick if appropriate but never delay referral for suspected torsion."
  },
  {
    "number": 2760,
    "display": 235,
    "complaint": "Doctor, my scrotum has become large and heavy.",
    "framework": "Scrotal swelling: site, timing, positional changes, pain and risk",
    "priority": [
      "Obstruction",
      "Infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs when unwell; examine scrotum and hernia features, urine dipstick if urinary symptoms. Acute pain or irreducibility needs urgent assessment."
  },
  {
    "number": 2761,
    "display": 236,
    "complaint": "Doctor, my orgasm is dry - nothing comes out when I ejaculate.",
    "framework": "Dry ejaculation: orgasm, ejaculate, urine, surgery, medicines and fertility",
    "priority": [
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2762,
    "display": 237,
    "complaint": "Doctor, my penis swelled and bent after a popping sound during sex.",
    "framework": "Acute penile injury: mechanism, rapid detumescence, urethral injury and instability",
    "priority": [
      "Discriminating features",
      "Risk and background",
      "Context"
    ],
    "sourceQuestions": 5,
    "officeAssessment": "Immediate clinical assessment: vital signs, haemodynamic state, genital injury and ability to void. Do not delay emergency urological assessment for office tests or imaging."
  },
  {
    "number": 2763,
    "display": 238,
    "complaint": "Doctor, my foreskin will not pull back.",
    "framework": "Phimosis: prior retractability, scarring, pain, infection and voiding",
    "priority": [
      "Trapped foreskin",
      "Pain and colour",
      "Urination"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2764,
    "display": 239,
    "complaint": "Doctor, my foreskin is stuck behind the head of my penis and will not come forward.",
    "framework": "Trapped foreskin: onset, perfusion, voiding and precipitant",
    "priority": [
      "Discriminating features"
    ],
    "sourceQuestions": 4,
    "officeAssessment": "Immediately assess glans colour, perfusion, sensation, pain and ability to void; bladder scan if retention suspected and available without delay. Urgent referral for compromised perfusion or unsuccessful reduction."
  },
  {
    "number": 2765,
    "display": 240,
    "complaint": "Doctor, I have a sore on my genitals.",
    "framework": "Genital ulcer: appearance, pain, progression, exposures and safety",
    "priority": [
      "Systemic symptoms",
      "Consent and safety"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 2766,
    "display": 241,
    "complaint": "Doctor, I have lumps and spots on my scrotum.",
    "framework": "Scrotal lesions: location, appearance, pain and changes",
    "priority": [
      "Associated acute symptoms"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Focused scrotal and skin assessment; vital signs if unwell. Collect relevant swabs for laboratory testing when indicated."
  },
  {
    "number": 2767,
    "display": 242,
    "complaint": "Doctor, I have a sore on my penis that will not heal.",
    "framework": "Persistent penile sore: trajectory, appearance, bleeding, risks and previous care",
    "priority": [
      "Bleeding and discharge",
      "Systemic and groin symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2768,
    "display": 243,
    "complaint": "Doctor, my foreskin has become white, thick and tight.",
    "framework": "Scarred foreskin: retractability, urinary obstruction, skin changes and malignancy clues",
    "priority": [
      "Urgent urinary symptoms",
      "Cancer warning signs"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2769,
    "display": 244,
    "complaint": "Doctor, my penis bends and hurts when I get an erection.",
    "framework": "Penile curvature: onset, trauma, plaque, pain and erectile function",
    "priority": [
      "Trauma",
      "Urinary injury"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused history and consented clinical examination; no routine office test for uncomplicated acquired curvature. Acute injury needs emergency assessment."
  },
  {
    "number": 2770,
    "display": 245,
    "complaint": "Doctor, my urine comes out from the underside of my penis.",
    "framework": "Abnormal meatal position: onset, stream, obstruction, anatomy and prior procedures",
    "priority": [
      "Retention",
      "Obstruction"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Clinical assessment of meatal location and urinary stream; assess retention or acute illness. No routine investigation when uncomplicated; specialist-directed testing when indicated."
  },
  {
    "number": 2775,
    "display": 246,
    "complaint": "Doctor, I want androgen (testosterone) replacement.",
    "framework": "Testosterone treatment discussion: indication, fertility, symptom assessment and safety",
    "priority": [
      "Emergency symptoms",
      "Pituitary symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure, weight, baseline symptom and medicine review; no routine bedside test confirms testosterone deficiency."
  },
  {
    "number": 471,
    "display": 247,
    "complaint": "My periods are irregular.",
    "framework": "Irregular cycles: timing, bleeding, pregnancy, pain and endocrine symptoms",
    "priority": [
      "Pregnancy",
      "Pain and urgency"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 472,
    "display": 248,
    "complaint": "I have painful periods.",
    "framework": "SOCRATES – dysmenorrhoea, cycle timing and secondary causes",
    "priority": [
      "Acute red flags",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 473,
    "display": 249,
    "complaint": "I have unusually heavy menstrual bleeding.",
    "framework": "Heavy menstrual bleeding: timing, volume, instability and impact",
    "priority": [
      "Haemodynamic symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 474,
    "display": 250,
    "complaint": "I have bleeding between periods.",
    "framework": "Intermenstrual bleeding: pattern, pregnancy, triggers, infection and risks",
    "priority": [
      "Pain and instability",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 475,
    "display": 251,
    "complaint": "I have bleeding after menopause.",
    "framework": "Postmenopausal bleeding: onset, amount, source, hormone use and cancer risk",
    "priority": [
      "Instability"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if actively bleeding or unwell; prompt evaluation of postmenopausal bleeding even when stable."
  },
  {
    "number": 476,
    "display": 252,
    "complaint": "I have pelvic pain.",
    "framework": "SOCRATES – pelvic pain, menstrual timing, pregnancy and associated symptoms",
    "priority": [
      "Acute red flags",
      "Pregnancy",
      "Bleeding"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 477,
    "display": 253,
    "complaint": "I have vaginal discharge or itching.",
    "framework": "Vaginal discharge/itch: character, irritation, pelvic symptoms and exposures",
    "priority": [
      "Pelvic symptoms",
      "Bleeding and pregnancy",
      "Safety and consent"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vaginal pH when indicated and available, with consented assessment; pregnancy test where relevant. Collect indicated swabs for pathology."
  },
  {
    "number": 478,
    "display": 254,
    "complaint": "I have symptoms of vaginal dryness.",
    "framework": "Vaginal dryness: site, hormonal context, urinary and sexual symptoms",
    "priority": [
      "Bleeding"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused vulvovaginal assessment, consented; urine dipstick if urinary symptoms and clinically appropriate."
  },
  {
    "number": 479,
    "display": 255,
    "complaint": "I think I may be pregnant.",
    "framework": "Possible pregnancy: dates, testing, symptoms, ectopic risk and intentions",
    "priority": [
      "Emergency symptoms",
      "Pain",
      "Bleeding"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 480,
    "display": 256,
    "complaint": "I need advice about contraception.",
    "framework": "Contraceptive counselling: goals, pregnancy risk, eligibility, interactions and preferences",
    "priority": [
      "Recent sex",
      "Safety and autonomy"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 481,
    "display": 257,
    "complaint": "I want emergency contraception.",
    "framework": "Emergency contraception: time since exposure, current method, pregnancy risk and choice",
    "priority": [
      "Timing",
      "Pain and bleeding",
      "Consent and safety"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 482,
    "display": 258,
    "complaint": "My partner and I are having difficulty conceiving.",
    "framework": "Subfertility: duration, age, intercourse timing, menstrual and male factors",
    "priority": [],
    "sourceQuestions": 14,
    "officeAssessment": "Review cycle history and previous results; blood pressure and weight if relevant. Pregnancy testing when indicated; no routine point-of-care fertility diagnosis."
  },
  {
    "number": 1981,
    "display": 259,
    "complaint": "I’d like to talk to you about HRT",
    "framework": "HRT discussion: goals, symptoms, uterine status, bleeding and safety",
    "priority": [
      "Bleeding",
      "Thrombotic and cardiovascular history"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Blood pressure, weight if clinically appropriate, review bleeding history and contraindications. Pregnancy test if relevant."
  },
  {
    "number": 1997,
    "display": 260,
    "complaint": "I don’t want to have my period when I am on holiday",
    "framework": "Period postponement: cycle dates, pregnancy risk, travel and medicine suitability",
    "priority": [
      "Pregnancy",
      "Thrombosis"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2771,
    "display": 261,
    "complaint": "Doctor, I think I'm going through perimenopause.",
    "framework": "Perimenopause: cycle change, vasomotor symptoms, mood and treatment risks",
    "priority": [
      "Bleeding red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure and symptom assessment; pregnancy test if possible pregnancy. No routine bedside hormone test."
  },
  {
    "number": 2772,
    "display": 262,
    "complaint": "Doctor, I am premenopausal and my cycle and moods are changing.",
    "framework": "Cycle and mood change: timing, bleeding, pregnancy and mood safety",
    "priority": [
      "Depression and safety",
      "Unscheduled bleeding"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Urine pregnancy test if pregnancy possible; vital signs if heavy bleeding or unwell."
  },
  {
    "number": 2773,
    "display": 263,
    "complaint": "Doctor, I have menopause symptoms – hot flushes, sweats and poor sleep.",
    "framework": "Menopause symptoms: cycle, flushes, sleep, systemic clues and care preferences",
    "priority": [
      "Bleeding",
      "Mood and safety"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure and symptom assessment; temperature if febrile. Pregnancy test if relevant; investigate atypical symptoms."
  },
  {
    "number": 2774,
    "display": 264,
    "complaint": "Doctor, I want to discuss menopausal hormone therapy.",
    "framework": "Menopausal hormone therapy: goals, symptoms, bleeding, contraindications and preferences",
    "priority": [
      "Bleeding",
      "Cancer and bleeding risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Blood pressure, review bleeding history, risks and previous screening; pregnancy test if relevant."
  },
  {
    "number": 2805,
    "display": 265,
    "complaint": "Amenorrhoea",
    "framework": "Amenorrhoea: menstrual timeline, pregnancy, nutrition and endocrine features",
    "priority": [
      "Ectopic symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Urine pregnancy test if pregnancy possible; vital signs if pain, bleeding or instability. Urgent ectopic assessment when suspected."
  },
  {
    "number": 2806,
    "display": 266,
    "complaint": "Doctor, I have itching or soreness down below (vulva)",
    "framework": "Vulval symptoms: site, itch/pain, skin changes, exposures and associated symptoms",
    "priority": [
      "Urgent symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused consented vulval examination; urine dipstick or pregnancy test when clinically relevant. Collect indicated swabs for pathology."
  },
  {
    "number": 151,
    "display": 267,
    "complaint": "I have back pain.",
    "framework": "SOCRATES – back pain with spinal and systemic red flags",
    "priority": [
      "Bladder, bowel and saddle sensation",
      "Weakness",
      "Injury and fracture risk"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused neurological examination and appropriate movement assessment; no routine immediate office test for uncomplicated back pain. Urgent escalation for concerning red flags."
  },
  {
    "number": 152,
    "display": 268,
    "complaint": "I have neck pain.",
    "framework": "SOCRATES – neck pain, trauma, cord, neurovascular and systemic clues",
    "priority": [
      "Trauma",
      "Cord symptoms",
      "Vascular symptoms"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Focused neurological and neurovascular assessment; avoid provocative manoeuvres if acute trauma or instability suspected."
  },
  {
    "number": 153,
    "display": 269,
    "complaint": "I have shoulder pain.",
    "framework": "SOCRATES – shoulder pain, movement, trauma and referred causes",
    "priority": [
      "Cardiorespiratory symptoms",
      "Infection",
      "Trauma"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Shoulder movement and neurovascular assessment as appropriate; ECG if a cardiac cause is plausible."
  },
  {
    "number": 154,
    "display": 270,
    "complaint": "I have elbow pain.",
    "framework": "SOCRATES – elbow pain, loading, trauma, neurovascular and inflammatory clues",
    "priority": [
      "Vascular and severe pain",
      "Swelling and infection"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Elbow extension test when appropriate, focused motion and neurovascular assessment; do not force movement with suspected major injury."
  },
  {
    "number": 155,
    "display": 271,
    "complaint": "I have wrist pain.",
    "framework": "SOCRATES – wrist pain, mechanism, location and neurovascular features",
    "priority": [
      "Circulation and severe injury",
      "Infection red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused wrist and neurovascular assessment, including injury-specific findings; avoid forced movement in possible fracture."
  },
  {
    "number": 156,
    "display": 272,
    "complaint": "I have hand pain.",
    "framework": "SOCRATES – hand pain, localisation, stiffness, trauma and function",
    "priority": [
      "Circulation",
      "Infection"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Focused hand function, sensation and neurovascular assessment; no routine bedside investigation for uncomplicated mechanical pain."
  },
  {
    "number": 157,
    "display": 273,
    "complaint": "I have hip pain.",
    "framework": "SOCRATES – hip pain, weight bearing, trauma and referred causes",
    "priority": [
      "Infection",
      "Fracture and function"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess ability to bear weight if safe, hip movement and neurovascular state; vital signs if infection suspected."
  },
  {
    "number": 158,
    "display": 274,
    "complaint": "I have knee pain.",
    "framework": "SOCRATES – knee pain, mechanism, swelling, mechanical and systemic symptoms",
    "priority": [
      "Inflammation and infection",
      "Weight bearing and limb circulation"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess weight-bearing if safe, knee movement and neurovascular status; vital signs when infection suspected."
  },
  {
    "number": 159,
    "display": 275,
    "complaint": "I have ankle pain.",
    "framework": "SOCRATES – ankle pain, mechanism, weight bearing, neurovascular and inflammatory symptoms",
    "priority": [
      "Neurological and vascular symptoms",
      "Swelling and infection"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Assess ankle weight-bearing if safe and relevant fracture decision criteria; check neurovascular status."
  },
  {
    "number": 160,
    "display": 276,
    "complaint": "I have foot pain.",
    "framework": "SOCRATES – foot pain, location, loading, neuropathy and vascular clues",
    "priority": [
      "Inflammation and infection",
      "Vascular symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect foot and skin, assess pulses, sensation and weight-bearing if safe; monofilament or vascular assessment when indicated."
  },
  {
    "number": 161,
    "display": 277,
    "complaint": "My joints are swollen.",
    "framework": "Swollen joints: distribution, inflammatory pattern, infection and crystal clues",
    "priority": [
      "Infection red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs if acute swollen joint, focused joint examination; urgent referral if septic arthritis suspected; bedside aspiration only within competence and appropriate setting."
  },
  {
    "number": 162,
    "display": 278,
    "complaint": "I have morning joint stiffness.",
    "framework": "Morning stiffness: duration, distribution, function and systemic clues",
    "priority": [
      "Eyes and giant cell arteritis",
      "Infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record joint distribution and movement; vital signs if infection suspected. No routine bedside test confirms inflammatory arthritis."
  },
  {
    "number": 163,
    "display": 279,
    "complaint": "I have muscle pain.",
    "framework": "SOCRATES – muscle pain, exertion, weakness, rhabdomyolysis and drug clues",
    "priority": [
      "Urine and hydration",
      "Weakness and function",
      "Headache and vision"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 164,
    "display": 280,
    "complaint": "I have muscle cramps.",
    "framework": "Muscle cramps: pattern, triggers, weakness, vascular and electrolyte clues",
    "priority": [
      "Acute limb changes",
      "Muscle injury",
      "Fluid and electrolyte losses"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess circulation, muscle strength and hydration; capillary glucose if clinically indicated. ECG if significant electrolyte disturbance or arrhythmia suspected."
  },
  {
    "number": 165,
    "display": 281,
    "complaint": "I have chronic widespread pain.",
    "framework": "Widespread pain: distribution, function, sleep, systemic and psychological features",
    "priority": [
      "Systemic and focal red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused neurological and musculoskeletal examination; vital signs where indicated; no routine point-of-care test for chronic widespread pain."
  },
  {
    "number": 166,
    "display": 282,
    "complaint": "I have fibromyalgia.",
    "framework": "Fibromyalgia review: widespread symptoms, sleep, fatigue, function and goals",
    "priority": [
      "Systemic and vascular red flags",
      "Mood and safety"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess symptom distribution, function and relevant focused examination; no routine bedside test confirms fibromyalgia."
  },
  {
    "number": 167,
    "display": 283,
    "complaint": "I have gout.",
    "framework": "Gout: acute joint pattern, infection, triggers, previous confirmation and therapy",
    "priority": [
      "Infection red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if acute inflamed joint; assess swelling and temperature; urgent assessment if septic arthritis possible."
  },
  {
    "number": 168,
    "display": 284,
    "complaint": "I have rheumatoid arthritis.",
    "framework": "RA review: activity, joint distribution, function, systemic disease and treatment safety",
    "priority": [
      "Acute joint or infection",
      "Neurological and eye red flags",
      "Medicine toxicity"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Joint and functional assessment; vital signs if infection suspected; review treatment and monitoring results."
  },
  {
    "number": 169,
    "display": 285,
    "complaint": "I have osteoarthritis.",
    "framework": "OA review: joint distribution, mechanical symptoms, function and treatment safety",
    "priority": [
      "Inflammation and infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Joint movement and functional assessment; no routine point-of-care test for uncomplicated osteoarthritis."
  },
  {
    "number": 170,
    "display": 286,
    "complaint": "I have osteoporosis.",
    "framework": "Osteoporosis: fracture history, risk, falls, secondary causes and treatment",
    "priority": [
      "Neurological red flags",
      "Back symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Height, falls and fracture risk assessment; assess neurological signs when symptomatic. No office test substitutes for indicated DXA."
  },
  {
    "number": 171,
    "display": 287,
    "complaint": "I have fractured a bone.",
    "framework": "Fracture: injury mechanism, timing, pain, skin and neurovascular status",
    "priority": [
      "Circulation and nerves",
      "Skin",
      "Other injuries"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs if major injury; inspect skin, assess and document distal perfusion and neurological function. Do not force movement or delay urgent referral."
  },
  {
    "number": 172,
    "display": 288,
    "complaint": "I think I have sprained my ankle.",
    "framework": "Ankle sprain: mechanism, pain, weight bearing and neurovascular status",
    "priority": [
      "Neurovascular symptoms",
      "Weight-bearing"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Check distal neurovascular status, weight-bearing if safe and appropriate ankle fracture decision criteria."
  },
  {
    "number": 173,
    "display": 289,
    "complaint": "I have injured my knee playing sport.",
    "framework": "Sport-related knee injury: mechanism, swelling, pop, instability and circulation",
    "priority": [
      "Neurovascular symptoms",
      "Infection and wounds",
      "Weight-bearing"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Neurovascular assessment and weight-bearing if safe; apply relevant knee radiography decision rule in appropriate patients."
  },
  {
    "number": 174,
    "display": 290,
    "complaint": "I have pain after lifting something heavy.",
    "framework": "SOCRATES – pain after lifting, spine, hernia and vascular red flags",
    "priority": [
      "Cauda equina symptoms",
      "Vascular symptoms",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused spinal, neurological and abdominal/hernia assessment where relevant; urgent escalation for cauda equina or vascular concern."
  },
  {
    "number": 175,
    "display": 291,
    "complaint": "I have injured my back at work.",
    "framework": "SOCRATES – occupational back injury, function and red flags",
    "priority": [
      "Cauda equina",
      "Neurology",
      "Fracture risk"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 176,
    "display": 292,
    "complaint": "I have a repetitive strain injury.",
    "framework": "Repetitive strain: symptom pattern, task exposure, function and neurological features",
    "priority": [
      "Neck and neurological red flags",
      "Vascular and systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Targeted motion, strength, sensation and work functional assessment; no routine point-of-care test."
  },
  {
    "number": 177,
    "display": 293,
    "complaint": "I have tennis elbow.",
    "framework": "SOCRATES – lateral elbow pain, loading, task and sport exposure",
    "priority": [
      "Infection and trauma",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused elbow palpation, strength and relevant resisted movement if safe; no routine test for typical lateral elbow tendinopathy."
  },
  {
    "number": 179,
    "display": 294,
    "complaint": "I have trigger finger.",
    "framework": "Trigger finger: involved digits, locking, timing, function and risks",
    "priority": [
      "Infection red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 180,
    "display": 295,
    "complaint": "I have frozen shoulder.",
    "framework": "Frozen shoulder: motion restriction, pain pattern, function and associated conditions",
    "priority": [
      "Infection",
      "Cardiac symptoms",
      "Cancer symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 181,
    "display": 296,
    "complaint": "I have plantar fasciitis.",
    "framework": "Plantar fascia symptoms: site, first-step pain, loading and footwear",
    "priority": [
      "Acute injury",
      "Infection"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Focused plantar heel, skin and neurovascular assessment; no routine office test for typical plantar heel pain."
  },
  {
    "number": 182,
    "display": 297,
    "complaint": "I have heel pain.",
    "framework": "SOCRATES – heel pain, first steps, loading and systemic symptoms",
    "priority": [
      "Neurological and vascular symptoms",
      "Night and systemic symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 183,
    "display": 298,
    "complaint": "I have difficulty walking because of joint pain.",
    "framework": "Walking limitation: joint distribution, pain and stiffness, gait and systemic causes",
    "priority": [
      "Infection red flags",
      "Neurological red flags",
      "Giant cell arteritis"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Focused gait, joint and neurological assessment if safe, vital signs if systemic illness."
  },
  {
    "number": 184,
    "display": 299,
    "complaint": "I need a physiotherapy referral.",
    "framework": "Physiotherapy referral: reason, symptoms, red flags, goals and recovery",
    "priority": [
      "Spinal red flags",
      "Infection and cancer",
      "Trauma and bone risk"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Focused examination and functional assessment where relevant; no routine tests for referral alone."
  },
  {
    "number": 185,
    "display": 300,
    "complaint": "I need a review of my chronic pain management.",
    "framework": "Chronic pain review: pattern, function, sleep, mood, medicines and goals",
    "priority": [
      "Neurological red flags",
      "Cancer and infection",
      "Substance and opioid safety"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1151,
    "display": 301,
    "complaint": "I injured myself while playing sport.",
    "framework": "Sport injury: mechanism, symptoms, function and neurovascular status",
    "priority": [
      "Head and spine",
      "Neurovascular symptoms",
      "Pain progression"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess injury mechanism, vital signs when indicated, distal neurovascular status and function if safe; use relevant fracture decision rules."
  }
];
export const batch003OfficeAssessment = (number: number) => HISTORY_BATCH_003.find(x=>x.number===number)?.officeAssessment;
