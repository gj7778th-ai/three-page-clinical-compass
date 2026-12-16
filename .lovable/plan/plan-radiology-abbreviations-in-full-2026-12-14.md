# Plan: radiology abbreviations in full

## What changes
- Add the radiology and imaging abbreviations to the book-wide list, so the first use on a page shows the full words, e.g. "DWI (diffusion-weighted imaging)", and later uses show the meaning on tap/hover.
- Terms to add: FLAIR (fluid-attenuated inversion recovery), T1 / T2 (T1-weighted / T2-weighted magnetic resonance image), T2* (T2-star gradient echo), GRE (gradient recalled echo), STIR (short tau inversion recovery), PD (proton density), MRV (magnetic resonance venography), MRCP (magnetic resonance cholangiopancreatography), CTA (computed tomography angiography), CTU (computed tomography urogram), CTV (computed tomography venography), HU (Hounsfield units), US (ultrasound), FAST / eFAST (focused assessment with sonography in trauma / extended), PET-CT (positron emission tomography–computed tomography), SPECT (single-photon emission computed tomography), V/Q (ventilation–perfusion scan), DSA (digital subtraction angiography), IVU (intravenous urogram), OPG (orthopantomogram), AP / PA (anteroposterior / posteroanterior), HRCT (high-resolution computed tomography), MSK (musculoskeletal), BI-RADS (Breast Imaging Reporting and Data System), TI-RADS (Thyroid Imaging Reporting and Data System), LI-RADS (Liver Imaging Reporting and Data System), PI-RADS (Prostate Imaging Reporting and Data System), DEXA already listed, plus DWI/ADC/SWI already added.
- Also expand abbreviations in table cells' first column of imaging tables (already covered; headings stay short).
- Check on the Diagnostic Imaging guide and the Radiology Album in the browser.

## Technical details
- src/lib/abbreviations.ts: add keys; handle tokens with symbols (T2*, V/Q, PET-CT, eFAST) by escaping keys in the regex and using lookarounds instead of \b for non-word endings.
- Extend src/test/abbreviations.test.ts with a FLAIR and a T2* case.
