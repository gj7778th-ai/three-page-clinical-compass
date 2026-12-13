# Signs: finish the accuracy figures

Continue from the last step: the four examination signs still shown without figures.

## Steps
1. Look up each original study on PubMed and keep only figures the abstract states:
   - Conjunctival pallor for anaemia (Sheth 1997)
   - Murphy's sign for cholecystitis (Trowbridge, JAMA 2003)
   - Psoas sign and McBurney's point tenderness for appendicitis (Wagner, JAMA 1996)
2. Where the named study cannot be found, search for another peer-reviewed source (systematic review or JAMA Rational Clinical Examination). If no source is confirmed, the sign stays without figures.
3. Add the confirmed Sn / Sp / LR, the study link and the patient group to every sheet whose positive findings list that exact sign. Move any older figures that disagree into the hidden store.
4. Check the anaemia/tiredness, right upper quadrant pain and right lower quadrant pain sheets in the browser, then run the tests and the accuracy audit.

## Technical details
- Same script approach as last time over src/data/pres/*.json with the list-type guard; exact sign-pattern matching only, no loose keywords.
- Update roadmap.md and commit.

## Optional ideas
- Afterwards, add the missing teaching plates to the /signs page (erythrasma, exanthems, retinal and gait plates), using only pictures you supply or approve.
