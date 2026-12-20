# P1 layout rollout and whole-term matching — 21 December 2026

## Layout rollout

- Clinical sheets now on the P1 layout: 1,824 (1,822 laid out from their own fields, plus hand-built chest pain P1 and asthma P56).
- Unchanged layouts: non-clinical (Type C), semi-clinical (Type B), request presentations, routine mental health, mental-health-assessment sheets and the 12 keep-original sheets.
- Preservation check (src/test/masterRollout.test.tsx): 1822 sheets rendered in both layouts; statements shown before but missing now: 0.
- Held-back list (src/data/refs/master-template-exclusions.json): empty.
- Source files in src/data/pres: byte-identical (hash fixture src/test/fixtures/pres-source.sha256). No P number, link or file changed.
- Saved owner sheet bodies in the backend at the time of the rollout: 0.
- Derived sheets show no hand-written text beyond fixed step headings and generic safety wording; Step 3 links a finding to an examination row only through an authored index.

## Whole-term matching — every sheet whose attached content changed

### Static evidence grade (not currently displayed) — 43 sheets

- 64 Doctor, I have COPD and my breathing is worsening.: "Level I · COPD-X Plan (Lung Foundation)" → ""; "Level I · COPD-X Plan (Lung Foundation)" → "TG Antibiotic first-line · consensus + RCTs"
- 82 Doctor, I have upper abdominal pain.: "TG Antibiotic first-line · RCTs" → ""
- 111 Doctor, I have gallstones.: "TG Antibiotic first-line · RCTs" → ""
- 138 Doctor, I have sciatica.: "Level I (Cochrane) · RANZCP 2020" → ""; "Level I (Cochrane) · RANZCP 2020" → ""
- 318 Doctor, I am concerned about possible bipolar disorder.: "Level I (Cochrane) · RANZCP 2020" → ""
- 322 Doctor, I have attempted self-harm.: "Level I (Cochrane) · RANZCP 2020" → ""
- 387 Doctor, I want to stop all my regular medications.: "Level I (Cochrane) · RANZCP 2020" → ""
- 404 Doctor, I need help reducing my reliance on a medication.: "Level I (Cochrane) · RANZCP 2020" → ""
- 632 Doctor, i need an assessment for oxygen requirements during flight.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 645 Doctor, i need medical advice about flying after a recent cardiac event.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 713 Doctor, I have developed a rash after contact with plants.: "Level I · TG Dermatology" → ""
- 888 I have a lesion on my ear that keeps bleeding.: "Level I · TG Dermatology" → ""
- 980 I have developed hearing problems after exposure to weapons noise.: "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""; "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""
- 983 I have persistent pain after carrying heavy equipment.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1058 I am restricting food because I am afraid of gaining weight.: "Level I (Cochrane) · RANZCP 2020" → ""; "Level I (Cochrane) · RANZCP 2020" → ""
- 1131 I have troublesome constipation related to opioid treatment.: "Level I · Australian Alcohol Guidelines 2021" → ""
- 1190 I need assessment after a crush injury.: "ASCIA consensus (observational evidence)" → ""
- 1222 I am concerned that an older relative is being abused.: "Level I (Cochrane) · TG GI" → ""
- 1223 I suspect that a child is being harmed or neglected.: "Level I · TG Dermatology" → ""
- 1235 I need medical documentation for a police or legal matter.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1263 I have erectile or ejaculatory difficulties affecting conception.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1289 My partner and I are considering embryo donation.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RACGP/ADS Diabetes Handbook"
- 1380 A patient with fluctuating cognition needs assessment of decision-making capacity.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1397 A patient requests access to their medical records and disputes the contents.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 1441 I need a medical report for a family court proceeding.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 1483 I need help coordinating care between several specialists.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1486 My regular GP is unavailable and I need continuity of treatment.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1493 I am unsure whether my problem can safely be managed by telehealth.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 1504 I need to discuss how racism or discrimination has affected my health.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 1518 I have an acute condition, but the local clinic has limited diagnostic equipment.: "TG Antibiotic first-line · RCTs" → ""
- 1524 I need a plan for a patient who may deteriorate before retrieval arrives.: "ASCIA consensus (observational evidence)" → ""
- 1527 I need to coordinate care across a rural hospital, local GP and retrieval service.: "ASCIA consensus (observational evidence)" → ""
- 1532 I am a health professional and need confidential assessment for depression or anxiety.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1557 I want to reduce unnecessary investigations, antibiotics or polypharmacy.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1592 I need a review of my risk of falls, fractures and loss of mobility.: "Level I (Cochrane) · RANZCP 2020" → ""
- 1605 I have depression or anxiety related to my service.: "Level I (Cochrane) · RANZCP 2020" → "Level I · RANZCP 2018 (CBT/SSRI first-line)"
- 1608 I have hearing loss or tinnitus after exposure to military noise.: "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""; "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""; "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""
- 1615 I have thoughts of suicide or feel that life is no longer worth living.: "Level I (Cochrane) · RANZCP 2020" → "Level I (CBT-I) · RACGP sleep guidance"
- 1992 I seem to have lost weight: "Level I (Cochrane) · RANZCP 2020" → "Level I · RACGP/ADS Diabetes Handbook"
- 2854 I have been diagnosed with Hodgkin lymphoma.: "Level I (Cochrane) · RANZCP 2020" → ""
- 2911 I am losing my hearing.: "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""; "Level I · RANZCP 2018 (CBT/SSRI first-line)" → ""
- 2979 Doctor, I have pain under my right ribs and a fever (cholecystitis): "TG Antibiotic first-line · RCTs" → ""
- 3083 Doctor, I have been injured while pregnant (trauma in pregnancy): "Level I (Cochrane) · RANZCP 2020" → ""

