/** Batch 001: P2–P101 (100 distinct clinical presentations). Uses owner-authored detailed history, not generic patches. */
import { HISTORY_BATCH_002 } from "./historyBatch002";
import { HISTORY_BATCH_003 } from "./historyBatch003";
import { HISTORY_BATCH_004 } from "./historyBatch004";
import { HISTORY_BATCH_005 } from "./historyBatch005";
export type HistoryBatchEntry = {number:number; display:number; complaint:string; framework:string; priority:string[]; sourceQuestions:number};
export const HISTORY_BATCH_001: readonly HistoryBatchEntry[] = [
  {
    "number": 27,
    "display": 2,
    "complaint": "I have chest tightness.",
    "framework": "PQRST – chest tightness",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 28,
    "display": 3,
    "complaint": "I have chest pain when walking.",
    "framework": "PQRST – exertional chest pain",
    "priority": [
      "Immediate symptoms",
      "Rest symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 29,
    "display": 4,
    "complaint": "I have chest pain when breathing.",
    "framework": "SOCRATES – pleuritic chest pain",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 30,
    "display": 5,
    "complaint": "I have palpitations.",
    "framework": "Rhythm, onset, offset and associated symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 31,
    "display": 6,
    "complaint": "My heart beats too fast.",
    "framework": "Tachycardia: rhythm, triggers and haemodynamic symptoms",
    "priority": [
      "Current severity",
      "Syncope"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 32,
    "display": 7,
    "complaint": "My heart sometimes beats irregularly.",
    "framework": "Irregular rhythm and embolic symptoms",
    "priority": [
      "Red flags",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 33,
    "display": 8,
    "complaint": "I have high blood pressure.",
    "framework": "Blood pressure measurement, symptoms and secondary causes",
    "priority": [
      "Cardiopulmonary red flags",
      "Neurological red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 34,
    "display": 9,
    "complaint": "My blood pressure is low.",
    "framework": "Low blood pressure: measurement, posture and perfusion",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 35,
    "display": 10,
    "complaint": "I feel dizzy when standing up.",
    "framework": "Timing, posture and presyncopal symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 36,
    "display": 11,
    "complaint": "My blood pressure fluctuates throughout the day.",
    "framework": "Blood pressure variability and measurement context",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 37,
    "display": 12,
    "complaint": "I have swollen ankles.",
    "framework": "Oedema: distribution, timing and systemic symptoms",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 38,
    "display": 13,
    "complaint": "My feet and legs are swollen.",
    "framework": "Leg oedema: distribution, local and systemic causes",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 39,
    "display": 14,
    "complaint": "I become breathless when walking.",
    "framework": "Dyspnoea: exertional threshold and associated symptoms",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 40,
    "display": 15,
    "complaint": "I cannot lie flat because of breathlessness.",
    "framework": "Orthopnoea: position, pillows and congestion",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 41,
    "display": 16,
    "complaint": "I wake up gasping for breath.",
    "framework": "Nocturnal dyspnoea: sleep, position and recovery",
    "priority": [],
    "sourceQuestions": 16
  },
  {
    "number": 42,
    "display": 17,
    "complaint": "I have been diagnosed with heart failure.",
    "framework": "Heart failure review: function, congestion and medicines",
    "priority": [],
    "sourceQuestions": 13
  },
  {
    "number": 43,
    "display": 18,
    "complaint": "I have coronary artery disease.",
    "framework": "Coronary disease review: symptom stability and prevention",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 44,
    "display": 19,
    "complaint": "I have had a heart attack.",
    "framework": "Post-infarction review: recovery, recurrent symptoms and medicines",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 45,
    "display": 20,
    "complaint": "I have had coronary stents inserted.",
    "framework": "Post-PCI review: recurrent symptoms, antiplatelets and access site",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 46,
    "display": 21,
    "complaint": "I have an implanted pacemaker or defibrillator.",
    "framework": "Device review: indication, shocks, symptoms and follow-up",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 47,
    "display": 22,
    "complaint": "I have a heart murmur.",
    "framework": "Murmur: symptoms, valve history and infection clues",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 48,
    "display": 23,
    "complaint": "I have varicose veins.",
    "framework": "Venous symptoms: swelling, skin changes and complications",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 49,
    "display": 24,
    "complaint": "I have painful or swollen calf muscles.",
    "framework": "SOCRATES – calf pain and swelling",
    "priority": [
      "Vascular symptoms",
      "Pulmonary symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 50,
    "display": 25,
    "complaint": "One leg has suddenly become swollen.",
    "framework": "Acute unilateral swelling: pain, limb danger and thromboembolic clues",
    "priority": [
      "Limb danger",
      "Pulmonary embolism"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 51,
    "display": 26,
    "complaint": "My fingers turn blue or white in the cold.",
    "framework": "Digital colour change: sequence, triggers and tissue injury",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 52,
    "display": 27,
    "complaint": "I have cold hands and feet.",
    "framework": "Cold extremities: distribution, circulation and systemic features",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 53,
    "display": 28,
    "complaint": "I have been told that my cholesterol is high.",
    "framework": "Lipid result review: cardiovascular risk and treatment history",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 54,
    "display": 29,
    "complaint": "I want to review my cardiovascular risk.",
    "framework": "Cardiovascular risk review and prevention",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 55,
    "display": 30,
    "complaint": "I want advice about exercise after a cardiac event.",
    "framework": "Cardiac rehabilitation: recovery, exercise tolerance and safety",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 1870,
    "display": 31,
    "complaint": "I have acute chest pain or shortness of breath in emergency",
    "framework": "PQRST and acute dyspnoea – time-critical assessment",
    "priority": [
      "Onset",
      "Breathlessness and impact",
      "Associated symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1984,
    "display": 32,
    "complaint": "I think I need to get my blood pressure checked",
    "framework": "Blood pressure check: measurement, symptoms and risk factors",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 1989,
    "display": 33,
    "complaint": "I’ve got this pain in my chest",
    "framework": "SOCRATES – acute chest pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 2097,
    "display": 34,
    "complaint": "I have chest pain when exercising",
    "framework": "PQRST – exercise-related chest pain",
    "priority": [
      "Acute red flags",
      "Syncope and arrhythmia"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2098,
    "display": 35,
    "complaint": "I fainted during exercise",
    "framework": "Before, during and after exertional collapse",
    "priority": [
      "Timing",
      "Cardiac symptoms",
      "Witness account",
      "Recovery"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 2099,
    "display": 36,
    "complaint": "I have palpitations when I exercise",
    "framework": "Exercise-related palpitations: rhythm, onset, recovery",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 2173,
    "display": 37,
    "complaint": "I have a slow heartbeat",
    "framework": "Bradycardia: symptoms, exposures and cardiac history",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 2777,
    "display": 38,
    "complaint": "Doctor, I fainted and passed out",
    "framework": "Before, during and after syncope",
    "priority": [
      "Position and activity",
      "Cardiorespiratory symptoms",
      "Witness account",
      "Recovery"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 2778,
    "display": 39,
    "complaint": "Doctor, I nearly fainted and everything went grey",
    "framework": "Presyncope: timing, posture and cardiac symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 2779,
    "display": 40,
    "complaint": "Doctor, my blood pressure reading was abnormal",
    "framework": "Abnormal blood pressure: measurement and clinical context",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 2831,
    "display": 41,
    "complaint": "Doctor, my fingers go white and blue in the cold",
    "framework": "Raynaud episodes: colour, triggers and systemic clues",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 2832,
    "display": 42,
    "complaint": "Doctor, one of my legs is painful and swollen",
    "framework": "SOCRATES – painful unilateral leg swelling",
    "priority": [
      "Pulmonary symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2833,
    "display": 43,
    "complaint": "Doctor, my leg is cold and painful",
    "framework": "Acute limb symptoms: pain, colour, sensation and function",
    "priority": [
      "Onset",
      "Colour and temperature",
      "Neurological function",
      "Pain"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 2834,
    "display": 44,
    "complaint": "Doctor, I have a sore on my foot that won't heal",
    "framework": "Foot ulcer: wound course, perfusion, neuropathy and infection",
    "priority": [],
    "sourceQuestions": 13
  },
  {
    "number": 2835,
    "display": 45,
    "complaint": "Doctor, I get breathless when I lie flat",
    "framework": "Orthopnoea: posture, pillows and congestion",
    "priority": [],
    "sourceQuestions": 16
  },
  {
    "number": 2836,
    "display": 46,
    "complaint": "Doctor, I wake up at night gasping for breath",
    "framework": "Nocturnal dyspnoea: episode pattern and sleep context",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 2837,
    "display": 47,
    "complaint": "Doctor, my heart is slow and I feel dizzy",
    "framework": "Bradycardia with dizziness: perfusion, rhythm and medicines",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 2838,
    "display": 48,
    "complaint": "Doctor, my heart failure seems to be getting worse",
    "framework": "Heart failure deterioration: functional change and triggers",
    "priority": [
      "Hypoperfusion",
      "Ischaemia",
      "Rhythm"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2839,
    "display": 49,
    "complaint": "Doctor, I am still breathless after my blood clot in the lung",
    "framework": "Post-PE breathlessness: recurrence, recovery and anticoagulation",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 56,
    "display": 50,
    "complaint": "I have a cough.",
    "framework": "Cough: duration, character, triggers and danger features",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 57,
    "display": 51,
    "complaint": "I have had a cough for several weeks.",
    "framework": "Persistent cough: duration, pattern and exposures",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 58,
    "display": 52,
    "complaint": "I am coughing up phlegm.",
    "framework": "Sputum: source, character, volume and associated symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 59,
    "display": 53,
    "complaint": "I am coughing up blood.",
    "framework": "Haemoptysis: amount, source, severity and risks",
    "priority": [
      "Immediate danger",
      "Amount",
      "Source"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 60,
    "display": 54,
    "complaint": "I have shortness of breath.",
    "framework": "Dyspnoea: timing, severity and associated features",
    "priority": [
      "Severity and function",
      "Chest pain"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 61,
    "display": 55,
    "complaint": "I am wheezing.",
    "framework": "Wheeze: acute severity, triggers and breathing pattern",
    "priority": [
      "Immediate severity",
      "Choking",
      "Allergic exposure"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 62,
    "display": 56,
    "complaint": "I have asthma symptoms.",
    "framework": "Asthma symptoms: variability, severity and response",
    "priority": [
      "Immediate severity"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 63,
    "display": 57,
    "complaint": "My asthma inhaler is not working.",
    "framework": "Asthma control: reliever response, technique and access",
    "priority": [
      "Immediate severity",
      "Reliever response"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 64,
    "display": 58,
    "complaint": "I have COPD and my breathing is worsening.",
    "framework": "COPD deterioration: change from baseline and precipitating factors",
    "priority": [
      "Immediate severity"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 65,
    "display": 59,
    "complaint": "I have chest pain when coughing.",
    "framework": "SOCRATES – cough-associated chest pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 66,
    "display": 60,
    "complaint": "I have a sore throat.",
    "framework": "SOCRATES – throat pain, swallowing and airway symptoms",
    "priority": [
      "Swallowing and airway",
      "Voice and jaw"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 67,
    "display": 61,
    "complaint": "I have a blocked nose.",
    "framework": "Nasal obstruction: laterality, triggers and warning features",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 68,
    "display": 62,
    "complaint": "I have a runny nose.",
    "framework": "Rhinorrhoea: character, laterality and exposures",
    "priority": [],
    "sourceQuestions": 16
  },
  {
    "number": 69,
    "display": 63,
    "complaint": "I keep sneezing.",
    "framework": "Sneezing: symptom pattern, allergy and environmental triggers",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 70,
    "display": 64,
    "complaint": "I have sinus pain.",
    "framework": "SOCRATES – facial/sinus pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 71,
    "display": 65,
    "complaint": "I have recurrent sinus infections.",
    "framework": "Recurrent sinus symptoms: episode frequency, triggers and complications",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 72,
    "display": 66,
    "complaint": "I have lost my sense of smell.",
    "framework": "Smell loss: onset, nasal, neurological and safety symptoms",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 73,
    "display": 67,
    "complaint": "I have a hoarse voice.",
    "framework": "Voice change: duration, airway and swallowing",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 75,
    "display": 68,
    "complaint": "I stop breathing during sleep, according to my partner.",
    "framework": "Witnessed apnoea: sleep breathing and daytime function",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 76,
    "display": 69,
    "complaint": "I feel sleepy throughout the day.",
    "framework": "Daytime sleepiness: sleep opportunity, pattern and safety",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 78,
    "display": 70,
    "complaint": "I think I have pneumonia.",
    "framework": "Suspected pneumonia: infection, breathing and risk",
    "priority": [
      "Red flags",
      "Breathlessness and impact"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 79,
    "display": 71,
    "complaint": "I have symptoms after a respiratory infection.",
    "framework": "Post-infection symptoms: course, function and persistent warning signs",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 80,
    "display": 72,
    "complaint": "I need advice about smoking and lung health.",
    "framework": "Smoking review: exposure, dependence, symptoms and goals",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 1839,
    "display": 73,
    "complaint": "I have shortness of breath on exertion",
    "framework": "Exertional dyspnoea: threshold, recovery and cardiac/pulmonary clues",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 1961,
    "display": 74,
    "complaint": "I can’t seem to shift this cough",
    "framework": "Persistent cough: triggers, red flags and exposures",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 1986,
    "display": 75,
    "complaint": "I’ve been feeling short of breath",
    "framework": "Breathlessness: severity, timing and associated symptoms",
    "priority": [],
    "sourceQuestions": 16
  },
  {
    "number": 2514,
    "display": 76,
    "complaint": "I have wheezing and cough (Asthma)",
    "framework": "Asthma symptoms: variability, triggers and treatment response",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 2780,
    "display": 77,
    "complaint": "Doctor, I am wheezy and my breathing is noisy",
    "framework": "Noisy breathing: sound, timing, severity and triggers",
    "priority": [
      "Current severity",
      "Choking",
      "Allergic exposure"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 2781,
    "display": 78,
    "complaint": "Doctor, my breathing is noisy and high-pitched when I breathe in",
    "framework": "STRIDOR – upper-airway symptoms and obstruction risks",
    "priority": [
      "Breathing impact",
      "Choking exposure",
      "Swallowing and voice",
      "Allergic exposure",
      "Infection red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2782,
    "display": 79,
    "complaint": "Doctor, my oxygen level reading is low",
    "framework": "Low oxygen saturation: reading, baseline and acute symptoms",
    "priority": [
      "Immediate danger",
      "Breathlessness and impact"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2866,
    "display": 80,
    "complaint": "Doctor, I had a knee replacement 3 days ago, I'm on warfarin and now short of breath",
    "framework": "Postoperative dyspnoea: acute symptoms, bleeding and anticoagulation",
    "priority": [
      "Severity and impact",
      "Circulatory red flags",
      "Thrombosis",
      "Bleeding",
      "Warfarin",
      "Perioperative anticoagulation"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 81,
    "display": 81,
    "complaint": "I have abdominal pain.",
    "framework": "SOCRATES – abdominal pain",
    "priority": [
      "Systemic and cardiac red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 82,
    "display": 82,
    "complaint": "I have upper abdominal pain.",
    "framework": "SOCRATES – upper abdominal pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 83,
    "display": 83,
    "complaint": "I have lower abdominal pain.",
    "framework": "SOCRATES – lower abdominal pain",
    "priority": [
      "Systemic red flags",
      "Obstruction",
      "Pregnancy"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 84,
    "display": 84,
    "complaint": "I have pain on the right side of my abdomen.",
    "framework": "SOCRATES – right-sided abdominal pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 85,
    "display": 85,
    "complaint": "I have pain on the left side of my abdomen.",
    "framework": "SOCRATES – left-sided abdominal pain",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 86,
    "display": 86,
    "complaint": "I have heartburn.",
    "framework": "PQRST – retrosternal burning and reflux features",
    "priority": [
      "Cardiac symptoms",
      "Bleeding"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 87,
    "display": 87,
    "complaint": "I have acid reflux.",
    "framework": "Reflux: meals, posture, swallowing and alarm features",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 88,
    "display": 88,
    "complaint": "I have indigestion.",
    "framework": "PQRST – dyspepsia, fullness and alarm symptoms",
    "priority": [
      "Cardiac features",
      "Bleeding and anaemia"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 89,
    "display": 89,
    "complaint": "I feel bloated after eating.",
    "framework": "Bloating: meal relationship, bowel pattern and alarm symptoms",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 90,
    "display": 90,
    "complaint": "I have excessive wind.",
    "framework": "GAS-PAINS – flatus, belching, diet and bowel symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 91,
    "display": 91,
    "complaint": "I feel nauseated.",
    "framework": "Nausea: timing, triggers and associated symptoms",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 92,
    "display": 92,
    "complaint": "I keep vomiting.",
    "framework": "Vomiting: frequency, contents, hydration and red flags",
    "priority": [],
    "sourceQuestions": 16
  },
  {
    "number": 93,
    "display": 93,
    "complaint": "I have diarrhoea.",
    "framework": "Diarrhoea: stool pattern, hydration and exposures",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 94,
    "display": 94,
    "complaint": "I have constipation.",
    "framework": "Constipation: stool form, evacuation and obstruction features",
    "priority": [],
    "sourceQuestions": 15
  },
  {
    "number": 95,
    "display": 95,
    "complaint": "I alternate between diarrhoea and constipation.",
    "framework": "Altered bowel habit: stool pattern, pain and alarm features",
    "priority": [],
    "sourceQuestions": 14
  },
  {
    "number": 96,
    "display": 96,
    "complaint": "I have blood in my stool.",
    "framework": "Rectal bleeding: amount, appearance, symptoms and risks",
    "priority": [
      "Volume and severity"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 97,
    "display": 97,
    "complaint": "My stools are black.",
    "framework": "Black stools: character, bleeding, medicines and perfusion",
    "priority": [
      "Haemodynamic symptoms",
      "Vomiting"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 98,
    "display": 98,
    "complaint": "I have noticed mucus in my stool.",
    "framework": "Mucus in stool: bowel pattern, pain and rectal symptoms",
    "priority": [],
    "sourceQuestions": 13
  },
  {
    "number": 99,
    "display": 99,
    "complaint": "I have haemorrhoids.",
    "framework": "Haemorrhoids: bleeding, prolapse and bowel habit",
    "priority": [
      "Circulatory symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 100,
    "display": 100,
    "complaint": "I have pain when passing stool.",
    "framework": "SOCRATES – painful defaecation",
    "priority": [
      "Sepsis",
      "Obstruction and urinary symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 101,
    "display": 101,
    "complaint": "I have anal itching.",
    "framework": "SCRATCH – anal itching, exposures and associated symptoms",
    "priority": [],
    "sourceQuestions": 14
  }
];
export const batchHistoryFor = (number: number) => HISTORY_BATCH_001.find(x => x.number === number) ?? HISTORY_BATCH_002.find(x => x.number === number) ?? HISTORY_BATCH_003.find(x => x.number === number) ?? HISTORY_BATCH_004.find(x => x.number === number) ?? HISTORY_BATCH_005.find(x => x.number === number);
export type DetailedHistoryQuestion = {area?:string;q:string;why?:string};
const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
/** Use the current owner-editable detailed history. Keep unique questions and their original clinical meaning. */
export function orderedDetailedHistory(source: unknown, entry: HistoryBatchEntry): DetailedHistoryQuestion[] {
 if (!Array.isArray(source)) return [];
 const seen = new Set<string>();
 const valid = source.filter((x): x is DetailedHistoryQuestion => {
  if (!x || typeof x.q !== "string" || !x.q.trim()) return false;
  const k=normalise(x.q); if (seen.has(k)) return false; seen.add(k); return true;
 });
 const rank=(x:DetailedHistoryQuestion) => {const i=entry.priority.indexOf(x.area ?? "");return i < 0 ? entry.priority.length : i;};
 return valid.sort((a,b)=>rank(a)-rank(b));
}
export function chronologyDetail(questions: DetailedHistoryQuestion[], entry: HistoryBatchEntry) {
 // Do not move an emergency-priority question. Attach only the existing onset question to opening question 2.
 const first=questions[0];return first && !entry.priority.includes(first.area ?? "") && /^(onset|onset and course|onset and recurrence)$/i.test(first.area ?? "") ? first : undefined;
}
