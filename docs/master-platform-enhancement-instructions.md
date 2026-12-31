# GP ATLAS — MASTER PLATFORM ENHANCEMENT AND DEVELOPMENT INSTRUCTIONS

## PROJECT OBJECTIVE

Upgrade the existing GP Atlas application into a comprehensive international General Practice, Family Medicine and Postgraduate Medical Education platform.

The platform must combine:

1. A comprehensive clinical reference atlas.
2. An interactive postgraduate examination preparation system.
3. An illustrated clinical procedures and diagnostic atlas.
4. An intelligent clinical learning academy.
5. An international evidence-based clinical guideline library.

This is an enhancement of the EXISTING GP ATLAS APPLICATION, not a new application or a replacement project.

## CRITICAL INSTRUCTIONS — READ BEFORE MAKING CHANGES

1. Inspect the existing GitHub repository, application structure, database, routes, components, authentication, content models and design system.
2. Identify all existing modules and functionality before changing anything.
3. Preserve all existing clinical content, presentation records, examination questions, images, illustrations and user data.
4. Do not delete, overwrite, rename or duplicate existing content.
5. Do not replace completed clinical presentations with generic templates.
6. Preserve the existing P1 Chest Pain presentation as the reference model for the Part 1 presentation structure.
7. Preserve the established 19+ step clinical presentation framework and its subdivisions.
8. Preserve the existing Exam Studio specifications, including MCQ, KFP, EMQ, CCE, OSCE and SAMP.
9. Do not change the GitHub repository or its ownership.
10. Use the existing technology stack wherever possible.
11. Do not introduce unnecessary dependencies or expensive services.
12. Work incrementally, with database migrations and backups where required.
13. Never use dummy content to represent completed clinical material.
14. Do not claim a feature is implemented until it works.
15. Do not publish unfinished or unverified clinical material as authoritative guidance.

Before implementation, produce an audit of the existing application and a proposed change plan.

---

# PART A — GP ATLAS MASTER NAVIGATION

Create a professional, modern, responsive medical education interface.

The principal navigation should contain:

1. Clinical Presentations
2. Clinical Specialities and Conditions
3. Clinical Guidelines
4. Investigations and Interpretation
5. Clinical Procedures Atlas
6. Exam Studio
7. Clinical Skills and Consultation
8. Mental Health and Wellbeing
9. Exercise, Diet and Lifestyle Medicine
10. Professional Practice and Medico-Legal
11. Rural and Remote Medicine
12. Clinical Genetics
13. Evidence-Based Medicine and Statistics
14. Learning Academy
15. My Learning Dashboard

Create a global search function covering all modules.

Users should be able to search by:
- Symptoms
- Clinical presentations
- Diagnoses
- Clinical signs
- Investigations
- Procedures
- Medications
- Specialities
- Examination questions
- Guidelines
- Clinical terminology

Search results should display relevant cross-links between modules.

# PART B — CLINICAL PRESENTATION LIBRARY

Maintain and complete the existing Part 1 presentation library.

Use the existing P1 Chest Pain structure as the mandatory reference.

Preserve the complete existing 19+ step structure, including subsections, arrows, symbols, colour coding and adaptive clinical reasoning.

Each presentation should retain its appropriate:
- Presenting complaint
- Emergency assessment
- ABCDE assessment where indicated
- Focused history
- Discriminating questions
- Relevant past medical and medication history
- Examination
- Differential diagnosis
- Investigations
- Interpretation
- Initial management
- Definitive management
- Referral and escalation
- Follow-up
- Safety-netting
- Patient education
- Special populations
- Clinical pearls
- Examination relevance

Make the content searchable, readable and cross-linked.

Do not simplify or truncate the existing clinical presentation structure.

# PART C — CLINICAL SPECIALITY ATLAS

Create a comprehensive speciality-based reference library.

Include:
- Cardiology
- Respiratory medicine
- Gastroenterology
- Hepatology
- Endocrinology
- Diabetes
- Renal medicine
- Neurology
- Psychiatry
- Dermatology
- Rheumatology
- Musculoskeletal medicine
- Orthopaedics
- General surgery
- Emergency medicine
- Obstetrics and gynaecology
- Paediatrics
- Geriatrics
- Haematology
- Oncology
- Infectious diseases
- Sexual health
- Urology
- Ophthalmology
- ENT
- Oral medicine
- Palliative care
- Pain medicine
- Sports medicine
- Occupational medicine
- Sleep medicine
- Rehabilitation medicine
- Genetics
- Travel and tropical medicine
- Toxicology

