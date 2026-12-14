# Plan: add your new radiology and clinical pictures

## Replace the old radiology signs posters
- Remove the three current radiology signs posters ("100 Key Radiology Signs Atlas", "Illustrated Radiology Signs Atlas" and "Radiology Signs Illustrated Clinical Atlas") from Radiology and Ultrasound.
- Put the 6 new posters from your zip in their place, in the same position, titled "Radiology Signs – Poster 1" to "Poster 6", each with a short list of the signs it shows (for example "Silhouette, air bronchogram, bat wing, meniscus, Pancoast…").
- Any sheet that showed an old poster automatically shows the new ones instead.

## Where the other pictures go
- Radiology and Ultrasound: "Chest X-Ray – Normal and Common Pathologies", "HRCT Chest – Common Patterns" and "CT Pulmonary Angiography – Pulmonary Embolism".
- Ophthalmology and ENT: "Nystagmus, BPPV Tests and Repositioning Manoeuvres" and "Vertigo and Tinnitus – Causes, Diagnosis and Treatment".
- Mental Health and Telehealth: "Video Telehealth Consultation – Complete Question Guide".
- Two of your uploads (the chest X-ray pictures cx and cx-2) are the same picture, so only one copy is added.

## Same look as the rest
- Each new picture gets the burned-in dark-green GP ATLAS banner with its title, like the others.
- Picture links to sheets are rebuilt, so the chest X-ray, PE, HRCT, vertigo and telehealth pictures appear on matching presentation sheets (up to three per sheet, your hand-placed pictures first).
- No "unverified" labels; the source line reads "owner-supplied teaching pictures".
- Your edit, replace and delete tools work on the new pictures as on all others.

## Check
- Open Radiology and Ultrasound, Ophthalmology and ENT and Mental Health and Telehealth in the browser and confirm the old posters are gone and the new ones show with banners; open the vertigo sheet to confirm the link.

## Technical details
- Upload each file with lovable-assets into src/assets/clinical-plates/<group>/<sha16>.<ext>.asset.json, add rows (sha256, title, group, width, height, url) to public/data/uploaded-clinical-plates.json at the old posters' index, then run scripts/burn-picture-banners.py for the new rows only.
- Delete the three old poster pointers with lovable-assets delete and drop their rows; check plate-links.json and src/lib/presentationPictures.ts for references to their sha256 and swap them for the new posters.
- Re-run scripts/match-plates.mjs and its test.