### Admin workbook group — 16 sheets

- 130 Doctor, my hands shake when I perform tasks.: "Certificates and documentation" → "Medicolegal and ethical"
- 519 Doctor, i feel unsafe performing my usual duties because of my medical condition.: "Certificates and documentation" → "Medicolegal and ethical"
- 659 Doctor, I have anxiety that may affect my performance as a pilot.: "Certificates and documentation" → "Medicolegal and ethical"
- 1005 I need an assessment of my ability to perform personal care.: "Certificates and documentation" → "Medicolegal and ethical"
- 1303 I want information about pregnancy termination.: "Certificates and documentation" → "Medicolegal and ethical"
- 1326 I want information about becoming an organ donor after death.: "Certificates and documentation" → "Medicolegal and ethical"
- 1385 A patient asks the GP to keep information secret when another person may be at risk.: "Certificates and documentation" → "Medicolegal and ethical"
- 1393 A former patient attempts to establish a personal or romantic relationship with the GP.: "Certificates and documentation" → "Medicolegal and ethical"
- 1543 I have been asked to perform a procedure beyond my competence.: "Certificates and documentation" → "Medicolegal and ethical"
- 1563 I am concerned that my medical information has been sent to the wrong recipient.: "Certificates and documentation" → "Medicolegal and ethical"
- 1564 I need to understand how my health information is shared between providers.: "Certificates and documentation" → "Medicolegal and ethical"
- 1574 I need to understand the limits of AI-generated medical information or clinical decision.: "Certificates and documentation" → "Medicolegal and ethical"
- 1625 I need a trauma-informed health assessment that takes my military experiences into: "Certificates and documentation" → "Medicolegal and ethical"
- 1642 I am being stalked or harassed by a current or former partner.: "Certificates and documentation" → "Medicolegal and ethical"
- 1715 I was not informed about an important test result.: "Certificates and documentation" → "Medicolegal and ethical"
- 1770 The family requests disclosure of information that the deceased person had asked: "Certificates and documentation" → "Medicolegal and ethical"

### Sign pictures — 26 sheets

