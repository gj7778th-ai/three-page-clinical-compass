# Record format for Part 5 specialty monographs (scripts/specialty-conditions/*.txt)

One record per condition. First line is the header exactly as given (`## new | Title | Subcategory` or `## <existing number>`).
Then one line per field, `KEY: value`. List fields separate entries with ` ; ` (space semicolon space). Never use a semicolon
inside an entry. No blank lines inside a record; one blank line between records. Plain text only, no markdown.

Fields (all required unless marked optional):
SYN: every other name, eponym and common abbreviation of the condition (optional only when none exist)
DEF: definition, one or two full sentences (at least 80 characters)
EPI: epidemiology in Australia where known: who, how common, age and sex pattern, setting. Do not invent figures; say "uncommon", "common in ..." when no figure is certain.
RISK: at least 4 risk factors
CAUSE: at least 2 causes or mechanisms of injury or exposure (not a copy of RISK)
CLASS: optional, repeatable. `Name of classification: item ; item ; item` (grades, types or stages)
PATH: pathophysiology or relevant anatomy, one to three sentences
FEAT: at least 5 cardinal clinical features
RED: at least 2 red flags with what each means
OPEN: repeatable, at least 3. `What the patient says => what to ask next => what a yes points to` (adaptive opening questions)
HX: at least 6 discriminating history questions, each naming what it helps separate or which risk it uncovers
EX: at least 4. `Examination technique: positive finding and what it means` (always a colon)
IX: at least 3. `Named test => likely result and how it changes the plan`. Each test separately. Say when no test is needed.
DDX: at least 6 differentials covering common, uncommon, rare, masquerade and not-to-miss causes. `Diagnosis — distinguishing clue`
GP: at least 4 steps of immediate and first-line management in Australian general practice, in order
HOSP: hospital or specialist treatment
NONDRUG: non-drug measures
HOME: home care and self-care
DRUG: repeatable; list EVERY medicine class used for the condition (generic names only, no brand names except vaccines).
  `Medicine and indication | V | adverse effects | contraindications and cautions (include pregnancy, children, kidney or liver disease when relevant) | interactions | monitoring`
  The dose cell is always the single letter V (doses are added only after checking against Therapeutic Guidelines or the Australian Medicines Handbook).
  Omit DRUG lines entirely only when no medicine has a role.
PREV: prevention
SCREEN: screening, case finding or opportunistic checks relevant to the condition (who, with what)
CARE: chronic disease or team care planning, recall, work or sport return planning, fitness-to-drive or fitness-for-duty where relevant
IMM: immunisation relevant to the condition (optional; omit when none)
POP: population health: notifiable status, reporting duties, registries, at-risk groups including Aboriginal and Torres Strait Islander peoples, rural and remote, occupational or environmental exposure control
COMP: at least 2 complications
REF: at least 2 referral thresholds stating urgency (emergency, same day, routine) and to whom
FU: at least 2 follow-up points with intervals where a sensible interval exists
SAFE: safety-net advice: what should bring the patient back or to emergency
EDU: at least 3 patient education points
CLOSE: optional closing questions to end the consultation (ideas, concerns, expectations, check understanding)
SCRIPT: a short plain-language explanation spoken to the patient (at least 40 characters), specific to this condition
SRC: at least 2 source keys from the source list supplied, chosen because they really cover this topic. Never a URL, never a source not on the list.
X: optional cross-links: `C<number>` for a related monograph or `EMG-<number>` for an emergency sheet, only from the lists supplied
Q: repeatable, exactly 2 per record. `Stem | correct answer | wrong | wrong | wrong | wrong | explanation`
  Stem: 45 to 90 words, an original clinical case with a named patient (first name), age, setting, findings, ending in one question.
  Rotate the task: diagnosis, next investigation, immediate management, long-term management or advice. The title must not appear in the stem.
  Five options of similar length and type, all plausible; the explanation says why the answer is right and why the nearest distractor is wrong.

Rules
- Australian practice and spelling. Write for a general practitioner. Full words rather than abbreviations (write the full term, abbreviation in SYN only).
- No numbers followed by mg, mcg, micrograms, g/kg, mL, units or IU anywhere (the checker rejects them). Describe treatment by medicine name and route only.
- Every statement must be standard, well-established clinical knowledge. When unsure, leave it out. Do not cite guidelines by name in the text; sources go only in SRC.
- Nothing generic: every entry must be specific to this condition. Do not repeat the same sentence in two fields.
- Emergencies: GP starts with calling 000 or urgent transfer when appropriate. Administrative, behavioural and non-injury topics do not get ABCDE.
- For occupational topics include work-relatedness history (latency, co-workers affected, improvement away from work), monitoring and the hierarchy of controls.
