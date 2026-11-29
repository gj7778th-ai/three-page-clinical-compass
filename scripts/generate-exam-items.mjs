// DEVELOPMENT ONLY. Writes missing Exam Studio items with AI (owner approved, 29 Nov 2026), marked
// "AI-drafted, unreviewed", into drafts/ai-generated/exam/; then rebuild with scripts/import-exam-studio.py.
// The published app makes no AI calls. Usage: bun scripts/generate-exam-items.mjs --format mcq --calls 10 --per 20
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { generateResponse, PaymentRequiredError, PermissionDeniedError } from '@lovable.dev/ai-gateway';

export const MODEL = 'openai/gpt-6.1-terra';
const TARGET = { mcq: 7000, emq: 5000, kfp: 1000, stamps: 1000, cce: 600, osce: 600 }; // emq = sets of 8–10 cases (~4,000 cases)
const SHAPE = {
  mcq: '{"title","scenario" (AKT-style vignette of 90-180 words: age, sex, setting, presenting history, relevant past/medicines/social history, examination with vital signs, and results where useful; ends with a lead-in such as "What is the most appropriate next step in management?", "What is the best next investigation?", "What is the most likely diagnosis?" or "Which is the most appropriate medicine?"),"question_type","options":[5 strings],"correct_index":0-4,"explanation","answer_explanation_brief","option_by_option_v4":[5 strings, why each is right/wrong]}',
  emq: '{"theme","options":[12-15 strings],"vignettes":[8-10 x {"stem","answer_index","answer_text","brief_explanation"}]}',
  kfp: '{"title","scenario","task" ("Select up to N…"),"options":[10-15 strings],"correct_indices":[2-6 ints],"answer_texts":[…],"explanation","option_by_option_v4":[one per option]}',
  stamps: '{"title","scenario" (rural/remote ACRRM StAMPS),"tasks":[4 strings],"examiner_essentials","critical_errors","scoring_guidance"}',
  cce: '{"title","scenario","candidate_instructions","simulated_patient_opening","actor_prompts":[3-5],"model_answer","examiner_checklist" (RACGP domains with marks),"critical_errors":[…],"time_minutes":"15"}',
  osce: '{"title","alignment","scenario","candidate_task","simulated_patient_opening","actor_prompts":[3-5],"examiner_rubric","model_answer_brief","critical_errors","timing":"8–10 minutes"}',
};
const TOPICS = ['cardiology','respiratory','gastroenterology','endocrinology & diabetes','renal & urology','neurology','psychiatry & mental health','paediatrics','neonatology','obstetrics','gynaecology','sexual & reproductive health','men\'s health','older persons & palliative care','musculoskeletal & sports','dermatology','ophthalmology','ENT','infectious diseases & travel','haematology','oncology','emergency & trauma','Aboriginal & Torres Strait Islander health','rural & remote medicine','prescribing & pharmacology','preventive care & screening','ethics, law & professionalism','addiction medicine','occupational medicine','evidence-based medicine & statistics','allergy & immunology','genetics'];
// MCQ lead-in rotation: 30% diagnosis, 30% next step in management, 25% best next investigation, 15% treatment.
export const MCQ_TYPES = { diagnosis: 'What is the most likely diagnosis? Options are 5 diagnoses from one differential, including masquerades and not-to-be-missed causes; the key turns on a subtle sign, timeline or test pattern; explanation says why each other diagnosis is less likely', management: 'What is the most appropriate next step in management? Options are 5 management steps', investigation: 'What is the best next investigation? Options are 5 investigations', treatment: 'What is the most appropriate medicine or treatment? Options are 5 treatments' };
export const MCQ_ROTATION = [...Array(6).fill('diagnosis'), ...Array(6).fill('management'), ...Array(5).fill('investigation'), ...Array(3).fill('treatment')];
const LEVEL_MIX = ['Moderate','Moderate','Difficult','Difficult','Very difficult'];
const LEVEL_DESC = { Moderate: 'typical fellowship candidate standard', Difficult: 'subtle discriminators, competing priorities, two-step reasoning', 'Very difficult': 'rare-but-important or atypical presentations, multimorbidity, guideline nuance; only strong candidates answer correctly' };
const GUIDE = readFileSync('scripts/exam-style-guide.md', 'utf8');
const RULES = `Follow this item-writing guide strictly:\n${GUIDE}\n\nYou write original postgraduate family-medicine exam items (RACGP AKT/KFP/CCE, ACRRM StAMPS, OSCE). Base every diagnosis, investigation and treatment on Therapeutic Guidelines, AMH, RACGP guidelines and Red Book, AJGP (Australian Journal of General Practice), American Family Physician, BMJ and BMJ Best Practice, Australian Immunisation Handbook, PBS/MBS, and Australian, UK (NICE, SIGN) and international guidelines. The title must not name the diagnosis or answer (use a neutral title such as 'Breathless 68-year-old man'); the stem never states the diagnosis being tested. Every option must fit the nature of the case and the body site or system in question; never offer a treatment or option from an unrelated condition, organ or site. Generic medicine names only (vaccine brand names allowed). New patient names, original wording; never copy textbook text. EMQ sets must have 8-10 vignettes. KFP: 10-15 options, select up to 5-6 where appropriate. Clinically accurate, one defensible key. Every item also has "citation": {"publisher","title","section","url"} naming the real guideline the key follows (eTG, AMH, RACGP, AJGP, Red Book, Immunisation Handbook, BMJ Best Practice, NICE, AAFP); use the publisher's real public URL and never invent a DOI.
MCQs must be complex and tricky: mostly next step in management, best next investigation, most appropriate treatment or most likely diagnosis; few pure recall items. All 5 options are homogeneous (all investigations, or all management steps, or all diagnoses), similar in length and grammar, and each is plausible to a partly prepared candidate: include correct-but-later steps, right action wrong timing or dose, reasonable alternatives that the vignette's details rule out, and common candidate errors. Never include absurd, unrelated or obviously wrong options, and never let length or wording give away the key. The key depends on a subtle detail in the stem.
KFPs: medium-length case (100-160 words, never longer) that evolves over 2-4 questions (new results or a change in condition before each next-step question); 10-15 options that are all plausible and homogeneous for that question, with near-miss distractors (right test wrong order, reasonable but less urgent actions); scoring penalises over-selection.
StAMPS, CCE and OSCE: the scenario field alone must be 150-250 words; complex, realistic cases with competing priorities (multimorbidity, a hidden agenda, a safety issue, ethics, rural resource limits or cultural safety) that the candidate must uncover; actor prompts that reveal key facts only when asked; examiner checklists that reward the subtle discriminators and list critical errors a weaker candidate would make; at least one question on next step in management or investigation with several defensible options to weigh.`;
/** Harder-MCQ gate: long stem and options of similar length so the key is not guessable. */
export function plausibleMcq(i) {
  const words = String(i.scenario ?? '').trim().split(/\s+/).length;
  const lens = (i.options ?? []).map((o) => String(o).length);
  return words >= 80 && Math.max(...lens) <= 2.5 * Math.max(8, Math.min(...lens));
}
const words = (t) => String(t ?? "").trim().split(/\s+/).filter(Boolean).length;
const ok = {
  mcq: (i) => i.question_type in MCQ_TYPES && Array.isArray(i.options) && i.options.length >= 5 && Number.isInteger(i.correct_index) && i.correct_index < i.options.length && plausibleMcq(i),
  emq: (i) => Array.isArray(i.options) && i.options.length >= 8 && Array.isArray(i.vignettes) && i.vignettes.length >= 8 && i.vignettes.length <= 10 && i.vignettes.every((v) => Number.isInteger(v.answer_index) && v.answer_index < i.options.length),
  kfp: (i) => words(i.scenario ?? i.case ?? i.stem) >= 90 && words(i.scenario ?? i.case ?? i.stem) <= 180 && Array.isArray(i.options) && i.options.length >= 10 && Array.isArray(i.correct_indices) && i.correct_indices.length && i.correct_indices.every((n) => Number.isInteger(n) && n < i.options.length),
  stamps: (i) => i.title && words(i.scenario) >= 90 && Array.isArray(i.tasks) && i.tasks.length >= 3,
  cce: (i) => i.title && words(i.scenario) >= 90 && i.model_answer && Array.isArray(i.critical_errors) && i.critical_errors.length >= 2,
  osce: (i) => i.title && words(i.scenario) >= 80 && i.candidate_task,
};
const arg = (k, d) => { const a = process.argv.indexOf(k); return a > 0 ? process.argv[a + 1] : d; };
const fmt = arg('--format', 'mcq'), calls = Number(arg('--calls', 5)), per = Number(arg('--per', fmt === 'emq' ? 2 : 8));
const OUT = resolve('drafts/ai-generated/exam'); mkdirSync(OUT, { recursive: true });
const have = () => { const f = JSON.parse(readFileSync('public/exam-studio/index.json', 'utf8')).formats[fmt]; return (fmt === 'emq' ? f?.cases : f?.count) ?? 0; }; // EMQ target counts cases
const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? '').join('') ?? '';

