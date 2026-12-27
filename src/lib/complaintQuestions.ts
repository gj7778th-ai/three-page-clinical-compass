/**
 * Tailored opening questions for presentation histories.
 * Flow: open invitation → chronology anchor → 3–5 situation-specific clarifiers
 * (SOCRATES only for pain). Request/administrative visits get their own set.
 */
export type Archetype =
  | "request" | "pain" | "foreignBody" | "eye" | "rash" | "lump" | "bleeding" | "discharge"
  | "fever" | "dizziness" | "collapse" | "neuro" | "cardioResp" | "mental" | "sexual"
  | "child" | "chronicReview" | "toxin" | "genetic" | "general" | "trauma" | "allergy";

export const OPENING = "What brings you in to see us today?";
/** Owner (23 Dec 2026): always the second question, before the chronology anchor. */
export const TELL_ME_MORE = "Tell me more about it.";
/** Owner (27 Dec 2026): the third Step 2A question defines the agenda; the adaptive question follows as the fourth. */
export const AGENDA_QUESTION = "Is there anything else you would like to cover today, and what are you most hoping to sort out in this visit?";
/** Owner template (13 Dec 2026) 2.1: open, patient-centred adaptive questions asked before any framework. */
export const ADAPTIVE: [string, string][] = [
  ["Story", "Can you tell me more about what has been happening?"],
  ["Concern", "What concerns you most about it?"],
  ["Impact", "How is it affecting your everyday life?"],
  ["Ideas", "What do you think may be causing it?"],
  ["Hopes", "What were you hoping we could achieve today?"],
];

const REQUEST = /\b(request|wants?|asking for|would like)\b.*\b(test|blood|scan|x-?ray|imaging|mri|ct|ultrasound|referral|letter|script|repeat)\b|\b(certificate|cert|centrelink|workcover|insurance|form|report|letter|referral|clearance|medicolegal|court|ndis|disability support|fitness to|licen[cs]e|pre-employment|assessment for (?!delayed))\b/i;
const RULES: [Archetype, RegExp][] = [
  ["foreignBody", /foreign body|something (stuck|in my)|swallowed|inhaled|splinter/i],
  ["toxin", /overdos|poison|ingest|took too many|\bbites?\b|\bstings?\b|\bstung\b|\btoxic/i],
  ["eye", /\beye\w*|\bvision\b|\bsight\b|blurr|double vision|floaters/i],
  ["bleeding", /bleed|blood in|haematuria|haemopt|bruis|nosebleed|vomiting blood|heavy period/i],
  ["discharge", /discharge|leak|weep|ear (is )?running/i],
  ["rash", /\brashes?\b|\bitch\w*|\bspots?\b|(?<!fore)\bskin\b|\bblisters?\b|\bhives\b|erythem|lichen|keratos|eczema|psoria/i],
  ["pain", /pain|\baches?\b|aching|\bsore\b|hurt|headache|cramp|tender/i],
  ["lump", /lump|swelling|bump|\bmass\b|node|gland/i],
  ["collapse", /collaps|faint|blackout|syncop|passed out|seizure|\bfits?\b/i],
  ["dizziness", /dizz|vertigo|light-?headed|spinning|off balance/i],
  ["neuro", /weak|numb|tingl|tremor|speech|memory|confus|paralys|droop/i],
  ["cardioResp", /palpit|breath|cough|wheez|chest tight|\bstridor\b/i],
  ["fever", /fever|temperature|hot and cold|sweats/i],
  ["sexual", /sexual|\bstis?\b|\bstds?\b|penile|vaginal|erect|libido|contracep/i],
  ["mental", /anxi|depress|low mood|stress|sleep|panic|voices|suicid|self-?harm|\beating\b|grief|alcohol|drug use|gambl/i],
  ["genetic", /genetic|family history of|inherit|carrier/i],
  ["chronicReview", /review|diabetes|blood pressure|asthma|copd|cholesterol|thyroid|check-?up|management of|ongoing/i],
];
const CHILD = /\b(child|baby|infant|toddler|son|daughter|teen|teenager|kid)\b/i;
const CHRONIC = /chronic|ongoing|for (months|years)|long-?term|recurrent|keeps|always|review|persistent|diabetes|blood pressure|weight|tired|fatigue|memory|tremor|eczema|psoria/i;

