# Build all guides and algorithms

17 guide pages already exist at /guide, recovered from chat. Most are outlines. The 200-pathway collection exists only as a catalogue page. This plan turns them into full guides and builds every algorithm.

## 1. Expand the existing guides into full guides
Each guide gets the same layout: overview, step-by-step algorithm, tables of all medicines (generic names, doses for adults, children and pregnancy, monitoring, interactions, PBS notes), red flags, safety-netting and references (RACGP, TG, AMH, Immunisation Handbook, NICE, CFPC, WHO and others).
- Prescribing safety: drugs to avoid in pregnancy and children, timing with food, drug pairs to separate, serious reactions, herb and supplement interactions, ototoxic, nephrotoxic, eye-toxic and neurotoxic drugs
- Vaccine safety: contraindications, live and inactivated spacing rules
- Biologics, antivirals, immune-suppressing drugs, allergy immunotherapy
- Weight-loss medicines, smoking and vaping cessation
- Hormone therapy for women and men; choosing contraception
- Psychiatric assessment algorithm (anxiety, panic, depression, OCD, bipolar, social anxiety, psychosis, personality disorders, anhedonia, seasonal affective disorder)
- CBT and FPS manual, organised by symptom and step, with tasks, exercises and homework
- Psychotropics, benzodiazepine deprescribing, adult ADHD
- Addiction: opioids, alcohol, stimulants, inhalants
- Type 1 and type 2 diabetes management; hypertension management
- Cardiovascular examination guide

## 2. Build all 200 clinical pathways
- 12 systems, about 17 pathways each. Includes the ones discussed in chat: dynamic auscultation, JVP, cranial nerves and ptosis, red eye, HINTS and vertigo, monoarthritis, chest pain, paediatric limp.
- Each pathway is a step-by-step decision chart: entry signs, branch questions, examination, investigations, actions and urgency, with links to the matching P# and C# sheets.
- A new /pathways page lists them by system with search. Each pathway has its own page.

## 3. Labels, protection and navigation
- Every new page is marked "AI-drafted, unreviewed". Copy, print and save stay blocked.
- Links from Book, home and the guide list. Guides with no content yet appear greyed out.

## Technical details
- Written at development time by a new script, scripts/generate-guides.mjs, using openai/gpt-6.1-terra. Output: static HTML in public/chat-guides/ and public/pathways/<slug>.html. A list file, src/lib/pathways.ts, holds the pathways. The published app makes no AI calls.
- A check step blocks pages that are missing sections, contain brand names (vaccines excepted) or have no references. Pages are written to new files and existing ones are never overwritten without a backup.
- Runs in background batches of 10. The presentation, MCQ, CCE and OSCE writers keep running alongside.
- Browser check of one guide and one pathway per system.
