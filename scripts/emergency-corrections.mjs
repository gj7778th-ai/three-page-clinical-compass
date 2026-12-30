// Source-checked corrections to EMG sheets. Deterministic and guarded: every edit names the wording it expects to find,
// so it never overwrites a sheet that has changed, and re-running changes nothing. This is an AI comparison against the
// listed sources — NOT clinician approval; the sheets keep review "AI-drafted, unreviewed".
// Usage: bun scripts/emergency-corrections.mjs [--check]   (report: drafts/emergency-review/)
import fs from 'node:fs';

export const CHECKED = '15 December 2026';
export const SRC = {
  ANZCOR119: { title: 'ANZCOR Guideline 11.9 – Managing acute dysrhythmias', org: 'ANZCOR', version: 'Checked 30 December 2026', url: "https://www.anzcor.org/home/adult-advanced-life-support/guideline-11-9-managing-acute-dysrhythmias" },
  ACS2025: { title: 'Australian clinical guideline for diagnosing and managing acute coronary syndromes', org: 'Heart Foundation and CSANZ', version: '2025; checked 30 December 2026', url: "https://www.csanz.edu.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/27eaa826-3ee2-4eae-a5a4-1da05ca08eed/NHFA-CSANZ-Comprehensive%20Australian%20Clinical%20Guideline%20for%20Diagnosing-Managing%20Acute%20Coronary%20Syndromes%202025%20%28April%202025%29.pdf" },
  ASCIA: { title: 'ASCIA Guidelines – Acute Management of Anaphylaxis', org: 'Australasian Society of Clinical Immunology and Allergy', version: '2026 (web page updated December 2026)', url: 'https://allergy.org.au/hp/anaphylaxis/acute-management-guidelines/' },
  ASCIA_INITIAL: { title: 'ASCIA Initial Management of Anaphylaxis flowchart', org: 'ASCIA', version: '2026', url: 'https://allergy.org.au/wp-content/uploads/ASCIA_HP_Initial_Anaphylaxis_Management_Flowchart_2026.pdf' },
  ASCIA_REFRACTORY: { title: 'ASCIA Management of Refractory Anaphylaxis flowchart', org: 'ASCIA', version: '2026 v2', url: 'https://allergy.org.au/wp-content/uploads/ASCIA_HP_Refractory_Anaphylaxis_Management_Flowchart_2026_v2.pdf' },
  ASCIA_DOSES: { title: 'ASCIA Adrenaline (Epinephrine) Doses for Anaphylaxis', org: 'ASCIA', version: '2026', url: 'https://allergy.org.au/wp-content/uploads/ASCIA_HP_Adrenaline_Doses_Anaphylaxis_2026.pdf' },
  ASCIA_TICK: { title: 'Tick Allergy', org: 'ASCIA', version: 'page updated December 2026 (content April 2024)', url: 'https://www.allergy.org.au/patients/insect-allergy-bites-and-stings/tick-allergy' },
  ANZCOR4: { title: 'ANZCOR Guideline 4 – Airway', org: 'Australian and New Zealand Committee on Resuscitation', version: 'approved April 2021', url: 'https://www.anzcor.org/home/basic-life-support/guideline-4-airway' },
  ANZCOR8: { title: 'ANZCOR Guideline 8 – Cardiopulmonary Resuscitation (CPR)', org: 'ANZCOR', version: 'approved April 2021', url: 'https://www.anzcor.org/home/basic-life-support/guideline-8-cardiopulmonary-resuscitation-cpr/' },
  ANZCOR121: { title: 'ANZCOR Guideline 12.1 – Paediatric Basic Life Support (PBLS) for health professionals', org: 'ANZCOR', version: 'approved April 2026', url: 'https://www.anzcor.org/home/paediatric-advanced-life-support/guideline-12-1-paediatric-basic-life-support-pbls-for-health-professionals' },
  ACI_LIMB: { title: 'Isolated limb injury – adult', org: 'NSW Agency for Clinical Innovation', version: 'checked 15 December 2026', url: 'https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury' },
  ACI_NV: { title: 'Neurovascular and skin assessment – adult', org: 'NSW Agency for Clinical Innovation', version: 'checked 15 December 2026', url: 'https://aci.health.nsw.gov.au/ecat/adult/assessment/neurovascular-skin' },
  RCH_FRACTURES: { title: 'Clinical Practice Guidelines – Fractures (paediatric)', org: 'Royal Children’s Hospital Melbourne', version: 'checked 15 December 2026', url: 'https://www.rch.org.au/clinicalguide/fractures/' },
  BOAST4: { title: 'BOAST – Open Fractures (UK supplemental guidance)', org: 'British Orthopaedic Association', version: 'checked 15 December 2026', url: 'https://www.boa.ac.uk/resource/boast-4-pdf.html' },
  BOAST10: { title: 'BOAST – Diagnosis and Management of Compartment Syndrome of the Extremities (UK supplemental guidance)', org: 'British Orthopaedic Association', version: 'checked 15 December 2026', url: 'https://www.boa.ac.uk/resource/boast-10-pdf.html' },
};
const ref = (k) => `${SRC[k].org === 'ASCIA' || SRC[k].org === 'ANZCOR' ? '' : SRC[k].org + '. '}${SRC[k].title}. ${SRC[k].version[0].toUpperCase()}${SRC[k].version.slice(1)}; checked ${CHECKED}. ${SRC[k].url}`;
const R = Object.fromEntries(Object.keys(SRC).map((k) => [k, ref(k)]));
R.PLAN = `ASCIA. Action Plan for Anaphylaxis (linked from the 2026 guideline; checked ${CHECKED}). https://allergy.org.au/hp/anaphylaxis/ascia-action-plan-for-anaphylaxis`;

const FLUID = '0.9% intravenous or intraosseous: 10–20 mL/kg rapid bolus for hypotension or shock; reassess and repeat according to response, with expert advice.';
const OVERNIGHT = 'Overnight observation is strongly recommended after severe or refractory anaphylaxis (repeated adrenaline, intravenous fluid resuscitation or infusion), previous severe, refractory or biphasic anaphylaxis, severe asthma, arrhythmia or mast-cell disorder, living alone or far from medical care, or presentation late in the evening.';
const NOSTAND = 'No standing or walking until haemodynamically stable — usually at least 1 hour after one adrenaline dose and 4 hours after more than one; move by stretcher or trolley.';
const PCPR = '30 compressions to 2 breaths; clinicians trained in paediatric basic life support use 15 compressions to 2 breaths, giving 2 initial breaths first if a bag-mask is immediately at hand';
const ALT = 'ALTERNATIVE DIAGNOSIS ONLY — ';
const ARREST = 'CARDIAC ARREST ONLY — ';
const NOMED = { step: 'Medicines', detail: 'No medicine relieves a mechanical obstruction. The adrenaline doses listed are only for a different diagnosis (anaphylaxis) or for cardiac arrest during advanced life support.' };