const CHAPTER_ARCH: [RegExp, Archetype][] = [
  [/dilemma|non-clinical|domestic violence/i, "request"], [/psychiatr|\bmental|addiction/i, "mental"], [/^eyes/i, "eye"], [/\bstis?\b|\bstds?\b|sexual/i, "sexual"], [/\bbites?\b|\bstings?\b|toxic/i, "toxin"], [/genetic/i, "genetic"],
];
export function archetypeFor(title: string, request = false, chapter = ""): Archetype {
  if (/skin cancer|melanoma/i.test(title)) return "chronicReview";
  if (request || REQUEST.test(title)) return "request";
  if (/dilemma|non-clinical|domestic violence/i.test(chapter)) return "request";
  if (/altitude/i.test(title)) return "general";
  if (/pregnan/i.test(title) && /itch/i.test(title)) return "general";
  if (/men's|women's|gynaec|urogenital/i.test(chapter) && /itch|rash|spots|lumps?|sore|vulv|scrot|penis/i.test(title)) return "sexual";
  if (/skin cancer|melanoma/i.test(title) || /\bulcer|dressing|delayed healing/i.test(title)) return "chronicReview";
  if (/\bbite\b/i.test(title) && /wound/i.test(title)) return "general";
  if (/allerg|anaphyla|reaction to|swollen (lips|tongue|face)/i.test(title)) return "allergy";
  if (/\b(?:bites?|stings?|stung)\b/i.test(title)) return "toxin";
  if (/(?<!non-)\b(injur|fell\b|a fall|trauma|accident|fractur|sprain|dislocat|knocked)/i.test(title)) return "trauma";
  if (/pain|\baches?\b|aching|\bsore\b|hurt|headache/i.test(title)) return "pain";
  const byChapter = CHAPTER_ARCH.find(([r]) => r.test(chapter))?.[1];
  if (byChapter) return byChapter;
  if (CHILD.test(title) && !/pain|rash|lump|bleed|fever|breath|stridor|cough|wheez|noisy/i.test(title)) return "child";
  return RULES.find(([, re]) => re.test(title))?.[0] ?? (CHILD.test(title) ? "child" : "general");
}

export function isChronic(title: string): boolean { return CHRONIC.test(title); }

export function chronologyQuestion(title: string): string {
  return isChronic(title) ? "How long have you had it?" : "When did it start?";
}

/**
 * Fourth opening question (owner, 24 Dec 2026; moved after the agenda question 27 Dec 2026): adaptive to the kind of problem instead of a fixed timing question.
 * Timing stays in the tailored questions below, where it fits.
 */
const THIRD: Partial<Record<Archetype, string>> = {
  trauma: "Take me through exactly how it happened.",
  collapse: "What do you remember from just before, during and after?",
  toxin: "What was it, how much, and when?",
  foreignBody: "What is the object, and how did it get there?",
  allergy: "What were you in contact with just before it began?",
  chronicReview: "How have things been since your last review?",
  mental: "What has been happening in your life around this?",
  child: "What have you noticed that worries you most?",
  genetic: "Who in the family is affected, and what worries you most about it?",
  request: "What do you need from today's visit, and who is it for?",
  sexual: "What are you most worried this could be?",
};
export const ADAPTIVE_THIRD = "What has changed, or what concerns you most about this today?";
export function adaptiveQuestion(title: string, request = false, chapter = ""): string {
  return THIRD[archetypeFor(title, request, chapter)] ?? ADAPTIVE_THIRD;
}

