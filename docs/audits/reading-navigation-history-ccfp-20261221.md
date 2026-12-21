# GP Atlas navigation, History chapter and CCFP tab

## Persisted changes
- Shared navigation provides Previous, Next, Back to chapter and Back to Book at the top and bottom of ordered readers. Boundary controls are disabled.
- Presentation, guide, reference, GP Aids, examination, ECG, emergency, condition, procedure, legacy procedure, topic and poster readers use the common controls. Index/standalone/exam pages receive chapter and Book returns without overriding their internal task controls.
- Neighbours use existing catalogue order and current chapter/group; saved Hide records are consulted for presentation, guide, reference, GP Aid, pathway, examination, ECG, condition and procedure readers.
- Book and navigation share reading-group aliases. Imaging/pathology readers return to the merged `chapter-pathology-imaging`; statistics returns to `chapter-evidence-based-medicine`. History direct links resolve to `chapter-history-taking`.
- History Taking `/p/1957` reads as a reference chapter with the new banner, contents and unnumbered sections. No P1 step cards, symptom quote or patient-answer forms. All non-metadata source statements remain, with references still rendered by the existing route. The source JSON and stable display P1745 are unchanged.
- CCFP is a visible practice tab beside the format/CBD/PESCI cards. Selecting it opens the existing SOO bank; SAMP switches inside the same bank. Other format tabs can leave the CCFP view without changing question data or saved progress.

## Validation
- 33 focused tests passed across reading-navigation, presentation-identity, mixed-sheets, content-visibility and ordered-rollout suites.
- Authenticated browser checks passed at 1280×1800 and 390×844: History chapter/next links; clinical, mixed and non-clinical Book returns; guides, statistics and examination readers; GP Aids; ECG, emergency, private procedures and conditions, legacy topics and posters.
- Previous/Next round trips passed for ECG, private procedure, condition and poster readers.
- Correct imaging/pathology/statistics chapter anchors were clicked and their Book sections verified.
- CCFP tab selection and switching to SAMP passed at both sizes; no page errors or horizontal overflow were observed on checked routes.
- Independent review found one chapter-alias mismatch; corrected with the shared Book destination map and regression coverage.
- Latest platform build: OK. No full test suite or exhaustive per-sheet browser pass was run; checks cover representative reader families.

## Preserved / not performed
No clinical source JSON, original exam banks, subscription rules, sign-in rules, storage permissions or pictures changed. Private readers were checked as the signed-in owner; no storage upload or publication was performed. Existing clinical text was not re-authored or clinically revalidated.