// [id, op, path, expect (substring of current wording, or null), value, reason, sources]
export const EDITS = [
  // ───────── EMG-005 Anaphylaxis after a vaccination
  ['EMG-005', 'set', ['first5Minutes', 3], '2–3 adrenaline doses', 'If airway, breathing or circulation problems persist after 2 adrenaline doses, treat as refractory anaphylaxis: call for expert help now (ambulance clinician, retrieval or emergency/critical-care specialist) and keep giving intramuscular adrenaline every 5 minutes.', 'Refractory threshold is 2 doses, not 2–3', ['ASCIA_INITIAL', 'ASCIA_REFRACTORY']],
  ['EMG-005', 'set', ['management', 1, 'detail'], 'Do not hold an infant upright', `Lay flat; consider raising the legs if circulation is compromised. If breathing is difficult, allow sitting with legs outstretched (not on a chair); if unconscious, vomiting or pregnant, place on the side — left side in pregnancy. Hold an infant or young child flat, never upright or over the shoulder. ${NOSTAND}`, 'Positioning made complete; added the stable-before-standing rule', ['ASCIA']],
  ['EMG-005', 'set', ['management', 3, 'detail'], '2–3 doses', 'Repeat intramuscular adrenaline every 5 minutes while airway, breathing or circulation problems persist. If there is no improvement after 2 doses this is refractory anaphylaxis: call for expert help (emergency, intensive care, anaesthetics or retrieval) and continue intramuscular adrenaline every 5 minutes until an expert-led, pump-controlled, continuously monitored intravenous adrenaline infusion is running under a local protocol. Intravenous adrenaline boluses are not recommended for anaphylaxis outside cardiac arrest or specialist critical-care direction.', 'Refractory threshold 2 doses; continue intramuscular doses until infusion; bolus wording aligned', ['ASCIA_INITIAL', 'ASCIA_REFRACTORY', 'ASCIA_DOSES']],
  ['EMG-005', 'set', ['reassessment', 2], '2–3 IM adrenaline doses', 'Persistent compromise after 2 intramuscular adrenaline doses is refractory anaphylaxis and requires urgent specialist or retrieval support.', 'Refractory threshold is 2 doses', ['ASCIA_REFRACTORY']],
  ['EMG-005', 'set', ['medications', 1, 'adult'], 'up to 1 L rapidly', `Sodium chloride ${FLUID}`, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg); the fixed 1 L figure is not in the guideline', ['ASCIA_INITIAL', 'ASCIA_REFRACTORY']],
  ['EMG-005', 'set', ['medications', 1, 'child'], '20 mL/kg rapidly IV or IO', `Sodium chloride ${FLUID}`, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-005', 'set', ['medications', 2, 'adult'], '4–12 puffs', '100 micrograms per puff by metered-dose inhaler and spacer: 8–12 puffs; or 5 mg nebulised. Repeat according to response and clinical advice.', 'Adult adjunct salbutamol range aligned with ASCIA (8–12 puffs)', ['ASCIA']],
  ['EMG-005', 'set', ['disposition', 1], 'longer or overnight observation may be needed', `Observe in hospital for at least 4 hours after the last adrenaline dose. ${OVERNIGHT}`, 'Overnight observation is "strongly recommended", with the ASCIA risk list', ['ASCIA']],
  ['EMG-005', 'ref', 'Acute Management of Anaphylaxis. Current version', R.ASCIA, 'Dated, linked source', ['ASCIA']],
  ['EMG-005', 'ref', null, R.PLAN, 'Action plan link added', ['ASCIA']],

  // ───────── EMG-006 Refractory anaphylaxis
  ['EMG-006', 'set', ['management', 1, 'detail'], 'start a titratable IV adrenaline infusion only with', 'After two appropriate intramuscular doses with persistent airway, breathing or circulatory compromise, call for expert help (emergency, intensive care, anaesthetics or retrieval). Start an intravenous adrenaline infusion only under that expert direction and a local protocol, on a dedicated line (not piggybacked, and not on the blood-pressure-cuff arm), with continuous ECG and oxygen saturation and frequent blood pressure. Continue intramuscular adrenaline every 5 minutes until the infusion is running. If an infusion cannot be provided, keep giving intramuscular adrenaline, fluids and oxygen and transfer urgently. Intravenous adrenaline boluses are not recommended.', 'Added dedicated line, monitoring, the no-infusion pathway and explicit bolus warning', ['ASCIA_REFRACTORY', 'ASCIA', 'ASCIA_DOSES']],
  ['EMG-006', 'set', ['management', 2, 'detail'], 'Use bag-mask ventilation if required', 'Use bag-mask ventilation if required. For stridor or partial upper-airway obstruction give nebulised adrenaline (5 mL of 1 mg/mL) while expert airway help is called. Give inhaled salbutamol for persistent bronchospasm, in addition to — not instead of — adrenaline.', 'Nebulised adrenaline for upper-airway obstruction added', ['ASCIA_REFRACTORY', 'ASCIA']],
  ['EMG-006', 'set', ['medications', 1, 'adult'], '0.6 mL/kg/hour', 'Expert-directed only. Emergency department or tertiary setting: 1 mg (1 mL of 1 mg/mL) in 100 mL of 0.9% sodium chloride; start at 0.5 mL/kg/hour (about 0.1 microgram/kg/minute) by infusion pump only. Non-tertiary or pre-hospital setting, in consultation with a senior clinician and critical-care or retrieval service: 1 mg in 1,000 mL of 0.9% sodium chloride; start at about 5 mL/kg/hour (about 0.1 microgram/kg/minute). Titrate to response; no fixed maximum applicable to all patients.', 'Starting rate corrected from 0.6 to 0.5 mL/kg/hour as published; non-tertiary dilution added for rural use', ['ASCIA_DOSES', 'ASCIA_REFRACTORY']],
  ['EMG-006', 'set', ['medications', 1, 'child'], '0.6 mL/kg/hour', 'Same preparations and starting rates as for adults (0.5 mL/kg/hour of 1 mg in 100 mL, or about 5 mL/kg/hour of 1 mg in 1,000 mL; each about 0.1 microgram/kg/minute); titrate under paediatric critical-care or retrieval direction. No fixed universal maximum.', 'Starting rate corrected from 0.6 to 0.5 mL/kg/hour as published', ['ASCIA_DOSES']],
  ['EMG-006', 'set', ['medications', 1, 'notes'], 'Use a locally approved protocol', 'Use a locally approved protocol and independent concentration and rate check. Dedicated intravenous line; do not use the arm with the blood-pressure cuff. Continuous ECG, oxygen saturation and frequent blood pressure are essential. The dilute (1 mg in 1,000 mL) protocol is temporary because prolonged use risks fluid overload. Intravenous adrenaline errors can cause fatal arrhythmia or severe hypertension. Intravenous boluses are not recommended for anaphylaxis outside specialist critical-care or cardiac-arrest protocols.', 'Line, monitoring and fluid-overload cautions added', ['ASCIA_DOSES', 'ASCIA_REFRACTORY']],
  ['EMG-006', 'set', ['medications', 2, 'adult'], '1 L rapid IV bolus', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_REFRACTORY']],
  ['EMG-006', 'set', ['medications', 2, 'child'], '10–20 mL/kg rapid IV bolus', FLUID, 'Same wording for adult and child', ['ASCIA_REFRACTORY']],
  ['EMG-006', 'set', ['disposition', 1], 'Do not allow the patient to walk', `Do not allow the patient to walk or travel by private vehicle. ${NOSTAND}`, 'Stable-before-standing rule added', ['ASCIA']],
  ['EMG-006', 'set', ['disposition', 3], 'Hospital observation must be individualised', `Observe in hospital for at least 4 hours after the last adrenaline dose. ${OVERNIGHT}`, 'Minimum observation and overnight recommendation stated explicitly', ['ASCIA']],
  ['EMG-006', 'ref', 'ASCIA. Acute Management of Anaphylaxis Guidelines. n.d.', R.ASCIA, 'Dated, linked source', ['ASCIA']],
  ['EMG-006', 'ref', null, R.ASCIA_REFRACTORY, 'Flowchart link added', ['ASCIA_REFRACTORY']],
  ['EMG-006', 'ref', null, R.ASCIA_DOSES, 'Dose sheet link added', ['ASCIA_DOSES']],
  ['EMG-006', 'ref', null, R.PLAN, 'Action plan link added', ['ASCIA']],

  // ───────── EMG-057 Child with food anaphylaxis
  ['EMG-057', 'set', ['first30Seconds', 0], 'call for help, ambulance and AED', 'DRSABCD: check danger and response; call 000 for an ambulance, call for help and bring the AED.', 'Explicit call 000', ['ASCIA_INITIAL']],
  ['EMG-057', 'set', ['first30Seconds', 1], 'Lay child flat', 'Lay child flat; do not let them stand or walk. Hold a young child flat, never upright or over the shoulder.', 'Infant and young-child positioning', ['ASCIA']],
  ['EMG-057', 'set', ['first30Seconds', 3], 'start CPR 30:2', `If unresponsive and not breathing normally, start CPR (${PCPR}) and attach AED.`, 'General versus paediatric-trained CPR ratio distinguished', ['ANZCOR121', 'ANZCOR8']],
  ['EMG-057', 'set', ['first5Minutes', 1], 'Repeat intramuscular adrenaline every 5 minutes if symptoms persist', 'Repeat intramuscular adrenaline every 5 minutes while airway, breathing or circulation problems persist. No improvement after 2 doses is refractory anaphylaxis: call for expert help now and keep giving adrenaline every 5 minutes.', 'Early refractory escalation was missing from the first 5 minutes', ['ASCIA_INITIAL', 'ASCIA_REFRACTORY']],
  ['EMG-057', 'set', ['management', 0, 'detail'], 'Carry infants flat', `Lay flat; if breathing is difficult, allow sitting with legs outstretched. Hold infants and young children flat, never upright or over the shoulder. ${NOSTAND}`, 'Positioning completed', ['ASCIA']],
  ['EMG-057', 'set', ['management', 3, 'detail'], 'After two adrenaline doses', 'After two adrenaline doses without improvement, call for expert help for refractory anaphylaxis; continue intramuscular adrenaline every 5 minutes until an expert-led, monitored intravenous infusion is running under a local protocol. Intravenous boluses are not recommended. In infants, more than two doses can cause hypertension and tachycardia that mimic ongoing anaphylaxis — use blood pressure to guide further doses.', 'Continue intramuscular doses until infusion; infant caution added', ['ASCIA_REFRACTORY', 'ASCIA']],
  ['EMG-057', 'set', ['medications', 1, 'adult'], 'maximum 1 L per bolus', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg); the 1 L cap is not in the guideline', ['ASCIA_INITIAL']],
  ['EMG-057', 'set', ['medications', 1, 'child'], 'maximum 1 L per bolus', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-057', 'set', ['medications', 2, 'adult'], '4–12 puffs', '100 micrograms/puff inhaled via spacer, 8–12 puffs, or 5 mg nebulised, for persistent wheeze after adrenaline; repeat after 20 minutes if needed.', 'Adult adjunct salbutamol range aligned with ASCIA (8–12 puffs)', ['ASCIA']],
  ['EMG-057', 'set', ['disposition', 2], 'Consider overnight admission', OVERNIGHT, 'Overnight observation is "strongly recommended", with the ASCIA risk list', ['ASCIA']],
  ['EMG-057', 'ref', 'ASCIA. Guidelines: Acute management of anaphylaxis. n.d.', R.ASCIA, 'Dated, linked source', ['ASCIA']],
  ['EMG-057', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ['EMG-057', 'ref', null, R.PLAN, 'Action plan link added', ['ASCIA']],

  // ───────── EMG-058 Insect sting anaphylaxis
  ['EMG-058', 'set', ['first30Seconds', 0], 'send for help, open airway', 'DRSABCD: check danger and response; call 000 for an ambulance and send for help; open airway and assess breathing.', 'First 30 seconds had no explicit call 000', ['ASCIA_INITIAL']],
  ['EMG-058', 'set', ['first5Minutes', 3], 'Remove any visible stinger promptly', 'Bee sting: flick out a visible sting promptly. Tick: do not pull, squeeze or tweezer it — freeze it (ether-containing spray) and let it drop off. Never delay adrenaline for either.', 'Sting and tick handled differently', ['ASCIA_INITIAL', 'ASCIA_TICK']],
  ['EMG-058', 'set', ['first5Minutes', 4], 'If persistent after two adrenaline doses', 'No improvement after two adrenaline doses is refractory anaphylaxis: call for expert help and keep giving intramuscular adrenaline every 5 minutes until an expert-led infusion is running.', 'Continue intramuscular doses until infusion', ['ASCIA_REFRACTORY']],
  ['EMG-058', 'set', ['primarySurvey', 4, 'act'], 'Remove stinger', 'Flick out a bee sting; freeze a tick rather than pulling it; prevent heat loss and repeat ABCDE.', 'Sting and tick handled differently', ['ASCIA_INITIAL', 'ASCIA_TICK']],
  ['EMG-058', 'set', ['discriminatingQuestions', 0, 'consider'], 'Hymenoptera anaphylaxis', 'Bee, wasp or ant (Hymenoptera) anaphylaxis, tick-bite anaphylaxis, multiple-sting toxicity or another exposure. After an insect sting, abdominal pain or vomiting alone counts as a sign of anaphylaxis.', 'Tick included; insect-specific abdominal sign added', ['ASCIA', 'ASCIA_TICK']],
  ['EMG-058', 'set', ['management', 0, 'detail'], 'Avoid sudden posture changes', `Lay flat; if breathing is difficult, allow sitting with legs extended. ${NOSTAND}`, 'Stable-before-standing rule added', ['ASCIA']],
  ['EMG-058', 'set', ['management', 3, 'detail'], 'After two intramuscular doses', 'After two intramuscular doses with persisting airway, breathing or circulation compromise, call for critical-care help; continue intramuscular adrenaline every 5 minutes and fluids until an expert-led, monitored infusion is running under a local protocol. Intravenous boluses are not recommended.', 'Infusion is expert-led per protocol; continue intramuscular doses meanwhile', ['ASCIA_REFRACTORY']],
  ['EMG-058', 'set', ['medications', 1, 'adult'], '0.5–1 mL/kg/hour', 'Refractory, expert-directed only: intravenous infusion of 1 mg in 100 mL of 0.9% sodium chloride (10 micrograms/mL); start 0.5 mL/kg/hour by infusion pump; specialist titrates; no fixed maximum. Non-tertiary alternative on critical-care advice: 1 mg in 1,000 mL, start about 5 mL/kg/hour.', 'Starting rate corrected from 0.5–1 to 0.5 mL/kg/hour as published', ['ASCIA_DOSES', 'ASCIA_REFRACTORY']],
  ['EMG-058', 'set', ['medications', 2, 'adult'], 'up to 1 L rapidly', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-058', 'set', ['medications', 2, 'child'], '20 mL/kg rapidly', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-058', 'set', ['disposition', 2], 'Longer observation or admission', OVERNIGHT, 'Overnight observation is "strongly recommended", with the ASCIA risk list', ['ASCIA']],
  ['EMG-058', 'ref', 'ASCIA. Acute Management of Anaphylaxis. 2024.', R.ASCIA, 'Superseded 2024 citation replaced by the 2026 guideline', ['ASCIA']],
  ['EMG-058', 'ref', null, R.ASCIA_TICK, 'Tick source added', ['ASCIA_TICK']],
  ['EMG-058', 'ref', null, R.PLAN, 'Action plan link added', ['ASCIA']],

  // ───────── EMG-059 Biphasic anaphylaxis
  ['EMG-059', 'set', ['first5Minutes', 4], 'escalate early for persistent symptoms', 'Arrange urgent ambulance transfer. No improvement after 2 adrenaline doses is refractory anaphylaxis: call for expert help and keep giving adrenaline every 5 minutes.', 'Refractory threshold made explicit', ['ASCIA_INITIAL', 'ASCIA_REFRACTORY']],
  ['EMG-059', 'set', ['management', 0, 'detail'], 'Place unconscious breathing patients on their side', `Lay flat; if breathing is difficult, sit with legs extended. Place unconscious, vomiting or pregnant patients on their side (left side in pregnancy); hold young children flat. ${NOSTAND}`, 'Positioning completed', ['ASCIA']],
  ['EMG-059', 'set', ['management', 2, 'detail'], 'After two appropriate adrenaline doses', 'After two appropriate adrenaline doses without improvement, call for expert help for refractory anaphylaxis; continue intramuscular adrenaline every 5 minutes until an expert-led, monitored intravenous infusion is running under a local protocol. Intravenous boluses are not recommended.', 'Continue intramuscular doses until infusion; bolus warning', ['ASCIA_REFRACTORY']],
  ['EMG-059', 'set', ['medications', 1, 'adult'], 'start 0.5 mL/kg/hour', 'Expert-directed intravenous infusion only: 1 mg in 100 mL of 0.9% sodium chloride; start 0.5 mL/kg/hour by infusion pump; titrate with continuous monitoring. Non-tertiary alternative on critical-care advice: 1 mg in 1,000 mL, start about 5 mL/kg/hour.', 'Pump and expert direction stated; non-tertiary dilution added', ['ASCIA_DOSES']],
  ['EMG-059', 'set', ['medications', 3, 'adult'], 'give 1 L rapidly', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-059', 'set', ['medications', 3, 'child'], 'give 20 mL/kg rapidly', FLUID, 'Fluid bolus stated as in ASCIA 2026 (10–20 mL/kg)', ['ASCIA_INITIAL']],
  ['EMG-059', 'set', ['disposition', 2], 'Arrange overnight admission', `Overnight observation is strongly recommended for biphasic recurrence, repeated adrenaline or severe symptoms, and for those with severe asthma, arrhythmia, mast-cell disorder, living alone or far from medical care.`, 'ASCIA risk list for overnight observation', ['ASCIA']],
  ['EMG-059', 'ref', 'ASCIA. Guidelines: Acute management of anaphylaxis. 2024.', R.ASCIA, 'Superseded 2024 citation replaced by the 2026 guideline', ['ASCIA']],
  ['EMG-059', 'ref', null, R.PLAN, 'Action plan link added', ['ASCIA']],

  // ───────── EMG-007 Choking adult
  ['EMG-007', 'set', ['management', 1, 'detail'], 'Check after each manoeuvre and alternate cycles', 'Lean forward; give up to 5 sharp back blows between the shoulder blades, checking after each. If unsuccessful, give up to 5 chest thrusts at the same point as CPR compressions — sharper and slower than compressions — checking after each. Stop as soon as the obstruction is relieved; otherwise keep alternating while the person remains responsive. Do not use abdominal thrusts.', 'Check after each, stop when relieved, thrust point and no abdominal thrusts stated in the management step', ['ANZCOR4']],
  ['EMG-007', 'insert', ['management'], null, NOMED, 'Makes clear the medicine rows are not choking treatment', ['ANZCOR4']],
  ['EMG-007', 'set', ['medications', 1, 'indication'], 'not routine treatment for an isolated foreign body', `${ALT}suspected anaphylaxis with airway, breathing or circulatory compromise. Not a treatment for a foreign body.`, 'Medicine row clearly separated as an alternative diagnosis', ['ANZCOR4']],
  ['EMG-007', 'set', ['medications', 2, 'indication'], 'Cardiac arrest during advanced life support', `${ARREST}during advanced life support by clinicians competent in intravenous or intraosseous resuscitation. Not a treatment for a foreign body.`, 'Medicine row clearly separated as arrest-only', ['ANZCOR4']],
  ['EMG-007', 'ref', 'Guideline 9.2.9: First Aid Management of a Choking Victim', R.ANZCOR4, 'Wrong citation: ANZCOR 9.2.9 is the diabetic-emergency guideline; choking guidance is in Guideline 4', ['ANZCOR4']],
  ['EMG-007', 'ref', 'Guideline 8: Cardiopulmonary Resuscitation. n.d.', R.ANZCOR8, 'Dated, linked source', ['ANZCOR8']],

  // ───────── EMG-008 Choking infant or child
  ['EMG-008', 'set', ['first30Seconds', 3], 'Repeat until relieved or unresponsive', 'If cough is ineffective or the child cannot cry, speak or breathe: give up to 5 back blows, then up to 5 chest thrusts (infant: head supported and lower than the chest). Check after each one and stop as soon as the obstruction clears; otherwise repeat until relieved or unresponsive.', 'Check after each, stop when relieved, infant head-down', ['ANZCOR4', 'ANZCOR121']],
  ['EMG-008', 'set', ['first30Seconds', 4], '30 chest compressions followed by 2 breaths', `If unresponsive and not breathing normally, start CPR immediately: ${PCPR}.`, 'General versus paediatric-trained CPR ratio distinguished', ['ANZCOR121', 'ANZCOR8']],
  ['EMG-008', 'set', ['primarySurvey', 5, 'act'], 'give CPR at 30:2', `If unresponsive and not breathing normally, give CPR (${PCPR}) and use the AED as soon as available.`, 'CPR ratio made consistent with the first 30 seconds', ['ANZCOR121']],
  ['EMG-008', 'set', ['management', 1, 'detail'], 'turn face-up while supporting the head', 'Support the head and jaw, keeping the head lower than the body (across your lap or forearm). Give up to 5 sharp back blows between the shoulder blades, checking after each. If unsuccessful, turn the infant onto their back across your thigh, head still down and supported, and give up to 5 chest thrusts at the same point as CPR compressions — sharper and slower; the two-thumb encircling grip or the heel of one hand may give more force. Check after each; stop as soon as the obstruction clears, otherwise repeat. Avoid pressure on the throat. No abdominal thrusts.', 'Head-down for both manoeuvres, thrust point and technique, check after each', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-008', 'set', ['management', 2, 'detail'], 'Lean the child forward', 'Lean the child forward and give up to 5 sharp back blows between the shoulder blades, checking after each. If unsuccessful, give up to 5 chest thrusts at the same point as CPR compressions, sitting or standing, checking after each. Stop as soon as the obstruction clears; otherwise repeat until relieved or unresponsive. No abdominal thrusts.', 'Check after each, stop when relieved', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-008', 'set', ['management', 3, 'detail'], '30 compressions followed by 2 breaths', `Lay on a firm surface and start CPR: ${PCPR}; 100–120 compressions per minute to approximately one-third chest depth. Open an infant's airway in the neutral position. Look for and remove a visible loose object before breaths. Attach AED as soon as available; follow prompts.`, 'CPR ratio distinguished; infant neutral head position', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-008', 'insert', ['management'], null, NOMED, 'Makes clear the medicine row is not choking treatment', ['ANZCOR121']],
  ['EMG-008', 'set', ['medications', 1, 'indication'], 'not a treatment for mechanical foreign-body obstruction', `${ALT}suspected anaphylaxis with airway, breathing or circulatory compromise. Not a treatment for mechanical foreign-body obstruction.`, 'Medicine row clearly separated as an alternative diagnosis', ['ANZCOR121']],
  ['EMG-008', 'ref', 'Guideline 4: Airway. n.d.', R.ANZCOR4, 'Dated, linked source', ['ANZCOR4']],
  ['EMG-008', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],

  // ───────── EMG-060 Choking infant
  ['EMG-060', 'set', ['first30Seconds', 2], 'give five back blows, then five chest thrusts', 'If unable to cough, cry or breathe effectively: head supported and lower than the chest, give up to five back blows, then up to five chest thrusts. Check after each; stop as soon as the obstruction clears.', '"Up to" five, check after each, head-down', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-060', 'set', ['first5Minutes', 0], 'Continue alternating five back blows', 'Continue alternating up to five back blows and up to five chest thrusts while responsive and obstruction persists.', '"Up to" five', ['ANZCOR121']],
  ['EMG-060', 'set', ['first5Minutes', 1], 'use 30 compressions to two breaths', `For CPR, use ${PCPR}; attach the AED and follow its prompts.`, 'General versus paediatric-trained CPR ratio distinguished', ['ANZCOR121', 'ANZCOR8']],
  ['EMG-060', 'set', ['management', 1, 'detail'], 'Support jaw and head, face down', 'Support jaw and head, face down across your lap or forearm with the head lower than the chest; give up to five sharp blows between the shoulder blades, checking after each.', 'Head-down position; check after each', ['ANZCOR121']],
  ['EMG-060', 'set', ['management', 2, 'detail'], 'Turn face up, support head', 'Turn onto the back across your thigh, head down and supported; give up to five chest thrusts at the same point as CPR compressions — sharper and slower — checking after each. Two-thumb encircling grip or heel of one hand.', 'Head-down for chest thrusts; thrust point and technique', ['ANZCOR121']],
  ['EMG-060', 'set', ['management', 4, 'detail'], 'give 30:2', `If unresponsive and not breathing normally, open the airway with the head neutral and start CPR: compress one-third chest depth at 100–120/min (two-thumb encircling technique); ${PCPR}.`, 'CPR ratio distinguished; neutral head; two-thumb technique', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-060', 'insert', ['management'], null, NOMED, 'Makes clear the medicine rows are not choking treatment', ['ANZCOR121']],
  ['EMG-060', 'set', ['medications', 1, 'adult'], 'For suspected anaphylaxis: 0.5 mg IM', `${ALT}suspected anaphylaxis, not choking: 0.5 mg intramuscularly, 1 mg/mL; repeat every 5 minutes if needed.`, 'Medicine row clearly separated as an alternative diagnosis', ['ANZCOR121']],
  ['EMG-060', 'set', ['medications', 1, 'child'], 'For suspected anaphylaxis: 0.01 mg/kg IM', `${ALT}suspected anaphylaxis, not choking: 0.01 mg/kg intramuscularly, 1 mg/mL; maximum 0.5 mg per dose; repeat every 5 minutes.`, 'Medicine row clearly separated as an alternative diagnosis', ['ANZCOR121']],
  ['EMG-060', 'set', ['medications', 2, 'adult'], 'For cardiac arrest: 1 mg IV/IO', `${ARREST}1 mg intravenous or intraosseous, 0.1 mg/mL; repeat every 3–5 minutes during advanced life support.`, 'Medicine row clearly separated as arrest-only', ['ANZCOR121']],
  ['EMG-060', 'set', ['medications', 2, 'child'], 'For cardiac arrest: 0.01 mg/kg IV/IO', `${ARREST}0.01 mg/kg intravenous or intraosseous, 0.1 mg/mL; maximum 1 mg per dose; repeat every 3–5 minutes during advanced life support.`, 'Medicine row clearly separated as arrest-only', ['ANZCOR121']],
  ['EMG-060', 'ref', 'ANZCOR. Guideline 4: Airway. 2021.', R.ANZCOR4, 'Dated, linked source', ['ANZCOR4']],
  ['EMG-060', 'ref', 'ANZCOR. Guideline 8: Cardiopulmonary Resuscitation. 2021.', R.ANZCOR8, 'Dated, linked source', ['ANZCOR8']],
  ['EMG-060', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ['EMG-060', 'ref', 'ASCIA. Acute management of anaphylaxis. 2024.', R.ASCIA, 'Superseded 2024 citation replaced by the 2026 guideline', ['ASCIA']],

  // ───────── Related sheets found by the wider scan
  ['EMG-061', 'set', ['first30Seconds', 2], 'give five back blows, then five chest thrusts; alternate', 'If ineffective cough or unable to breathe: give up to five back blows, then up to five chest thrusts, checking after each; alternate until relieved.', '"Up to" five, check after each', ['ANZCOR121', 'ANZCOR4']],
  ['EMG-061', 'set', ['first30Seconds', 3], 'start CPR 30:2', `If unresponsive and not breathing normally: start CPR (${PCPR}); attach AED and follow prompts.`, 'CPR ratio distinguished; "not breathing normally" added', ['ANZCOR121']],
  ['EMG-061', 'set', ['primarySurvey', 0, 'act'], 'alternate five back blows and five chest thrusts', 'Effective cough: observe. Ineffective cough: alternate up to five back blows and up to five chest thrusts, checking after each.', '"Up to" five', ['ANZCOR121']],
  ['EMG-061', 'set', ['management', 1, 'detail'], 'Give up to five back blows, then five chest thrusts', 'Give up to five back blows, then up to five chest thrusts at the CPR compression point, checking after each; alternate until relieved or unresponsive. No abdominal thrusts.', '"Up to" five chest thrusts; thrust point', ['ANZCOR121']],
  ['EMG-061', 'set', ['management', 3, 'detail'], '30 compressions to two breaths', `Start CPR: ${PCPR}; 100–120 compressions per minute; use AED.`, 'CPR ratio distinguished', ['ANZCOR121']],
  ['EMG-061', 'ref', 'ANZCOR. Guideline 4: Airway. n.d.', R.ANZCOR4, 'Dated, linked source', ['ANZCOR4']],
  ['EMG-061', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ['EMG-003', 'set', ['first5Minutes', 2], 'PBLS-trained clinicians continue 15:2; rescuers unfamiliar with PBLS use 30:2. Rotate compressors about every two minutes with minimal pauses.', 'Clinicians trained in paediatric basic life support (PBLS) continue 15:2; rescuers unfamiliar with PBLS use 30:2. Rotate compressors about every two minutes with minimal pauses.', 'Expand PBLS while preserving the newer resuscitation wording and ratios', ['ANZCOR121']],
  ['EMG-003', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ['EMG-036', 'set', ['primarySurvey', 8, 'act'], 'with 30:2 compressions to breaths', `Start infant CPR at 100–120 compressions/minute, depth one-third of chest: ${PCPR}. Attach AED as soon as available; follow prompts. Use paediatric pads if available.`, 'CPR ratio distinguished', ['ANZCOR121']],
  ['EMG-036', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ['EMG-127', 'set', ['management', 0, 'detail'], 'ratio 15:2', 'If unresponsive and not breathing normally, deliver CPR at 100–120 compressions/minute: 15 compressions to 2 breaths if trained in paediatric basic life support, otherwise 30:2.', 'Untrained rescuers use 30:2', ['ANZCOR121', 'ANZCOR8']],
  ['EMG-127', 'ref', null, R.ANZCOR121, 'Paediatric life support source added', ['ANZCOR121']],
  ...[['EMG-065', 'send for help, airway and breathing', 'DRSABCD: check danger, response; call 000 for an ambulance and send for help; airway and breathing; start CPR if unresponsive and not breathing normally.'],
    ['EMG-076', 'send for help, open airway', 'DRSABCD: ensure safety, assess response, call 000 for an ambulance and send for help, open airway, assess breathing, commence CPR if indicated.'],
    ['EMG-095', 'call for help and attach defibrillator', 'DRSABCD: ensure safety, assess response, call 000 for an ambulance, call for help and attach defibrillator.'],
    ['EMG-100', 'send for help, open airway', 'DRSABCD: ensure safety, assess response, call 000 for an ambulance and send for help, open airway, assess breathing, commence CPR/AED if indicated.'],
    ['EMG-105', 'call for help and attach defibrillator', 'DRSABCD: ensure safety, assess responsiveness, call 000 for an ambulance, call for help and attach defibrillator.'],
  ].map(([id, was, now]) => [id, 'set', ['first30Seconds', 0], was, now, 'The sheet opens with "Call 000" but the first 30 seconds only said "send for help"', []]),

  // ───────── Orthopaedic module: expand existing sheets, never duplicate their IDs
  ['EMG-132', 'insert', ['crosslinks'], null, { label: 'Dislocations, fractures, splinting and casting guide', href: '/guide/emergency-orthopaedic-care' }, 'Link the existing open-fracture sheet to the dedicated module', []],
  ['EMG-132', 'insert', ['crosslinks'], null, { label: 'Procedure: Plaster Splints and Casts (Part 4 access rules apply)', href: '/procedures/det-014-plaster-splints-casts' }, 'Link the existing casting procedure', []],
  ['EMG-132', 'insert', ['crosslinks'], null, { label: 'Presentation: pain under a cast', href: '/p/3010' }, 'Link the related existing presentation', []],
  ['EMG-132', 'ref', null, R.ACI_LIMB, 'Adult Australian limb-injury source added', ['ACI_LIMB']],
  ['EMG-132', 'ref', null, R.RCH_FRACTURES, 'Paediatric fracture guideline index added', ['RCH_FRACTURES']],
  ['EMG-132', 'ref', null, R.BOAST4, 'Open-fracture procedure source added', ['BOAST4']],
  ['EMG-133', 'insert', ['crosslinks'], null, { label: 'Dislocations, fractures, splinting and casting guide', href: '/guide/emergency-orthopaedic-care' }, 'Link the existing compartment-syndrome sheet to the dedicated module', []],
  ['EMG-133', 'insert', ['crosslinks'], null, { label: 'Presentation: cast-related neurovascular compromise', href: '/p/3076' }, 'Link the related existing presentation', []],
  ['EMG-133', 'ref', null, R.ACI_NV, 'Adult neurovascular assessment source added', ['ACI_NV']],
  ['EMG-133', 'ref', null, R.BOAST10, 'Compartment-syndrome source added', ['BOAST10']],
  ['EMG-192', 'set', ['management', 1, 'detail'], 'ED or credentialed service', 'Emergency department or credentialed service with imaging, monitoring and sedation capability; urgent specialist advice if the limb is threatened. No blind forceful reduction, repeated attempts or routine office sedation.', 'Explicit safe reduction scope', ['ACI_LIMB']],
  ['EMG-192', 'insert', ['crosslinks'], null, { label: 'Dislocations, fractures, splinting and casting guide', href: '/guide/emergency-orthopaedic-care' }, 'Link the existing shoulder sheet to the dedicated module', []],
  ['EMG-046', 'insert', ['crosslinks'], null, { label: 'Remote clinic guidance (CARPA Standard Treatment Manual, 8th edition 2022): signs of skull fracture', href: '/guide/emergency-orthopaedic-care#carpa-remote' }, 'Link the existing sheet to the remote-clinic section added 28 December 2026 (owner upload)', []],
  ['EMG-131', 'insert', ['crosslinks'], null, { label: 'Remote clinic guidance (CARPA Standard Treatment Manual, 8th edition 2022): rib fractures and flail chest', href: '/guide/emergency-orthopaedic-care#carpa-remote' }, 'Link the existing sheet to the remote-clinic section added 28 December 2026 (owner upload)', []],
  ['EMG-132', 'insert', ['crosslinks'], null, { label: 'Remote clinic guidance (CARPA Standard Treatment Manual, 8th edition 2022): limb and compound fractures, acute pain relief', href: '/guide/emergency-orthopaedic-care#carpa-remote' }, 'Link the existing sheet to the remote-clinic section added 28 December 2026 (owner upload)', []],
  ['EMG-191', 'insert', ['crosslinks'], null, { label: 'Remote clinic guidance (CARPA Standard Treatment Manual, 8th edition 2022): pelvic injury and binder', href: '/guide/emergency-orthopaedic-care#carpa-remote' }, 'Link the existing sheet to the remote-clinic section added 28 December 2026 (owner upload)', []],
  ['EMG-019', 'insert', ['crosslinks'], null, { label: 'EMG-211 Acute traumatic wound or laceration', href: '/emergency/EMG-211' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-132', 'insert', ['crosslinks'], null, { label: 'EMG-211 Acute traumatic wound or laceration', href: '/emergency/EMG-211' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-184', 'insert', ['crosslinks'], null, { label: 'EMG-211 Acute traumatic wound or laceration', href: '/emergency/EMG-211' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-138', 'insert', ['crosslinks'], null, { label: 'EMG-212 Corneal foreign body or abrasion', href: '/emergency/EMG-212' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-128', 'insert', ['crosslinks'], null, { label: 'EMG-213 Motor vehicle collision: major trauma and stable minor collision', href: '/emergency/EMG-213' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-130', 'insert', ['crosslinks'], null, { label: 'EMG-213 Motor vehicle collision: major trauma and stable minor collision', href: '/emergency/EMG-213' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  ['EMG-191', 'insert', ['crosslinks'], null, { label: 'EMG-213 Motor vehicle collision: major trauma and stable minor collision', href: '/emergency/EMG-213' }, 'Link the existing sheet to the new dedicated sheet (owner 15 Dec 2026)', []],
  // ───────── Owner 16 Dec 2026: NSW Emergency Care Institute, Eye Emergency Manual and nursing-scope labels (EMG-211/212/213)
  ['EMG-211', 'ref', 'Emergency Care Assessment and Treatment: Minor wounds (adult). Checked 15', 'NSW Agency for Clinical Innovation. Emergency Care Assessment and Treatment protocol: Minor wounds (adult, 16 years and over; a nurse-initiated protocol for registered and enrolled nurses, not a medical guideline). Published October 2026, next review 2030. Checked 16 December 2026. https://aci.health.nsw.gov.au/ecat/adult/minor-wounds', 'Scope and date of the nursing protocol stated', []],
  ['EMG-211', 'ref', null, 'NSW Agency for Clinical Innovation, Emergency Care Institute. Wound care (clinical tools index: protocols, education and patient fact sheets). Published February 2015, minor revision July 2026. Checked 16 December 2026. https://aci.health.nsw.gov.au/networks/eci/clinical/tools/wound-care', 'Owner-requested source link', []],
  ['EMG-211', 'insert', ['management'], null, { step: 'Escalation flags in the NSW nursing protocol', detail: 'The NSW minor wounds protocol (nurses, patients 16 years and over) escalates rather than treats as minor when there is a bleeding disorder or anticoagulant or antiplatelet treatment, immunodeficiency, a postoperative wound, a wound more than 24 hours old, a human or animal bite, a high-energy mechanism, uncontrollable bleeding, an embedded foreign body, neurovascular compromise, a laceration to the genitals, feet, hands, lips, eyelids or ears, a laceration longer than 10 cm, a possible underlying fracture or tendon, nerve or ligament injury, or several injured regions. These are nursing escalation triggers, not a statement of what a doctor may repair.' }, 'NSW nursing-scope red flags added as a labelled cross-reference', []],
  ['EMG-211', 'set', ['sourceCheck'], 'Suture removal times for limbs and joints are not from the cited pages. Not clinician approved.', 'Source-linked draft compared with the NSW minor wounds and neurovascular protocols and the RCH lacerations guideline on 15 December 2026; the Australian Immunisation Handbook tetanus page could not be opened and its table is summarised from general knowledge. Suture removal times for limbs and joints are not from the cited pages. On 16 December 2026 the NSW minor wounds protocol was re-read and its escalation flags added, labelled as nursing scope; the NSW wound care index was added as a link. Not clinician approved.', 'Source-check record updated', []],

  ['EMG-212', 'ref', 'Emergency Care Assessment and Treatment: Ocular (adult). Checked 15', 'NSW Agency for Clinical Innovation. Emergency Care Assessment and Treatment protocol: Ocular presentations (adult, 16 years and over; a nurse-initiated protocol for registered and enrolled nurses; excludes acute vision loss). Published October 2026, next review 2030. Checked 16 December 2026. https://aci.health.nsw.gov.au/ecat/adult/ocular', 'Scope and date of the nursing protocol stated', []],
  ['EMG-212', 'ref', null, 'NSW Agency for Clinical Innovation. Eye Emergency Manual: an illustrated guide, 3rd edition, December 2023; corneal or conjunctival foreign body and corneal abrasion, printed pages 100–102, with clinical photographs of corneal foreign bodies, instruments and slit-lamp removal (Creative Commons Attribution-NoDerivatives; photographs are linked, not copied). Checked 16 December 2026. https://www.aci.health.nsw.gov.au/__data/assets/pdf_file/0013/155011/ACI-Eye-Emergency-Manual.pdf#page=104', 'Owner-requested source with real clinical photographs, link only', []],
  ['EMG-212', 'insert', ['management'], null, { step: 'Slit-lamp technique points from the NSW Eye Emergency Manual (trained and supervised clinicians)', detail: 'Any corneal penetration or retained foreign body needs an immediate phone consultation with an ophthalmologist; discuss a centrally placed foreign body with senior staff. For removal: topical anaesthetic first, forehead against the slit lamp with the head held steady and the patient fixing on a target; a fine needle (21 to 25 gauge) with its tip bent and the bevel angled away from the eye, brought in obliquely, tangential to the cornea, to reduce the risk of perforation; a narrow slit beam angled at 45° helps judge depth. A motorised burr is only for outside the central 5 mm of the cornea. A rust ring in the visual axis is removed by an ophthalmologist or a suitably experienced emergency physician. Padding the eye is not necessary. Check visual acuity and the slit-lamp appearance daily until the defect has healed. The manual shows real photographs of each step; always obtain supervision if unfamiliar with the procedure.' }, 'NSW Eye Emergency Manual technique cautions added, with the photographs linked rather than copied', []],
  ['EMG-212', 'set', ['sourceCheck'], 'the NSW ocular protocol was opened but not compared line by line.', 'Source-linked draft compared with the AJGP ophthalmic trauma article and the RCH acute eye injury guideline on 15 December 2026; the NSW ocular protocol was opened but not compared line by line. The 24-hour review interval follows the owner\'s brief (the AJGP article gives 24–48 hours after foreign body removal). On 16 December 2026 the NSW Eye Emergency Manual (3rd edition, December 2023, printed pages 100–102) was read and its removal cautions added without drug concentrations or frequencies; its photographs are linked, not copied. Not clinician approved.', 'Source-check record updated', []],

  ['EMG-213', 'ref', 'Emergency Care Assessment and Treatment: Traumatic injury (adult, 16 years and over). Checked 15', 'NSW Agency for Clinical Innovation. Emergency Care Assessment and Treatment protocol: Traumatic injury (adult, 16 years and over; a nurse-initiated protocol for registered and enrolled nurses; excludes burns). Published October 2026, next review 2030. Checked 16 December 2026. https://aci.health.nsw.gov.au/ecat/adult/traumatic-injury', 'Scope and date of the nursing protocol stated', []],
  ['EMG-213', 'ref', null, 'NSW Agency for Clinical Innovation. Emergency Care Assessment and Treatment protocol: Isolated limb injury (adult, 16 years and over; nurse-initiated protocol; excludes fractured neck of femur). Published October 2026, next review 2030. Checked 16 December 2026. https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury', 'Owner-requested source link', []],
  ['EMG-213', 'ref', null, 'NSW Agency for Clinical Innovation, Emergency Care Institute. Femur splints (with ambulance training video of traction splint application). Published June 2016, minor revision August 2025. Checked 16 December 2026. https://aci.health.nsw.gov.au/networks/eci/clinical/tools/femur-splints', 'Owner-requested source link', []],
  ['EMG-213', 'insert', ['management'], null, { step: 'Major trauma indicators in the NSW nursing protocol', detail: 'The NSW traumatic injury protocol (nurses, patients 16 years and over) treats a listed mechanism together with a high-risk group as a strong indicator of major trauma. High-risk groups: people over 65 years, in whom ground-level falls and low-speed collisions can cause severe injury; pregnancy beyond 20 weeks; anticoagulant or antiplatelet treatment or a clotting disorder; anyone difficult to assess. Collision mechanisms listed: a death in the same vehicle, intrusion into the occupant compartment of more than 30 cm, steering wheel deformity, impact on the patient\'s side, ejection, entrapment with compression, a cyclist or motorcyclist fall or collision, vehicle against pedestrian, and any rapid deceleration. An isolated limb injury is managed under the separate limb protocol only when none of these applies; its red flags are compartment syndrome features, bleeding, open fracture, skin tenting, gross deformity, neurovascular compromise and a white, pale or cool limb. These are nursing escalation triggers; follow the local trauma criteria.' }, 'NSW nursing-scope trauma indicators added as a labelled cross-reference', []],
  ['EMG-213', 'set', ['sourceCheck'], 'not from a page opened for this sheet. Not clinician approved.', 'Source-linked draft compared with the NSW traumatic injury protocol and the RCH cervical spine assessment guideline on 15 December 2026. The adult cervical spine rules (Canadian C-spine, NEXUS), whiplash advice, the ATMIST format and insurer paperwork are named from general knowledge and the owner\'s brief, not from a page opened for this sheet. On 16 December 2026 the NSW traumatic injury and isolated limb injury protocols were re-read and their indicators added, labelled as nursing scope. Not clinician approved.', 'Source-check record updated', []],
  // ───────── Owner 16 Dec 2026: link each dislocation sheet to the real picture gallery in the orthopaedic guide
  ['EMG-192', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: shoulder dislocation (anterior, posterior, inferior) and acromioclavicular separation', href: '/guide/emergency-orthopaedic-care#dx-shoulder-anterior' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-203', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: jaw dislocation', href: '/guide/emergency-orthopaedic-care#dx-tmj' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-204', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: native and prosthetic hip dislocation', href: '/guide/emergency-orthopaedic-care#dx-hip-native' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-205', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: true knee dislocation (external links) and kneecap dislocation', href: '/guide/emergency-orthopaedic-care#dx-knee-true' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-206', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: kneecap dislocation and subluxation', href: '/guide/emergency-orthopaedic-care#dx-patella' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-207', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: ankle fracture-dislocation', href: '/guide/emergency-orthopaedic-care#dx-ankle' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-208', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: ankle (no verified subtalar picture)', href: '/guide/emergency-orthopaedic-care#dx-ankle' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-209', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: elbow dislocation', href: '/guide/emergency-orthopaedic-care#dx-elbow' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-210', 'insert', ['crosslinks'], null, { label: 'Real X-rays and photographs: finger, thumb, toe and wrist dislocations', href: '/guide/emergency-orthopaedic-care#dx-finger-thumb' }, 'Link the sheet to the gallery of real, licence-checked pictures (owner 16 Dec 2026)', []],
  ['EMG-192', 'insert', ['crosslinks'], null, { label: 'Procedure: Reduce dislocations of shoulder, elbow and hip (Part 4 access rules apply)', href: '/procedures/safpm-114-reduce-dislocations-of-the-shoulder-elbow-and-hip' }, 'Link the existing reduction procedure', []],
  ['EMG-192', 'ref', null, R.ACI_LIMB, 'Adult Australian limb-injury source added', ['ACI_LIMB']],
];

// Targeted comparison on 30 December 2026, specified fields only.
EDITS.push(...[
  [
    "EMG-236",
    "set",
    [
      "first30Seconds",
      2
    ],
    "Position appropriately (usually lying flat with legs elevated if tolerated; allow sitting if severe breathing difficulty), assess ABC and give IM adrenaline promptly according to Australian anaphylaxis guidance.",
    "Lay flat; elevate legs if circulation is compromised. If breathing is difficult, allow sitting with legs outstretched, never standing or walking. If unconscious and breathing or pregnant, use side positioning (left side in pregnancy). Assess ABC and give IM adrenaline promptly.",
    "30 Dec 2026: Clarify positioning and movement precautions",
    [
      "ASCIA",
      "ASCIA_INITIAL"
    ]
  ],
  [
    "EMG-236",
    "set",
    [
      "first5Minutes",
      1
    ],
    "Give IM adrenaline into the anterolateral thigh and repeat at 5-minute intervals if airway, breathing or circulation problems persist, following current Australian dose guidance.",
    "Give IM adrenaline in the anterolateral thigh and repeat at 5-minute intervals for persistent airway, breathing or circulatory compromise. If not improving after two doses, urgently seek critical-care help and continue IM doses while arranging an expert-led monitored infusion.",
    "30 Dec 2026: Refractory anaphylaxis escalation",
    [
      "ASCIA_INITIAL",
      "ASCIA_REFRACTORY"
    ]
  ],
  [
    "EMG-236",
    "set",
    [
      "management",
      3
    ],
    "Arrange urgent ED/hospital transfer and observation appropriate to severity and response; prolonged/recurrent symptoms may require extended monitoring.",
    "Arrange emergency hospital assessment and observation for at least four hours after the last adrenaline dose. Overnight observation is strongly recommended after severe or refractory reactions, repeated doses or IV fluids, prior severe or biphasic reactions, major comorbidity, late presentation or limited access to care.",
    "30 Dec 2026: Observation and higher-risk disposition",
    [
      "ASCIA"
    ]
  ],
  [
    "EMG-236",
    "ref",
    null,
    "ASCIA. Acute management of anaphylaxis (2026). Consulted 30 December 2026. https://allergy.org.au/hp/anaphylaxis/acute-management-guidelines/",
    "30 Dec 2026: Direct primary source for updated fields",
    [
      "ASCIA"
    ]
  ],
  [
    "EMG-247",
    "set",
    [
      "first5Minutes",
      0
    ],
    "Obtain and interpret 12-lead ECG as early as possible; repeat if symptoms persist or initial ECG is non-diagnostic. A normal ECG does not exclude ACS.",
    "Record and assess a 12-lead ECG within 10 minutes of first clinical contact when feasible without delaying ambulance activation. Repeat for ongoing, changing or recurring symptoms or diagnostic uncertainty; consider right-sided or posterior leads for persistent ischaemic symptoms with inconclusive standard leads. A normal ECG does not exclude ACS.",
    "30 Dec 2026: Initial ECG timing and serial leads",
    [
      "ACS2025"
    ]
  ],
  [
    "EMG-247",
    "set",
    [
      "first5Minutes",
      2
    ],
    "ST elevation or an equivalent pattern with compatible symptoms requires immediate STEMI/reperfusion activation; communicate symptom onset, ECG findings, medicines and allergies.",
    "Suspected acute coronary occlusion myocardial infarction (ACOMI), including STEMI and other occlusion ECG patterns, requires immediate reperfusion-pathway activation; communicate symptom onset, ECG findings, medicines and allergies. Do not wait for troponin or a risk score.",
    "30 Dec 2026: 2025 ACOMI framework",
    [
      "ACS2025"
    ]
  ],
  [
    "EMG-247",
    "set",
    [
      "medications",
      0
    ],
    "Aspirin is generally given early for suspected ACS unless contraindicated; follow current local protocol and check allergy/bleeding risk.",
    "For an adult with suspected ACS, give aspirin 300 mg orally, chewed or dissolved, unless contraindicated. Check allergy and major bleeding risk; withhold antithrombotic treatment when aortic dissection is suspected and seek urgent expert advice.",
    "30 Dec 2026: Specify initial adult aspirin dose; retain contraindications",
    [
      "ACS2025"
    ]
  ],
  [
    "EMG-247",
    "set",
    [
      "medications",
      2
    ],
    "Oxygen only for hypoxaemia (commonly SpO₂ below 90% or respiratory distress), titrated to target; routine oxygen in normoxia is not recommended.",
    "For suspected ACS alone, do not give routine oxygen when SpO₂ is 90% or higher. If supplemental oxygen is indicated, titrate without exceeding 96%; apply the appropriate protocol for concurrent respiratory disease or other indications.",
    "30 Dec 2026: ACS-specific oxygen threshold and ceiling",
    [
      "ACS2025"
    ]
  ],
  [
    "EMG-247",
    "ref",
    null,
    "Heart Foundation and CSANZ. Australian clinical guideline for diagnosing and managing acute coronary syndromes (2025), section 2.2 and summary recommendations. Consulted 30 December 2026. https://www.csanz.edu.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/27eaa826-3ee2-4eae-a5a4-1da05ca08eed/NHFA-CSANZ-Comprehensive%20Australian%20Clinical%20Guideline%20for%20Diagnosing-Managing%20Acute%20Coronary%20Syndromes%202025%20%28April%202025%29.pdf",
    "30 Dec 2026: Direct primary source for updated fields",
    [
      "ACS2025"
    ]
  ]
]);

// Correct two misplaced section sequences and add targeted ANZCOR updates.
EDITS.push(...[
  [
    "EMG-248",
    "set-exact",
    [
      "discriminatingQuestions"
    ],
    [
      "Differentiate narrow vs wide complex and regular vs irregular rhythm; assess whether tachycardia is causing instability or is a response to sepsis, hypovolaemia, hypoxia or pain.",
      "Synchronised cardioversion is indicated for unstable tachyarrhythmia with a pulse; sedation if feasible, but do not delay lifesaving shock in a deteriorating patient.",
      "Polymorphic VT or a rhythm where synchronisation is not possible, and pulseless VT/VF, require unsynchronised defibrillation according to resuscitation algorithm.",
      "Correct reversible causes: hypoxia, ischaemia, electrolyte disturbance, drug toxicity, sepsis, dehydration and thyrotoxicosis.",
      "Seek expert/ambulance support; recurrent or refractory arrhythmia requires advanced life support and hospital care."
    ],
    [
      "Palpitations, chest pain, dyspnoea, dizziness, syncope or sudden onset/termination?",
      "Known AF, SVT, ischaemic/structural heart disease, heart failure, cardiomyopathy or previous arrhythmia?",
      "Recent stimulant use, alcohol binge, infection, dehydration, vomiting/diarrhoea or medication changes?",
      "Medicines that prolong QT or affect conduction; digoxin, antiarrhythmics, beta-blockers, calcium-channel blockers or overdose?",
      "Any shock, hypotension, altered consciousness, acute heart failure or ongoing ischaemia?"
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-248",
    "set-exact",
    [
      "investigations"
    ],
    [
      "Palpitations, chest pain, dyspnoea, dizziness, syncope or sudden onset/termination?",
      "Known AF, SVT, ischaemic/structural heart disease, heart failure, cardiomyopathy or previous arrhythmia?",
      "Recent stimulant use, alcohol binge, infection, dehydration, vomiting/diarrhoea or medication changes?",
      "Medicines that prolong QT or affect conduction; digoxin, antiarrhythmics, beta-blockers, calcium-channel blockers or overdose?",
      "Any shock, hypotension, altered consciousness, acute heart failure or ongoing ischaemia?"
    ],
    [
      "Continuous cardiac monitor and 12-lead ECG if it does not delay cardioversion/resuscitation.",
      "Check glucose, electrolytes including potassium/magnesium/calcium, renal function, FBC and troponin when indicated.",
      "Blood gas, toxicology/drug levels, thyroid testing, infection work-up or echocardiography according to suspected cause.",
      "Look for reversible triggers and evidence of myocardial ischaemia, heart failure or structural heart disease."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-248",
    "set-exact",
    [
      "differentials"
    ],
    [
      "Continuous cardiac monitor and 12-lead ECG if it does not delay cardioversion/resuscitation.",
      "Check glucose, electrolytes including potassium/magnesium/calcium, renal function, FBC and troponin when indicated.",
      "Blood gas, toxicology/drug levels, thyroid testing, infection work-up or echocardiography according to suspected cause.",
      "Look for reversible triggers and evidence of myocardial ischaemia, heart failure or structural heart disease."
    ],
    [
      "Sinus tachycardia secondary to sepsis, hypovolaemia, hypoxia, pain or fever; SVT, AF/flutter with rapid ventricular response, VT, torsades de pointes."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-248",
    "set-exact",
    [
      "management"
    ],
    [
      "Sinus tachycardia secondary to sepsis, hypovolaemia, hypoxia, pain or fever; SVT, AF/flutter with rapid ventricular response, VT, torsades de pointes."
    ],
    [
      "Differentiate narrow vs wide complex and regular vs irregular rhythm; assess whether tachycardia is causing instability or is a response to sepsis, hypovolaemia, hypoxia or pain.",
      "Synchronised cardioversion is indicated for unstable tachyarrhythmia with a pulse; sedation if feasible, but do not delay lifesaving shock in a deteriorating patient.",
      "Polymorphic VT or a rhythm where synchronisation is not possible, and pulseless VT/VF, require unsynchronised defibrillation according to resuscitation algorithm.",
      "Correct reversible causes: hypoxia, ischaemia, electrolyte disturbance, drug toxicity, sepsis, dehydration and thyrotoxicosis.",
      "Seek expert/ambulance support; recurrent or refractory arrhythmia requires advanced life support and hospital care."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-248",
    "set",
    [
      "medications",
      2
    ],
    "If unstable with a pulse, urgent synchronised cardioversion by trained clinicians; sedation only if feasible without delaying shock.",
    "If unstable with a pulse due to a rhythm amenable to synchronisation, arrange urgent synchronised cardioversion by trained clinicians; sedation only if feasible without delaying shock. For polymorphic VT or a rhythm that cannot be synchronised, follow the appropriate ALS shock pathway.",
    "30 Dec 2026: align with ANZCOR 11.9",
    [
      "ANZCOR119"
    ]
  ],
  [
    "EMG-248",
    "set",
    [
      "medications",
      3
    ],
    "If stable, rhythm-specific treatment requires ECG diagnosis and clinician expertise; do not give empirical AV-nodal blockers for an undifferentiated wide-complex tachycardia or irregular broad-complex rhythm.",
    "Stable rhythm-specific treatment requires ECG diagnosis and clinician expertise. Avoid empirical AV-nodal blockade for an undifferentiated broad-complex rhythm; in suspected pre-excited AF/flutter, avoid adenosine, digoxin, verapamil and diltiazem and seek expert help.",
    "30 Dec 2026: align with ANZCOR 11.9",
    [
      "ANZCOR119"
    ]
  ],
  [
    "EMG-248",
    "ref",
    null,
    "ANZCOR Guideline 11.9 – Managing acute dysrhythmias; consulted 30 December 2026. https://www.anzcor.org/home/adult-advanced-life-support/guideline-11-9-managing-acute-dysrhythmias",
    "30 Dec 2026: add direct ANZCOR guideline link",
    [
      "ANZCOR119"
    ]
  ],
  [
    "EMG-249",
    "set-exact",
    [
      "discriminatingQuestions"
    ],
    [
      "Identify reversible causes: myocardial ischaemia/infarction, hypoxia, hyperkalaemia, hypothermia, hypothyroidism, drug toxicity and infection.",
      "Urgent expert/ED management. Atropine may be attempted in selected symptomatic bradycardia, but may be ineffective in infranodal block and must not delay pacing.",
      "Transcutaneous pacing is a bridge for unstable bradycardia; analgesia/sedation may be required if conscious and haemodynamically feasible.",
      "Prepare for transvenous pacing and cardiology review for persistent instability, Mobitz II, high-grade or complete heart block.",
      "Withhold potentially causative rate-limiting medicines pending urgent specialist review; assess overdose/toxicity and treat cause."
    ],
    [
      "Presyncope/syncope, dizziness, fatigue, confusion, dyspnoea, chest pain or reduced exercise tolerance?",
      "Known conduction disease, previous MI, structural heart disease, cardiac surgery or pacemaker malfunction?",
      "Beta-blocker, verapamil/diltiazem, digoxin, antiarrhythmic or other rate-slowing medicine; recent dose change or overdose?",
      "Recent infection, tick exposure/travel where relevant, hypothermia, renal failure or symptoms of electrolyte disturbance?",
      "Any hypotension, shock, pulmonary oedema, ongoing ischaemia or recurrent episodes?"
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-249",
    "set-exact",
    [
      "investigations"
    ],
    [
      "Presyncope/syncope, dizziness, fatigue, confusion, dyspnoea, chest pain or reduced exercise tolerance?",
      "Known conduction disease, previous MI, structural heart disease, cardiac surgery or pacemaker malfunction?",
      "Beta-blocker, verapamil/diltiazem, digoxin, antiarrhythmic or other rate-slowing medicine; recent dose change or overdose?",
      "Recent infection, tick exposure/travel where relevant, hypothermia, renal failure or symptoms of electrolyte disturbance?",
      "Any hypotension, shock, pulmonary oedema, ongoing ischaemia or recurrent episodes?"
    ],
    [
      "12-lead ECG to identify sinus bradycardia, junctional rhythm, AV block, QRS width and ischaemic changes.",
      "Continuous monitoring and serial observations; check glucose, electrolytes (especially potassium), renal function, FBC and blood gas when indicated.",
      "Troponin and ACS work-up if ischaemia suspected; drug levels/toxicology for suspected digoxin or other medication toxicity.",
      "Consider thyroid function, infection investigations, echocardiography and device interrogation according to context."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-249",
    "set-exact",
    [
      "differentials"
    ],
    [
      "12-lead ECG to identify sinus bradycardia, junctional rhythm, AV block, QRS width and ischaemic changes.",
      "Continuous monitoring and serial observations; check glucose, electrolytes (especially potassium), renal function, FBC and blood gas when indicated.",
      "Troponin and ACS work-up if ischaemia suspected; drug levels/toxicology for suspected digoxin or other medication toxicity.",
      "Consider thyroid function, infection investigations, echocardiography and device interrogation according to context."
    ],
    [
      "Vasovagal episode, athletic/physiological bradycardia, medication effect/toxicity, hyperkalaemia, acute MI, hypothermia, raised intracranial pressure, sinus node dysfunction."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-249",
    "set-exact",
    [
      "management"
    ],
    [
      "Vasovagal episode, athletic/physiological bradycardia, medication effect/toxicity, hyperkalaemia, acute MI, hypothermia, raised intracranial pressure, sinus node dysfunction."
    ],
    [
      "Identify reversible causes: myocardial ischaemia/infarction, hypoxia, hyperkalaemia, hypothermia, hypothyroidism, drug toxicity and infection.",
      "Urgent expert/ED management. Atropine may be attempted in selected symptomatic bradycardia, but may be ineffective in infranodal block and must not delay pacing.",
      "Transcutaneous pacing is a bridge for unstable bradycardia; analgesia/sedation may be required if conscious and haemodynamically feasible.",
      "Prepare for transvenous pacing and cardiology review for persistent instability, Mobitz II, high-grade or complete heart block.",
      "Withhold potentially causative rate-limiting medicines pending urgent specialist review; assess overdose/toxicity and treat cause."
    ],
    "30 Dec 2026: restore correct clinical section; retain original text",
    []
  ],
  [
    "EMG-249",
    "set",
    [
      "medications",
      2
    ],
    "Atropine may be used in selected cases under current ALS protocol, but do not rely on it for Mobitz II, high-grade or complete heart block, especially with a broad QRS.",
    "Atropine can be used for selected symptomatic adult bradycardia by appropriately trained clinicians following the monitored ALS protocol (ANZCOR: IV 500–600 micrograms, repeated at 3–5 minute intervals if needed, maximum total 3 mg). Do not give it to cardiac-transplant recipients or rely on it to treat suspected infranodal/high-grade block; do not delay pacing.",
    "30 Dec 2026: align with ANZCOR 11.9",
    [
      "ANZCOR119"
    ]
  ],
  [
    "EMG-249",
    "set",
    [
      "medications",
      3
    ],
    "Urgent transcutaneous pacing for unstable bradycardia while arranging expert care; transvenous pacing may be required.",
    "Prepare urgent transcutaneous pacing when unstable, drug treatment fails, or there is high risk of asystole (recent asystole, Mobitz II, complete AV block especially with a broad QRS or very slow escape, or ventricular pauses over three seconds). Arrange expert care and possible transvenous pacing.",
    "30 Dec 2026: align with ANZCOR 11.9",
    [
      "ANZCOR119"
    ]
  ],
  [
    "EMG-249",
    "ref",
    null,
    "ANZCOR Guideline 11.9 – Managing acute dysrhythmias; consulted 30 December 2026. https://www.anzcor.org/home/adult-advanced-life-support/guideline-11-9-managing-acute-dysrhythmias",
    "30 Dec 2026: add direct ANZCOR guideline link",
    [
      "ANZCOR119"
    ]
  ]
]);

// Preserve targeted AI review provenance without presenting a review date as clinician approval.
const TARGETED = {
  resuscitation: [1,2,3,4,52,53,54,55], respiratory: [9,10,11,63,65,66],
  cardiovascular: [13,14,15,71,72,73,74,75,76,77],
  "haemorrhage and shock": [18,19,20,32,79,80,81,82,83],
  "infection and sepsis": [21,22,84,85,86,87,88,89],
};
for (const [topic, numbers] of Object.entries(TARGETED)) for (const number of numbers) {
  const id = `EMG-${String(number).padStart(3, "0")}`;
  const prior = `AI-drafted; targeted ${topic} safety review, clinician verification pending`;
  EDITS.push([id, "set", ["review"], prior, "AI-drafted, unreviewed", "Keep explicit unreviewed status; targeted AI comparison is not clinician approval", []]);
  EDITS.push([id, "set", ["reviewDate"], "2026-12-16", null, "Remove the clinician-review date; preserve the AI comparison date in its own note", []]);
  EDITS.push([id, "insert", ["targetedReviewNotes"], null, {date:"2026-12-16",status:prior}, "Retain the original targeted AI review provenance", []]);
}

export const UNCERTAIN = [
  'Glucagon for beta-blocker-associated refractory anaphylaxis (EMG-005, 006, 058, 059) is not in the ASCIA 2026 web guideline or flowcharts read; doses left unchanged and need checking against AMH / Therapeutic Guidelines (paywalled, not accessed).',
  'Child salbutamol puff counts by age (EMG-005, 057, 058) follow asthma first-aid convention; ASCIA states 8–12 puffs or 5 mg nebulised without an age split. Left unchanged.',
  'ASCIA gives fluid boluses as 10–20 mL/kg without a per-bolus volume cap; local protocols may cap adult boluses. Clinician to confirm.',
  'Tryptase sampling times (EMG-005, 006, 058, 059) were not checked against a laboratory source.',
  'Cetirizine age bands (EMG-005) and all cardiac-arrest adrenaline rows were not re-verified in this batch (ANZCOR 11.5 / 12.x medication guidelines not read).',
  'Adrenaline device weight bands: ASCIA 2026 lists 150 microgram devices for 7.5–20 kg, 300 microgram for 20 kg and over, 500 microgram for 50 kg and over, and a nasal spray; EMG-005 wording is close but does not mention the nasal device.',
  'AED use in infants under 1 year: ANZCOR 12.1 says attach a manual defibrillator or AED as soon as available; pad-size and lay-rescuer evidence is limited. Wording left unchanged.',
  'ANZCOR Guideline 9.2.7 (first aid anaphylaxis) dates quoted in existing references were not corrected.',
  'Royal Children\'s Hospital, Therapeutic Guidelines, AMH and Australian Immunisation Handbook entries in the reference lists remain undated where they were undated; they were not opened in this batch (RCH anaphylaxis guideline shows "Last updated October 2025").',
  'EMG-054, 075 and 098 open with a conditional or already-placed 000 call and their first 30 seconds do not repeat it; left for clinician judgement.',
  'Orthopaedic module: ACI links are adult guidance, RCH links are paediatric only, and BOAST documents are UK supplemental standards; Australian local protocols and clinician review remain required.',
  'EMG-208 subtalar dislocation contains recognition, transfer and immobilisation only; no subtalar-specific reduction technique was independently verified.',
  'Region-specific splint versus definitive cast selection, fifth-metatarsal/Lisfranc/talus/calcaneus definitive treatment, and medicine doses require current local protocols and clinician review.',
];

const get = (o, p) => p.reduce((a, k) => a?.[k], o);
const put = (o, p, v) => { p.slice(0, -1).reduce((a, k) => a[k], o)[p.at(-1)] = v; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Applies EDITS to the sheet objects; returns the list of changes made and problems found. */
export function applyEdits(load) {
  const sheets = new Map(), changes = [], problems = [];
  for (const e of EDITS) {
    const [id, op] = e;
    if (!sheets.has(id)) sheets.set(id, load(id));
    const s = sheets.get(id);
    const src = e.at(-1).map((k) => SRC[k].url);
    if (op === 'set-exact') {
      const [, , path, expect, value, reason] = e;
      const cur = get(s, path);
      if (same(cur, value)) continue;
      if (!same(cur, expect)) { problems.push(id+' '+path.join('.')+': expected exact content not found'); continue; }
      put(s, path, value); changes.push({ id, field:path.join('.'),before:cur,after:value,reason,sources:src });
    } else if (op === 'set') {
      const [, , path, expect, value, reason] = e;
      const cur = get(s, path);
      if (same(cur, value)) continue;
      // A later supplied respiratory correction already contains this action; do not replace its extra safety detail.
      if (id === "EMG-065" && path.join(".") === "first30Seconds.0" && cur === "DRSABCD: check danger and response; immediately call 000 for advanced paediatric ambulance support and send for help; assess airway and breathing; start CPR and attach an AED if unresponsive and not breathing normally.") continue;
      if (typeof cur !== 'string' || !cur.includes(expect)) { problems.push(`${id} ${path.join('.')}: expected wording not found`); continue; }
      put(s, path, value); changes.push({ id, field: path.join('.'), before: cur, after: value, reason, sources: src });
    } else if (op === 'insert') {
      const [, , path, , value, reason] = e;
      let list = get(s, path);
      if (list == null) { list = []; put(s, path, list); }
      if (list.some((x) => same(x, value))) continue;
      list.push(value); changes.push({ id, field: `${path.join('.')} (added)`, before: null, after: value, reason, sources: src });
    } else if (op === 'ref') {
      const [, , match, value, reason] = e;
      const refs = s.references;
      if (refs.includes(value)) continue;
      if (match === null) { refs.push(value); changes.push({ id, field: 'references (added)', before: null, after: value, reason, sources: src }); continue; }
      const i = refs.findIndex((r) => r.includes(match));
      if (i < 0) { problems.push(`${id} references: "${match}" not found`); continue; }
      changes.push({ id, field: `references.${i}`, before: refs[i], after: value, reason, sources: src }); refs[i] = value;
    }
  }
  for (const [id, s] of sheets) {
    const used = [...new Set(EDITS.filter((e) => e[0] === id).flatMap((e) => e.at(-1)))].map((k) => SRC[k].url);
    const check = { date: ['EMG-236', 'EMG-247', 'EMG-248', 'EMG-249'].includes(id) ? '2026-12-30' : '2026-12-15', status: 'Compared with the listed sources by AI. Not clinician approved.', sources: used };
    if (!used.length) continue;
    if (!same(s.sourceCheck, check)) { s.sourceCheck = check; if (!changes.some((c) => c.id === id)) changes.push({ id, field: 'sourceCheck', before: null, after: check, reason: 'Source-check record', sources: used }); }
  }
  return { sheets, changes, problems };
}

if (import.meta.main) {
  const file = (id) => `public/emergency/${id}.json`;
  const { sheets, changes, problems } = applyEdits((id) => JSON.parse(fs.readFileSync(file(id), 'utf8')));
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  if (process.argv.includes('--check')) { console.log(`${changes.length} pending changes`); process.exit(changes.length ? 1 : 0); }
  for (const [id, s] of sheets) fs.writeFileSync(file(id), JSON.stringify(s, null, 1));
  if (changes.length) {
    const log = 'drafts/emergency-review/changes-20261215.json';
    const old = fs.existsSync(log) ? JSON.parse(fs.readFileSync(log, 'utf8')).changes : [];
    const all = [...old, ...changes];
    fs.writeFileSync(log, JSON.stringify({ checked: CHECKED, status: 'AI source comparison — not clinician approved', sources: SRC, sheetsChanged: [...new Set(all.map((c) => c.id))].sort(), changes: all, uncertain: UNCERTAIN }, null, 1));
  }
  console.log(`${changes.length} changes in ${new Set(changes.map((c) => c.id)).size} sheets`);
}