Include common, uncommon and important diagnoses.

# PART D — INVESTIGATION AND INTERPRETATION ATLAS

Build separate searchable sections for:

1. ECG interpretation.
2. Chest radiology.
3. Musculoskeletal radiology.
4. CT and MRI interpretation.
5. Ultrasound.
6. Blood investigations.
7. Urine investigations.
8. Microbiology.
9. Histopathology and cytology.
10. Spirometry and respiratory function.
11. Audiometry.
12. Ophthalmic investigations.
13. Dermatological investigations.

Include normal findings, abnormal findings, differential diagnoses, clinical significance and limitations.

Where appropriate, include comparison images, labelled educational diagrams and clinical examples.

# PART E — ILLUSTRATED PROCEDURES ATLAS

Expand the existing Part 4 procedures section.

Every procedure should have a consistent format:

- Indications
- Contraindications
- Consent
- Anatomy and landmarks
- Equipment
- Preparation
- Anaesthesia
- Step-by-step technique
- Aftercare
- Complications
- Documentation
- Referral and escalation
- Illustrations and procedural posters

Include local anaesthesia techniques, wound management, suturing, injections, joint procedures, skin procedures, ENT procedures, emergency procedures and other common primary-care interventions.

Include field blocks, digital blocks, Bier's blocks and haematoma blocks with appropriate anatomical illustrations.

Do not invent procedural safety details. Use reputable references and flag material requiring local credentialling or supervised training.

# PART F — EXAM STUDIO

Retain the existing Exam Studio and improve its presentation and functionality.

Support:

- RACGP AKT
- RACGP KFP
- RACGP CCE
- AMC MCQ
- AMC Clinical
- ACRRM
- CCFP
- PLAB
- USMLE
- MRCP
- SAMP
- OSCE

Each examination must have its own dedicated environment.

Provide:
- Timed and untimed practice.
- Topic-based question banks.
- Randomised mixed examinations.
- Full mock examinations.
- Worked explanations.
- Model answers.
- Examiner marking criteria.
- Candidate marking sheets.
- Critical error identification.
- Performance analytics.
- Weak-topic identification.
- Revision recommendations.

Preserve the specific SAMP structure already supplied in the project: scenario-based questions with multiple selected-answer and written/listed-answer formats.

# PART G — CLINICAL REASONING AND EVIDENCE-BASED MEDICINE

Create dedicated chapters covering:

- Clinical reasoning.
- Differential diagnosis.
- Bayesian reasoning.
- Pre-test and post-test probability.
- Sensitivity and specificity.
- Positive and negative predictive values.
- Likelihood ratios.
- Confidence intervals.
- Absolute and relative risk.
- Odds ratios.
- Hazard ratios.
- NNT and NNH.
- Study designs.
- Bias and confounding.
- Systematic reviews.
- Meta-analysis.
- Critical appraisal.
- Diagnostic errors.
- Cognitive biases.
- Investigation stewardship.

Include diagrams, worked calculations, examples and examination questions.

# PART H — PRESCRIBING AND MEDICATION SAFETY

Create a comprehensive medication safety library covering:

- Prescribing in pregnancy and breastfeeding.
- Renal and hepatic impairment.
- Polypharmacy.
- Deprescribing.
- Anticoagulants.
- Antiplatelets.
- Antibiotic stewardship.
- Opioid prescribing.
- Psychotropic medications.
- Drug interactions.
- Drug allergies.
- Adverse drug reactions.
- Therapeutic monitoring.
- Prescribing in children and older people.

Include country-specific prescribing differences.

# PART I — INTERNATIONAL CLINICAL GUIDELINES

Support Australia, United Kingdom, Canada and other international jurisdictions.

Allow users to select their preferred country.

Display:
- Country-specific recommendations.
- Guideline source.
- Publication or review date.
- Last verification date.
- Important differences between countries.
- Relevant referral pathways.
- Screening recommendations.
- Prescribing differences.

