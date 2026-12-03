# Contraceptive implant: insertion and removal

## What you'll get
A new sheet in Part 4, in the gynaecology and obstetrics procedures group, next to the IUD sheet. It uses the standard procedure layout: dot points under headings, numbered steps, no author or book names.

- Title: "Etonogestrel contraceptive implant: insertion and removal". The app shows generic names only, so the brand name isn't in the title. Searching "Implanon" will still find the sheet.
- Sections: indications, contraindications, consent and counselling (bleeding pattern, how long it lasts, when it starts working), timing of insertion (day of cycle, after giving birth or an abortion, switching methods), equipment, site marking (inner upper arm, non-dominant side, 8–10 cm above the elbow crease, away from the groove between the muscles), local anaesthetic, step-by-step insertion with the preloaded applicator, checking the implant can be felt, aftercare and dressing, removal steps (pop-out technique), removing an implant that can't be felt (ultrasound and specialist referral), replacing an implant through the same cut, complications, safety-netting, and documentation.
- Pictures: 4 painted, book-style illustrations (no line diagrams):
  1. Marking the site on the inner upper arm
  2. Inserting the applicator just under the skin with the skin tented
  3. Feeling the implant in place under the skin
  4. Removal: pushing the end up and grasping it with forceps through a small cut
- The sheet is labelled "Teaching draft, unreviewed", and the pictures are labelled "Illustration unverified — check before clinical use".

## Technical details
- Add a source sheet to the next batch in drafts/procedure-atlas-src/batches, with a new slug. Existing numbers and slugs stay unchanged.
- Generate the 4 illustrations with the media CLI, upload them as CDN pointers to src/assets/procedure-atlas, and map them in drafts/procedure-atlas-src/posters.json.
- Run scripts/build-procedure-atlas.py, then check the sheet in the browser at /procedures/<slug>.
- Add the sheet to the gynaecology and obstetrics category in src/lib/procedureAtlas.ts if the category's section mapping doesn't pick it up automatically.