const SETS: Record<Archetype, { name: string; q: [string, string][] }> = {
  trauma: { name: "Mechanism-based trauma history", q: [["Mechanism", "Exactly how did it happen – fall height, speed, twist, direct blow?"], ["Timing", "When did it happen and what have you done since?"], ["Force", "Could you carry on? Did you hear a pop or crack?"], ["Site", "Where exactly is the injury – does anywhere else hurt?"], ["Function lost", "Can you bear weight, use the limb, move normally?"], ["Neurovascular", "Any numbness, tingling, coldness, colour change or weakness beyond the injury?"], ["Head / spine", "Did you hit your head, black out, get neck pain? On blood thinners?"]] },
  allergy: { name: "SAMPLE + exposure", q: [["Signs / symptoms", "What happened – rash, lip or tongue swelling, wheeze, faintness, vomiting?"], ["Allergies", "Known allergies and previous reactions – how severe?"], ["Medicines", "New medicines? Adrenaline autoinjector or antihistamine used?"], ["Past history", "Asthma, eczema, previous anaphylaxis?"], ["Last intake", "What did you last eat or drink, and when?"], ["Events / exposure", "What were you exposed to – food, sting, latex, drug – and how soon did symptoms start?"]] },
  request: { name: "CONTEXT (non-clinical / request)", q: [
    ["Concern", "What is the main issue concerning you today?"],
    ["Origin", "How did this situation arise – who asked for it and why now?"],
    ["Needs", "What help, document or support do you need from me?"],
    ["Timeline", "How long has this been happening – is there a deadline?"],
    ["Effect", "How is this affecting your life, work or family?"],
    ["eXpectations", "What outcome are you hoping for?"],
    ["Tasks", "What needs to happen next – forms, evidence, referrals?"],
    ["Reason", "What made you want this today – who suggested it and why now?"],
    ["Recipient", "Who is it for (employer, insurer, Centrelink, court, specialist) and is there a deadline or form?"],
    ["Known condition", "What condition is it about, who diagnosed it, and is it stable or changed recently?"],
    ["Anything new", "Any new symptoms or changes since your last review?"],
    ["Function", "How does it affect work, driving, self-care and daily activities?"],
    ["Safety (tests)", "Kidney problems, allergy to contrast, pregnancy, pacemaker or metal implants, previous radiation?"],
  ] },
  pain: { name: "SOCRATES (pain)", q: [
    ["Site", "Where exactly is it? Can you point with one finger?"], ["Onset", "Sudden or gradual – what were you doing?"],
    ["Character", "What is it like – sharp, dull, burning, crushing, colicky?"], ["Radiation", "Does it spread anywhere?"],
    ["Associations", "Anything else with it – fever, nausea, sweats, weakness?"], ["Time course", "Constant or comes and goes? Getting better or worse?"],
    ["Exacerbating / relieving", "What makes it better or worse? What have you tried?"], ["Severity", "How bad, 0–10? Does it wake you or stop you working?"],
  ] },
  foreignBody: { name: "OBJECT", q: [["Object", "What is it, how big, sharp or a battery/magnet?"], ["Body site", "Where exactly is it – ear, nose, eye, throat, skin?"], ["Just when", "When did it happen and was it witnessed?"], ["Effects", "Pain, bleeding, breathing difficulty, drooling, vision change?"], ["Clearance tried", "What has been tried to remove it?"], ["Tetanus", "Tetanus status if the skin is broken?"]] },
  eye: { name: "VISION", q: [["Vision", "Is your sight reduced or blurred – one eye or both?"], ["Irritation / pain", "Gritty, itchy or a deep ache? Light hurts?"], ["Secretions", "Watery, sticky or pus?"], ["Injury", "Anything hit or flew into the eye – grinding, hammering?"], ["Onset", "Sudden or gradual? Flashes, floaters, curtain?"], ["Note contacts", "Contact lenses, previous eye surgery or glaucoma?"]] },
  rash: { name: "RASHES", q: [["Region", "Where did it start and where has it spread?"], ["Appearance", "Flat or raised, blisters, scaly, does it blanch?"], ["Symptoms", "Itchy, painful, burning?"], ["Exposures", "New medicine, soap, food, plants, travel, sick contacts?"], ["Systemic", "Fever, joint pains, unwell, mouth or eye sores?"], ["Self-treatment", "What creams or tablets have you used?"]] },
  lump: { name: "LUMPS", q: [["Location", "Where is it – one or several?"], ["Under-skin feel", "Hard or soft, fixed or mobile, tender?"], ["Morphing", "Is it growing, changing colour or size?"], ["Pain", "Painful or painless?"], ["Systemic", "Weight loss, night sweats, fever, tiredness?"]] },
  bleeding: { name: "BLEEDS", q: [["Blood amount", "How much – streaks, cupful, clots?"], ["Location / colour", "Where from, and bright red or dark?"], ["Episodes", "Once or repeated? Ongoing now?"], ["Effects", "Faint, dizzy, breathless, palpitations?"], ["Drugs", "Blood thinners, aspirin, anti-inflammatories?"], ["Strange history", "Easy bruising or bleeding disorder in the family?"]] },
  discharge: { name: "FLUID", q: [["Fluid type", "Colour, consistency, smell, blood-stained?"], ["Location", "From where exactly – one side or both?"], ["Underlying", "Recent infection, injury, surgery or new partner?"], ["Itch / pain", "Itch, pain or fever with it?"], ["Duration", "Constant or intermittent?"]] },
  fever: { name: "FEVER", q: [["Figures", "How high, measured how, how many days?"], ["Entry point", "Cough, urine symptoms, sore throat, wound, rash, diarrhoea?"], ["Vulnerability", "Immune suppression, chemotherapy, splenectomy, pregnancy, very young or old?"], ["Exposures", "Travel, sick contacts, animals, insects, food?"], ["Red flags", "Neck stiffness, confusion, rash that won't blanch, drowsy?"]] },
  dizziness: { name: "TiTrATE", q: [["Description", "In your own words – spinning, light-headed, or off balance?"], ["Timing", "Seconds, minutes, hours or constant? Episodes before?"], ["Triggers", "Turning in bed, standing up, or comes on by itself?"], ["Hearing / ear", "Hearing loss, ringing, ear fullness?"], ["Neuro red flags", "Double vision, slurred speech, weakness, numbness, can't walk?"]] },
  collapse: { name: "BEFORE–DURING–AFTER", q: [["Before", "What were you doing? Warning – sweaty, palpitations, chest pain, standing long?"], ["During", "Witnessed? How long out? Jerking, colour, tongue biting, incontinence?"], ["After", "Back to normal quickly or confused/drowsy? Injuries?"], ["Previous", "Happened before? Heart problems or sudden death in the family?"]] },
  neuro: { name: "FUNCTION", q: [["Focal pattern", "Which part – face, arm, leg, one side?"], ["Unfolding", "Sudden (seconds), or over hours, days or months?"], ["Now", "Still there, improving, or gone?"], ["Comorbid", "Headache, fits, speech, swallowing or vision problems?"], ["Risk", "Blood pressure, AF, diabetes, smoking, previous stroke?"]] },
  cardioResp: { name: "Rhythm, effort and triggers", q: [["Pattern", "Can you tap out the beat / describe the breathing?"], ["Exertion", "At rest, on effort, lying flat, at night?"], ["Triggers", "Caffeine, stress, cold, exercise, allergens?"], ["Associated", "Chest pain, faint, swelling legs, wheeze, sputum, blood?"], ["Background", "Smoking, heart or lung disease, clots?"]] },
  mental: { name: "MENTAL", q: [["Mood", "How have you been feeling in yourself lately?"], ["Events", "Has something happened – stresses, losses, changes?"], ["Neurovegetative", "Sleep, appetite, energy, concentration, enjoyment?"], ["Thoughts", "Any thoughts of harming yourself or that life isn't worth living?"], ["Alcohol / drugs", "How much alcohol or other drugs?"], ["Life impact", "Work, relationships, supports at home?"]] },
  sexual: { name: "Five Ps", q: [["Partners", "Partners in the last 3–12 months – regular or casual?"], ["Practices", "Types of sex – vaginal, anal, oral?"], ["Protection", "Condoms or PrEP?"], ["Past STIs", "Any previous infections or tests?"], ["Pregnancy", "Pregnancy plans or contraception?"]] },
  child: { name: "Child-focused (HEEADSSS for teenagers)", q: [["Concern", "What has the parent noticed and since when?"], ["Feeding / fluids", "Eating, drinking, wet nappies or passing urine?"], ["Activity", "Playing normally, sleepy, irritable?"], ["Growth & development", "Growing and meeting milestones? Immunisations up to date?"], ["Home / school", "Daycare or school contacts, home situation?"]] },
  chronicReview: { name: "CONTROL", q: [["Control", "How has it been since the last review – readings, symptoms?"], ["Obstacles", "Problems taking medicines, side effects, cost?"], ["New problems", "Any complications or new symptoms?"], ["Targets", "What are your goals for this condition?"], ["Lifestyle", "Diet, exercise, smoking, alcohol, weight?"]] },
  toxin: { name: "TOXINS", q: [["Type", "What exactly – tablets, chemical, plant, bite?"], ["Amount & time", "How much and when?"], ["Intent", "Accidental or on purpose?"], ["Symptoms", "Drowsy, vomiting, breathing trouble, pain at site?"], ["Others", "Anything else taken – alcohol, other drugs?"]] },
  genetic: { name: "FAMILY", q: [["Family tree", "Who in the family is affected and at what age?"], ["Already tested", "Has anyone had genetic testing – result?"], ["Main worry", "What worries you most about this?"], ["Implications", "Children, pregnancy plans, insurance concerns?"]] },
  general: { name: "DETAILS", q: [["Description", "Tell me more about it in your own words."], ["Effects", "How does it affect your day-to-day life?"], ["Triggers", "Anything that brings it on or eases it?"], ["Associated", "Any other symptoms with it?"], ["Investigations so far", "Any tests or treatments already?"]] },
};

export function openingQuestions(title: string, request = false, chapter = ""): { archetype: Archetype; name: string; chronology: string; third: string; clarifiers: [string, string][] } {
  const a = archetypeFor(title, request, chapter);
  return { archetype: a, name: SETS[a].name, chronology: a === "request" ? "When was this condition diagnosed and last reviewed?" : chronologyQuestion(title), third: THIRD[a] ?? ADAPTIVE_THIRD, clarifiers: SETS[a].q };
}
