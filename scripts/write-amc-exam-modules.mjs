// DEVELOPMENT ONLY (owner 12 Dec 2026): AMC Clinical examination-station topics missing from the exam sheets.
// Topic list from the owner's AMC station-list upload (56 examination stations); own words. Usage: bun scripts/write-amc-exam-modules.mjs
import { existsSync, writeFileSync } from 'node:fs';
import { generateResponse } from '@lovable.dev/ai-gateway';
const DIR = 'drafts/chat-extracts/exam-modules/amc';
export const AMC = {
  'vertigo-nystagmus': ['Vertigo and Nystagmus Examination', 'types of nystagmus (peripheral horizontal-torsional unidirectional, central vertical/direction-changing/gaze-evoked, pendular, congenital, positional), observing in primary and eccentric gaze, Frenzel/fixation removal, HINTS plus (head impulse, nystagmus, test of skew, hearing), Dix-Hallpike, supine roll test, Epley and Semont, BPPV vs vestibular neuritis vs labyrinthitis vs Meniere vs vestibular migraine vs posterior circulation stroke, Romberg, Unterberger, gait, cerebellar signs, orthostatic BP'],
  cerebellar: ['Cerebellar Examination', 'DANISH (dysdiadochokinesia, ataxia, nystagmus, intention tremor, slurred speech, hypotonia/heel-shin), finger-nose, rebound, tandem gait, Romberg, midline vs hemispheric signs, causes (alcohol, stroke, MS, drugs such as phenytoin and lithium, tumour, paraneoplastic)'],
  'cognitive-falls': ['Cognitive, Mobility and Falls Assessment', 'delirium (4AT, CAM), cognitive screens (MMSE, MoCA, RUDAS, KICA for Aboriginal patients), timed up and go, sit-to-stand, gait and balance, orthostatic BP, vision, feet and footwear, medicines review, home hazards'],
  'facial-nerve': ['Facial Nerve Examination', 'forehead sparing (UMN vs LMN), eye closure, Bell phenomenon, smile and cheek puff, taste, hyperacusis, ear and parotid inspection for Ramsay Hunt and tumour, House-Brackmann grading, eye protection'],
  'cranial-nerves-focused': ['Focused Cranial Nerve Stations', 'visual acuity, visual fields, pupils (RAPD, Horner syndrome, third nerve), fundoscopy, eye movements and diplopia (III, IV, VI palsies), trigeminal sensory and motor and corneal reflex, hypoglossal and bulbar vs pseudobulbar palsy, gag and palate, accessory nerve'],
  'upper-limb-nerves': ['Median, Ulnar, Radial and Peroneal Nerve Palsies', 'wrist drop, claw hand, Froment sign, card test, thenar and hypothenar wasting, sensory maps, foot drop and common peroneal nerve vs L5 radiculopathy, sites of compression'],
  tmj: ['Temporomandibular Joint Examination', 'inspection, mouth opening in finger breadths, deviation, clicking and crepitus, muscle palpation (masseter, temporalis), dental occlusion, red flags (giant cell arteritis jaw claudication, tumour, infection)'],
  gcs: ['Glasgow Coma Scale and Conscious State Assessment', 'eye, verbal, motor scoring, paediatric GCS, AVPU, pupils, lateralising signs, neurological observations chart, when to escalate and protect the airway'],
  dehydration: ['Assessment of Dehydration (Children and Adults)', 'weight loss estimate, capillary refill, mucous membranes, skin turgor, fontanelle, eyes, tears, urine output, heart rate, BP and postural change, mental state, mild/moderate/severe categories and fluid plans'],
  'skin-lesion': ['Examination of a Skin Lesion', 'whole-skin check, ABCDE of melanoma, EFG for nodular melanoma, dermoscopy basics, ugly duckling sign, BCC and SCC features, regional nodes, describing site, size, morphology and colour'],
  'post-surgical-abdomen': ['Abdomen After Surgery: Scars, Stomas and Complications', 'naming scars, colostomy vs ileostomy vs urostomy, stoma health, parastomal hernia, wound infection and dehiscence, ileus, collection, drain review'],
  'cardiac-devices-orthostatic': ['Cardiac Devices, Orthostatic BP and Peak Flow', 'recognising pacemaker and ICD generator sites, device checks, orthostatic BP technique and interpretation, peak expiratory flow technique and predicted values, inhaler technique'],
  'hand-wrist': ['Hand and Wrist Examination', 'look/feel/move, rheumatoid vs osteoarthritis vs psoriatic patterns (pitted nails, dactylitis), carpal tunnel (Tinel, Phalen, Durkan, thenar wasting), de Quervain (Finkelstein), trigger finger, Dupuytren, function (grip, key pinch, opening jars), median/ulnar/radial nerve tests'],
  elbow: ['Elbow Examination', 'olecranon bursitis vs septic bursitis vs gout, lateral and medial epicondylitis (Cozen, Mill, golfer test), carrying angle, effusion, ulnar nerve at the elbow'],
  'tremor-parkinsonism': ['Tremor and Parkinsonism Examination', 'rest vs postural vs intention tremor, bradykinesia (finger tapping), rigidity (cogwheel, lead pipe, activation), gait and postural instability (pull test), facial masking, micrographia, essential tremor vs Parkinson disease vs drug-induced vs cerebellar, red flags for atypical parkinsonism'],
  'hearing-vestibular': ['Hearing and Vestibular Examination', 'otoscopy, whispered voice, Rinne and Weber with 512 Hz fork, sudden sensorineural hearing loss urgency, nystagmus, HINTS (head impulse, nystagmus, test of skew) for continuous vertigo, Dix-Hallpike and Epley, Romberg, Unterberger, cerebellar signs and stroke red flags'],
  'proximal-myopathy': ['Neuromuscular Examination: Proximal Weakness', 'sit-to-stand, squat, arm abduction, power grading, reflexes, fasciculation, fatigability (myasthenia), skin signs of dermatomyositis, endocrine and statin causes, UMN vs LMN vs muscle vs neuromuscular junction'],
  'chronic-liver': ['Chronic Liver Disease Examination', 'jaundice, scratch marks, stigmata (palmar erythema, spider naevi, leuconychia, clubbing, Dupuytren, gynaecomastia, asterixis), hepatomegaly, splenomegaly, ascites (shifting dullness, fluid thrill), caput medusae, encephalopathy, causes and decompensation red flags'],
  'diabetes-review': ['Annual Diabetes Cycle-of-Care Examination', 'BP, BMI, waist, injection sites, feet (monofilament, vibration, pulses, skin), eyes (acuity, fundoscopy referral), cardiovascular, neuropathy including autonomic, urine ACR and eGFR, metabolic syndrome features'],
  'paediatric-limp': ['Limping Child Examination', 'gait observation, hip (Trendelenburg, rotation), transient synovitis vs septic arthritis (Kocher criteria), Perthes, SUFE, DDH (Barlow, Ortolani, Galeazzi, limited abduction in infants), NAI and malignancy red flags'],
  'growth-short-stature': ['Growth and Short Stature Examination', 'accurate height and weight, centile charts, mid-parental height, arm span, proportions, dysmorphic features (Turner), puberty staging, thyroid, signs of chronic disease and neglect, growth velocity'],
  'chest-trauma': ['Chest Trauma Examination', 'primary survey context, inspection for flail segment and bruising, tracheal position, chest expansion, percussion and auscultation for pneumothorax and haemothorax, rib and sternal tenderness, surgical emphysema, life-threatening injuries'],
};
const RULES = `You write an examination sheet for exam candidates (AMC Clinical, RACGP CCE, ACRRM) and Australian GPs. Own words; no book, website or author names; no references section. Markdown only. Start with "# <title>". Use these level-2 headings exactly, in order:
## Introduction and preparation
## Inspection
## Palpation
## Special tests
## Completing the examination
## Findings and what they mean
## Red flags and referral
## OSCE marking checklist
## Common examiner prompts
## Exam tips
Short dot points, bold key signs. "Findings and what they mean" is a table (Finding | Suggests). "OSCE marking checklist" is a table # | Item | Done / Partly / Not done with 15-25 rows in exam order (consent, chaperone where appropriate, hand hygiene, exposure ... summary to examiner), must-pass items marked **(must-pass)**. "Common examiner prompts": 6-10 numbered items, bold question then " — " and a 1-3 line model answer. Generic medicine names only. 900-1500 words.`;
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';
const ok = (t) => ['## Inspection', '## OSCE marking checklist', '## Common examiner prompts', '## Exam tips'].every((h) => t.includes(h)) && (t.match(/^\|\s*\d+\s*\|/gm) || []).length >= 15;
await Promise.all(Object.entries(AMC).map(async ([slug, [title, scope]]) => {
  const f = `${DIR}/${slug}.md`; if (existsSync(f)) return;
  let t = '';
  for (let i = 0; i < 3 && !ok(t); i++) t = textOf(await generateResponse({ model: 'openai/gpt-6.1-terra', instructions: RULES, input: [{ role: 'user', content: `Sheet: ${title}. Cover: ${scope}.` }] })).trim();
  if (!ok(t)) return console.log('FAIL', slug);
  writeFileSync(f, t + '\n', { flag: 'wx' }); console.log('ok', slug, t.split(/\s+/).length);
}));
