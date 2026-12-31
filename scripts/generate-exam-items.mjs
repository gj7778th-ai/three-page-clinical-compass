// DEVELOPMENT ONLY. Writes missing Exam Studio items with AI (owner approved, 29 Nov 2026), marked
// "AI-drafted, unreviewed", into drafts/ai-generated/exam/; then rebuild with scripts/import-exam-studio.py.
// The published app makes no AI calls. Usage: bun scripts/generate-exam-items.mjs --format mcq --calls 10 --per 20
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync as readDir } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';
import { sameClinicalNumbers } from './exam-repair-rules.ts';

export const MODEL = 'openai/gpt-6.1-terra';
const TARGET = { mcq: Number(process.env.MCQ_TARGET ?? 5000), emq: 5000, kfp: 1500, stamps: 1000, cce: 670, osce: 670 }; // owner 3 Dec 2026: CCE/OSCE 670; MCQ_TARGET for SBA top-ups // emq = sets of 8–10 cases (target counts cases)
const SHAPE = {
  mcq: '{"title","scenario" (AKT-style vignette of 2-4 lines, 35-50 words of symptoms, signs, concerns, ongoing conditions and home/work circumstances, with results allowed only if none on its own gives the diagnosis away (up to 120 only when it includes a lab table, chart or pathology report), like Oxford/Nasir Shah books: age, sex, setting, presenting history, relevant past/medicines/social history, examination with vital signs, and results where useful; ends with a lead-in such as "What is the most appropriate next step in management?", "What is the best next investigation?", "What is the most likely diagnosis?" or "Which is the most appropriate medicine?"),"facts":[dot points holding every vital sign, BMI, measurement, test result and current medicine, with exact numbers; keep these numbers out of the scenario paragraph, which is about 45 words / 4 lines],"question_type","options":[5 short strings, each 1-10 words, realistic and homogeneous, all plausible, relevant distractors a good candidate might pick; never absurd, unrelated or answer-revealing; no source, book or exam named; invented patient names],,"correct_index":0-4,"explanation","answer_explanation_brief","option_by_option_v4":[5 strings, why each is right/wrong]}',
  emq: '{"theme","question_type","lead_in","options":[12-15 strings, all of the question_type kind, 1-6 words each],"vignettes":[8-10 x {"stem","answer_index","answer_text","brief_explanation"}]}',
  kfp: '{"title","scenario","task" ("Select up to N…"),"options":[10-15 strings],"correct_indices":[2-6 ints],"answer_texts":[…],"explanation","option_by_option_v4":[one per option]}',
  stamps: '{"title","scenario" (rural/remote ACRRM StAMPS),"tasks":[4 strings],"examiner_essentials","critical_errors","scoring_guidance"}',
  cce: '{"title","scenario","candidate_instructions","simulated_patient_opening","actor_prompts":[3-5],"model_answer","examiner_checklist" (RACGP domains with marks),"critical_errors":[…],"time_minutes":"15"}',
  osce: '{"title","alignment","scenario","candidate_task","simulated_patient_opening","actor_prompts":[3-5],"examiner_rubric","model_answer_brief","critical_errors","timing":"8–10 minutes"}',
};
const TOPICS = ['cardiology','respiratory','gastroenterology','endocrinology & diabetes','renal & urology','neurology','psychiatry & mental health','paediatrics','neonatology','obstetrics','gynaecology','sexual & reproductive health','men\'s health','older persons & palliative care','musculoskeletal & sports','dermatology','ophthalmology','ENT','infectious diseases & travel','haematology','oncology','emergency & trauma','Aboriginal & Torres Strait Islander health','rural & remote medicine','prescribing & pharmacology','preventive care & screening','ethics, law & professionalism','addiction medicine','occupational medicine','evidence-based medicine & statistics','allergy & immunology','genetics'];
// MCQ lead-in rotation: 30% diagnosis, 30% next step in management, 25% best next investigation, 15% treatment.
export const STEP_ON = [
  { key: 'medicine-then-test', qtype: 'investigation', ask: 'The story states a reasonable first step already taken: a medicine was started or changed (name, dose, when). Ask for the most appropriate next investigation or monitoring step; options are 5 plausible tests/monitoring steps.' },
  { key: 'result-then-management', qtype: 'management', ask: 'The story states a test or imaging already done and its result (in facts[]). Ask "What is the most appropriate next step in management?"; options are 5 plausible management or referral steps.' },
  { key: 'initial-then-further', qtype: 'management', ask: 'The story states initial management already given and how the patient responded. Ask for the most appropriate further management; options are 5 plausible next steps.' },
];
export const MCQ_TYPES = { diagnosis: 'What is the most likely diagnosis? Options are 5 diagnoses from one differential, including masquerades and not-to-be-missed causes; the key turns on a subtle sign, timeline or test pattern; explanation says why each other diagnosis is less likely', management: 'What is the most appropriate next step in management? Options are 5 management steps', investigation: 'What is the best next investigation? Options are 5 investigations', treatment: 'What is the most appropriate medicine or treatment? Options are 5 treatments' };
// EMQ sets ask diagnosis / investigation / management (owner 1 Dec 2026): 40/30/30.
export const EMQ_ROTATION = [...Array(7).fill('diagnosis'), ...Array(5).fill('investigation'), ...Array(5).fill('management'), 'other', 'other', 'other']; // owner: mostly these three, some other domains
const EMQ_OTHER = { treatment: 'For each patient, choose the most appropriate medicine.', 'prescribing safety': 'For each patient, choose the medicine most likely responsible.', cause: 'For each patient, choose the most likely causative organism or cause.', referral: 'For each patient, choose the most appropriate referral.', 'legal/ethical': 'For each scenario, choose the most appropriate legal or ethical action.', prevention: 'For each patient, choose the most appropriate preventive or screening action.' };
const EMQ_LEAD = { diagnosis: 'For each patient, choose the most likely diagnosis.', investigation: 'For each patient, choose the most appropriate next investigation.', management: 'For each patient, choose the most appropriate next management step.' };
export const MCQ_ROTATION = [...Array(6).fill('diagnosis'), ...Array(6).fill('management'), ...Array(5).fill('investigation'), ...Array(3).fill('treatment')];
const LEVEL_MIX = ['Moderate','Moderate','Difficult','Difficult','Very difficult'];
const LEVEL_DESC = { Moderate: 'typical fellowship candidate standard', Difficult: 'subtle discriminators, competing priorities, two-step reasoning', 'Very difficult': 'rare-but-important or atypical presentations, multimorbidity, guideline nuance; only strong candidates answer correctly' };
const GUIDE = readFileSync('scripts/exam-style-guide.md', 'utf8');
const RULES = `Follow this item-writing guide strictly:\n${GUIDE}\n\nYou write original postgraduate family-medicine exam items (RACGP AKT/KFP/CCE, ACRRM StAMPS, OSCE). Base every diagnosis, investigation and treatment on Therapeutic Guidelines, AMH, RACGP guidelines and Red Book, AJGP (Australian Journal of General Practice), American Family Physician, BMJ and BMJ Best Practice, Australian Immunisation Handbook, PBS/MBS, and Australian, UK (NICE, SIGN) and international guidelines. The title must not name the diagnosis or answer (use a neutral title such as 'Breathless 68-year-old man'); the stem never states the diagnosis being tested. Every option must fit the nature of the case and the body site or system in question; never offer a treatment or option from an unrelated condition, organ or site. Generic medicine names only (vaccine brand names allowed). New patient names, original wording; never copy textbook text. EMQ sets must have 8-10 vignettes. KFP: 10-15 options, select up to 5-6 where appropriate. Clinically accurate, one defensible key. Every item also has "citation": {"publisher","title","section","url"} naming the real guideline the key follows (eTG, AMH, RACGP, AJGP, Red Book, Immunisation Handbook, BMJ Best Practice, NICE, AAFP); use the publisher's real public URL and never invent a DOI.
MCQs must be complex and tricky: mostly next step in management, best next investigation, most appropriate treatment or most likely diagnosis; few pure recall items. All 5 options are homogeneous (all investigations, or all management steps, or all diagnoses), similar in length and grammar, and each is plausible to a partly prepared candidate: include correct-but-later steps, right action wrong timing or dose, reasonable alternatives that the vignette's details rule out, and common candidate errors. Never include absurd, unrelated or obviously wrong options, and never let length or wording give away the key. The key depends on a subtle detail in the stem.
KFPs: at least 5-6 line case (70-125 words; longer only when extra results, a report or dot-point facts are appended) that evolves over 2-4 questions (new results or a change in condition before each next-step question); 10-15 options that are all plausible and homogeneous for that question, with near-miss distractors (right test wrong order, reasonable but less urgent actions); scoring penalises over-selection.
StAMPS, CCE and OSCE: the candidate brief and patient opening describe only symptoms, signs, concerns, ongoing conditions, medicines and home/work circumstances; results may appear, but none that on its own gives the diagnosis away; decisive results are given only when the candidate asks or orders them, through prompts. The scenario field alone must be 150-250 words; complex, realistic cases with competing priorities (multimorbidity, a hidden agenda, a safety issue, ethics, rural resource limits or cultural safety) that the candidate must uncover; actor prompts that reveal key facts only when asked; examiner checklists that reward the subtle discriminators and list critical errors a weaker candidate would make; at least one question on next step in management or investigation with several defensible options to weigh.`;
/** Harder-MCQ gate: long stem and options of similar length so the key is not guessable. */
export function plausibleMcq(i) {
  const words = String(i.scenario ?? '').trim().split(/\s+/).length;
  const lens = (i.options ?? []).map((o) => String(o).length);
  const tab = !!i.img || /\|.*\||\breport\b|\bresults?:/i.test(String(i.scenario ?? ''));
  return words >= 1 && words <= (tab || (i.facts ?? []).length ? 120 : 60) && Math.max(...lens) <= 2.5 * Math.max(8, Math.min(...lens)) && Math.max(...lens) <= 90;
}
const words = (t) => String(t ?? "").trim().split(/\s+/).filter(Boolean).length;
const ok = {
  mcq: (i) => i.question_type in MCQ_TYPES && Array.isArray(i.options) && i.options.length >= 5 && Number.isInteger(i.correct_index) && i.correct_index < i.options.length && plausibleMcq(i),
  emq: (i) => Array.isArray(i.options) && i.options.length >= 8 && i.options.every((o) => String(o).split(/\s+/).length <= 6) && typeof i.lead_in === 'string' && i.vignettes?.every?.((v) => { const w = String(v.stem).split(/\s+/).length; return w >= 30 && w <= (/\|.*\||\breport\b|\bresults?:/i.test(String(v.stem)) ? 120 : 50); }) && Array.isArray(i.vignettes) && i.vignettes.length >= 8 && i.vignettes.length <= 10 && i.vignettes.every((v) => Number.isInteger(v.answer_index) && v.answer_index < i.options.length),
  kfp: (i) => words(i.scenario ?? i.case ?? i.stem) >= 70 && words(i.scenario ?? i.case ?? i.stem) <= ((i.facts ?? []).length || /\|.*\||\breport\b/i.test(String(i.scenario ?? '')) ? 200 : 130) && Array.isArray(i.options) && i.options.length >= 10 && Array.isArray(i.correct_indices) && i.correct_indices.length && i.correct_indices.every((n) => Number.isInteger(n) && n < i.options.length),
  stamps: (i) => i.title && words(i.scenario) >= 90 && Array.isArray(i.tasks) && i.tasks.length >= 3 && i.tasks.length <= 5,
  cce: (i) => i.title && words(i.scenario) >= 90 && i.model_answer && Array.isArray(i.critical_errors) && i.critical_errors.length >= 2,
  osce: (i) => i.title && words(i.scenario) >= 80 && i.candidate_task,
};
const arg = (k, d) => { const a = process.argv.indexOf(k); return a > 0 ? process.argv[a + 1] : d; };
const HARD = process.argv.includes('--hard');
const fmt = arg('--format', 'mcq'), calls = Number(arg('--calls', 5)), per = Number(arg('--per', fmt === 'emq' ? 2 : 8));
const RESULTS = /\d\s*(mmol|µmol|umol|mg|g\/L|g\/dL|U\/L|IU|%|x\s?10|×\s?10|mL\/min|ng|pmol|mIU|kPa)|\b(CT|MRI|ECG|X-ray|x-ray|CXR|ultrasound|scan|biopsy|culture|serology|blood tests?|bloods|FBC|LFTs?|eGFR|HbA1c|TSH|CRP|ESR|troponin|INR|urinalysis|dipstick|swab|PCR|spirometry|FEV1)\b[^.]{0,40}\b(shows?|showed|reveals?|revealed|demonstrates?|is|are|was|were|returns?|positive|negative|normal|raised|elevated|low|high)\b/i; // investigation results in a stem give the diagnosis away
const giveaway = (t, ans) => { const a = String(ans ?? '').toLowerCase().split(/\W+/).filter((w) => w.length > 4); return a.length > 0 && new RegExp(`(shows?|showed|confirms?|confirmed|consistent with|diagnostic of|suggestive of|in keeping with)[^.]{0,40}(${a.join('|')})`, 'i').test(t); };
const OUT = resolve('drafts/ai-generated/exam'); mkdirSync(OUT, { recursive: true });
const have = () => { const f = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[fmt]; return (fmt === 'emq' ? f?.cases : f?.count) ?? 0; }; // EMQ target counts cases
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';

