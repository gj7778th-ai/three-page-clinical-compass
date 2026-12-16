import clubbing from "@/assets/signs/finger-clubbing.png";
import splinter from "@/assets/signs/splinter-haemorrhages.png";
import janeway from "@/assets/signs/janeway-lesions.png";
import osler from "@/assets/signs/osler-node.png";
import xanth from "@/assets/signs/xanthelasma.png";
import pallor from "@/assets/signs/conjunctival-pallor.png";
import koil from "@/assets/signs/koilonychia.png";
import icterus from "@/assets/signs/scleral-icterus.png";
import spider from "@/assets/signs/spider-naevus.png";
import palmar from "@/assets/signs/palmar-erythema.png";
import kf from "@/assets/signs/kayser-fleischer-ring.png";
import en from "@/assets/signs/erythema-nodosum.png";
import cxrPneu from "@/assets/img-cxr-pneumonia.jpg";
import cxrPtx from "@/assets/img-cxr-pneumothorax.jpg";
import usStones from "@/assets/img-us-gallstones.jpg";

export type Poster = {
  title: string; icon: string;
  history: { h: string; icon: string; items: string[] }[];
  exam: { h: string; img?: string; icon?: string; items: string[] }[];
  findings: { f: string; icon: string; img?: string; sig: string; lr?: string }[];
  presentations: { t: string; q: string }[];
  ddx: string[]; tests: string[]; redFlags: string[];
  plates?: { src: string; caption: string }[];
};

