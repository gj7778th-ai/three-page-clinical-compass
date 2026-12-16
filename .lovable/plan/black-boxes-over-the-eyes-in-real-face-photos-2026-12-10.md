# Black boxes over the eyes in real face photos

## What changes
1. Every real photo of a person's face in the Atlas (and other chapters with face photos) gets two solid black boxes, one over each eye, so the person cannot be recognised.
2. Drawings, close-ups of skin, scalp, hands and other body parts stay unchanged.
3. Where the eyes themselves are the sign being taught (for example ptosis, squint, jaundiced eyes, proptosis), boxes would hide the sign, so those photos get no boxes. Instead they are listed for you to decide.
4. Original pictures are kept as backups so any box can be undone. No picture is renumbered or moved, and captions stay as they are.
5. Before and after check: open the Atlas and confirm each face photo shows two boxes in the right place.

## Technical details
- Find face photos: the Atlas "Abnormal facies" pictures and face plates, plus a face-detection scan (OpenCV Haar face + eye cascades) over every page picture in public/chat-guides and the exam plates.
- A deterministic script, scripts/add-eye-boxes.py, draws filled black rectangles over the two detected eyes, sized about 1.4× each eye box. Pictures where it can't find two eyes go on a review list instead of being guessed.
- Edited copies are written as new files or new CDN assets, and the page points at them. The originals are kept in drafts/ backups, and the script can be re-run safely.
- Eye-sign exceptions come from caption keywords (ptosis, strabismus, proptosis, exophthalmos, conjunctiv, sclera, pupil, iris, eyelid) and go to the review list.
- Test: every listed face photo either has its boxed copy or is on the review list. Image count unchanged.
