Clinical examination simulator

Implementation brief for Lovable • GP Atlas Exam Studio • 2 December 2026

1. Build directive

Extend the existing application and GitHub codebase. Audit current routes, database, question schema and scoring first. Preserve existing content, subscriptions and user history; use additive migrations and a review branch. Do not replace the application or deploy unreviewed changes.

Create seven selectable profiles below. RACGP CCE contains two distinct station engines; CSA must be explicitly labelled historical, while SCA is the current UK examination. Use shared infrastructure but independent exam-specific blueprints, timers, instructions and rubrics.

GMC PLAB 2 / UK MLA-compliant clinical skills

AMC clinical examination / Australian OSCE

RACGP CCE / clinical encounter and case discussion

ACRRM StAMPS / rural generalist

RCGP CSA / historical practice

RCGP SCA / current UK general practice

MRCGP International / South Asia OSCE (regional profile)

2. Non-negotiable constraints

Use original, medically reviewed scenarios; public college examples are reference material only unless redistribution is licensed. Never represent the product as endorsed or an official exam. All clinical content must use the relevant jurisdiction’s guidelines. No paid AI APIs or LLM calls after launch: scripted interactions, deterministic branching, CRUD and human/self assessment only. Do not claim automated free-text assessment is clinically reliable.

3. Examination profiles: OSCE and CCE

GMC PLAB 2 [1]

16 eight-minute stations; 90 seconds for movement and reading; at least two rest stations. Target UK FY2 entry-level practice. Include simulated patient, telephone, acute care, colleague communication, mannequin and practical tasks. Assess data gathering/technical skills, clinical management and interpersonal skills. Examiners generally do not intervene; do not give coaching prompts in mock mode. Use GMC standard-setting rules only with verified parameters; practice scores are estimates.

AMC clinical [2]

16 assessed stations including two pilots, plus four rest stations; 2 minutes reading and 8 minutes assessment. Current published pass rule: at least 9 of 14 scored stations. Cover medicine, surgery, women’s health, paediatrics and mental health; principal tasks may include history, examination, diagnosis or management. Store key steps, domain ratings and independent global rating (1–7; 4 or higher passes station). Distinguish demonstration from verbal description; mark simulation limitations.

RACGP CCE [3]

Nine cases: five clinical encounters and four case discussions; 5 minutes reading and 15 minutes assessment per case, across two days. Target independent Australian specialist GP practice. Clinical encounter: candidate interacts with role-player, addresses the agenda and specified tasks; examiner observes. Case discussion: examiner asks case-specific questions and can clarify reasoning. Map criteria to RACGP curriculum and case-specific competency anchors. Do not substitute a fixed checklist percentage or minimum stations passed for official standard setting.

Required station material

Every case must contain a candidate brief, role-player or examiner script, task-specific expected actions, clinical data, permitted information release, relevant competency anchors, global assessment where appropriate, safety errors, model answer, explanations and sources. Do not require irrelevant history, examination or prevention merely to fill a template.

4. Examination profiles: StAMPS and UK GP

ACRRM StAMPS [4]

Eight scenarios, three questions each, ten minutes assessment per scenario. Provide a persistent community profile describing staffing, distances, retrieval, local hospital capability, cultural context and specialist availability. Use unfolding information where appropriate. Examiner-led viva; require rationale, practical contingency plans, escalation and safe care in isolation. Current rubric: five independently scored items, each 0–7: management for each of the three questions, problem definition/systematic approach, communication/professionalism. Maximum 35 per case and 280 per circuit. Do not use the older six-item rubric. Reading time is configurable: college preparation guidance says five minutes; platform instructions specify seven minutes reading and three minutes marking. Verify sitting-specific settings.

RCGP CSA — historical [5]

Retain a separately labelled legacy consultation practice profile, historically 13 ten-minute consultations. Use archived CSA guidance to confirm circuit and marking rules before enabling a historical full mock. Assess data gathering, clinical management and interpersonal skills in a simulated face-to-face UK GP setting. Do not describe CSA as the current MRCGP assessment.

RCGP SCA — current [5]

12 simulated consultations, each 12 minutes with 3 minutes reading. Remote consultations with patients, carers or other professionals, video or audio as appropriate. Physical examination performance is not assessed in SCA; provide relevant findings when clinically appropriate. No examiner coaching during consultation. Assess data gathering and diagnosis, clinical management and medical complexity, and relating to others. Clinical management is weighted; verify exact weighting and anchors from current marking guidance before using them. Use UK NHS pathways and NICE/BNF guidance.

5. MRCGP International and clinical content

MRCGP International — South Asia [6]

Use regional configuration, not a universal international OSCE standard. Published South Asia 2022 regulations describe 14 interactive ten-minute stations, 90-second intervals and rest stations. Four domains: communication; data gathering; examination/counselling; management/investigation. Confirm the latest board regulations before activating a full exam circuit. Other accredited regions require independent verification and configuration. Include locally relevant infections, chronic illness, prescribing availability, cultural context, referral pathways and prevention. Do not import UK NHS rules blindly.