- 347 Doctor, I have a persistent fever with no obvious cause.: ["Splinter haemorrhages", "Malar (butterfly) rash"] → ["Splinter haemorrhages"]
- 359 Doctor, I have returned from overseas and developed a fever.: ["Malar (butterfly) rash", "Rose spots"] → ["Rose spots"]
- 361 Doctor, I need advice about malaria prevention.: ["Malar (butterfly) rash", "Scleral icterus"] → ["Scleral icterus"]
- 571 Doctor, I have returned from the tropics with a fever.: ["Malar (butterfly) rash", "Scleral icterus"] → ["Scleral icterus"]
- 572 Doctor, i developed a fever after travelling to a malaria-endemic area.: ["Malar (butterfly) rash"] → []
- 573 Doctor, i have recurrent fever after overseas travel.: ["Malar (butterfly) rash", "Scleral icterus", "Rose spots"] → ["Scleral icterus", "Rose spots"]
- 574 Doctor, I have fever with chills and sweating.: ["Malar (butterfly) rash"] → []
- 584 Doctor, I have severe joint pain and fever after tropical travel.: ["Malar (butterfly) rash"] → []
- 587 Doctor, I have jaundice after overseas travel.: ["Scleral icterus", "Malar (butterfly) rash"] → ["Scleral icterus"]
- 595 Doctor, I have recurrent abdominal symptoms after tropical travel.: ["Malar (butterfly) rash"] → []
- 600 Doctor, i need assessment for an infection acquired overseas.: ["Malar (butterfly) rash", "Scleral icterus", "Rose spots"] → ["Scleral icterus", "Rose spots"]
- 602 Doctor, i need advice about travel vaccinations.: ["Malar (butterfly) rash"] → []
- 615 Doctor, i am travelling with a baby or young child.: ["Malar (butterfly) rash"] → []
- 622 Doctor, i have been bitten by insects while travelling.: ["Malar (butterfly) rash"] → []
- 624 Doctor, I need advice after returning from an overseas trip.: ["Scleral icterus", "Malar (butterfly) rash", "Rose spots"] → ["Scleral icterus", "Rose spots"]
- 625 Doctor, i need post-travel screening based on my exposures and itinerary.: ["Malar (butterfly) rash"] → []
- 1196 I have recently arrived in Australia and need a health assessment.: ["Malar (butterfly) rash"] → []
- 1197 I need a health assessment after prolonged displacement or time in a refugee camp.: ["Malar (butterfly) rash"] → []
- 1198 I need screening for infections based on my country of origin and exposures.: ["Malar (butterfly) rash", "Spider naevus"] → ["Spider naevus"]
- 1208 I need help accessing a GP, specialist or community health service.: ["Malar (butterfly) rash"] → []
- 1211 I need advice about health screening following migration.: ["Malar (butterfly) rash", "Conjunctival pallor"] → ["Conjunctival pallor"]
- 1213 I need help understanding my healthcare entitlements.: ["Malar (butterfly) rash"] → []
- 1215 I need coordinated healthcare support while settling into a new community.: ["Malar (butterfly) rash"] → []
- 2038 I have a fever after traveling overseas: ["Malar (butterfly) rash"] → []
- 2063 My child has a tropical illness: ["Malar (butterfly) rash"] → []
- 2081 I have a fever after returning from travel: ["Malar (butterfly) rash"] → []

### Fallback key questions — 7 sheets

- 592 Doctor, i have a skin lesion that may be leishmaniasis.: "How have mood, interest, sleep and function changed?" → "Is it itchy, painful, blistering or rapidly spreading?"
- 631 Doctor, i use supplemental oxygen and need to plan an airline journey.: "How have mood, interest, sleep and function changed?" → null
- 1544 I need a plan for supervision, upskilling or referral when a case exceeds my scope.: "Was onset sudden or maximal within seconds?" → null
- 1585 I may have been exposed to lead, asbestos or another environmental hazard.: "How have mood, interest, sleep and function changed?" → null
- 1586 I need a health assessment after an occupational or environmental chemical exposure.: "How have mood, interest, sleep and function changed?" → null
- 1594 I need help reducing the environmental impact of my healthcare choices without: "How have mood, interest, sleep and function changed?" → null
- 1610 I was exposed to potentially hazardous chemicals or environmental conditions during: "How have mood, interest, sleep and function changed?" → null

## Not changed, for owner awareness

- Section and investigation icons, Step 5–9 test placement rules and ECG strip selection still use their existing word rules (already word-bounded for short codes); they place or decorate a sheet's own rows and attach no clinical text.
- Sensory/motor/reflex compatibility guard in diagnosticAccuracy.ts is restrictive only and was left as is.
- Pre-existing failing tests unrelated to this work: part5Specialty (3), brandNames (1), guidePictureSecurity (1, timing).
