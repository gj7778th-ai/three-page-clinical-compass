# Add pulmonary embolism and pericarditis ECG strips

## What changes
1. Emergency ECG tracings guide: add two new labelled strips.
   - Pulmonary embolism: sinus tachycardia about 105/min, deep S in lead I, Q and inverted T in lead III (S1Q3T3), right-heart strain T inversion V1–V4; caption notes most PE ECGs show only sinus tachycardia.
   - Acute pericarditis: sinus rhythm about 85/min, widespread concave ST elevation, PR depression, PR elevation in aVR, no reciprocal ST depression; caption contrasts with STEMI.
2. Small ECG strip on presentation sheets: make the pericarditis strip show visible PR depression before concave ST elevation, and the PE strip show tachycardia with S wave and T inversion. Labels stay the same.
3. Rebuild the emergency ECG guide; no other strips change.

## Checks
- Rebuild runs clean; both strips appear with correct labels in the browser.
- Tests and build pass.

## Technical details
- Edit `scripts/build-emergency-ecg-tracings.py` (append to STRIPS, existing strips untouched) and regenerate its HTML output.
- Edit the `pericarditis` and `pe` cases in `src/components/Ecg.tsx`.