// --from-draft <book>: reword questions from drafts/book-extracts/<book>/chunks.json (owner request 29 Nov 2026).
// Keeps only the clinical point; new names, wording, option order; keys checked against Australian guidance.
const fromDraft = arg('--from-draft', null);
if (fromDraft) {
  const dir = resolve('drafts/book-extracts', fromDraft);
  const { title, chunks } = JSON.parse(readFileSync(resolve(dir, 'chunks.json'), 'utf8'));
  const doneFile = resolve(dir, 'done.json');
  const done = new Set(existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : []);
  for (const ch of chunks) {
    if (done.has(ch.id)) continue;
    const level = LEVEL_MIX[done.size % 5];
    const prompt = `Below is raw text (pages ${ch.pages.join('-')}) from the book "${title}". It contains exam questions (single best answer and/or extended matching sets), sometimes with answers. For EVERY complete question, write an ORIGINAL reworded item that tests the same clinical point: new patient name, age and setting (Australian general practice or ED where sensible), new wording, options re-ordered, generic medicine names, Australian units. Never copy sentences from the book. If the book's answer conflicts with current Australian guidance (Therapeutic Guidelines, AMH, RACGP), key the guideline answer and say so in the explanation. Single-best-answer questions become MCQs (shape ${SHAPE.mcq}, plus "question_type" one of diagnosis|management|investigation|treatment); MCQ stems must be at least 90 words, expanded with relevant history, examination and results. Extended-matching sets become EMQs (shape ${SHAPE.emq}), adding cases to reach 8-10. Default level "${level}" unless the item is clearly easier or harder; add "level" field: Moderate|Difficult|Very difficult. Return JSON {"mcq":[...],"emq":[...]}.\n\nRAW TEXT:\n${ch.text.slice(0, 14000)}`;
    let out = { mcq: [], emq: [] };
    try {
      const r = await generateResponse({ model: MODEL, instructions: RULES, input: [{ role: 'user', content: prompt }], text: { format: { type: 'json_object' } } });
      const j = JSON.parse(textOf(r));
      for (const f of ['mcq', 'emq']) {
        out[f] = (j[f] ?? []).filter(ok[f]).map((i) => {
          const lv = ['Moderate', 'Difficult', 'Very difficult'].includes(i.level) ? i.level : level;
          return { ...i, difficulty: lv === 'Very difficult' ? 'very difficult' : lv === 'Difficult' ? 'difficult' : 'moderate', topic: i.topic ?? 'general practice', source: `Adapted from ${title}`, citation: i.citation && i.citation.title ? i.citation : undefined, review: 'AI-drafted, unreviewed' };
        });
      }
    } catch (e) {
      if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
      console.log(JSON.stringify({ chunk: ch.id, error: String(e?.code ?? e?.message) })); continue;
    }
    for (const f of ['mcq', 'emq']) if (out[f].length) writeFileSync(resolve(OUT, `${f}-book-${ch.id}-${Date.now()}.json`), JSON.stringify({ [f]: out[f] }), { flag: 'wx' });
    if (out.mcq.length || out.emq.length) execFileSync('python3', ['scripts/import-exam-studio.py', 'drafts/exam-studio-src'], { stdio: 'ignore' });
    done.add(ch.id); writeFileSync(doneFile, JSON.stringify([...done]));
    console.log(JSON.stringify({ chunk: ch.id, mcq: out.mcq.length, emq: out.emq.length }));
  }
  process.exit(0);
}

