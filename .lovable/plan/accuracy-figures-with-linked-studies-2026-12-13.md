# Accuracy figures with linked studies

## Steps
1. Check each figure against its original study online before adding it. A figure that doesn't match its study is left out.
   - Conjunctival pallor for anaemia: Sheth 1997
   - Murphy's sign for cholecystitis: Trowbridge, JAMA 2003
   - Psoas sign and McBurney's point for appendicitis: Wagner, JAMA 1996
   - Calf difference of 3 cm or more for DVT: Goodacre, Annals of Internal Medicine 2005
   - Straight leg raise and crossed straight leg raise for disc herniation: van der Windt, Cochrane 2010
   - Lachman test for ACL tear: Benjaminse, JOSPT 2006
2. Find the presentation sheets that examine each of these signs: pallor/tiredness, right upper and right lower abdominal pain, leg swelling, back pain with sciatica, and knee injury.
3. Add the checked sensitivity, specificity and likelihood ratios beside the matching examination step, with a link to the study. Each figure is tied to its exact step, never matched by keyword.
4. Open one sheet for each sign in the browser and confirm the figures sit on the right row.

## Technical details
- Write `sn/sp/lr` plus an HTTPS `source` to `examination[]` rows with an explicit `findingIndex`. This is an append-only edit of the JSON at the original indentation.
- Rendering uses the existing DiagnosticAccuracy component.
- Rerun build-citation-flags and the accuracy audit, plus the existing tests.