// --from-draft <book>: reword questions from drafts/book-extracts/<book>/chunks.json (owner request 29 Nov 2026).
// Keeps only the clinical point; new names, wording, option order; keys checked against Australian guidance.
const fromDraft = arg('--from-draft', null), CAP = Number(arg('--cap', 0)); // --cap: stop once MCQ bank reaches this (owner 30 Nov: 3500 for now)
if (fromDraft) {
  const dir = resolve('drafts/book-extracts', fromDraft);
  const { title, chunks } = JSON.parse(readFileSync(resolve(dir, 'chunks.json'), 'utf8'));
  const doneFile = resolve(dir, 'done.json');
  const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  for (const ch of chunks) {
    if (done.has(ch.id)) continue;
    if (CAP && have() >= CAP) { console.log(JSON.stringify({ stopped: 'mcq cap', cap: CAP })); break; }
    const level = LEVEL_MIX[done.size % 5];
    const prompt = `Below is raw text (pages ${ch.pages.join('-')}) from the book "${title}". It contains exam questions (single best answer and/or extended matching sets), sometimes with answers. For EVERY complete question, write an ORIGINAL reworded item that tests the same clinical point: new patient name, age and setting (Australian general practice or ED where sensible), new wording, options re-ordered, generic medicine names, Australian units. Never copy sentences from the book. If the book's answer conflicts with current Australian guidance (Therapeutic Guidelines, AMH, RACGP), key the guideline answer and say so in the explanation. Single-best-answer questions become MCQs (shape ${SHAPE.mcq}, plus "question_type" one of diagnosis|management|investigation|treatment); MCQ and EMQ stems must be 3-5 lines (45-90 words), the length used in the book; options short (1-10 words) as in the book. Extended-matching sets become EMQs (shape ${SHAPE.emq}), adding cases to reach 8-10. Default level "${level}" unless the item is clearly easier or harder; add "level" field: Moderate|Difficult|Very difficult. Return JSON {"mcq":[...],"emq":[...]}.${ch.kind === 'case' ? ` This text is an evolving clinical case study, not a question list: build from it 2-4 case-based MCQs, one KFP (shape ${SHAPE.kfp}, 45-125 word case, 10-15 short options) and one CCE station (shape ${SHAPE.cce}); return JSON {"mcq":[...],"kfp":[...],"cce":[...]}.` : ''}\n\nRAW TEXT:\n${ch.text.slice(0, 14000)}`;
    let out = { mcq: [], emq: [], kfp: [], cce: [] };
    try {
      const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: prompt }], text: { format: { type: 'json_object' } } });
      const j = JSON.parse(textOf(r));
      for (const f of ['mcq', 'emq', 'kfp', 'cce']) {
        out[f] = (j[f] ?? []).filter(ok[f]).map((i) => {
          const lv = ['Moderate', 'Difficult', 'Very difficult'].includes(i.level) ? i.level : level;
          return { ...i, difficulty: lv === 'Very difficult' ? 'very difficult' : lv === 'Difficult' ? 'difficult' : 'moderate', topic: i.topic ?? 'general practice', source: `Adapted from ${title}`, citation: i.citation && i.citation.title ? i.citation : undefined, review: 'AI-drafted, unreviewed' };
        });
      }
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ chunk: ch.id, error: String(e?.code ?? e?.message) })); continue;
    }
    for (const f of ['mcq', 'emq', 'kfp', 'cce']) if (out[f].length) writeFileSync(resolve(OUT, `${f}-book-${ch.id}-${Date.now()}.json`), JSON.stringify({ [f]: out[f] }), { flag: 'wx' });
    if (out.mcq.length || out.emq.length || out.kfp.length || out.cce.length) execFileSync('python3', ['scripts/import-exam-studio.py', 'drafts/exam-studio-src'], { stdio: 'ignore' });
    done.add(ch.id); writeFileSync(doneFile, JSON.stringify([...done]));
    console.log(JSON.stringify({ chunk: ch.id, mcq: out.mcq.length, emq: out.emq.length }));
  }
  process.exit(0);
}

// --hard: Difficult/Very difficult only (60/40), compound options, stricter gate (owner request 30 Nov 2026).
const COMPOUND = ' Options are compound: each pairs two concrete actions (e.g. a medicine with dose plus an investigation, a procedure plus advice, a referral plus a test), all 5 the same structure and similar length; distractors mix one correct half with one wrong or mistimed half, so only full understanding finds the key. Stem 3-5 lines (60-90 words) with history, examination with vital signs and results; the key turns on a subtle detail. option_by_option_v4 explains all 5 options.';
const hardOk = (i) => ok.mcq(i) && words(i.scenario) >= 55 && i.options.length === 5 && Array.isArray(i.option_by_option_v4) && i.option_by_option_v4.length === 5 && String(i.explanation ?? '').length > 150;