for (let c = 0; c < calls; c++) {
  if (have() >= TARGET[fmt]) { console.log(JSON.stringify({ fmt, done: true, count: have() })); break; }
  const level = LEVEL_MIX[(Date.now() / 1000 | 0) % 5], topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  const qtype = MCQ_ROTATION[c % MCQ_ROTATION.length];
  const lead = fmt === 'mcq' ? ` Every item is question_type "${qtype}": ${MCQ_TYPES[qtype]}.` : '';
  let items = [];
  try {
    const r = await generateResponse({ model: MODEL, instructions: RULES,
      input: [{ role: 'user', content: `Return JSON {"items":[...]} with ${per} distinct ${fmt.toUpperCase()} items on ${topic}, all at level "${level}" (${LEVEL_DESC[level]}). Each item shape: ${SHAPE[fmt]}. Vary age, setting and sex.${lead}` }],
      text: { format: { type: 'json_object' } } });
    items = (JSON.parse(textOf(r)).items ?? []).map((i) => (fmt === 'mcq' ? { ...i, question_type: qtype } : i)).filter(ok[fmt]).map((i) => ({ ...i, difficulty: level === 'Very difficult' ? 'very difficult' : level === 'Difficult' ? 'difficult' : 'moderate', topic, source: 'AI-generated (development)', citation: i.citation && i.citation.title ? i.citation : undefined, review: 'AI-drafted, unreviewed' }));
  } catch (e) {
    if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) { console.log(JSON.stringify({ stopped: e.code })); break; }
    console.log(JSON.stringify({ error: String(e?.code ?? e?.message) })); continue;
  }
  if (items.length) {
    writeFileSync(resolve(OUT, `${fmt}-${Date.now()}.json`), JSON.stringify({ [fmt]: items }), { flag: 'wx' });
    execFileSync('python3', ['scripts/import-exam-studio.py', 'drafts/exam-studio-src'], { stdio: 'ignore' });
  }
  console.log(JSON.stringify({ fmt, call: c + 1, added: items.length, count: have() }));
}
