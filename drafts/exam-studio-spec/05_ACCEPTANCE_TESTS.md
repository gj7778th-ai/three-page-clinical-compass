# Acceptance tests and review checklist

## Software and data
- [ ] Existing branch, routes, subscription/permission logic, guides, data and tests preserved; additive migration documented.
- [ ] Every item validates against versioned authoring contract and project adapter; stable unique IDs, actual mapped GP Atlas files, no fabricated sources.
- [ ] MCQ exactly one correct key; options unique and every rationale present; lead-in matches all options.
- [ ] EMQ shared option list; each independent stem has one valid key; reuse rule enforced; count sets and stems separately.
- [ ] KFP fixed count equals number of correct IDs; current RACGP format multiple-selection; no invented weights or penalty; count rule tested for under/exact/over-selection according to approved profile.
- [ ] MSQ correct keys unique, >1 correct; fixed/all rules explicit. SAQ distinct points and marks sum; VSAQ accepted equivalents precise; numerical units checked.
- [ ] Clinical task IDs, questions, rubric IDs, reveal stages, alternatives and critical-error triggers cross-reference valid entries. No answer leakage or undeclared stage transitions.
- [ ] CCE clinical encounter vs case discussion distinct; full mock verified mix (existing profile 5+4), no duplicate IDs. OSCE actual performance vs verbalisation policy explicit.
- [ ] StAMPS core uses verified three-question evolving structure; rural resource constraints affect key and follow-up. CBD is distinct retrospective mode with fictional longitudinal record and reflection; no real identifying details. SCA vs historical CSA distinguished.
- [ ] Candidate projection excludes keys, actor-only facts, rubrics and references that reveal answer in protected mock; secure delivery tested at network/data-access level. Local study bundles labelled inspectable. Auth/subscription not bypassed.
- [ ] Study mode hints and post-answer rationale; mock mode controlled progression and no unauthorised hints; timers and interruption policies tested; keyboard and mobile access.
- [ ] Generation/scoring flags remain disabled until explicit approvals; no runtime model or paid API, no external AI keys in bundle. Deterministic bank assembly tested only with approved content.
- [ ] Build, lint, tests, migration and import tested in feature branch; report actual results and blockers, no unverified success claims.

## Clinical and editorial review
- [ ] Official blueprint retrieved, date/edition and relevant section recorded for intended sitting; no guessed counts, timings, rubrics or pass scores.
- [ ] Actual clinical source sheets and country-specific guideline content inspected; sources current, accessible and accurate. Commercial tips clearly supplementary.
- [ ] Original content; no copied or recalled official item bank. Image rights/credit and de-identification confirmed.
- [ ] Clinical stem coherent, sufficient data, realistic units/trends, no unintended clues or duplicate/contradictory options; difficulty appropriate to candidate scope.
- [ ] Independent clinician checks answer and every distractor, ambiguity, meaningful alternative responses, medication risks and emergency priorities.
- [ ] Task-level rubrics observable, no double counting, irrelevant domains N/A; critical flags clinically material and not represented as official automatic failures.
- [ ] Safety-net and continuity appropriate to task and urgency; prevention relevant, not mandatory in emergency resuscitation. Cultural safety and social circumstances individualised.
- [ ] CBD review confirms distinction between actual notes for real examination and fictional practice; no fabricated submission material, no re-writing real notes.
- [ ] Approved by identified reviewer with date/version; reject or retain draft on failure. Only reviewed content eligible for release after explicit approval.

## Reporting
Provide file diff, actual item counts by format/subtype/specialty/difficulty/review status, duplicates and gaps, actual tests with results, unverified rules, remaining blockers, and no-runtime-AI audit. Never report target counts as completed. No automatic main merge or production deployment.