// --upgrade: rewrite existing CCE/OSCE stations into long, complex, multi-task stations (owner request 30 Nov 2026).
const UPGRADE = process.argv.includes('--upgrade');
const origOf = (b) => b.scenario ?? b.stem ?? b.brief ?? b.candidate_task ?? b.title; // same field order as key() in import-exam-studio.py
const UP_SHAPE = '{"title" (neutral, never names the diagnosis),"scenario" (concise candidate brief 80-120 words: age, sex, setting, reason for visit and only key background; leave other details for actor prompts, examination findings and results; includes competing diagnoses, one hidden red flag and a complicating factor such as multimorbidity, interacting medicine, resistant patient or third party),"candidate_tasks":[3-5 strings covering history, focused examination, interpreting results, explaining diagnosis, shared management with medicines and doses, ethics or legal where relevant, safety-netting and follow-up],"simulated_patient_opening","actor_prompts":[one per task, each revealing new information such as a result or new symptom only when asked],"examination_findings" (string given on request),"lab_report" (ONLY when asked for in this request: [5-12 x {"test","result","unit","range" (Australian adult reference range),"flag":"H"|"L"|""}] realistic results the candidate interprets; add a task to interpret it and a checklist item marking that interpretation),"examiner_checklist":[15-25 x {"domain" (RACGP domain),"marks":1-3,"expected_evidence","vital":bool}],"model_answer" (paragraph per task),"critical_errors":[3-6],"time_minutes":"15"}';
const labOk = (l) => l === undefined || (Array.isArray(l) && l.length >= 3 && l.every((r) => r && r.test && r.result !== undefined && r.range !== undefined));
const upOk = (i) => i.title && words(i.scenario) >= 70 && words(i.scenario) <= 130 && labOk(i.lab_report) && Array.isArray(i.candidate_tasks) && i.candidate_tasks.length >= 3 && i.candidate_tasks.length <= 5 && Array.isArray(i.actor_prompts) && i.actor_prompts.length >= 5 && Array.isArray(i.examiner_checklist) && i.examiner_checklist.length >= 15 && words(i.model_answer) >= 150 && Array.isArray(i.critical_errors) && i.critical_errors.length >= 3;
// --trim: shorten already-upgraded CCE/OSCE briefs to 80-120 words, adding a lab report to every third (owner 1 Dec 2026).
if (process.argv.includes('--trim')) {
  const { readdirSync } = await import('node:fs');
  const doneFile = resolve(OUT, `trimmed-${fmt}.json`);
  const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  for (const f of readdirSync(OUT).filter((f) => f.startsWith(`${fmt}-upgrade-`)).sort())
    for (const i of JSON.parse(readFileSync(resolve(OUT, f), 'utf8'))[fmt] ?? []) if (words(i.scenario) > 130 && !done.has(String(i.replaces_scenario))) todo.push(i);
  let k = 0;
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, per); const out = [];
    try {
      const r = await generateResponse({ model: MODEL, instructions: RULES,
        input: [{ role: 'user', content: `For each ${fmt.toUpperCase()} station below, rewrite ONLY the candidate brief to 80-120 words (keep age, sex, setting, reason for visit and key background; drop detail already in actor prompts, findings or results). For stations marked lab:true also write a realistic lab_report [5-12 x {"test","result","unit","range" (Australian adult reference range),"flag":"H"|"L"|""}] consistent with the case, one extra candidate task to interpret it and one checklist item {"domain","marks":2,"expected_evidence","vital":false}. Return JSON {"items":[{"scenario","lab_report"?,"extra_task"?,"extra_check"?}]} in the same order. Stations:\n${JSON.stringify(batch.map((b, n) => ({ lab: (k + n) % 3 === 0, title: b.title, scenario: b.scenario, tasks: b.candidate_tasks, findings: b.examination_findings })))}` }],
        text: { format: { type: 'json_object' } } });
      const got = JSON.parse(textOf(r)).items ?? [];
      batch.forEach((b, n) => {
        const g = got[n]; if (!g || words(g.scenario) < 70 || words(g.scenario) > 130 || !labOk(g.lab_report)) return;
        const tasks = g.lab_report && g.extra_task && b.candidate_tasks.length < 5 ? [...b.candidate_tasks, g.extra_task] : b.candidate_tasks;
        const it = { ...b, scenario: g.scenario, candidate_tasks: tasks, candidate_task: fmt === 'osce' ? tasks.join(' ') : undefined };
        if (g.lab_report) { it.lab_report = g.lab_report; if (g.extra_check?.expected_evidence) it.examiner_checklist = [...b.examiner_checklist, g.extra_check]; }
        out.push(it);
      });
      k += batch.length;
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) })); continue;
    }
    for (const o of out) done.add(String(o.replaces_scenario));
    if (out.length) { writeFileSync(resolve(OUT, `${fmt}-upgrade-${Date.now()}.json`), JSON.stringify({ [fmt]: out }), { flag: 'wx' }); writeFileSync(doneFile, JSON.stringify([...done])); }
    console.log(JSON.stringify({ fmt, trim: c + 1, trimmed: out.length, of: batch.length, left: todo.length }));
  }
  process.exit(0);
}
if (UPGRADE) {
  const doneFile = resolve(OUT, `upgraded-${fmt}.json`);
  const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[fmt];
  const all = []; for (let n = 1; n <= idx.chunks; n++) all.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/${fmt}-${String(n).padStart(3, '0')}.json`, 'utf8')).items);
  const todo = all.filter((i) => !i.upgraded && !done.has(String(origOf(i))) && !done.has(String(i.title)));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, per);
    const out = [];
    try {
      const r = await generateResponse({ model: MODEL, instructions: RULES,
        input: [{ role: 'user', content: `Rewrite each of these ${fmt.toUpperCase()} stations into a harder, richer fellowship station on the SAME clinical problem. Include lab_report for station numbers ${batch.map((_, n) => n).filter((n) => (c + n) % 3 === 0).map((n) => n + 1).join(', ') || 'none'}; omit it for the others. Return JSON {"items":[...]} in the same order, each shape ${UP_SHAPE}. Original stations:\n${JSON.stringify(batch.map((b) => ({ title: b.title, scenario: origOf(b), tasks: b.candidate_tasks ?? b.candidate_task, rubric: b.examiner_rubric ?? b.examiner_checklist })))}` }],
        text: { format: { type: 'json_object' } } });
      const got = JSON.parse(textOf(r)).items ?? [];
      batch.forEach((b, n) => { const i = got[n]; if (i && upOk(i)) out.push({ ...i, candidate_task: fmt === 'osce' ? i.candidate_tasks.join(' ') : undefined, replaces_scenario: origOf(b), replaces_title: b.title, upgraded: true, topic: b.topic, difficulty: 'difficult', source: 'AI-upgraded (development)', review: 'AI-drafted, unreviewed' }); });
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) })); continue;
    }
    for (const o of out) done.add(String(o.replaces_scenario));
    if (out.length) {
      writeFileSync(resolve(OUT, `${fmt}-upgrade-${Date.now()}.json`), JSON.stringify({ [fmt]: out }), { flag: 'wx' });
      writeFileSync(doneFile, JSON.stringify([...done]));
    }
    console.log(JSON.stringify({ fmt, upgrade: c + 1, upgraded: out.length, of: batch.length, left: todo.length }));
  }
  process.exit(0);
}

// --emq-leadin: classify existing EMQ sets (diagnosis/investigation/management/treatment) and add a lead-in.
// Never changes vignettes or answers; output merged by the importer (emq_leadin, keyed by theme + first stem).
const EMQ_TYPES = new Set(['diagnosis', 'investigation', 'management', 'treatment', 'prescribing safety', 'cause', 'referral', 'legal/ethical', 'prevention']);
// --emq-fix: rewrite sets flagged mixed_options so every option is one question type; cases kept, re-keyed.
if (process.argv.includes('--emq-fix')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.emq;
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/emq-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const kid = (e) => `${e.theme}|${e.vignettes?.[0]?.stem ?? ''}`.slice(0, 160);
  const doneFile = resolve('drafts/ai-generated/emq-fix-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = sets.filter((e) => e.mixed_options && !done.has(kid(e)));
  const okFix = (o, e) => Array.isArray(o.options) && o.options.length >= 10 && o.options.length <= 15 && o.options.every((x) => String(x).split(/\s+/).length <= 6) && EMQ_TYPES.has(o.question_type) && typeof o.lead_in === 'string' && Array.isArray(o.vignettes) && o.vignettes.length === e.vignettes.length && o.vignettes.every((v) => Number.isInteger(v.answer_index) && v.answer_index >= 0 && v.answer_index < o.options.length && String(v.stem).split(/\s+/).length >= 30);
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 3); const rows = [];
    try {
      const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: `Each EMQ set below mixes kinds of options. For each, choose the one question_type most of its cases already fit (diagnosis, investigation, management, treatment, prescribing safety, cause, referral, legal/ethical, prevention). Write a one-sentence lead_in, a new list of 12-15 options ALL of that kind (1-6 words, plausible, homogeneous), and return every vignette in the same order: keep the stem unchanged unless its answer cannot fit the type (then minimally rewrite it, 45-90 words), give answer_index into the new options and a brief_explanation. Return JSON {"items":[{"n","question_type","lead_in","options","vignettes":[{"stem","answer_index","brief_explanation"}]}]}.\n${JSON.stringify(batch.map((e, n) => ({ n, theme: e.theme, options: e.options, vignettes: e.vignettes.map((v) => ({ stem: v.stem, answer: e.options[v.answer_index] })) })))}` }], text: { format: { type: 'json_object' } } });
      for (const o of JSON.parse(textOf(r)).items ?? []) { const e = batch[o.n]; if (e && okFix(o, e)) rows.push({ replaces_key: kid(e), theme: e.theme, question_type: o.question_type, lead_in: o.lead_in, options: o.options, vignettes: o.vignettes.map((v, i) => ({ ...e.vignettes[i], stem: v.stem, answer_index: v.answer_index, answer_text: o.options[v.answer_index], brief_explanation: v.brief_explanation || e.vignettes[i].brief_explanation })) }); }
      if (rows.length) writeFileSync(resolve(OUT, `emq-fix-${Date.now()}.json`), JSON.stringify({ emq_fix: rows }), { flag: 'wx' });
      rows.forEach((x) => done.add(x.replaces_key)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ fix: c + 1, fixed: rows.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --rewrite stamps|kfp|cce|osce [--shard i/n]: owner (11 Dec 2026, Compare_exam_structures upload) — StAMPS = rural GP opening + exactly 3 clear viva
// questions (Q1 recognition + focused history); short KFP/CCE/OSCE briefs expanded to 3-6 lines. Answers, options, keys and marking unchanged.
if (process.argv.includes('--rewrite')) {
  const fmt = process.argv[process.argv.indexOf('--rewrite') + 1];
  const [si, sn] = String(arg('--shard', '0/1')).split('/').map(Number);
  const wc = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
  const txt = (v) => Array.isArray(v) ? v.map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join('; ') : typeof v === 'string' ? v : v ? JSON.stringify(v) : '';
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[fmt];
  const items = []; for (let k = 1; k <= idx.chunks; k++) items.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/${fmt}-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const BAD = /bundle|\bPart \d|which [^?]{0,60}(most appropriate|most complete|adds the most)/i;
  const todo = [];
  const brief = (e) => String(e.scenario ?? e.brief ?? e.case ?? e.stem ?? '');
  for (const e of items) {
    const key = String(e.repair_key ?? e.id ?? e.sid);
    if (fmt === 'stamps') { if (wc(e.scenario) < 90 || !/^You are a rural/i.test(String(e.scenario)) || BAD.test(txt(e.tasks)) || (e.tasks ?? []).length !== 3) todo.push({ key, scenario: brief(e), tasks: txt(e.tasks), marking: txt(e.examiner_essentials ?? e.answer_key_points).slice(0, 900) }); }
    else if (fmt === 'kfp') { if (wc(brief(e)) < 70) todo.push({ key, scenario: brief(e), tasks: txt(e.task ?? (e.questions ?? []).map((q) => q.task ?? q.question)), marking: txt(e.answer_texts ?? (e.questions ?? []).map((q) => q.answer_texts)).slice(0, 600) }); }
    else if (wc(brief(e)) < 80) todo.push({ key, scenario: brief(e), tasks: txt(e.candidate_task ?? e.candidate_instructions ?? e.tasks), marking: txt(e.model_answer_brief ?? e.examiner_rubric ?? e.examiner_checklist).slice(0, 600) });
  }
  if (fmt === 'stamps') for (const o of JSON.parse(readFileSync('exam-bank/studio-original/stamps.json', 'utf8'))) todo.push({ key: 'orig:' + o.id, scenario: String(o.scenario ?? ''), tasks: txt(o.tasks), marking: (o.parts ?? []).map((p) => p.options?.[p.correctIndex]).filter(Boolean).join('; ').slice(0, 900) });
  const doneFile = resolve(`drafts/ai-generated/rewrite-${fmt}-done.json`); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const mine = todo.filter((x, i) => i % sn === si && !done.has(x.key));
  console.log(JSON.stringify({ rewrite_todo: mine.length, total: todo.length }));
  const spec = fmt === 'stamps'
    ? `ACRRM StAMPS stations. "scenario": one paragraph of 90-150 words in second person that starts exactly "You are a rural GP" (e.g. "You are a rural GP in a small clinic" / "...at a small rural hospital" / "...at a multipurpose health service"), naming the distance or travel time to the referral hospital, retrieval availability and the local resources (staff, tests, medicines) on hand, then the patient (keep the given name if any, otherwise invent a first name; age, sex), the presenting story with timing and the observations already given. "tasks": exactly 3 questions an examiner reads aloud, each one clear, objective sentence ending with "?": Q1 asks the candidate to state the immediate threats they must recognise and the focused history they would take (what they would ask and why); Q2 asks for the examination, the bedside investigations available locally and the initial treatment, with doses where relevant; Q3 starts with one short new development (deterioration, delayed retrieval, or a patient/family concern) and asks how they would respond, including consultation, retrieval and communication. Never use the words "bundle", "strategy", "Part", "option" or multiple-choice wording such as "which ... is most appropriate"; never name the diagnosis in the scenario or the questions.`
    : fmt === 'kfp'
    ? `RACGP KFP cases. "scenario": one paragraph of 75-125 words (3-6 printed lines): patient name, age and sex, setting (Australian general practice), presenting story with timing, relevant past history, medicines, social context, and examination findings with vital signs. Keep every existing fact and number. Never mention or hint at the answers given; do not add test results. "tasks": return the task text unchanged.`
    : `RACGP/AMC ${fmt.toUpperCase()} stations. "scenario": a candidate brief of 90-140 words (4-6 printed lines): setting, patient name, age and sex, the reason for attending in the patient's terms, relevant background (past history, medicines, social), and any observations already given. Keep every existing fact. Never name the diagnosis, red flags to find, or the answer; the candidate must discover them. "tasks": return the task text unchanged.`;
  const okRow = (o) => { const s = String(o.scenario ?? '').trim(); const w = wc(s);
    if (/\n/.test(s)) return false;
    if (fmt === 'stamps') { const t = (o.tasks ?? []).map((x) => String(x).trim()); return w >= 85 && w <= 165 && /^You are a rural GP/.test(s) && t.length === 3 && t.every((x) => x.endsWith('?') && wc(x) >= 8 && !BAD.test(x) && !/\boption\b/i.test(x)) && /histor|ask/i.test(t[0]); }
    return fmt === 'kfp' ? w >= 70 && w <= 135 : w >= 80 && w <= 150; };
  for (let c = 0; c < calls && mine.length; c++) {
    const batch = mine.splice(0, fmt === 'stamps' ? 8 : 12);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Rewrite these ${spec} Australian practice, generic medicine names only. The marking points listed must remain the correct answers. Return JSON {"items":[{"n","scenario","tasks":[]}]}.\n${batch.map((x, n) => `${n}. SCENARIO: ${x.scenario}\n   TASKS: ${x.tasks}\n   MARKING (do not reveal): ${x.marking}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; if (x && okRow(o)) rows.push(fmt === 'stamps' ? { key: x.key, scenario: String(o.scenario).trim(), tasks: o.tasks.map((t) => String(t).trim()) } : { key: x.key, scenario: String(o.scenario).trim() }); }
      if (rows.length) writeFileSync(resolve(OUT, `rewrite-${fmt}-${Date.now()}-${si}.json`), JSON.stringify({ rewrite: rows }), { flag: 'wx' });
      const ok = new Set(rows.map((r) => r.key)); const tf = doneFile.replace('-done', `-tries-${si}`); const tries = existsSync(tf) ? JSON.parse(readFileSync(tf, 'utf8')) : {};
      const cur = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
      batch.forEach((x) => { tries[x.key] = (tries[x.key] ?? 0) + 1; if (ok.has(x.key) || tries[x.key] >= 3) cur.add(x.key); else mine.push(x); });
      writeFileSync(tf, JSON.stringify(tries)); writeFileSync(doneFile, JSON.stringify([...cur]));
      console.log(JSON.stringify({ rewrite: c + 1, ok: rows.length, of: batch.length, left: mine.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --lengthen-units: owner (15 Dec 2026) — one-line MCQ/EMQ scenarios in public/exam units become 45-90 word cases; stems that are only a sign, symptom, condition or result (no patient marker) stay short. Output overlay keyed unit|kind|set|vignette; sources untouched.
export const isScenarioStem = (t) => /\d+[- ](year|month|week|day)s?[- ]old|\b(man|woman|boy|girl|infant|baby|child|patient|toddler|neonate|he|she|his|her|mother|father|presents?)\b/i.test(String(t));
if (process.argv.includes('--lengthen-units')) {
  const outFile = process.env.UNIT_LEN_OUT ?? 'public/exam/lengthened.json';
  const have = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : {};
  const wc = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
  const todo = [];
  for (const u of JSON.parse(readFileSync('public/exam/index.json', 'utf8')).units.map((x) => x.id)) {
    const d = JSON.parse(readFileSync(`public/exam/${u}.json`, 'utf8'));
    (d.emq ?? []).forEach((e, si) => e.vignettes.forEach((v, vi) => todo.push({ id: `${u}|emq|${si}|${vi}`, stem: v.stem, answer: e.options[v.answer] })));
    (d.mcq ?? []).forEach((m, si) => todo.push({ id: `${u}|mcq|${si}|0`, stem: m.stem, answer: m.options[m.answer] }));
  }
  const work = todo.filter((x) => wc(x.stem) < 45 && isScenarioStem(x.stem) && !have[x.id]);
  console.log(JSON.stringify({ unit_lengthen_todo: work.length }));
  const tries = {};
  for (let c = 0; c < calls && work.length; c++) {
    const batch = work.splice(0, 20);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Rewrite each clinical scenario as one paragraph of 50-85 words (3-6 printed lines), Australian general practice. Keep every existing fact, age and sex; give the patient a first name. Add realistic detail: setting, presenting complaint with timing, relevant past history and medicines, social circumstances, examination findings with vital signs, and where useful a test result that does not on its own give the answer away. The stated answer must stay the single best answer. Never name the answer or diagnosis, no lists, no brand names. Return JSON {"items":[{"n","stem"}]}.\n${batch.map((x, n) => `${n}. [answer: ${x.answer}] ${x.stem}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      let ok = 0;
      for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.stem ?? '').trim(); if (x && wc(t) >= 45 && wc(t) <= 95 && !giveaway(t, x.answer) && !/\n/.test(t) && !t.toLowerCase().includes(String(x.answer).toLowerCase())) { have[x.id] = t; ok++; } }
      batch.forEach((x) => { if (!have[x.id] && (tries[x.id] = (tries[x.id] ?? 0) + 1) < 3) work.push(x); });
      writeFileSync(outFile, JSON.stringify(have));
      console.log(JSON.stringify({ call: c + 1, ok, of: batch.length, left: work.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --lengthen emq|mcq: owner (9 Dec 2026) wants scenarios of 3-6 lines; expand stems under 45 words to 45-90 words. Answer, options, names and explanation unchanged.
// --fix-flagged (owner 15 Dec 2026): repair MCQs flagged by check_mcq_batch.py — scenario 45-95 words, 5 short similar-length choices (each <=90 chars, correct not the longest); same answer meaning, same correct_index. Output mcq-fix-*.json applied by the importer by key.
if (process.argv.includes('--fix-flagged')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.mcq;
  const all = []; for (let k = 1; k <= idx.chunks; k++) all.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/mcq-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const wc = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
  const bad = (sc, o, ci) => { const L = o.map((x) => String(x).length); const rest = L.filter((_, n) => n !== ci).sort((a, b) => a - b); return wc(sc) < 45 || wc(sc) > 95 || o.length !== 5 || Math.max(...L) > 90 || Math.max(...L) > 2.5 * Math.max(1, Math.min(...L)) || new Set(o.map((x) => String(x).toLowerCase().replace(/\W+/g, ' ').trim())).size < o.length || (L[ci] > 1.6 * rest[rest.length - 1] && L[ci] - rest[rest.length - 1] > 15); };
  const doneFile = resolve('drafts/ai-generated/mcq-fix-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = all.filter((e) => e.repair_key && !e.img && !done.has(e.repair_key) && Array.isArray(e.options) && bad(e.scenario, e.options, e.correct_index));
  console.log(JSON.stringify({ fix_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 10);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `${RULES}\n\nRepair each MCQ below. Rules: scenario one paragraph of 50-90 words (3-6 printed lines), keep the patient's name, age, sex and key facts, never name or hint the answer; exactly 5 options, each 2-12 words and at most 80 characters, all the same grammatical form and similar length (longest at most twice the shortest), the correct option NOT the longest; keep the same clinical meaning for every option and keep the correct one at the same position. Return JSON {"items":[{"n":<index>,"scenario":"...","options":["..",".."]}]}.\n\n${batch.map((x, i) => `${i}. SCENARIO: ${x.scenario}\nQUESTION: ${x.question ?? x.lead_in ?? ''}\nOPTIONS: ${JSON.stringify(x.options)}\nCORRECT POSITION: ${x.correct_index}`).join('\n\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = [];
      for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const op = (o.options ?? []).map((t) => String(t).trim()); const sc = String(o.scenario ?? '').trim(); if (x && op.length === 5 && !/\n/.test(sc) && !bad(sc, op, x.correct_index) && !giveaway(sc, op[x.correct_index])) rows.push({ key: x.repair_key, scenario: sc, options: op }); }
      if (rows.length) writeFileSync(resolve(OUT, `mcq-fix-${Date.now()}.json`), JSON.stringify({ fix: rows }), { flag: 'wx' });
      batch.forEach((x) => done.add(x.repair_key)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ fix: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
if (process.argv.includes('--lengthen')) {
  const fmt = process.argv[process.argv.indexOf('--lengthen') + 1] === 'mcq' ? 'mcq' : 'emq';
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[fmt];
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/${fmt}-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const wc = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
  const doneFile = resolve(`drafts/ai-generated/${fmt}-lengthen-done.json`); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  if (fmt === 'emq') for (const e of sets) e.vignettes.forEach((v, i) => { const tk = e.tk ?? String(e.id); const id = tk + '#' + i; if (wc(v.stem) < 45 && !v.img && !done.has(id)) todo.push({ key: tk, i, id, stem: v.stem, answer: e.options[v.answer_index] }); });
  else for (const e of sets) { const id = String(e.repair_key ?? e.id ?? e.sid); if (wc(e.scenario ?? '') < 45 && !e.img && !done.has(id)) todo.push({ key: id, i: 0, id, stem: e.scenario ?? '', answer: e.answer_text ?? e.options[e.correct_index] }); }
  console.log(JSON.stringify({ lengthen_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 20);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Rewrite each ${fmt.toUpperCase()} clinical scenario as one paragraph of 50-85 words (3-6 printed lines), Australian general practice. Keep every existing fact, the patient's name, age and sex. Add realistic detail: setting, presenting complaint with timing, relevant past history and medicines, social circumstances, examination findings with vital signs, and where useful a test result that does not on its own give the answer away. The stated answer must stay the single best answer. Never name the answer or diagnosis, no lists, no brand names. Return JSON {"items":[{"n","stem"}]}.\n${batch.map((x, n) => `${n}. [answer: ${x.answer}] ${x.stem}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.stem ?? '').trim(); if (x && wc(t) >= 45 && wc(t) <= 95 && !giveaway(t, x.answer) && !/\n/.test(t) && !t.toLowerCase().includes(String(x.answer).toLowerCase())) rows.push({ key: x.key, i: x.i, stem: t }); }
      if (rows.length) writeFileSync(resolve(OUT, `${fmt}-lengthen-${Date.now()}.json`), JSON.stringify({ lengthen: rows }), { flag: 'wx' });
      { const okIds = new Set(rows.map((r) => r.key + '#' + r.i)); const tf = doneFile.replace('-done', '-tries'); const tries = existsSync(tf) ? JSON.parse(readFileSync(tf, 'utf8')) : {}; batch.forEach((x) => { tries[x.id] = (tries[x.id] ?? 0) + 1; if (okIds.has(x.key + '#' + x.i) || tries[x.id] >= 3) done.add(x.id); else todo.push(x); }); writeFileSync(tf, JSON.stringify(tries)); }
      writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ lengthen: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --kfp-expand: owner (12 Dec 2026) — one-line original KFP cases become 3-7 line cases (70-125 words). Source bank stays byte-preserved; text goes to exam-bank/exam-studio/kfp-original-rewrite.json keyed by id.
if (process.argv.includes('--kfp-expand')) {
  const src = JSON.parse(readFileSync('exam-bank/studio-original/kfp.json', 'utf8'));
  const outFile = resolve(process.env.KFP_RW_OUT ?? 'exam-bank/exam-studio/kfp-original-rewrite.json');
  const have = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : {};
  const wc = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
  const todo = src.filter((r) => wc(r.scenario ?? '') < 45 && !have[r.id]);
  console.log(JSON.stringify({ kfp_expand_todo: todo.length }));
  const n = Number(arg('--calls', 20));
  for (let c = 0; c < n && todo.length; c++) {
    const batch = todo.splice(0, 10);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `${RULES}\n\nRewrite each one-line KFP case below as one evolving paragraph of 75-120 words (3-7 printed lines) set in general practice. Keep every existing fact, age, sex and setting; give the patient a first name; add realistic history, examination findings and context. Do NOT name the diagnosis or state any answer option; do not repeat the task. Return JSON {"items":[{"n":<index>,"scenario":"..."}]}.\n\n${batch.map((x, i) => `${i}. CASE: ${x.scenario}\nTASK: ${x.task}\nCORRECT OPTIONS (never state): ${(x.correctIndices ?? []).map((k) => x.options?.[k]).join(' | ')}`).join('\n\n')}` }], text: { format: { type: 'json_object' } } });
      let ok = 0;
      for (const o of JSON.parse(textOf(r)).items ?? []) {
        const x = batch[o.n]; const t = String(o.scenario ?? '').trim();
        const leaks = x && (x.correctIndices ?? []).some((k) => t.toLowerCase().includes(String(x.options?.[k] ?? '').toLowerCase()));
        if (x && wc(t) >= 65 && wc(t) <= 135 && !/\n/.test(t) && !leaks) { have[x.id] = { scenario: t }; ok++; }
      }
      writeFileSync(outFile, JSON.stringify(have));
      console.log(JSON.stringify({ call: c + 1, ok, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --pad emq|kfp|mcq: owner standard (9 Dec 2026): EMQ 12-16 options, KFP options by answers (2→8 … 6→16), MCQ exactly 5. Adds plausible homogeneous distractors only.
if (process.argv.includes('--pad')) {
  const fmt = process.argv[process.argv.indexOf('--pad') + 1];
  const LADDER = { 1: 8, 2: 8, 3: 10, 4: 12, 5: 14, 6: 16 };
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[fmt];
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/${fmt}-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const key = (e) => fmt === 'emq' ? e.tk : e.repair_key ?? (String(e.title ?? '') + '|' + String(e.scenario ?? '').slice(0, 120)).slice(0, 200);
  const doneFile = resolve(`drafts/ai-generated/pad-${fmt}-done.json`); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  for (const e of sets) {
    const o = e.options ?? []; const want = fmt === 'emq' ? 12 : fmt === 'mcq' ? 5 : LADDER[(e.correct_indices ?? []).length] ?? 16;
    if (o.length && o.length < want && !done.has(key(e))) todo.push({ key: key(e), need: want - o.length + (fmt === 'emq' ? 2 : 1), options: o, ctx: fmt === 'emq' ? `${e.theme} — ${e.lead_in ?? ''}` : `${e.title}: ${String(e.scenario ?? '').slice(0, 300)}` });
  }
  console.log(JSON.stringify({ pad_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 15);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Australian GP fellowship exam items. For each item add the requested number of extra answer options: plausible distractors a good candidate might pick, the same kind and length as the existing options (homogeneous), never absurd, never duplicates or synonyms of existing options, generic medicine names only, never a better answer than the keyed ones. Return JSON {"items":[{"n","add":[strings]}]}.\n${batch.map((x, n) => `${n}. [add ${x.need}] ${x.ctx}\nExisting: ${JSON.stringify(x.options)}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const add = (o.add ?? []).map((t) => String(t).trim()).filter((t) => t && t.length <= 90 && !x.options.some((y) => String(y).toLowerCase() === t.toLowerCase())); if (x && add.length) rows.push({ key: x.key, add }); }
      if (rows.length) writeFileSync(resolve(OUT, `pad-${fmt}-${Date.now()}.json`), JSON.stringify({ pad: rows }), { flag: 'wx' });
      rows.forEach((x) => done.add(x.key)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ pad: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --emq-trim: shorten EMQ scenarios over 60 words to 35-60 words; answer, options and explanation unchanged.
if (process.argv.includes('--emq-trim')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.emq;
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/emq-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const kid = (e) => e.tk ?? `${e.theme}|${e.vignettes?.[0]?.stem ?? ''}`.slice(0, 160);
  const wc = (t) => String(t).trim().split(/\s+/).length;
  const doneFile = resolve('drafts/ai-generated/emq-trim-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = []; for (const e of sets) e.vignettes.forEach((v, i) => { const id = kid(e) + '#' + i; if (wc(v.stem) > 50 && !v.img && !/\|.*\|/.test(v.stem) && !done.has(id)) todo.push({ key: kid(e), i, id, stem: v.stem, answer: e.options[v.answer_index] }); });
  console.log(JSON.stringify({ trim_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 20);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Rewrite each EMQ scenario in 35-50 words describing the patient by symptoms, signs, concerns, ongoing health conditions, medicines and circumstances at home or work. You may keep useful test results, but remove or soften any result that on its own gives the diagnosis or answer away (e.g. 'CT shows appendicitis', a positive troponin for an MI question). Scenario , one paragraph, no lists. Keep age, sex, the key discriminating findings and any vital numbers needed so the stated answer stays the single best answer. Never name the answer or diagnosis. Return JSON {"items":[{"n","stem"}]}.\n${batch.map((x, n) => `${n}. [answer: ${x.answer}] ${x.stem}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.stem ?? '').trim(); if (x && wc(t) >= 25 && wc(t) <= 50 && !giveaway(t, x.answer) && !/\n/.test(t) && !t.toLowerCase().includes(String(x.answer).toLowerCase())) rows.push({ key: x.key, i: x.i, stem: t }); }
      if (rows.length) writeFileSync(resolve(OUT, `emq-trim-${Date.now()}.json`), JSON.stringify({ emq_trim: rows }), { flag: 'wx' });
      batch.forEach((x) => done.add(x.id)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ trim: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --mcq-trim: shorten EMQ scenarios over 60 words to 35-60 words; answer, options and explanation unchanged.
if (process.argv.includes('--mcq-trim')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.mcq;
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/mcq-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const kid = (e) => String(e.id ?? e.sid);
  const wc = (t) => String(t).trim().split(/\s+/).length;
  const doneFile = resolve('drafts/ai-generated/mcq-trim-done.json'); const done = new Set(existsSync(doneFile) && !process.env.TRIM_RETRY ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = []; for (const e of sets) { const v = { stem: e.scenario ?? '' }; const id = kid(e); if (wc(v.stem) > 50 && !e.img && !/\|.*\||\breport\b/i.test(v.stem) && !done.has(id)) todo.push({ key: id, i: 0, id, stem: v.stem, answer: e.answer_text ?? e.options[e.correct_index] }); }
  console.log(JSON.stringify({ trim_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 20);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Rewrite each MCQ scenario in 35-50 words describing the patient by symptoms, signs, concerns, ongoing health conditions, medicines and circumstances at home or work. You may keep useful test results, but remove or soften any result that on its own gives the diagnosis or answer away (e.g. 'CT shows appendicitis', a positive troponin for an MI question). Scenario , one paragraph, no lists. Keep age, sex, the key discriminating findings and any vital numbers needed so the stated answer stays the single best answer. Never name the answer or diagnosis. Return JSON {"items":[{"n","stem"}]}.\n${batch.map((x, n) => `${n}. [answer: ${x.answer}] ${x.stem}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.stem ?? '').trim(); if (x && wc(t) >= 25 && wc(t) <= 50 && !giveaway(t, x.answer) && !/\n/.test(t) && !t.toLowerCase().includes(String(x.answer).toLowerCase())) rows.push({ key: x.key, i: x.i, stem: t }); }
      if (rows.length) writeFileSync(resolve(OUT, `mcq-trim-${Date.now()}.json`), JSON.stringify({ mcq_trim: rows }), { flag: 'wx' });
      batch.forEach((x) => done.add(x.id)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ trim: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --refit: MCQ/EMQ stories 35-60 words (aim ~45, 3-5 lines), KFP 70-130; vitals, BMI, results and medicines moved to facts[] dot points. Answers/options unchanged; tables/images skipped. Owner 2 Dec 2026.
if (process.argv.includes('--refit')) {
  const only = arg('--fmt', null);
  const LIM = { mcq: [45, 95], emq: [45, 95], kfp: [70, 130] };
  const wc = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
  const doneFile = resolve('drafts/ai-generated/refit-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  const idxAll = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats;
  for (const f of Object.keys(LIM)) {
    if (only && only !== f) continue;
    for (let k = 1; k <= idxAll[f].chunks; k++) for (const e of JSON.parse(readFileSync(`exam-bank/exam-studio/${f}-${String(k).padStart(3, '0')}.json`, 'utf8')).items) {
      const [lo, hi] = LIM[f];
      const push = (key, i, stem, answer) => { const id = `${f}|${key}#${i}`; const w = wc(stem); if (!stem || done.has(id) || /\|.*\||\breport\b/i.test(stem)) return; const out = w < lo || w > hi; if (out) todo.push({ fmt: f, key, i, id, stem, answer, lo, hi, pri: 0 }); };
      if (f === 'emq') { const key = e.tk ?? `${e.theme}|${e.vignettes?.[0]?.stem ?? ''}`.slice(0, 160); e.vignettes?.forEach((v, i) => { if (!v.img) push(key, i, v.stem, e.options[v.answer_index]); }); }
      else if (!e.img && !e.illustration && !e.owner_ebm && typeof e.scenario === 'string') push(String(e.repair_key ?? e.id ?? e.title ?? e.sid), 0, e.scenario, f === 'mcq' ? (e.answer_text ?? e.options?.[e.correct_index]) : (e.correct_indices ?? []).map((j) => e.options?.[j]).join('; '));
    }
  }
  todo.sort((a, b) => a.pri - b.pri);
  console.log(JSON.stringify({ refit_todo: todo.length, out_of_range: todo.filter((x) => !x.pri).length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 15);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Each text is a GP exam case. Rewrite it as: "stem" = one story paragraph in the word range given (MCQ/EMQ aim for about 45 words, i.e. about 4 lines): age, sex, setting, presenting story, symptoms, signs, concerns, relevant background and home/work circumstances, ending with the original question sentence if one is present. "facts" = short dot points (no bullet characters) holding every vital sign, BMI, weight, other measurement, investigation result and current medicine from the original, each copied with its exact numbers, e.g. "BP 150/92 mmHg, HR 88/min, BMI 31" or "Medicines: metformin 1 g twice daily"; empty list if none. Do not put numbers for vitals, results or doses in the stem. Keep every clinical fact so the stated answer stays the single best answer. When lengthening, add only plausible non-numeric context (concerns, circumstances, timeline) that does not change the answer. Never invent numbers, never name or hint the answer or diagnosis, no interpretation of results. Return JSON {"items":[{"n","stem","facts":[]}]}.\n${batch.map((x, n) => `${n}. [${x.fmt.toUpperCase()} ${x.lo}-${x.hi} words; answer: ${x.answer}] ${JSON.stringify(x.stem)}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = [];
      for (const o of JSON.parse(textOf(r)).items ?? []) {
        const x = batch[o.n]; if (!x) continue;
        const t = String(o.stem ?? '').trim(); const facts = (Array.isArray(o.facts) ? o.facts : []).map((s) => String(s).replace(/^[•\-*\s]+/, '').trim()).filter(Boolean);
        const all = t + ' ' + facts.join(' ');
        const ans = String(x.answer ?? '').toLowerCase();
        if (wc(t) >= x.lo && wc(t) <= x.hi && !/\n/.test(t) && facts.length <= 8 && facts.every((s) => wc(s) <= 25) && sameClinicalNumbers(x.stem, all) && !giveaway(all, x.answer) && !(ans.length > 4 && all.toLowerCase().includes(ans))) rows.push({ fmt: x.fmt, key: x.key, i: x.i, stem: t, facts });
      }
      if (rows.length) writeFileSync(resolve(OUT, `refit-${Date.now()}.json`), JSON.stringify({ refit: rows }), { flag: 'wx' });
      rows.forEach((x) => done.add(`${x.fmt}|${x.key}#${x.i}`)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ refit: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --case-trim: shorten over-long KFP cases and CCE/OSCE/StAMPS openings (story text only; attached reports/tables are never cut). Owner 2 Dec 2026.
if (process.argv.includes('--case-trim')) {
  const LIM = { kfp: [45, 130, 'scenario'], cce: [40, 110, 'brief'], osce: [40, 110, 'scenario'], stamps: [40, 110, 'scenario'] };
  const REP = /\n?\s*(results?|investigations?|imaging|pathology|bloods?|ecg|x-?ray|ct|mri|ultrasound|table)\s*[:\-]|\|.*\|/i;
  const wc = (t) => String(t).trim().split(/\s+/).length;
  const doneFile = resolve('drafts/ai-generated/case-trim-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  for (const [f, [lo, hi, field]] of Object.entries(LIM)) {
    const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[f];
    for (let k = 1; k <= idx.chunks; k++) for (const st of JSON.parse(readFileSync(`exam-bank/exam-studio/${f}-${String(k).padStart(3, '0')}.json`, 'utf8')).items) {
      const t = st[field]; const key = `${f}|${st.id ?? st.title}|${field}`;
      if (typeof t === 'string' && !REP.test(t) && wc(t) > hi && !done.has(key)) todo.push({ fmt: f, id: st.id ?? null, title: st.title ?? null, field, key, text: t, lo, hi });
    }
  }
  console.log(JSON.stringify({ case_trim_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 10);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Each text is the opening narrative of a GP exam case. Shorten it to the word range given, as 3-6 short lines: patient age/sex first, then presenting story, relevant history, medicines and circumstances. Keep every clinical fact, number and finding the tasks depend on; keep any line breaks between sections. Do not add facts, do not name or hint the diagnosis, do not add interpretation of results. Return JSON {"items":[{"n","text"}]}.\n${batch.map((x, n) => `${n}. [${x.lo}-${x.hi} words] ${JSON.stringify(x.text)}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.text ?? '').trim(); if (x && wc(t) >= x.lo * 0.8 && wc(t) <= x.hi) rows.push({ fmt: x.fmt, id: x.id, title: x.title, field: x.field, text: t }); }
      if (rows.length) writeFileSync(resolve(OUT, `case-trim-${Date.now()}.json`), JSON.stringify({ case_trim: rows }), { flag: 'wx' });
      batch.forEach((x) => done.add(x.key)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ case_trim: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --station-unspoil: in existing CCE/OSCE/StAMPS openings, remove only wording that states a diagnosis from a test result;
// raw results stay for the candidate to interpret. Nothing else in the station changes (owner 1 Dec 2026).
if (process.argv.includes('--station-unspoil')) {
  const HINT = /(shows?|showed|reveals?|revealed|confirms?|confirmed|consistent with|diagnostic of|suggestive of|in keeping with|diagnosed (with|as))/i;
  const FIELDS = ['scenario', 'brief', 'candidate_instructions', 'simulated_patient_opening', 'candidate_task'];
  const doneFile = resolve('drafts/ai-generated/station-unspoil-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const todo = [];
  for (const f of ['cce', 'osce', 'stamps']) {
    const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats[f];
    for (let k = 1; k <= idx.chunks; k++) for (const st of JSON.parse(readFileSync(`exam-bank/exam-studio/${f}-${String(k).padStart(3, '0')}.json`, 'utf8')).items)
      for (const fl of FIELDS) { const t = st[fl]; const id = `${f}|${st.id}|${fl}`; if (typeof t === 'string' && HINT.test(t) && !done.has(id)) todo.push({ fmt: f, id: st.id, field: fl, key: id, text: t }); }
  }
  console.log(JSON.stringify({ unspoil_todo: todo.length }));
  const words = (t) => String(t).toLowerCase().match(/[a-z0-9.\/%]+/g) ?? [];
  const okEdit = (o, n) => { const a = words(o), b = words(n); const set = new Set(a); return b.length >= a.length * 0.6 && b.length <= a.length + 3 && b.filter((w) => set.has(w)).length >= b.length * 0.9; };
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 10);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Each text is the opening of an exam station. Remove ONLY words that state or interpret a diagnosis from an investigation result (e.g. "CT shows acute appendicitis" -> "CT report: 9 mm non-compressible appendix with periappendiceal fat stranding" if the raw finding is given, otherwise "CT report available"; "ECG consistent with inferior STEMI" -> "ECG attached"). Keep raw values and descriptive findings for the candidate to interpret. Keep known past diagnoses in the history. Change nothing else: same sentences, order, wording and line breaks. If nothing needs removing return the text unchanged. Return JSON {"items":[{"n","text"}]}.\n${batch.map((x, n) => `${n}. ${JSON.stringify(x.text)}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = []; for (const o of JSON.parse(textOf(r)).items ?? []) { const x = batch[o.n]; const t = String(o.text ?? ''); if (x && t && t !== x.text && okEdit(x.text, t)) rows.push({ fmt: x.fmt, id: x.id, field: x.field, text: t }); }
      if (rows.length) writeFileSync(resolve(OUT, `station-unspoil-${Date.now()}.json`), JSON.stringify({ station_unspoil: rows }), { flag: 'wx' });
      batch.forEach((x) => done.add(x.key)); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ unspoil: c + 1, edited: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
// --kfp-split: KFPs with several "Question N:" in the case get each option assigned to its question (owner 1 Dec 2026).
if (process.argv.includes('--kfp-split')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.kfp;
  const its = []; for (let k = 1; k <= idx.chunks; k++) its.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/kfp-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const kid = (e) => String(e.id ?? e.title);
  const todo = its.filter((e) => Array.isArray(e.questions) && e.questions.length > 1 && !e.questions.every((q) => Array.isArray(q.options)));
  console.log(JSON.stringify({ split_todo: todo.length }));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 8);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `Each KFP below has several questions and one shared option list. Assign EVERY option index to exactly one question it belongs to (the question it is a plausible answer or distractor for). Each correct index must go to the question it answers. Return JSON {"items":[{"n","groups":[[indices for Q1],[indices for Q2],...]}]}.\n${batch.map((e, n) => JSON.stringify({ n, questions: e.questions.map((q) => q.prompt), options: e.options.map((o, i) => `${i}: ${o}`), correct: e.correct_indices })).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const rows = [];
      for (const o of JSON.parse(textOf(r)).items ?? []) {
        const e = batch[o.n]; const g = o.groups;
        if (!e || !Array.isArray(g) || g.length !== e.questions.length) continue;
        const flat = g.flat(); const ok = flat.length === e.options.length && new Set(flat).size === flat.length && flat.every((i) => Number.isInteger(i) && i >= 0 && i < e.options.length) && g.every((x) => x.length >= 2 && x.some((i) => e.correct_indices.includes(i)));
        if (ok) rows.push({ key: kid(e), groups: g });
      }
      if (rows.length) writeFileSync(resolve(OUT, `kfp-split-${Date.now()}.json`), JSON.stringify({ kfp_split: rows }), { flag: 'wx' });
      console.log(JSON.stringify({ split: c + 1, ok: rows.length, of: batch.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}
if (process.argv.includes('--emq-leadin')) {
  const idx = JSON.parse(readFileSync('exam-bank/exam-studio/index.json', 'utf8')).formats.emq;
  const sets = []; for (let k = 1; k <= idx.chunks; k++) sets.push(...JSON.parse(readFileSync(`exam-bank/exam-studio/emq-${String(k).padStart(3, '0')}.json`, 'utf8')).items);
  const doneFile = resolve('drafts/ai-generated/emq-leadin-done.json'); const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  const kid = (e) => `${e.theme}|${e.vignettes?.[0]?.stem ?? ''}`.slice(0, 160);
  const todo = sets.filter((e) => !e.lead_in && !done.has(kid(e)));
  for (let c = 0; c < calls && todo.length; c++) {
    const batch = todo.splice(0, 20);
    try {
      const r = await generateResponse({ model: MODEL, input: [{ role: 'user', content: `For each EMQ set below, decide what its options are: "diagnosis", "investigation", "management" or "treatment". Return JSON {"items":[{"n","question_type","lead_in","mixed":bool}]} where lead_in is one sentence like "For each patient, choose the most likely diagnosis." and mixed=true if options mix kinds.\n${batch.map((e, n) => `${n}. theme: ${e.theme}; options: ${e.options.join(' | ')}`).join('\n')}` }], text: { format: { type: 'json_object' } } });
      const got = (JSON.parse(textOf(r)).items ?? []).filter((x) => batch[x.n] && EMQ_TYPES.has(x.question_type) && typeof x.lead_in === 'string' && x.lead_in.length < 140);
      const rows = got.map((x) => ({ key: kid(batch[x.n]), question_type: x.question_type, lead_in: x.lead_in, ...(x.mixed ? { mixed_options: true } : {}) }));
      if (rows.length) writeFileSync(resolve(OUT, `emq-leadin-${Date.now()}.json`), JSON.stringify({ emq_leadin: rows }), { flag: 'wx' });
      batch.forEach((e) => done.add(kid(e))); writeFileSync(doneFile, JSON.stringify([...done]));
      console.log(JSON.stringify({ leadin: c + 1, tagged: rows.length, left: todo.length }));
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ error: String(e?.code ?? e?.message) }));
    }
  }
  process.exit(0);
}

const PRES_T = JSON.parse(readFileSync('src/data/catalogue.json', 'utf8')).map((x) => ({ id: 'P' + x.n, t: x.t, g: String(x.s ?? 'general practice').replace(/^@/, '') }));
const COND_T = JSON.parse(readFileSync('src/data/conditions.json', 'utf8')).map((x) => ({ id: 'C' + x.n, t: x.t, g: x.sys ?? 'general practice' }));
const USED_F = resolve('drafts/ai-generated/mcq-topics-used.json'); const USED = new Set(existsSync(USED_F) ? JSON.parse(readFileSync(USED_F, 'utf8')) : []);
// --from-cases (CCE/OSCE): topics are CBD, StAMPS and KFP case titles, adapted with new names, ages and numbers (owner 3 Dec 2026).
const FROM_CASES = process.argv.includes('--from-cases');
const CASE_T = FROM_CASES ? [...readDir('exam-bank/exam-studio/cbd').filter((f) => f.startsWith('CBD-')).map((f) => JSON.parse(readFileSync('exam-bank/exam-studio/cbd/' + f, 'utf8')).title),
  ...['stamps', 'kfp'].flatMap((k) => JSON.parse(readFileSync(`exam-bank/studio-original/${k}.json`, 'utf8')).map((r) => r.title).filter(Boolean))] : [];
const SBA = process.argv.includes('--sba');
// --topics n1,n2: write only on these presentation sheets (owner 11 Dec 2026, new presentations); --no-import: load later from /tmp/pool.
const TOPIC_N = String(arg('--topics', '')).split(',').filter(Boolean), NO_IMPORT = process.argv.includes('--no-import');
const sheetTopic = (n) => { const p = JSON.parse(readFileSync(`src/data/pres/${n}.json`, 'utf8')); const dd = JSON.stringify(p.differentials ?? []).slice(0, 1500), mg = JSON.stringify(p.conditionMgmt ?? []).slice(0, 1500); return { id: `P#${n}`, g: p.chapter?.replace(/^@/, '') || 'general practice', t: `the presentation "${p.title}". Base the clinical facts on this sheet content (Australian GP): differentials ${dd}; management ${mg}` }; };
// --bank <id> (owner 12 Dec 2026): exam-specific sub-bank items; topics drawn from scripts/exam-bank-topics.json (owner upload lines, reworded by the writer), tagged exams:[id].
const BANK = arg('--bank', null), BANK_ALL = BANK ? JSON.parse(readFileSync('scripts/exam-bank-topics.json', 'utf8'))[BANK] ?? [] : [];
// --gaps <csv>: only topics with zero items in this format in the coverage list (scripts/exam-topic-coverage.mjs) — owner 15 Dec 2026, gaps first.
const GAPS = arg('--gaps', null);
const BANK_T = GAPS && BANK ? (() => { const rows = readFileSync(GAPS, 'utf8').split('\n').map((l) => l.match(/"((?:[^"]|"")*)"/g)?.map((c) => c.slice(1, -1).replace(/""/g, '"')) ?? []); const col = rows[0].indexOf(fmt.toUpperCase()); return rows.slice(1).filter((r) => r[0] === BANK.toUpperCase() && r[col] === '0').map((r) => r[1]); })() : BANK_ALL;
const BANK_STYLE = { amc: 'AMC Clinical station: 2 minutes reading then an 8-minute task at internship-entry standard; candidate instructions, information released only when asked, examination findings, results, model answer, marking domains and critical safety errors; Australian setting.', plab2: 'PLAB 2 station: 8 minutes, Foundation Year 2 standard, UK NHS setting, strong communication and safe-prescribing focus.', nac: 'Canadian NAC OSCE station: residency-entry standard, Canadian setting, social determinants and capacity where relevant.', nzrex: 'NZREX Clinical station: internship-entry standard, New Zealand setting, communication, professionalism and Māori/Pacific cultural safety where relevant.', mrcgp: 'MRCGP SCA consultation: 12 minutes, independent UK GP, multimorbidity, uncertainty, safeguarding and continuity.', 'mrcgp-int': 'MRCGP International clinical case: family physician in South Asia or similar region, local infections, cultural and family context.', fracgp: 'RACGP CCE case: 15 minutes, independent Australian GP, individualised management, prescribing safety and MBS/PBS context.', facrrm: 'ACRRM StAMPS scenario: you are a rural GP in a small clinic; exactly 3 progressive questions (Q1 recognition and focused history; Q2 examination, bedside tests and first treatment; Q3 change and retrieval/communication).', frnzcgp: 'RNZCGP GPEP case: New Zealand GP, equity, Hauora Māori, whānau-centred care.', ccfp: 'CCFP simulated office oral: 15 minutes, Canadian family physician, patient-centred method (feelings, ideas, function, expectations), preventive care.' };
import { loadCp, saveCp, pending, record } from './exam-checkpoints.mjs';
// --book <name> (owner 15 Dec 2026): seeds from drafts/book-topics/<name>.json (scripts/extract-book-topics.py); new narrative, names and setting, never source wording; options shuffled; tagged with matched AMC/PLAB/NAC exams.
const BOOK = arg('--book', null), BOOK_S = BOOK ? JSON.parse(readFileSync(`drafts/book-topics/${BOOK}.json`, 'utf8')) : [];
const BOOK_BY = new Map(BOOK_S.map((x) => [x.seed, x]));
const CPK = BOOK ? `book:${BOOK}` : BANK;
const CP = CPK ? loadCp() : null, BANK_TODO = BOOK ? pending(CP, CPK, fmt, BOOK_S.map((x) => x.seed)) : BANK ? pending(CP, BANK, fmt, BANK_T) : [];
if (CPK) console.log(JSON.stringify({ bank: CPK, fmt, pending: BANK_TODO.length }));
const SHEET_TOPICS = TOPIC_N.filter((n) => existsSync(`src/data/pres/${n}.json`)).map(sheetTopic);
for (let c = 0; c < calls; c++) {
  if (CPK && c >= BANK_TODO.length) break;
  if (!HARD && !SHEET_TOPICS.length && !BANK && !BOOK && have() >= TARGET[fmt]) { console.log(JSON.stringify({ fmt, done: true, count: have() })); break; }
  const level = HARD ? (c % 5 < 3 ? 'Difficult' : 'Very difficult') : LEVEL_MIX[(Date.now() / 1000 | 0) % 5], topic0 = FROM_CASES && CASE_T.length ? `a station adapted from this case (change names, ages, numbers and setting; keep the ${fmt.toUpperCase()} format): ${CASE_T[Math.floor(Math.random() * CASE_T.length)]}` : TOPICS[Math.floor(Math.random() * TOPICS.length)];
  // MCQ topics: 40% presentations, 60% conditions (owner 2 Dec 2026); unused titles first; internal tag `from` only.
  let topic = topic0, fromTag; if (fmt === 'mcq' && !HARD) { const pres = c % 5 < 2; const pool = pres ? PRES_T : COND_T; const fresh = pool.filter((x) => !USED.has(x.id)); const pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))]; USED.add(pick.id); writeFileSync(USED_F, JSON.stringify([...USED])); fromTag = pick.id; topic = pres ? `the presentation "${pick.t}" (write from the symptom side; the story must not name the cause)` : `the condition "${pick.t}" (its diagnosis, investigation, treatment or management; the story must not name it)`; }
  if (SHEET_TOPICS.length) { const tp = SHEET_TOPICS[c % SHEET_TOPICS.length]; topic = tp.t; fromTag = tp.id; }
  const bankTopic = CPK ? BANK_TODO[c] : null;
  if (BOOK) { const b = BOOK_BY.get(bankTopic); topic = `an ORIGINAL item testing the same teaching point as this study note (section "${b.section}"): "${b.seed}". Write a completely new narrative: new patient first name, different age, sex where clinically free, setting (Australian general practice unless the exam below says otherwise), story and wording; never reuse any phrase of the note; new options in a different order.${Object.keys(b.exams).length ? ' Exam topics: ' + Object.entries(b.exams).map(([k, v]) => k + ' – ' + v).join('; ') + '.' : ''}`; }
  if (BANK && !BOOK) topic = `this exam topic (write an original case; do not copy wording): ${bankTopic}. Style: ${BANK_STYLE[BANK]}`;
  // 40% "step already taken → next step" MCQs (owner 3 Dec 2026, from RACGP/ACRRM samples); internal tag step_on only.
  const stepOn = fmt === 'mcq' && !HARD && (c % 5 === 1 || c % 5 === 3) ? STEP_ON[Math.floor(c / 5) % STEP_ON.length] : null;
  const qtype = stepOn ? stepOn.qtype : MCQ_ROTATION[c % MCQ_ROTATION.length];
  let etype = EMQ_ROTATION[c % EMQ_ROTATION.length]; if (etype === 'other') { const ks = Object.keys(EMQ_OTHER); etype = ks[(Date.now() / 1000 | 0) % ks.length]; }
  const elead = EMQ_LEAD[etype] ?? EMQ_OTHER[etype];
  const lead = fmt === 'emq' ? ` Every set is question_type "${etype}" with lead_in "${elead}"; every option is a ${etype === 'diagnosis' ? 'diagnosis' : etype === 'investigation' ? 'single test or imaging study' : etype === 'management' ? 'concrete management step' : etype + ' choice'} (no mixing kinds); each vignette stem 35-50 words of symptoms, signs, concerns, background and circumstances; results allowed only if no single result gives the answer away (longer only when it carries a chart, table or pathology report), one short paragraph.` : fmt === 'mcq' ? ` Every item is question_type "${qtype}": ${MCQ_TYPES[qtype]}.${stepOn ? ' ' + stepOn.ask : ''}${HARD ? COMPOUND : ''}` : '';
  let items = [];
  try {
    const r = await generateResponse({ model: MODEL, instructions: RULES,
      input: [{ role: 'user', content: `Return JSON {"items":[...]} with ${per} distinct ${fmt.toUpperCase()} items on ${topic}, all at level "${level}" (${LEVEL_DESC[level]}). Each item shape: ${SHAPE[fmt]}. Vary age, setting and sex.${lead}${SBA && fmt === 'mcq' ? ' Single-best-answer (SBA) pattern: one best answer and four plausible, homogeneous options of similar length; never all/none of the above.' : ''}` }],
      text: { format: { type: 'json_object' } } });
    items = (JSON.parse(textOf(r)).items ?? []).map((i) => (fmt === 'mcq' ? { ...i, question_type: qtype, ...(stepOn ? { step_on: stepOn.key } : {}) } : fmt === 'emq' ? { ...i, question_type: etype, lead_in: elead } : i)).filter(HARD && fmt === 'mcq' ? hardOk : ok[fmt]).map((i) => ({ ...i, ...(HARD ? { hard: true } : {}), difficulty: level === 'Very difficult' ? 'very difficult' : level === 'Difficult' ? 'difficult' : 'moderate', topic: fromTag ? (SHEET_TOPICS.find((x) => x.id === fromTag)?.g ?? (fromTag.startsWith('P') ? PRES_T : COND_T).find((x) => x.id === fromTag)?.g ?? 'mental health') : topic, ...(fromTag ? { from: fromTag } : {}), ...(BANK ? { exams: [BANK] } : {}), source: 'AI-generated (development)', citation: i.citation && i.citation.title ? i.citation : undefined, review: 'AI-drafted, unreviewed' }));
  } catch (e) {
    if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
    console.log(JSON.stringify({ error: String(e?.code ?? e?.message) })); if (CPK) saveCp(record(CP, CPK, fmt, bankTopic, false)); continue;
  }
  if (BOOK && items.length) { const b = BOOK_BY.get(bankTopic); items = items.map((i) => { const x = { ...i, exams: Object.keys(b.exams), topic: b.exams.amc ?? b.exams.plab2 ?? b.exams.nac ?? b.section }; if (fmt === 'mcq' && Array.isArray(x.options) && Number.isInteger(x.correct_index)) { const ord = x.options.map((_, n) => n).sort(() => Math.random() - 0.5); const ex = x.option_by_option_v4; x.options = ord.map((n) => i.options[n]); if (Array.isArray(ex) && ex.length === ord.length) x.option_by_option_v4 = ord.map((n) => ex[n]); x.correct_index = ord.indexOf(i.correct_index); } return x; }); }
  if (items.length) {
    writeFileSync(resolve(OUT, `${fmt}-${Date.now()}.json`), JSON.stringify({ [fmt]: items }), { flag: 'wx' });
    if (!NO_IMPORT) execFileSync('python3', ['scripts/import-exam-studio.py', 'drafts/exam-studio-src'], { stdio: 'ignore' });
  }
  if (CPK) saveCp(record(CP, CPK, fmt, bankTopic, items.length > 0));  // after the draft file is on disk
  console.log(JSON.stringify({ fmt, call: c + 1, added: items.length, count: have() }));
}