Prioritise authoritative organisations and current national guidance.

Never present a recommendation from one country as universally applicable.

# PART J — LEARNING ACADEMY

Introduce interactive learning features:

1. Progressive clinical case simulations.
2. Simulated patients.
3. AI examiner functionality.
4. Clinical consultation practice.
5. Clinical decision-making exercises.
6. Flashcards.
7. Spaced repetition.
8. Topic-based quizzes.
9. Personal learning plans.
10. Progress dashboards.
11. Weakness analysis.
12. Downloadable study materials.

The AI examiner should provide structured feedback on clinical reasoning, communication, safety and completeness.

Clearly distinguish educational simulations from real clinical decision support.

# PART K — USER DASHBOARD

Create a personalised dashboard containing:

- Recently viewed topics.
- Bookmarked presentations.
- Completed chapters.
- Examination performance.
- Weak topics.
- Revision schedule.
- Mock examination results.
- Learning progress.
- Downloaded resources.
- Personal notes.

# PART L — VISUAL DESIGN

Use MedicoKeys as a design reference for:
- Clear product organisation.
- Colour-coded categories.
- Searchable contents.
- Expandable chapter listings.
- Sample content previews.
- Rapid-review summaries.
- Professional book-style layouts.
- Clean page hierarchy.

Do not copy MedicoKeys branding, copyrighted content, illustrations or exact page designs.

Create an original GP Atlas visual identity.

Design requirements:

- Professional medical publishing appearance.
- Clean typography.
- Excellent readability.
- Consistent spacing.
- Restrained colours.
- Responsive desktop, tablet and mobile layouts.
- Accessible contrast.
- Minimal visual clutter.
- Clear headings and subheadings.
- Consistent iconography.
- Well-designed clinical tables.
- Visually distinct emergency warnings.
- High-quality illustrations.

Use a consistent colour system:
- Blue: clinical reasoning and assessment.
- Green: management and safe actions.
- Red: emergencies and critical warnings.
- Gold: examination pearls.
- Purple: investigations and interpretation.
- Grey: background information.

Do not use excessive cards, gradients, decorative borders or oversized headings.

Clinical content should remain the priority.

# PART M — CONTENT CROSS-LINKING

Build a common topic identification system.

For example, atrial fibrillation should link to:

- Clinical presentations.
- Cardiology.
- ECG interpretation.
- Investigations.
- Anticoagulation.
- Medication safety.
- Clinical guidelines.
- Relevant examination questions.
- Clinical procedures where applicable.

Avoid duplicate content by referencing shared clinical records.

# PART N — TECHNICAL REQUIREMENTS

Inspect and improve the existing architecture to support:

- Reusable components.
- Structured clinical content.
- Search indexing.
- Topic relationships.
- User permissions.
- Version-controlled content.
- Database backups.
- Responsive design.
- Secure authentication.
- Efficient loading.
- Accessibility.
- Reliable PDF export.
- Appropriate offline access.

Keep clinical content separate from examination questions while linking them through shared topic identifiers.

Maintain a scalable multilingual architecture for future languages.

# PART O — IMPLEMENTATION AND TESTING

Do not attempt a wholesale rebuild.

Work in controlled phases:

PHASE 1: Audit the existing application, content and technical architecture.

PHASE 2: Implement master navigation, design system and global search.

PHASE 3: Improve existing clinical presentation and speciality navigation.

PHASE 4: Improve investigation and procedures libraries.

PHASE 5: Upgrade Exam Studio.

PHASE 6: Add EBM, statistics and prescribing resources.

PHASE 7: Add international guidelines.

PHASE 8: Add Learning Academy and dashboards.

PHASE 9: Test all routes, search, links, permissions, responsive layouts and existing functionality.

After each phase:
- Report exactly what changed.
- Identify files and database tables modified.
- Report any incomplete features.
- Verify existing content has been preserved.
- Provide screenshots of major changes.
- Do not proceed to destructive operations without approval.

FINAL OBJECTIVE

Deliver a polished, comprehensive, internationally relevant GP Atlas that serves as a clinical reference, practical medical atlas, examination preparation system and postgraduate learning platform.

Preserve the existing project and improve it systematically. Quality, clinical completeness, readability and reliability are more important than superficial feature counts.