Case authoring and clinical quality

Use realistic demographics, chronology, medication lists, allergies, medical and psychosocial history, patient agenda and relevant prior consultations.

Provide pathology tables with units and reference ranges, vital signs, ECG, imaging reports and licensed or original clinical images where relevant. No decorative or misleading investigations.

Include discriminating questions, positive and negative findings, prioritised differentials, investigation justification, treatment with generic medication doses, contraindications and monitoring when relevant.

Include safety netting, follow-up, prevention, family/carers, cultural safety, ethical/legal and practice-system issues when relevant to the task.

Require clinical reviewer sign-off, source URL, jurisdiction, guideline version, review date, media licence and revision history. Do not publish unreviewed clinical cases.

6. Candidate experience

Select authority, region, specialty and practice or mock mode. Reading screen displays only candidate-facing material. Start a separate assessment timer. Present a role-player or examiner interface with relevant data tabs. On completion lock answers, show rubric and model response in practice mode; defer feedback until circuit end in mock mode. Support keyboard navigation, accessible tables and timer accommodations.

7. Data model and interaction engine

Use versioned JSON validated against a schema; adapt to existing code conventions. Separate candidate-visible payload from restricted answer keys on the server. Suggested entities:

exam_profile: id, authority, region, version, status, source_urls, blueprint, station_count, reading_seconds, assessment_seconds, rest_policy, scoring_policy.

station: id, profile_id, type, difficulty, curriculum_tags, gp_atlas_links, candidate_brief, tasks[], clinical_context, resources[], reviewer_status.

role_script: opening, facts[], reveal_conditions[], emotional_cues[], acceptable_question_variants[], fallback_response.

examiner_script: question_sequence[], permitted_probes[], progression_rules[], information_release_rules[].

rubric: domain_id, criteria[], behavioural_anchors[], critical_errors[], acceptable_alternatives[], global_rating_policy, educational_weights.

attempt: user_id, station_version, mode, timestamps, response_events[], prompts_used[], evidence[], assessor_ratings, completion_status.

State machine

Reading → assessment → designated task transitions → completion/timeout → scoring → feedback. Use server-authorised state transitions; never leak hidden results in client payloads. Release history only when an appropriate question is selected; release investigation results only after relevant request or scripted progression. Accept clinically valid alternative routes. Provide explicit “other response” capture for human review rather than guessing meaning from unrecognised free text.

Prompts

Practice mode may offer a subtle conditional cue after a missed essential task; record whether action was independent or prompted. Mock mode uses only prompts permitted by the profile and script. For examiner-led questions, advance according to predefined timing or completion, not a generic mandatory checklist. Never give the answer in a prompt.

8. Scoring, testing and delivery

Store checklist evidence separately from competency/domain scores. Use behaviourally anchored rubrics with human assessor or clearly labelled self-assessment. Structured selections can be automatically scored deterministically. Do not claim an official pass prediction from uncalibrated cases. Keep official-format feedback distinct from strict educational safety mode, in which a designated dangerous action may trigger a simulated fail. Safety flags must be case-specific, clinically justified and reviewed.

Acceptance tests

All seven profiles launch with independent timing, instructions and marking configuration; CCE supports both encounter and discussion.

One complete original reviewed exemplar per profile, plus a second CCE exemplar of the other type; include one emergency, one chronic/complex and one non-clinical case across the set.

StAMPS three-part progression and 0–280 circuit scale tested; AMC pilot stations excluded from scored total.

No answer leakage, no coaching in prohibited modes, timers survive refresh, attempts persist, and no duplicate scoring on retries.

Existing question bank, navigation, access control and GP Atlas links continue to function. Confirm zero paid inference calls at runtime.

Deliver migration scripts, schema, authoring guide, profile source register, test results and change summary in a review branch. Only expand the bank after approval of exemplars.

9. Primary source register

Verify each profile against the latest official guidance before release. URLs below are source entry points; retain dated snapshots or version metadata where permitted.

[1] GMC: https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/plab-2-guide (includes sample OSCE and scoring).

[2] AMC: https://www.amc.org.au/pathways/standard-pathway/amc-assessments/clinical-examination/

[3] RACGP: https://www.racgp.org.au/education/fracgp-exams/fellowship-exams/clinical-competency-exam

[4] ACRRM: https://www.acrrm.org.au/resources/assessment/handbooks-guides and https://www.acrrm.org.au/resources/assessment/assessment-management-system/mcq-and-stamps-instruction

[5] RCGP: https://www.rcgp.org.uk/mrcgp-exams/simulated-consultation-assessment (CSA archived guidance still requires verification).

[6] South Asia Board: https://mrcgpintsouthasia.org/ (2022 rules verified; latest rules must be checked).