/** Batch 005: P402–P501, individually mapped ENT, oral and dermatology history and bedside guidance. */
import type { HistoryBatchEntry } from "./historyBatch001";
export type HistoryBatch005Entry = HistoryBatchEntry & {officeAssessment?: string};
export const HISTORY_BATCH_005: readonly HistoryBatch005Entry[] = [
  {
    "number": 279,
    "display": 402,
    "complaint": "I have nosebleeds.",
    "framework": "Epistaxis: onset, bleeding site, severity, first aid and bleeding risks",
    "priority": [
      "Severity",
      "Bleeding direction",
      "First aid"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 280,
    "display": 403,
    "complaint": "I have persistent nasal congestion.",
    "framework": "Nasal obstruction: timing, laterality, discharge, triggers and exposures",
    "priority": [
      "Orbital and neurological symptoms",
      "CSF leak",
      "Bleeding and mass symptoms"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Nasal examination and vital signs when unwell; office allergy assessment guided by symptoms, with specialist testing when indicated."
  },
  {
    "number": 281,
    "display": 404,
    "complaint": "I have facial pressure and sinus pain.",
    "framework": "SOCRATES – sinus/facial pressure, nasal symptoms and alternative causes",
    "priority": [
      "Eye and neurological red flags",
      "Systemic and destructive symptoms"
    ],
    "sourceQuestions": 12
  },
  {
    "number": 289,
    "display": 405,
    "complaint": "I have a lump in my neck.",
    "framework": "Neck lump: site, growth, airway, infection and cancer features",
    "priority": [
      "Airway and swallowing",
      "Head and neck cancer symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess airway and swallowing, vital signs if unwell, and focused neck/oral examination; do not delay emergency referral for airway compromise."
  },
  {
    "number": 1960,
    "display": 406,
    "complaint": "I need something for hay fever",
    "framework": "Allergic rhinitis: nasal and ocular pattern, triggers, treatment and impact",
    "priority": [
      "Respiratory symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1971,
    "display": 407,
    "complaint": "My ear really hurts",
    "framework": "SOCRATES – otalgia, hearing, canal triggers and referred pain",
    "priority": [
      "Serious infection",
      "Throat and airway",
      "Vestibular and neurological symptoms"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 282,
    "display": 408,
    "complaint": "I have a sore mouth.",
    "framework": "SOCRATES – sore mouth, lesion morphology, site, recurrence and exposures",
    "priority": [
      "Airway and infection",
      "Cancer risk"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Consented oral examination, airway and hydration assessment; vital signs if infection or systemic illness suspected."
  },
  {
    "number": 283,
    "display": 409,
    "complaint": "I have mouth ulcers.",
    "framework": "Mouth ulcers: onset, size/number, recurrence, triggers and systemic symptoms",
    "priority": [
      "Infection",
      "Skin and eyes"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect and document ulcer location, size and character; systemic observations if unwell. Persistent suspicious lesions need specialist assessment."
  },
  {
    "number": 284,
    "display": 410,
    "complaint": "I have a painful tongue.",
    "framework": "SOCRATES – tongue pain, visible changes, dryness and oral function",
    "priority": [
      "Airway and swallowing"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Inspect tongue and oral mucosa; assess ability to swallow and hydration. No routine bedside test establishes an underlying deficiency."
  },
  {
    "number": 285,
    "display": 411,
    "complaint": "I have a white coating on my tongue.",
    "framework": "White tongue: site, appearance, scrapability, symptoms and exposures",
    "priority": [
      "Swallowing and hydration",
      "Cancer warning signs"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect oral mucosa and assess removable coating gently where appropriate; assess hydration and swallowing; refer suspicious persistent lesions."
  },
  {
    "number": 286,
    "display": 412,
    "complaint": "I have bleeding gums.",
    "framework": "Gum bleeding: pattern, oral health, bleeding tendency and exposures",
    "priority": [
      "Bleeding elsewhere",
      "Systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess active bleeding, vital signs if significant, inspect gums and other bleeding signs. Arrange indicated pathology."
  },
  {
    "number": 287,
    "display": 413,
    "complaint": "I have toothache.",
    "framework": "SOCRATES – toothache, thermal and biting triggers, swelling and infection",
    "priority": [
      "Airway and deep infection",
      "Systemic and orbital symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess airway, vital signs if infection suspected, and focused dental/oral examination; urgent dental or emergency referral when indicated."
  },
  {
    "number": 288,
    "display": 414,
    "complaint": "I have difficulty opening my mouth.",
    "framework": "Trismus: onset, locking, dental causes, airway and systemic clues",
    "priority": [
      "Airway and swallowing",
      "Throat and systemic symptoms",
      "Jaw claudication and vision"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess airway, swallowing, vital signs and jaw opening without forcing movement; escalate suspected deep infection or trauma."
  },
  {
    "number": 290,
    "display": 415,
    "complaint": "I have persistent hoarseness.",
    "framework": "Hoarseness: onset, duration, voice use, airway and malignancy risks",
    "priority": [
      "Breathing",
      "Swallowing",
      "Cancer symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess breathing, voice and swallowing; focused neck/oral assessment. Urgent escalation for airway compromise."
  },
  {
    "number": 291,
    "display": 416,
    "complaint": "I have a sensation of something stuck in my throat.",
    "framework": "Globus or dysphagia: sensation, true swallowing difficulty, obstruction and triggers",
    "priority": [
      "Acute obstruction",
      "Airway",
      "Aspiration and neuromuscular symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess ability to manage saliva, airway, swallowing symptoms and hydration. Do not provoke swallowing in suspected obstruction."
  },
  {
    "number": 292,
    "display": 417,
    "complaint": "I have difficulty swallowing liquids.",
    "framework": "Liquid dysphagia: swallow phase, aspiration, neurological symptoms and course",
    "priority": [
      "Airway protection",
      "Stroke symptoms",
      "Progressive weakness"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess airway protection, hydration and neurological signs. Do not conduct unsafe oral trials in suspected aspiration or acute stroke."
  },
  {
    "number": 293,
    "display": 418,
    "complaint": "I have recurrent tonsillitis.",
    "framework": "Recurrent tonsillitis: episode frequency, severity, complications and impact",
    "priority": [
      "Airway and swallowing",
      "Systemic features"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 294,
    "display": 419,
    "complaint": "I have bad breath despite good oral hygiene.",
    "framework": "Halitosis: source, confirmation, oral health, dryness and systemic features",
    "priority": [
      "Airway and infection",
      "Metabolic red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect oral and dental sources; assess hydration and relevant systemic clues. No routine office investigation for typical benign halitosis."
  },
  {
    "number": 295,
    "display": 420,
    "complaint": "I have a persistent mouth ulcer that will not heal.",
    "framework": "Persistent oral ulcer: site, course, local triggers and cancer warning signs",
    "priority": [
      "Airway and infection",
      "Head and neck symptoms",
      "Cancer exposures"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Record lesion location, size and appearance; arrange urgent referral for suspicious persistent ulcer; office inspection does not exclude malignancy."
  },
  {
    "number": 1801,
    "display": 421,
    "complaint": "I have bad breath (halitosis).",
    "framework": "Halitosis: confirmation, source, timing, oral health and systemic clues",
    "priority": [
      "Systemic red flags",
      "Cancer red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess oral and dental sources and hydration; no routine test for uncomplicated halitosis."
  },
  {
    "number": 1802,
    "display": 422,
    "complaint": "My tongue looks red, smooth or sore.",
    "framework": "Red/smooth tongue: appearance, pain, nutrition, blood loss and exposures",
    "priority": [
      "Airway and infection",
      "Cancer symptoms",
      "Neurological symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1803,
    "display": 423,
    "complaint": "I have white patches on my tongue or inside my mouth.",
    "framework": "Oral white patches: site, removal, persistence, infection and exposures",
    "priority": [
      "Swallowing and airway",
      "Cancer warning features"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Inspect oral lesion site and morphology; document persistence and removable versus non-removable surface material. Suspicious lesions need biopsy referral."
  },
  {
    "number": 1804,
    "display": 424,
    "complaint": "I have red patches inside my mouth.",
    "framework": "Oral red patches: site, appearance, symptoms, exposures and malignancy risks",
    "priority": [
      "Airway and hydration",
      "Head and neck red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Document oral patch appearance and dimensions; specialist assessment for a persistent suspicious lesion; no office test rules out malignancy."
  },
  {
    "number": 1805,
    "display": 425,
    "complaint": "My tongue has patches that move around (geographic tongue).",
    "framework": "Geographic tongue: migration, appearance, triggers and persistent lesions",
    "priority": [
      "Airway",
      "Other red flags",
      "Fixed lesion"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1806,
    "display": 426,
    "complaint": "My tongue looks black or hairy.",
    "framework": "Black/hairy tongue: distribution, appearance, oral hygiene and exposures",
    "priority": [
      "Airway and swallowing",
      "Cancer symptoms"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 1807,
    "display": 427,
    "complaint": "I have a lump on my tongue or inside my mouth.",
    "framework": "Oral lump: location, growth, surface changes, airway and risk factors",
    "priority": [
      "Airway and swallowing",
      "Constitutional symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect and document oral lump, assess airway and neck nodes as appropriate; refer suspicious persistent lesions."
  },
  {
    "number": 1808,
    "display": 428,
    "complaint": "I have an ulcer on my tongue.",
    "framework": "Tongue ulcer: location, character, recurrence, infection and cancer features",
    "priority": [
      "Airway and swallowing",
      "Fever and bleeding",
      "Cancer-associated symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Inspect and measure ulcer, assess airway and hydration as relevant; persistent suspicious ulcers require specialist assessment."
  },
  {
    "number": 1809,
    "display": 429,
    "complaint": "My gums are swollen or receding.",
    "framework": "Gum swelling/recession: extent, bleeding, dental function and infection",
    "priority": [
      "Airway and swallowing",
      "Infection clues"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect gums, oral bleeding, oral hygiene and teeth; vital signs if significant bleeding or infection; arrange dental assessment."
  },
  {
    "number": 1810,
    "display": 430,
    "complaint": "I have a dry mouth.",
    "framework": "Dry mouth: timing, medicines, thirst, sicca and oral function",
    "priority": [
      "Acute illness",
      "Thirst and urine"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Review actual medicines, oral dryness and hydration; inspect mucosa and dental complications. Salivary or ocular testing only where appropriate and available."
  },
  {
    "number": 1811,
    "display": 431,
    "complaint": "I have a burning mouth.",
    "framework": "SOCRATES – burning oral pain, mucosal findings, dryness and exposures",
    "priority": [
      "Airway and swallowing",
      "Cancer symptoms and exposures"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1812,
    "display": 432,
    "complaint": "I have cold sores on my lips.",
    "framework": "Cold sores: prodrome, episodes, site, triggers and complications",
    "priority": [
      "Eye symptoms",
      "Systemic and neurological symptoms",
      "Skin and immune risks"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 1813,
    "display": 433,
    "complaint": "I have oral thrush.",
    "framework": "Oral candidiasis: site, symptoms, risk factors, medicines and response",
    "priority": [
      "Swallowing",
      "Intake",
      "Persistent lesion"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect oral mucosa and swallowing, assess hydration; bedside glucose if clinically indicated by diabetes symptoms."
  },
  {
    "number": 1814,
    "display": 434,
    "complaint": "I have cracks at the corners of my mouth.",
    "framework": "Angular cheilitis: site, symptoms, moisture, dentures and nutritional clues",
    "priority": [
      "Infection red flags"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Inspect mouth corners and oral cavity; assess dentures and local irritants. No routine point-of-care test for uncomplicated angular cheilitis."
  },
  {
    "number": 1815,
    "display": 435,
    "complaint": "My taste has changed or gone.",
    "framework": "Taste disturbance: onset, quality, smell, oral and neurological clues",
    "priority": [
      "Neurological red flags",
      "Airway"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess oral and nasal findings and relevant cranial nerve function; focused smell/taste testing where available. Urgent neurological escalation if indicated."
  },
  {
    "number": 1816,
    "display": 436,
    "complaint": "I have a swollen salivary gland under my jaw.",
    "framework": "Salivary swelling: site, meal relation, pain, infection and sicca",
    "priority": [
      "Airway and swallowing",
      "Deep infection",
      "Persistent mass"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 1817,
    "display": 437,
    "complaint": "I have jaw pain or clicking (TMJ).",
    "framework": "SOCRATES – TMJ/jaw symptoms, movement, locking and referred pain",
    "priority": [
      "Cardiac symptoms",
      "Giant cell arteritis",
      "Infection and airway"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1818,
    "display": 438,
    "complaint": "I have a sore throat.",
    "framework": "SOCRATES – throat pain, swallowing, airway, exposure and systemic symptoms",
    "priority": [
      "Airway",
      "Voice and jaw",
      "Fever and systemic symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs, airway and hydration; throat examination only if safe. Do not delay emergency referral for suspected airway obstruction or deep infection."
  },
  {
    "number": 1819,
    "display": 439,
    "complaint": "I have white lumps or stones in my tonsils.",
    "framework": "Tonsillar stones: appearance, odour, symptoms and infection clues",
    "priority": [
      "Airway and swallowing",
      "Deep infection",
      "Cancer symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect tonsils only if safe, assess airway, swallowing and vital signs if unwell; no routine swab solely for typical tonsil stones."
  },
  {
    "number": 1820,
    "display": 440,
    "complaint": "I have a lump in my throat feeling (globus).",
    "framework": "Globus: timing, actual swallowing ability, triggers and red flags",
    "priority": [
      "Airway and infection",
      "Sudden onset",
      "Regurgitation and aspiration"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess true swallowing difficulty, airway and focused head/neck findings; no routine office investigation for uncomplicated globus without alarm symptoms."
  },
  {
    "number": 1821,
    "display": 441,
    "complaint": "My child has ulcers in the mouth and spots on hands and feet.",
    "framework": "Child oral ulcers with acral rash: onset, fever, hydration and contacts",
    "priority": [
      "Swallowing and airway",
      "Hydration",
      "Neurology"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1822,
    "display": 442,
    "complaint": "I have a loose or knocked-out tooth.",
    "framework": "Dental trauma: mechanism, tooth identity, timing, handling and associated injuries",
    "priority": [
      "Airway and swallowing",
      "Associated trauma",
      "Missing fragments",
      "Tooth identity"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess airway, missing tooth/fragments, associated injury and vital signs as appropriate; urgent dental assessment for avulsion or displacement."
  },
  {
    "number": 1823,
    "display": 443,
    "complaint": "My dentures are causing sores.",
    "framework": "Denture sores: location, fit relationship, hygiene and persistent lesions",
    "priority": [
      "Suspicious features",
      "Infection and airway"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Inspect denture-contact mucosa and document lesion; arrange dental review and specialist assessment if persistent or suspicious."
  },
  {
    "number": 1824,
    "display": 444,
    "complaint": "My mouth bleeds easily.",
    "framework": "Oral bleeding: source, amount, control, local and systemic risks",
    "priority": [
      "Airway and circulation",
      "Amount and control",
      "Other bleeding"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Assess airway, circulation, vital signs and site/control of bleeding. Do not delay emergency transfer for significant uncontrolled haemorrhage."
  },
  {
    "number": 1841,
    "display": 445,
    "complaint": "I have swallowing difficulties",
    "framework": "Dysphagia: severity, phase, solids/liquids, aspiration and progression",
    "priority": [
      "Current severity",
      "Aspiration",
      "Neurological symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess airway, ability to manage secretions, nutrition and hydration. Avoid unsafe oral trials; urgent referral if obstruction or aspiration risk."
  },
  {
    "number": 1917,
    "display": 446,
    "complaint": "Halitosis",
    "framework": "Halitosis: timing, confirmation, source, oral and systemic clues",
    "priority": [
      "Airway and infection red flags",
      "Metabolic symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 1922,
    "display": 447,
    "complaint": "Hoarseness",
    "framework": "Hoarseness: onset, course, voice change, laryngeal and cancer features",
    "priority": [
      "Airway",
      "Swallowing",
      "Cancer symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess airway, voice, swallowing and neck examination; specialist laryngeal evaluation if indicated; do not delay urgent escalation."
  },
  {
    "number": 1931,
    "display": 448,
    "complaint": "Mouth conditions, bleeding and painful gums",
    "framework": "Gum pain/bleeding: site, bleeding tendency, dental infection and function",
    "priority": [
      "Airway and swallowing",
      "Other bleeding",
      "Dental infection"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs if unwell or bleeding significantly, inspect oral mucosa/gums and assess airway."
  },
  {
    "number": 1932,
    "display": 449,
    "complaint": "I have a sore tongue",
    "framework": "SOCRATES – sore tongue, visible change, local triggers and systemic clues",
    "priority": [
      "Airway",
      "Cancer features",
      "Infection and immune risk"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Document tongue appearance, site and any lesion; assess swallowing and vital signs if unwell; refer persistent suspicious lesions."
  },
  {
    "number": 1948,
    "display": 450,
    "complaint": "Sore throat",
    "framework": "SOCRATES – acute throat pain, airway, deep infection and exposures",
    "priority": [
      "Airway",
      "Deep neck infection",
      "Systemic deterioration",
      "Neurological and skin red flags"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 2799,
    "display": 451,
    "complaint": "Doctor, I have a nosebleed that won't stop",
    "framework": "Persistent epistaxis: airway, circulation, severity, site and first aid",
    "priority": [
      "Airway and circulation",
      "Severity",
      "First aid"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Immediate vital signs and airway/circulatory assessment, with first aid and haemorrhage control taking precedence over further testing."
  },
  {
    "number": 2800,
    "display": 452,
    "complaint": "Doctor, I have an ulcer or sore in my mouth",
    "framework": "Oral ulcer: onset, number, morphology, recurrence, triggers and risks",
    "priority": [
      "Airway and swallowing",
      "Systemic and cancer symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect and document lesion location, size and morphology; assess airway and hydration where indicated; refer suspicious persistent lesion."
  },
  {
    "number": 241,
    "display": 453,
    "complaint": "I have a new rash.",
    "framework": "Rash: morphology, distribution, timing, symptoms, exposures and systemic features",
    "priority": [
      "Airway and mucosa",
      "Systemic red flags",
      "Medicine exposure"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess vital signs if systemic features; inspect skin distribution, morphology and mucosa; check airway if acute reaction suspected."
  },
  {
    "number": 242,
    "display": 454,
    "complaint": "I have an itchy rash.",
    "framework": "SCRATCH-like itch/rash history: morphology, distribution, triggers and contacts",
    "priority": [
      "Immediate danger",
      "Severe skin reaction",
      "Systemic symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Examine skin and mucosa, assess vital signs or airway if systemic reaction; dermoscopy where indicated and available."
  },
  {
    "number": 243,
    "display": 455,
    "complaint": "I have unexplained itching without a rash.",
    "framework": "Pruritus without rash: distribution, timing, systemic and medicine clues",
    "priority": [
      "Immediate red flags",
      "Liver and pregnancy"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect skin and assess systemic features; vital signs and pregnancy-related assessment as clinically relevant; no routine immediate bedside test identifies the cause."
  },
  {
    "number": 244,
    "display": 456,
    "complaint": "I have a changing mole.",
    "framework": "ABCDE-oriented changing lesion history: evolution, appearance, bleeding, risk and exposure",
    "priority": [
      "Evolution",
      "Bleeding and healing"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 245,
    "display": 457,
    "complaint": "I have a new skin lump.",
    "framework": "Skin lump: timing, growth, surface, pain, depth and risk",
    "priority": [
      "Pain and infection",
      "Other lumps and systemic symptoms"
    ],
    "sourceQuestions": 13,
    "officeAssessment": "Examine lesion size, depth, mobility, overlying skin and regional nodes as appropriate; dermoscopy if a relevant skin lesion and available."
  },
  {
    "number": 246,
    "display": 458,
    "complaint": "I have a non-healing skin lesion.",
    "framework": "Non-healing lesion: time course, morphology, symptoms, circulation and exposures",
    "priority": [
      "Infection",
      "Leg and foot circulation"
    ],
    "sourceQuestions": 12,
    "officeAssessment": "Document lesion dimensions, morphology, wound and perfusion; dermoscopy for suitable lesions, vascular assessment if relevant."
  },
  {
    "number": 247,
    "display": 459,
    "complaint": "I have a skin wound that is not healing.",
    "framework": "Non-healing wound: mechanism, course, infection, perfusion and pressure",
    "priority": [
      "Emergency symptoms",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 248,
    "display": 460,
    "complaint": "I have recurrent boils or skin abscesses.",
    "framework": "Recurrent abscess: site, recurrence, scarring, infection risk and prior treatment",
    "priority": [
      "Urgent symptoms",
      "High-risk sites"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs if unwell, inspect lesions and assess extent; bedside glucose if clinically indicated; collect pus for culture when appropriate."
  },
  {
    "number": 249,
    "display": 461,
    "complaint": "I have hair loss.",
    "framework": "Hair loss: pattern, shedding, scalp signs, triggers and systemic causes",
    "priority": [
      "Systemic symptoms"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Scalp and hair pattern examination; hair pull test/dermoscopy where appropriate and available; no routine immediate lab test."
  },
  {
    "number": 250,
    "display": 462,
    "complaint": "I have brittle, discoloured or abnormal nails.",
    "framework": "Nail changes: distribution, morphology, pigmentation, trauma and systemic clues",
    "priority": [
      "Pigment",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 821,
    "display": 463,
    "complaint": "I have eczema.",
    "framework": "Eczema: itch, pattern, infection, exposures, atopy and treatment response",
    "priority": [
      "Infection",
      "Eye involvement"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 822,
    "display": 464,
    "complaint": "I have severe eczema that is not responding to treatment.",
    "framework": "Severe eczema: activity, treatment response, infection and barriers",
    "priority": [
      "Herpes exposure and eyes",
      "Infection",
      "Systemic and atypical features"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess eczema extent, pain, vital signs and ocular involvement if infection suspected; urgent assessment for eczema herpeticum or systemic illness."
  },
  {
    "number": 823,
    "display": 465,
    "complaint": "I have psoriasis.",
    "framework": "Psoriasis: morphology, extent, systemic features, joints and treatment",
    "priority": [
      "Emergency features",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 824,
    "display": 466,
    "complaint": "My psoriasis is affecting my joints.",
    "framework": "Psoriatic arthropathy: joint distribution, stiffness, entheses, axial and systemic features",
    "priority": [
      "Eye symptoms",
      "Infection",
      "Neck and neurological symptoms"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 825,
    "display": 467,
    "complaint": "I have a recurrent rash on my face.",
    "framework": "Facial rash: distribution, morphology, photosensitivity, exposure and systemic clues",
    "priority": [
      "Eyes",
      "Muscle and swallowing",
      "Systemic symptoms"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 826,
    "display": 468,
    "complaint": "I have redness and scaling around my scalp.",
    "framework": "Scalp redness/scaling: pattern, itch, alopecia, exposure and other skin clues",
    "priority": [
      "Systemic features",
      "Hair loss"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 827,
    "display": 469,
    "complaint": "I have dandruff that will not improve.",
    "framework": "Persistent dandruff: scale, distribution, scalp inflammation and previous treatment",
    "priority": [
      "Inflammation and infection",
      "Hair loss"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 828,
    "display": 470,
    "complaint": "I have a rash in my skin folds.",
    "framework": "Intertriginous rash: site, appearance, sensation, moisture, infection and triggers",
    "priority": [
      "Systemic symptoms",
      "Discharge"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 829,
    "display": 471,
    "complaint": "I have a rash under my breasts.",
    "framework": "Inframammary rash: pattern, moisture, friction, skin and breast symptoms",
    "priority": [
      "Infection red flags",
      "Breast symptoms"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 830,
    "display": 472,
    "complaint": "I have a rash in my groin.",
    "framework": "Groin rash: distribution, morphology, moisture, contacts and exposure",
    "priority": [
      "Systemic red flags",
      "Recurrent lumps"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 831,
    "display": 473,
    "complaint": "I have a suspected fungal skin infection.",
    "framework": "Suspected fungal rash: distribution, morphology, contacts and treatment safety",
    "priority": [
      "Systemic red flags",
      "Atypical lesion"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 832,
    "display": 474,
    "complaint": "I have ring-shaped patches on my skin.",
    "framework": "Annular lesions: evolution, pattern, exposure, treatment and alternative causes",
    "priority": [
      "Skin and mucosal red flags",
      "Systemic symptoms"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 833,
    "display": 475,
    "complaint": "I have a fungal infection affecting my nails.",
    "framework": "Suspected nail fungus: pattern, nail morphology, trauma, risks and treatment",
    "priority": [
      "Pigment red flags",
      "Circulation and skin breaks"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect nails, nail folds, pigmentation and adjacent skin; dermoscopy where appropriate; collect suitable specimen for laboratory confirmation if indicated."
  },
  {
    "number": 834,
    "display": 476,
    "complaint": "I have acne.",
    "framework": "Acne: lesion type, location, severity, scarring, hormones and exposures",
    "priority": [
      "Systemic red flags",
      "Rapid virilisation",
      "Impact and safety"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 835,
    "display": 477,
    "complaint": "I have severe acne that is causing scarring.",
    "framework": "Scarring acne: severity, treatment response, hormone clues and wellbeing",
    "priority": [
      "Urgent systemic symptoms",
      "Mood and safety",
      "Pregnancy and treatment safety"
    ],
    "sourceQuestions": 16,
    "officeAssessment": "Assess acne severity, scarring and wellbeing; pregnancy testing if indicated before teratogenic treatment under the prescribing protocol."
  },
  {
    "number": 836,
    "display": 478,
    "complaint": "I have rosacea.",
    "framework": "Rosacea: flushing, morphology, triggers, eye symptoms and treatment",
    "priority": [
      "Eye red flags"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 837,
    "display": 479,
    "complaint": "I have recurrent facial flushing.",
    "framework": "Facial flushing: timing, triggers, adrenergic, gastrointestinal and respiratory symptoms",
    "priority": [
      "Cardiorespiratory red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, pulse and BP during symptoms where feasible; ECG if palpitations, syncope or cardiac symptoms are present, not routinely."
  },
  {
    "number": 838,
    "display": 480,
    "complaint": "I have hives that keep returning.",
    "framework": "Recurrent hives: lesion duration, triggers, angioedema and systemic symptoms",
    "priority": [
      "Emergency symptoms",
      "Angioedema"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess airway, circulation and vital signs if acute reaction; document lesion duration and photos if useful. No routine provocation for unstable symptoms."
  },
  {
    "number": 839,
    "display": 481,
    "complaint": "I have swelling beneath the skin without an obvious cause.",
    "framework": "Subcutaneous swelling: site, growth, character, positional change and tissue effects",
    "priority": [
      "Neurological and vascular symptoms",
      "Systemic symptoms"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Examine size, mobility, depth, skin, perfusion and neurological function where relevant; urgent assessment for airway swelling or neurovascular compromise."
  },
  {
    "number": 840,
    "display": 482,
    "complaint": "I have contact dermatitis from cosmetics or skincare products.",
    "framework": "Contact dermatitis: product timeline, exposure distribution, symptoms and treatment",
    "priority": [
      "Emergency symptoms",
      "Infection"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 841,
    "display": 483,
    "complaint": "I have a rash after using a new medication.",
    "framework": "Drug eruption: exposure timeline, morphology, mucosa and systemic reaction",
    "priority": [
      "Anaphylaxis",
      "Mucosa",
      "Systemic features"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 842,
    "display": 484,
    "complaint": "I have blistering skin lesions.",
    "framework": "Blistering lesions: morphology, distribution, pain, mucosa and drug exposure",
    "priority": [
      "Mucosa and eyes",
      "Systemic red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess vital signs, extent of blistering, mucosa and hydration; urgently escalate concerning widespread or mucosal disease."
  },
  {
    "number": 843,
    "display": 485,
    "complaint": "I have painful skin peeling.",
    "framework": "Painful skin peeling: progression, mucosa, drugs, infection and hydration",
    "priority": [
      "Mucosa",
      "Systemic symptoms",
      "Onset and course"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess ABCDE, vital signs, extent, mucosal involvement and hydration. Suspected severe skin reaction or sepsis requires immediate emergency care; do not delay transfer for tests."
  },
  {
    "number": 844,
    "display": 486,
    "complaint": "I have recurrent cold sores.",
    "framework": "Recurrent herpes labialis: prodrome, location, recurrence, triggers and risks",
    "priority": [
      "Eye symptoms",
      "Systemic and neurological symptoms",
      "Skin and eczema"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect lesion and assess ocular/systemic involvement; no routine immediate test for typical recurrent labial herpes."
  },
  {
    "number": 845,
    "display": 487,
    "complaint": "I have shingles.",
    "framework": "Shingles: onset, distribution, pain and ocular/neurological involvement",
    "priority": [
      "Eye",
      "Ear and face",
      "Neurological red flags"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Inspect distribution and ocular/ear involvement; assess vision if indicated, and vital signs if unwell; urgent referral for concerning complications."
  },
  {
    "number": 847,
    "display": 488,
    "complaint": "I have vitiligo.",
    "framework": "Vitiligo: onset, distribution, colour, associated autoimmune symptoms and impact",
    "priority": [
      "Eye and neurological red flags",
      "Changing lesion"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 848,
    "display": 489,
    "complaint": "I have unexplained changes in skin pigmentation.",
    "framework": "Pigmentation change: course, colour, distribution, exposures and systemic clues",
    "priority": [
      "Lesion evolution",
      "Systemic symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Examine pigmentation, distribution, texture and changes; Wood lamp/dermoscopy where available and appropriate; refer suspicious lesions."
  },
  {
    "number": 849,
    "display": 490,
    "complaint": "I have excessive sweating affecting my daily activities.",
    "framework": "Hyperhidrosis: onset, site, symmetry, timing, triggers and systemic symptoms",
    "priority": [
      "Systemic symptoms",
      "Episodic adrenergic symptoms",
      "Glucose"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Assess pulse, blood pressure, temperature and symptom distribution; bedside glucose if clinically relevant; targeted local sweat assessment if available."
  },
  {
    "number": 850,
    "display": 491,
    "complaint": "I have persistent itching without a clear dermatological diagnosis.",
    "framework": "Chronic pruritus: distribution, skin, triggers, contacts and systemic causes",
    "priority": [
      "Cancer symptoms",
      "Liver symptoms",
      "Pregnancy"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 851,
    "display": 492,
    "complaint": "I have a skin abscess.",
    "framework": "Cutaneous abscess: duration, pain, site, spread, systemic symptoms and recurrence",
    "priority": [
      "Spread",
      "Systemic symptoms",
      "Genital or perianal symptoms"
    ],
    "sourceQuestions": 15,
    "officeAssessment": "Vital signs and skin examination, assess spread and depth; bedside ultrasound if appropriate and trained, glucose if clinically indicated; urgent referral if severe."
  },
  {
    "number": 852,
    "display": 493,
    "complaint": "I have cellulitis.",
    "framework": "Cellulitis: onset, spread, pain, skin and systemic signs, risks",
    "priority": [
      "Systemic symptoms",
      "Facial involvement",
      "Pain"
    ],
    "sourceQuestions": 13
  },
  {
    "number": 853,
    "display": 494,
    "complaint": "The redness around my wound is spreading.",
    "framework": "Spreading wound erythema: mechanism, spread, pain, drainage and host risks",
    "priority": [
      "Systemic symptoms",
      "Pain",
      "Sensation and skin change"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 854,
    "display": 495,
    "complaint": "I have a boil.",
    "framework": "Boil: onset, pain, drainage, location, recurrence and risks",
    "priority": [
      "Systemic symptoms",
      "Facial and eye symptoms",
      "Spread"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Assess skin location, spread, vital signs if unwell; capillary glucose if clinically indicated; culture pus when appropriate."
  },
  {
    "number": 855,
    "display": 496,
    "complaint": "I have recurrent boils in my armpits or groin.",
    "framework": "Recurrent intertriginous boils: distribution, scarring, drainage, triggers and impact",
    "priority": [
      "Urgent infection",
      "Suspicious lesion"
    ],
    "sourceQuestions": 15
  },
  {
    "number": 856,
    "display": 497,
    "complaint": "I have a painful lump that may be an infected cyst.",
    "framework": "Tender suspected infected cyst: onset, prior lump, pain, spread and risks",
    "priority": [
      "Systemic symptoms",
      "Spread"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 857,
    "display": 498,
    "complaint": "I have an infected wound.",
    "framework": "Wound infection: mechanism, progression, pain, discharge and deep structures",
    "priority": [
      "Systemic symptoms",
      "Deep structures",
      "Foreign body"
    ],
    "sourceQuestions": 14,
    "officeAssessment": "Vital signs, wound extent, circulation and distal sensation; urgent referral for deep infection, systemic illness or neurovascular compromise."
  },
  {
    "number": 858,
    "display": 499,
    "complaint": "I have a wound that is not healing.",
    "framework": "Persistent wound: origin, change, pain, arterial/venous factors, pressure and care",
    "priority": [
      "Systemic red flags",
      "Arterial symptoms",
      "Wound change"
    ],
    "sourceQuestions": 16
  },
  {
    "number": 859,
    "display": 500,
    "complaint": "I have an ulcer on my leg.",
    "framework": "Leg ulcer: onset, site, course, pain, arterial/venous features and infection",
    "priority": [
      "Arterial symptoms",
      "Infection",
      "Wound change"
    ],
    "sourceQuestions": 14
  },
  {
    "number": 860,
    "display": 501,
    "complaint": "I have a foot ulcer and diabetes.",
    "framework": "Diabetic foot ulcer: wound origin, depth, perfusion, infection and neuropathy",
    "priority": [
      "Infection",
      "Perfusion",
      "Hot foot",
      "Wound change"
    ],
    "sourceQuestions": 14
  }
];
export const batch005OfficeAssessment = (number: number) => HISTORY_BATCH_005.find(x=>x.number===number)?.officeAssessment;