const BASE_POSTERS: Record<string, Poster> = {
  cvs: {
    title: "Cardiovascular System (CVS)", icon: "❤️",
    history: [
      { h: "Presenting symptoms", icon: "🫀", items: ["Chest pain – site, onset, character, radiation, relief (SOCRATES)", "Shortness of breath – exertion, orthopnoea, PND", "Palpitations – onset/offset, duration, triggers", "Syncope / presyncope – circumstances, prodrome, recovery", "Leg swelling – onset, laterality, pain", "Fatigue / reduced exercise tolerance"] },
      { h: "Associated symptoms", icon: "🤧", items: ["Cough, wheeze, pink frothy sputum (HF)", "Dizziness, light-headedness", "Weight gain (fluid), reduced urine output", "Claudication, rest pain"] },
      { h: "Past history", icon: "📋", items: ["IHD/MI, angina, HF, valve disease", "AF, hypertension, rheumatic fever, congenital heart disease", "VTE, stroke/TIA, PAD"] },
      { h: "Risk factors", icon: "📈", items: ["Age, male sex, family history of premature CVD", "Hypertension, diabetes, dyslipidaemia, CKD", "Smoking, alcohol, obesity, inactivity", "Aboriginal and Torres Strait Islander: assess from age 30"] },
      { h: "Drugs & social", icon: "💊", items: ["Antiplatelets, anticoagulants, rate drugs, diuretics", "Cocaine, amphetamines, energy drinks", "Occupation, driving (commercial?)"] },
      { h: "Functional impact", icon: "🚶", items: ["Exercise tolerance (distance, stairs)", "NYHA class I–IV, ADLs"] },
    ],
    exam: [
      { h: "General & vitals", icon: "🧍", items: ["Distress, breathlessness, cyanosis, pallor", "HR, BP both arms, RR, SpO₂, temperature", "BMI, waist, fluid status"] },
      { h: "Hands", img: splinter, items: ["Clubbing (cyanotic CHD, IE)", "Splinter haemorrhages, Janeway lesions, Osler nodes (IE)", "Tendon xanthomata, capillary refill"] },
      { h: "Face & eyes", img: xanth, items: ["Xanthelasma, arcus (dyslipidaemia)", "Central cyanosis, conjunctival pallor", "Malar flush (mitral stenosis)"] },
      { h: "Neck", icon: "〰️", items: ["JVP height (≥3 cm above sternal angle raised) and waveform", "Carotid pulse volume/character, bruits", "Hepatojugular reflux"] },
      { h: "Precordium", icon: "✋", items: ["Scars (sternotomy, device)", "Apex beat: position, character (displaced, heaving)", "Heaves, thrills"] },
      { h: "Auscultation", icon: "🩺", items: ["S1, S2, added S3/S4", "Murmurs: site, timing, radiation, grade, manoeuvres", "Pericardial rub"] },
      { h: "Lungs & periphery", icon: "🦵", items: ["Basal crackles, effusion", "Sacral/ankle oedema, hepatomegaly", "Peripheral pulses, ABI, radio-femoral delay"] },
    ],
    findings: [
      { f: "Raised JVP", icon: "〰️", sig: "Right HF, fluid overload, TR, tamponade, constriction", lr: "LR+ 5 for raised LV filling pressure" },
      { f: "Displaced/heaving apex", icon: "🫀", sig: "LV dilatation/hypertrophy (HF, AR, MR, HTN)", lr: "LR+ 10 for low EF (displaced)" },
      { f: "Thrill", icon: "✋", sig: "Significant valve lesion (AS, MR) or VSD – murmur ≥ grade 4" },
      { f: "Systolic murmur", icon: "🩺", sig: "AS (ejection, radiates to carotids), MR (pansystolic to axilla), TR, VSD, flow" },
      { f: "Diastolic murmur", icon: "🩺", sig: "Always pathological: AR, MS, PR" },
      { f: "S3 gallop", icon: "🎵", sig: "LV failure/volume overload (normal <40 y, pregnancy)", lr: "LR+ 3–4 for HF" },
      { f: "S4", icon: "🎵", sig: "Stiff ventricle: hypertension, IHD, HCM" },
      { f: "Pericardial rub", icon: "🔊", sig: "Pericarditis – changes with posture" },
      { f: "Irregularly irregular pulse", icon: "💓", sig: "Atrial fibrillation (confirm ECG)", lr: "Sn 94% for AF" },
      { f: "Slow regular pulse", icon: "🐢", sig: "AV block, β-blocker, digoxin, hypothyroid, athlete" },
      { f: "Radio-radial/femoral delay", icon: "↔️", sig: "Aortic dissection, coarctation" },
      { f: "Collapsing pulse", icon: "📉", sig: "Aortic regurgitation, PDA, high-output states" },
      { f: "Pulsus paradoxus >10 mmHg", icon: "⚠️", sig: "Cardiac tamponade, severe asthma/COPD" },
      { f: "Peripheral oedema", icon: "🦵", sig: "HF, venous insufficiency, nephrotic, liver disease, CCB" },
      { f: "Clubbing", icon: "☝️", img: clubbing, sig: "Cyanotic CHD, IE (also lung cancer, ILD, IBD)" },
      { f: "Janeway / Osler", icon: "🖐", img: janeway, sig: "Infective endocarditis (Duke minor criterion)" },
    ],
    presentations: [{ t: "Chest pain", q: "chest pain" }, { t: "Shortness of breath", q: "breath" }, { t: "Palpitations", q: "palpitation" }, { t: "Syncope", q: "syncope" }, { t: "Leg swelling", q: "swelling" }],
    ddx: ["Ischaemic heart disease (stable angina, ACS)", "Heart failure (HFrEF/HFpEF)", "Valve disease (AS, AR, MS, MR, TR)", "Arrhythmias (AF, SVT, bradyarrhythmia)", "Pericarditis, effusion, tamponade", "Aortic aneurysm/dissection, PE"],
    tests: ["ECG (rhythm, ischaemia, conduction)", "CXR (cardiomegaly, oedema)", "FBC, UEC, LFT, lipids, HbA1c, TFT", "Troponin (serial), BNP/NT-proBNP", "Echocardiogram", "Holter, stress testing, CT coronary angiogram (selected)"],
    redFlags: ["Ongoing chest pain – suspected ACS: 000", "Acute pulmonary oedema", "Hypotension/shock", "Exertional syncope or syncope with injury", "Tearing pain – dissection", "Acute dyspnoea + hypoxia + pleuritic pain – PE"],
  },
  resp: {
    title: "Respiratory System", icon: "🫁",
    history: [
      { h: "Presenting symptoms", icon: "😮‍💨", items: ["Dyspnoea – onset, exertional, MRC grade, orthopnoea", "Cough – duration (acute <3 wk, chronic >8 wk), dry/productive", "Sputum – colour, volume, blood", "Wheeze, stridor", "Chest pain – pleuritic?", "Fever, night sweats, weight loss"] },
      { h: "Associated symptoms", icon: "🌡️", items: ["Haemoptysis", "Snoring, apnoeas, daytime sleepiness", "Reflux, post-nasal drip", "Calf swelling (PE)"] },
      { h: "Past history", icon: "📋", items: ["Asthma (admissions, ICU), COPD, bronchiectasis", "TB or exposure, pneumonia, pneumothorax", "Atopy, eczema, hay fever"] },
      { h: "Risk factors", icon: "🚬", items: ["Smoking pack-years, vaping", "Occupation – asbestos, silica, dust, birds", "Travel, immunisation (flu, pneumococcal, COVID, pertussis)"] },
      { h: "Drugs & social", icon: "💊", items: ["Inhalers + technique, OCS courses", "ACE inhibitors (cough), β-blockers, amiodarone, methotrexate", "Home, pets, mould"] },
      { h: "Functional impact", icon: "🚶", items: ["Exercise tolerance, MRC dyspnoea scale", "Sleep, work days missed, ADLs"] },
    ],
    exam: [
      { h: "General & vitals", icon: "🧍", items: ["Work of breathing, accessory muscles, ability to speak", "RR, SpO₂, HR, temperature", "Cachexia, cyanosis"] },
      { h: "Hands", img: clubbing, items: ["Clubbing (lung cancer, ILD, bronchiectasis)", "Tar staining, CO₂ retention flap", "Wasting of small muscles (Pancoast)"] },
      { h: "Face & neck", icon: "👤", items: ["Central cyanosis, Horner's", "Tracheal position", "Lymph nodes (supraclavicular)"] },
      { h: "Chest – inspection", icon: "👁", items: ["Shape (hyperinflation, kyphosis), scars", "Expansion symmetry"] },
      { h: "Percussion", icon: "🥁", items: ["Dull: consolidation, collapse", "Stony dull: effusion", "Hyper-resonant: pneumothorax, emphysema"] },
      { h: "Auscultation", img: cxrPneu, items: ["Vesicular vs bronchial breathing", "Crackles (fine/coarse), wheeze, rub", "Vocal resonance / whispering pectoriloquy"] },
      { h: "Bedside tests", icon: "📏", items: ["Peak flow, spirometry (FEV₁/FVC <0.7 post-BD = COPD)", "Sputum, inhaler technique"] },
    ],
    findings: [
      { f: "Tracheal deviation away", icon: "↔️", img: cxrPtx, sig: "Tension pneumothorax, large effusion" },
      { f: "Tracheal deviation towards", icon: "↔️", sig: "Collapse, pneumonectomy, fibrosis" },
      { f: "Dull percussion + bronchial breath", icon: "🥁", sig: "Consolidation (pneumonia)", lr: "LR+ 3 dullness for pneumonia" },
      { f: "Stony dull, absent breath sounds", icon: "🪨", sig: "Pleural effusion", lr: "Dullness LR+ 8.7" },
      { f: "Hyper-resonance, absent sounds", icon: "💨", sig: "Pneumothorax" },
      { f: "Fine end-inspiratory crackles", icon: "🔊", sig: "Pulmonary fibrosis, LVF" },
      { f: "Coarse crackles", icon: "🔊", sig: "Bronchiectasis, pneumonia" },
      { f: "Polyphonic wheeze", icon: "🎶", sig: "Asthma, COPD" },
      { f: "Monophonic wheeze/stridor", icon: "⚠️", sig: "Fixed obstruction – tumour, FB" },
      { f: "Clubbing", icon: "☝️", img: clubbing, sig: "Lung cancer, ILD, bronchiectasis, abscess (not COPD alone)" },
      { f: "Silent chest", icon: "🚨", sig: "Life-threatening asthma" },
      { f: "Erythema nodosum", icon: "🔴", img: en, sig: "Sarcoidosis, TB, strep" },
    ],
    presentations: [{ t: "Cough", q: "cough" }, { t: "Shortness of breath", q: "breath" }, { t: "Wheeze", q: "wheez" }, { t: "Haemoptysis", q: "haemopt" }, { t: "Snoring", q: "snor" }],
    ddx: ["Asthma, COPD", "Pneumonia, bronchitis, URTI, pertussis", "Pulmonary embolism", "Lung cancer", "ILD, bronchiectasis, TB", "Heart failure (cardiac mimic)"],
    tests: ["SpO₂, peak flow, spirometry", "CXR", "FBC, CRP, D-dimer (low-risk)", "Sputum MCS, AFB, respiratory PCR", "CT chest / CTPA", "Sleep study"],
    redFlags: ["SpO₂ <92%, RR >30, unable to speak", "Silent chest, exhaustion", "Massive haemoptysis", "Suspected PE or tension pneumothorax", "Weight loss + haemoptysis in smoker >40", "Stridor"],
  },
  abdo: {
    title: "Abdomen & Gastrointestinal", icon: "🫃",
    history: [
      { h: "Presenting symptoms", icon: "😣", items: ["Abdominal pain – SOCRATES, migration", "Nausea, vomiting (blood, bile, coffee grounds)", "Bowel habit change, diarrhoea, constipation", "Rectal bleeding, melaena", "Dysphagia, reflux, bloating", "Jaundice, pruritus, dark urine, pale stools"] },
      { h: "Associated symptoms", icon: "⚖️", items: ["Weight loss, appetite, early satiety", "Fever, rigors", "Urinary symptoms; LMP/pregnancy", "Joint, skin, eye symptoms (IBD)"] },
      { h: "Past history", icon: "📋", items: ["Peptic ulcer, gallstones, pancreatitis", "IBD, coeliac, surgery (adhesions)", "Liver disease, hepatitis"] },
      { h: "Risk factors", icon: "🍺", items: ["Alcohol (standard drinks), smoking", "Family history colorectal cancer, IBD", "Travel, food, contacts; BBV risks"] },
      { h: "Drugs & social", icon: "💊", items: ["NSAIDs, aspirin, anticoagulants, opioids, PPI", "Antibiotics (C. difficile), iron, metformin"] },
      { h: "Screening", icon: "🔎", items: ["NBCSP iFOBT 45–74 y two-yearly", "Hep B/C, HCC surveillance where indicated"] },
    ],
    exam: [
      { h: "General & vitals", icon: "🧍", items: ["Lying still (peritonitis) vs writhing (colic)", "HR, BP, temp, hydration", "Jaundice, pallor, cachexia"] },
      { h: "Hands", img: palmar, items: ["Palmar erythema, leuconychia, clubbing", "Koilonychia (iron deficiency)", "Asterixis, Dupuytren's"] },
      { h: "Face & eyes", img: icterus, items: ["Scleral icterus, conjunctival pallor", "Kayser–Fleischer rings (Wilson)", "Angular stomatitis, mouth ulcers"] },
      { h: "Chest & neck", img: spider, items: ["Spider naevi (>5), gynaecomastia", "Virchow's node (left supraclavicular)"] },
      { h: "Abdomen", icon: "✋", items: ["Inspect: distension, scars, caput medusae", "Palpate: tenderness, guarding, rigidity, masses, organs", "Percuss: shifting dullness; auscultate bowel sounds", "Hernial orifices, genitalia"] },
      { h: "Special signs", img: usStones, items: ["Murphy's (cholecystitis)", "McBurney/Rovsing/psoas (appendicitis)", "Carnett's (abdominal wall pain)"] },
      { h: "PR / pelvic", icon: "🧤", items: ["PR when indicated (bleeding, mass, prostate)", "Pelvic exam / β-hCG if female of reproductive age"] },
    ],
    findings: [
      { f: "Guarding & rigidity", icon: "🚨", sig: "Peritonitis – surgical referral", lr: "Rigidity LR+ 3.6" },
      { f: "Rebound / percussion tenderness", icon: "🥁", sig: "Peritoneal irritation" },
      { f: "Murphy's sign", icon: "✋", sig: "Acute cholecystitis", lr: "LR+ 2.8" },
      { f: "RIF tenderness, Rovsing +", icon: "📍", sig: "Appendicitis (Alvarado score)", lr: "Rovsing LR+ 2.3" },
      { f: "Pulsatile expansile mass", icon: "💓", sig: "AAA – urgent US/CT if symptomatic" },
      { f: "Shifting dullness", icon: "🌊", sig: "Ascites (cirrhosis, malignancy, HF)", lr: "LR+ 2.7" },
      { f: "Hepatomegaly", icon: "🟫", sig: "Fatty liver, HF, malignancy, hepatitis" },
      { f: "Splenomegaly", icon: "🟪", sig: "Portal hypertension, haematological, infection" },
      { f: "Jaundice", icon: "🟡", img: icterus, sig: "Haemolysis, hepatitis, obstruction (painless = cancer until excluded)" },
      { f: "Spider naevi / palmar erythema", icon: "🕷", img: spider, sig: "Chronic liver disease" },
      { f: "Koilonychia / pallor", icon: "💅", img: koil, sig: "Iron deficiency – look for GI blood loss" },
      { f: "Kayser–Fleischer ring", icon: "👁", img: kf, sig: "Wilson disease" },
      { f: "Virchow's node", icon: "🔵", sig: "Gastric/abdominal malignancy" },
    ],
    presentations: [{ t: "Abdominal pain", q: "abdominal pain" }, { t: "Vomiting", q: "vomit" }, { t: "Diarrhoea", q: "diarrh" }, { t: "Rectal bleeding", q: "rectal" }, { t: "Jaundice", q: "jaund" }],
    ddx: ["Gastroenteritis, IBS, constipation", "GORD, peptic ulcer, gastritis", "Biliary colic, cholecystitis, pancreatitis", "Appendicitis, diverticulitis, obstruction", "IBD, coeliac disease", "Colorectal/gastric/pancreatic cancer; ectopic pregnancy, AAA"],
    tests: ["FBC, UEC, LFT, lipase, CRP", "β-hCG, urinalysis", "Iron studies, coeliac serology, faecal calprotectin", "Stool MCS/PCR, H. pylori breath/stool Ag", "Ultrasound abdomen; CT abdomen", "Endoscopy/colonoscopy referral"],
    redFlags: ["Peritonitis, haemodynamic instability", "GI bleed (haematemesis, melaena)", "Painless jaundice, weight loss", "Dysphagia, persistent vomiting", "Iron deficiency anaemia in men/postmenopausal women", "Suspected AAA, ectopic pregnancy, ischaemic bowel"],
  },
};

import { EXTRA_POSTERS, PLATES } from "./extra";
export const POSTERS: Record<string, Poster> = Object.fromEntries(Object.entries({ ...BASE_POSTERS, ...EXTRA_POSTERS }).map(([k, v]) => [k, PLATES[k] ? { ...v, plates: PLATES[k] } : v]));
