#!/usr/bin/env python3
"""Targeted, reproducible Lifestyle & Rehabilitation editorial/illustration pass.
Run after source PDF builders. Does not rewrite sources, change IDs or delete
legacy image URLs. New photographic illustrations are first-party static files.
"""
from pathlib import Path
import html
import re
import json
import argparse

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ROOT / "public/chat-guides"
ASSETS = ROOT / "public/images/lifestyle-rehab"
MARKER = "<!--gp-lifestyle-illustration-review-20261230-->"
STYLE = """<style>
.gp-rehab-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:1rem;margin:0.75rem 0 1.25rem;align-items:start}
.chat-guide .gp-rehab-gallery figure,.gp-rehab-gallery figure{margin:0;min-width:0;padding:0.7rem;border:1px solid #93afb2;border-radius:.6rem;background:var(--card,#fff)}
.chat-guide .gp-rehab-gallery img,.gp-rehab-gallery img{display:block;width:100%!important;max-width:100%!important;max-height:none!important;height:auto!important;aspect-ratio:1/1;object-fit:contain;border-radius:.35rem}
.gp-rehab-gallery figcaption{padding:.55rem .15rem .15rem;font-size:1rem;line-height:1.45}
.gp-rehab-gallery figcaption strong{display:block;font-size:1.08rem;color:var(--foreground,#143b42)}
.gp-rehab-origin{display:block;font-size:.82rem;opacity:.82;margin-top:.3rem}
.gp-rehab-note,.gp-readable-flow{border:1px solid #82a9a5;border-left:5px solid #29786d;padding:.8rem 1rem;margin:.9rem 0;background:var(--card,#f3f8f7);border-radius:.5rem;line-height:1.55}
.gp-readable-flow li{margin:.5rem 0;padding:.25rem .5rem}
.gp-source-picture{margin:.5rem 0;padding:.55rem;border:1px solid #b8c3c8;border-radius:.4rem}
.gp-source-picture summary{cursor:pointer;font-size:.9rem;font-weight:600}
.gp-source-picture figcaption{font-size:.9rem}
@media(max-width:540px){.gp-rehab-gallery{grid-template-columns:1fr}.gp-rehab-gallery figcaption{font-size:.95rem}}
</style>"""
# Only use images whose subject and anatomy were visually assessed.
# The key also corresponds one-to-one to the first-party asset filename.
PLATES = {
"mediterranean": ("Mediterranean-style meal", "Fish, legumes, whole grains, vegetables and unsaturated fats. An example, not a fixed menu."),
"south-asian-balanced": ("South Asian mixed meal", "Dal, roti, vegetables and plain yoghurt illustrate culturally familiar food groups."),
"dash-breakfast": ("DASH-style breakfast", "Oats, fruit, unsalted nuts and plain yoghurt illustrate a heart-healthy pattern, not a nutrient calculation."),
"gluten-free": ("Gluten-free meal example", "Rice, vegetables and plain chicken; verify ingredients and avoid gluten cross-contact for coeliac disease."),
"lower-fodmap": ("Lower-FODMAP meal example", "Rice, plain chicken, carrot and zucchini; amounts, seasonings and individual tolerance must be checked."),
"protein-rich": ("Protein-rich food choices", "Eggs, lentils and yoghurt demonstrate different protein sources; individualise for allergies, kidney disease and swallowing ability."),
"sit-to-stand": ("Chair sit-to-stand", "Place feet firmly, lean forward from the hips, rise and lower in control. Secure the chair and use armrests if needed."),
"wall-push-up": ("Wall push-up", "Hands at comfortable shoulder height; bend then straighten the elbows with the body aligned. Avoid painful ranges."),
"heel-raise": ("Supported bilateral heel raise", "Hold a firm counter and lift both heels gently, then lower slowly. Keep feet parallel."),
"tandem-stance": ("Supported tandem stance", "Place one foot in front of the other beside stable support, with supervision if at risk of falling."),
"bridge": ("Gluteal bridge", "Lie with knees bent and feet flat; lift the pelvis gently without excessive back arching, then lower."),
"knee-extension": ("Seated knee extension", "Keep the thigh supported, straighten the knee within comfort, then lower slowly."),
"shoulder-pendulum": ("Shoulder pendulum setup", "Support the unaffected arm on a stable surface; let the affected arm relax and hang. Small gentle sway only."),
"chin-tuck": ("Seated chin retraction", "Sit tall and glide the chin backwards without tipping the head. Stop if neurological symptoms or dizziness appear."),
"wrist-mobility": ("Supported wrist motion", "Keep the forearm supported and move the wrist gently; avoid forced motion. This picture is not resisted loading."),
"ankle-dorsiflexion": ("Seated ankle dorsiflexion", "With the heel supported, lift the forefoot comfortably then relax."),
"jaw-opening": ("Gentle jaw opening", "Open and close in a comfortable, controlled range; do not force opening or practise during acute locking."),
"gaze-stabilisation": ("Vestibular gaze-stabilisation setup", "A seated patient looks at a stationary eye-level target. The moving-head exercise requires clinician selection and instruction."),
"cervical-rotation": ("Seated cervical rotation", "Turn the head within comfortable range, keeping the trunk still."),
"trapezius-stretch": ("Gentle upper trapezius stretch", "Small side-bend of the neck without pulling or forcing; avoid neurological symptoms."),
"scapular-setting": ("Scapular setting", "Gently draw shoulder blades back without shrugging or arching the lower back."),
"wall-climb": ("Wall-assisted shoulder elevation", "Slide or walk the fingers upwards only as far as comfortable; obey postoperative limits."),
"band-external-rotation": ("Shoulder external rotation with band", "Elbow flexed and held at the side; lightly rotate outward using an appropriately secured band."),
"cross-body-stretch": ("Cross-body shoulder stretch", "Support the arm across the chest gently; stop if sharp pain or instability."),
"pelvic-tilt": ("Supine pelvic tilt setup", "Knees bent and feet flat; practise small controlled pelvic movement."),
"knee-to-chest": ("Single knee-to-chest", "Bring one knee towards the chest comfortably while supporting the thigh; do not force."),
"cat-camel": ("Cat-camel mobility", "On hands and knees, alternate gentle rounding and returning towards neutral."),
"prone-prop": ("Prone forearm-supported extension", "A graded extension option only for people whose symptoms improve in this direction; not for everyone with back pain."),
"lumbar-rotation": ("Supine lumbar rotation", "With shoulders supported and knees bent, allow a small comfortable movement of the knees side to side."),
"bird-dog": ("Bird-dog", "From hands and knees, extend opposite arm and leg while keeping pelvis and trunk steady."),
"clamshell": ("Side-lying clamshell", "Knees bent, feet together; raise the upper knee without rolling the pelvis back."),
"hip-abduction": ("Supported standing hip abduction", "Hold firm support and move one leg gently sideways without leaning."),
"hip-extension": ("Supported standing hip extension", "Keep the trunk upright while moving the leg a small distance behind the body."),
"quad-setting": ("Quadriceps setting", "With the leg supported, gently contract the front thigh and straighten the knee within the prescribed range."),
"straight-leg-raise": ("Straight-leg raise", "Support the opposite foot on the mat and lift the straight leg only if knee control is adequate."),
"mini-squat": ("Supported mini-squat", "Bend hips and knees shallowly while maintaining alignment; use stable support."),
"ankle-alphabet": ("Ankle alphabet setup", "Seated with leg supported, trace small slow letters with the foot after fracture has been excluded."),
"ankle-plantarflexion": ("Ankle plantarflexion", "Point the toes away then return, staying within comfortable movement."),
"ankle-band": ("Resisted ankle movement setup", "Use a light band with a stable anchor and prescribed direction; avoid forced motion."),
"calf-stretch": ("Standing calf stretch", "Hands on wall, rear knee straight and heel grounded; shift forward gently."),
"single-leg-balance": ("Supported single-leg balance", "Hold a stable counter, briefly lift one foot, and use supervision if required."),
"toe-towel-curl": ("Toe towel curl", "With foot supported, gently gather the towel using the toes; avoid cramping or aggravation."),
"wrist-extensor-load": ("Wrist extensor loading", "Forearm supported palm down, light weight and controlled wrist movement; tailor load to symptoms."),
"wrist-flexor-load": ("Wrist flexor loading", "With palm up and forearm supported, use a light load and slow comfortable motion."),
"forearm-supination": ("Forearm supination", "Keep elbow supported, rotate palm upwards without forcing."),
"finger-spread": ("Gentle finger spreading", "Relax wrist and open fingers within comfort; stop for pain."),
"foam-grip": ("Light grip strengthening", "Hold soft foam and gently squeeze then release. Avoid aggravating acute tendon symptoms."),
"hook-fist": ("Gentle tendon-glide hook position", "Curl finger joints without forcing. Therapist selects the sequence for the particular condition."),
"walker-training": ("Supervised walking-aid practice", "Check device height and brakes, and use supervision according to falls risk."),
"side-step": ("Supported sideways stepping", "Hold stable support and move gently to the side; keep feet clear of obstacles."),
"supported-march": ("Supported marching", "Use a firm counter and lift one knee at a time, maintaining balance."),
"step-up": ("Supported low step-up", "Use handrail and a low step. A physiotherapist can adjust height and load."),
"tai-chi": ("Supported gentle tai chi practice", "Use a stable stance and suitable supervision; avoid challenging positions if balance is impaired."),
"stationary-bike": ("Supervised stationary cycling", "Check seat height and exercise tolerance; adjust resistance to the rehabilitation plan."),
"plant-based": ("Plant-based meal", "Legumes, tofu, whole grains and vegetables; ensure adequate variety and plan vitamin B12 if fully vegan."),
"japanese": ("Japanese-style meal", "Rice, fish and greens; salt-containing sauces and soups need consideration."),
"nordic": ("Nordic-style foods", "Wholegrain oats, berries, seeds and yoghurt show one possible dietary pattern."),
"low-salt": ("Low-added-salt meal example", "Fish, potato, vegetables and lemon; ingredients and sodium content require checking."),
"high-fibre": ("Fibre-rich meal", "Legumes, whole grains, vegetables and fruit; increase fibre gradually when appropriate."),
"lactose-options": ("Dairy choices for lactose counselling", "Select lactose-free products or tolerated hard cheeses; a photo cannot establish lactose content."),
"gluten-free-ingredients": ("Naturally gluten-free ingredients", "Rice, quinoa, potato, vegetables and plain chicken; check preparation and cross-contact."),
"fodmap-swaps": ("Lower-FODMAP cooking substitutions", "Rice, carrots, zucchini and infused oil; use the green tops of spring onion rather than its white bulb. Confirm portion-specific guidance."),
"balanced-breakfast": ("Balanced breakfast example", "Egg, toast and vegetables illustrate variety, not a prescribed portion or calorie target."),
"enriched-porridge": ("Nourishing food fortification example", "Porridge, yoghurt and nut butter; check allergies, swallowing needs and refeeding risk."),
"clear-fluids": ("Clear-fluid examples", "Broth, clear juice and water; strain any garnish or solids when clear fluids are prescribed. Use only for a defined clinical indication. Clear fluid does not mean safe swallowing texture."),
"renal-food-selection": ("Food choices for renal dietitian discussion", "Potassium, phosphate, protein and fluid needs differ by CKD stage, dialysis and results; no universal kidney meal."),
"five-food-groups": ("Five food group examples", "Vegetables, fruit, grains, protein foods and dairy or suitable alternatives; daily requirements differ."),
"fibre-breakfast": ("Fibre-containing breakfast foods", "Oats, berries, nuts and seeds; individualise for gastrointestinal symptoms and allergy."),
"protein-variety": ("Varied protein foods", "Eggs, fish, legumes and tofu offer different nutrient profiles."),
"calcium-foods": ("Calcium-containing food examples", "Dairy, calcium-set tofu and greens; check fortified product labels and overall intake."),
"iron-foods": ("Iron-containing foods", "Legumes, lean meat and leafy vegetables; vitamin C-containing foods can assist non-haem iron absorption."),
"grain-legume": ("Whole grains and legumes", "Oats, wholemeal bread, brown rice, lentils and chickpeas illustrate food variety."),
"pursed-lips": ("Pursed-lip breathing", "Relax shoulders and breathe out slowly through gently pursed lips; not a replacement for acute treatment."),
"diaphragmatic": ("Relaxed breathing setup", "Sit supported, relax the upper chest and practise gentle breathing with clinician guidance."),
"supported-cough": ("Supported cough setup", "Use a pillow for comfort if the surgical team approves; follow individual postoperative precautions."),
"postop-walking": ("Supervised postoperative mobilisation", "Timing, walking aid, assistance and weight-bearing depend on the operation and recovery."),
"cardiac-assessment": ("Cardiac rehabilitation assessment", "Clinician reviews medical stability, symptoms, BP, medications and functional capacity before progression."),
"postop-ankles": ("Seated postoperative ankle movements", "Move ankles gently if permitted; not a substitute for prescribed thromboprophylaxis."),
"open-book": ("Side-lying open-book rotation", "Keep knees supported together and open the upper arm and thorax gently within comfort."),
"thoracic-extension": ("Seated thoracic extension", "Gently extend upper back over the chair support; avoid forcing neck or lumbar spine."),
"doorway-pectoral": ("Doorway pectoral stretch", "Use a comfortable arm position and gently shift body forwards; avoid shoulder instability or pain."),
"thoracic-expansion": ("Supported thoracic expansion setup", "Breathe gently and move arms only if comfortable and permitted."),
"dead-bug": ("Dead-bug trunk control", "With spine comfortable, move the opposite arm and leg slowly; regress if trunk control is lost."),
"seated-rotation": ("Seated trunk rotation", "Sit tall and turn gently through the thorax rather than forcing the neck."),
"hamstring-stretch": ("Supported hamstring stretch", "Keep a comfortable neutral spine and hinge gently at the hip."),
"hamstring-isometric": ("Hamstring isometric setup", "Gently press the heel into the mat without moving the leg; select load according to injury stage."),
"quadriceps-stretch": ("Supported quadriceps stretch", "Use stable support; bend knee only within comfort and avoid acute injury."),
"adductor-squeeze": ("Gentle adductor isometric", "Place a soft ball between bent knees and gently squeeze, if appropriate."),
"calf-isometric": ("Supported calf isometric hold", "Lift heels modestly and hold only as tolerated, with firm support."),
"nordic-hamstring": ("Nordic hamstring exercise setup", "Advanced eccentric loading after adequate strength and healing; clinician supervision recommended."),
"band-internal-rotation": ("Shoulder internal rotation with band", "Keep elbow flexed against the side and pull toward the abdomen gently."),
"assisted-elevation": ("Assisted shoulder elevation", "Use the other arm to help lift only within the permitted range."),
"levator-stretch": ("Gentle levator scapulae stretch", "Turn and incline the head slightly without pulling or provoking symptoms."),
"neck-isometric": ("Cervical isometric setup", "Apply gentle pressure against the hand without moving the neck; avoid breath-holding."),
"heel-slide": ("Supine heel slide", "Slide heel toward the body and return within allowed knee range."),
"hip-flexor-stretch": ("Supported hip-flexor stretch", "Adopt a comfortable split stance and shift gently without lumbar arching."),
"plantar-fascia-stretch": ("Plantar fascia stretch", "Seated, gently extend the toes if appropriate; do not force or aggravate symptoms."),
"short-foot": ("Short-foot exercise setup", "Keep toes relaxed and foot grounded; gently activate the arch."),
"forearm-pronation": ("Supported forearm pronation", "Rotate palm down while the elbow stays supported, using a comfortable range."),
"putty-grip": ("Gentle putty grip", "Squeeze soft therapy putty lightly as tolerated; avoid acute inflammatory or tendon pain."),
"straight-fingers": ("Tendon-glide straight-finger setup", "Start with fingers gently straight and relaxed; follow the clinician-selected sequence."),
"wrist-flexion": ("Gentle wrist flexion", "With the forearm supported, bend the wrist comfortably without forcing."),
"mediterranean-vegetarian": ("Mediterranean-style vegetarian meal", "Vegetables, chickpeas and whole grains; an illustrative option rather than a fixed diet."),
"south-asian-dal": ("Dal, vegetables, roti and yoghurt", "A culturally adaptable example; tune ingredients for clinical requirements."),
"vegan-tofu": ("Vegan wholefood meal", "Tofu, brown rice and vegetables; plan adequate protein, B12 and other micronutrients."),
"pescatarian": ("Pescatarian meal", "Fish, lentils and vegetables represent one possible varied meal."),
"nourishing-snack": ("Nourishing snack", "Yoghurt, fruit and nuts; adapt for allergy and swallowing safety."),
"egg-toast": ("Wholegrain breakfast", "Eggs, vegetables and toast; illustrative food choices only."),
"lactose-free-breakfast": ("Lactose-free breakfast example", "Use verified lactose-free yoghurt or a suitable alternative; portion and tolerance vary."),
"diabetes-meal": ("Balanced meal for diabetes discussion", "Chicken, wholegrain rice and vegetables; individual carbohydrate and medicine needs differ."),
"purine-aware": ("Purine-aware meal discussion", "Egg, potato, vegetables and yoghurt example; total dietary pattern and medicines matter for gout."),
"low-fibre": ("Temporary low-fibre meal example", "Plain rice, peeled cooked vegetables and tender protein; use only when clinically appropriate."),
"vegetarian-iron": ("Plant iron sources and vitamin C foods", "Legumes and leafy greens with capsicum or citrus."),
"vitamin-d-calcium": ("Vitamin D and calcium food discussion", "Fish, eggs and dairy foods; assess intake and individual supplementation needs."),
"walking": ("Walking for general fitness", "Choose an accessible safe route and a pace appropriate to functional capacity."),
"swimming": ("Swimming for aerobic activity", "Use supervision or flotation support as needed; avoid exercising in water alone if unsafe."),
"cycling": ("Stationary cycling", "Adjust seat height and pace to ability and joint symptoms."),
"mindfulness": ("Seated mindfulness", "Sit comfortably, notice present sensations and allow thoughts to pass without judgement."),
"calm-breathing": ("Relaxed seated breathing", "Breathe comfortably without forced deep breaths; stop if light-headed."),
"side-reach": ("Gentle supported mobility stretch", "Reach within comfortable range with stable footing."),
}

PLATES.update({
"band-row":("Seated resistance-band row","Sit upright, secure the band at chest height and gently draw elbows back; check anchor and avoid jerking."),
"tandem-walk":("Supervised heel-to-toe walking","Walk beside a fixed counter with supervision, placing the heel near the toes of the preceding foot."),
"log-roll":("Log-roll bed mobility setup","Keep shoulders and hips aligned; use the technique only if recommended by the surgical or rehabilitation team."),
"chair-lowering":("Controlled lowering to chair","Use armrests as needed and lower slowly onto a secure chair."),
"pelvic-floor-consult":("Pelvic floor physiotherapy consultation","A pelvic health clinician assesses muscle contraction and relaxation, selects the programme and adapts it to symptoms."),
"vestibular-assessment":("Vestibular physiotherapy assessment","Assess symptoms and falls risk; select a canal-specific positional manoeuvre only after diagnosis and screening."),
"low-carb-foods":("Lower-carbohydrate food discussion","Vegetables and plain protein; an illustration of food choices, not a restrictive menu or carbohydrate target."),
"ketogenic-consult":("Specialist ketogenic therapy consultation","For selected indications such as drug-resistant epilepsy, a specialist team designs and monitors nutrition. Do not infer a formula from the photo."),
"gentle-gi-meal":("Simple gastrointestinal meal discussion","Rice, fish and cooked carrot can be options depending on diagnosis and tolerance; not a universal diet."),
"soft-food-meal":("Soft cooked foods for dietary counselling","Fish and cooked vegetables; a picture cannot establish an IDDSI food texture or swallowing safety."),
"hospital-fluids":("Clinical fluid-diet examples","Examples of clear and full-fluid categories for discussion. Verify the exact permitted items; these are not texture classifications or ongoing complete diets."),
"dietitian-support":("Individualised nutrition support consultation","Assess intake, weight trajectory, refeeding risk, swallowing and underlying disease before selecting support."),
"diabetes-walking":("Walking for diabetes activity counselling","Tailor intensity and duration; discuss symptoms, foot health, glucose monitoring and medication-related hypoglycaemia when relevant."),
"frailty-strength":("Supervised seated resistance training","Assess frailty, mobility and function; begin with suitable resistance and maintain controlled breathing."),
"pulmonary-rehab":("Supervised pulmonary rehabilitation cycling","Monitor symptoms and prescribed oxygen plan, and use individualised exercise in stable disease."),
"seated-adaptive-exercise":("Adaptive seated movement","Use appropriately supported seating and movements matched to the individual's mobility, disability and symptoms."),
"osteoporosis-exercise":("Supervised weight-bearing balance exercise","Select bone-health and strength exercises based on fracture risk, symptoms, balance and individual ability."),
"cardiac-walking":("Supervised cardiac rehabilitation walking","Start and progress only following assessment of stability and symptoms, with appropriate supervision."),
"plant-protein-iron":("Plant proteins and iron sources","Legumes, tofu, seeds and greens illustrate plant nutrient variety; identify adequate overall intake."),
"pregnancy-consult":("Nutrition counselling during pregnancy","A clinician or dietitian considers nutritional adequacy, food safety and individual pregnancy requirements."),
"child-nutrition":("Family-centred paediatric nutrition","Age-appropriate texture, portions, allergies and growth needs require individual assessment."),
"older-adult-meal":("Nourishing meal support for older people","Assess appetite, function, ability to shop or cook, swallowing, nutritional state and preferences."),
"allergy-consult":("Food allergy and ingredient-label counselling","Confirm the diagnosis, review ingredients and cross-contact, and plan nutritional adequacy with appropriate professionals."),
"sports-nutrition":("Sports nutrition and hydration discussion","Food and fluid needs vary by activity, climate, recovery and medical context; avoid fixed prescriptions."),
})

PLATES.update({
"neutral-wrist-splint":("Neutral wrist splint for carpal tunnel symptoms","A neutral-position splint may be appropriate for selected patients; confirm fit, sensation and skin tolerance."),
"ulnar-pressure-avoidance":("Supported arm positioning for cubital tunnel symptoms","Avoid direct pressure over the medial elbow and prolonged deep flexion; select comfortable support."),
"thumb-spica":("Thumb spica brace for selected wrist/thumb conditions","Check fit and indication; support the thumb and wrist without compressing skin or impairing circulation."),
"tendon-glide-start":("Hand tendon-glide starting position","Begin with a relaxed straight hand; avoid force and follow the prescribed movement sequence."),
"tmj-isometric":("Gentle jaw-opening isometric setup","Light fingertip counter-pressure under the chin without forced movement; use only if advised and stop if painful."),
"jaw-relaxation":("Relaxed jaw and upright posture","Rest jaw with teeth apart and lips relaxed; avoid clenching."),
"ginger-chicken-rice":("Ginger chicken and rice bowl","Example dish with rice, cooked chicken, carrot and zucchini; check seasonings and serving sizes for individual needs."),
"besan-chilla":("Besan and vegetable chilla","Chickpea flour savoury pancakes; check ingredients and portion-specific FODMAP tolerance where relevant."),
"fish-potato-tray":("Soft fish and potato tray","Illustrative baked fish, potato and vegetables; verify texture if dysphagia is present."),
"lentil-soup":("Enriched smooth lentil soup","Illustrative soup; actual energy enrichment and texture must be checked to meet the clinical plan."),
"yoghurt-pot":("Lactose-free yoghurt breakfast pot","Use verified lactose-free yoghurt or a suitable alternative, with tolerated ingredients."),
"gluten-free-rice-bowl":("Gluten-free rice bowl example","Rice, cooked chicken and vegetables; verify seasonings and prevent cross-contact."),
"wrist-deviation":("Supported wrist deviation setup","With forearms supported, move the wrists gently side to side; avoid painful ranges."),
"elbow-flexion":("Gentle elbow flexion and extension","Two positions for comfortable active elbow movement; avoid forcing range or overriding postoperative advice."),
"thoracic-supported-extension":("Supported thoracic extension","Sit against an appropriate supportive chair and gently extend the upper back while keeping the neck comfortable."),
"supported-hip-abduction":("Supported standing hip abduction","Hold stable support, keep toes facing forwards and move leg slightly sideways without leaning."),
"jaw-mirror-training":("Clinician-guided jaw movement using a mirror","Practise controlled symmetrical movement within a comfortable range; do not force opening."),
})
for _held in ("hook-fist","thoracic-extension"):
    PLATES.pop(_held,None)

def esc(s): return html.escape(s, quote=True)
def gallery(keys):
    figures = []
    for key in keys:
        title, caption = PLATES[key]
        if not (ASSETS / f"{key}.webp").is_file():
            raise FileNotFoundError(f"Missing approved image: {key}")
        figures.append(f'<figure data-rehab-plate="{key}" data-illustration-origin="AI-generated"><img src="/images/lifestyle-rehab/{key}.webp" alt="{esc(title)}" loading="lazy" decoding="async" width="500" height="500"/><figcaption><strong>{esc(title)}</strong>{esc(caption)}<span class="gp-rehab-origin">AI-generated teaching illustration; not a clinical photograph or a standalone prescription.</span></figcaption></figure>')
    return '<div class="gp-rehab-gallery guide-image-grid">' + ''.join(figures) + '</div>'

HEAD = re.compile(r'<h([1-4])\b[^>]*>(.*?)</h\1>', re.S|re.I)
def plain(s): return html.unescape(re.sub(r'<[^>]+>', ' ', s)).strip()
def insert_by_heading(s, mappings, notes=None, strict=False):
    notes = notes or {}
    used = set()
    def replace(m):
        name = plain(m[2])
        if name not in mappings and name not in notes: return m[0]
        used.add(name)
        return m[0] + (gallery(mappings[name]) if name in mappings else "") + notes.get(name, "")
    s = HEAD.sub(replace, s)
    if strict:
        missing = (set(mappings)|set(notes))-used
        if missing: raise ValueError(f"Absent section headings: {sorted(missing)}")
    return s, used

def note(title, text):
    return f'<aside class="gp-rehab-note"><strong>{esc(title)}</strong><p>{text}</p></aside>'

MAIN = {
"1. Principles of a healthy balanced diet": ["five-food-groups", "south-asian-balanced"],
"4. Essential nutrients and food sources": ["protein-variety", "calcium-foods", "iron-foods", "grain-legume"],
"5. Foods to include regularly": ["fibre-breakfast", "nourishing-snack"],
"Mediterranean diet": ["mediterranean", "mediterranean-vegetarian"],
"DASH diet": ["dash-breakfast", "low-salt"],
"Whole-food plant-based diet": ["plant-based", "vegan-tofu"],
"High-protein diet": ["protein-rich"],
"Traditional Japanese diet": ["japanese"],
"Nordic diet": ["nordic"],
"9. Cardiovascular and metabolic diseases": ["diabetes-meal", "pescatarian"],
"10. Gastrointestinal and hepatobiliary disorders": ["gluten-free", "low-fibre"],
"Low-FODMAP diet": ["lower-fodmap", "fodmap-swaps"],
"11. Renal and urinary disorders": ["renal-food-selection", "purine-aware"],
"12. Other therapeutic diets": ["lactose-options", "enriched-porridge", "clear-fluids"],
"Example daily meal plan": ["balanced-breakfast", "south-asian-dal"],
"18. Components of physical fitness": ["walking", "swimming", "cycling", "side-reach"],
"Chair sit-to-stand": ["sit-to-stand"],
"Wall push-ups": ["wall-push-up"],
"Heel raises": ["heel-raise"],
"Gluteal bridges": ["bridge"],
"Bird-dog exercise": ["bird-dog"],
"Chin tuck": ["chin-tuck"],
"Cervical rotation": ["cervical-rotation"],
"Upper trapezius stretch": ["trapezius-stretch"],
"Levator scapulae stretch": ["levator-stretch"],
"Isometric neck strengthening": ["neck-isometric"],
"Scapular retraction": ["scapular-setting"],
"Pendulum exercise": ["shoulder-pendulum"],
"Wall climbing": ["wall-climb"],
"Resisted external rotation": ["band-external-rotation"],
"Resisted internal rotation": ["band-internal-rotation"],
"Assisted shoulder elevation": ["assisted-elevation"],
"Cross-body stretch": ["cross-body-stretch"],
"25. Tennis elbow – lateral elbow tendinopathy": ["wrist-extensor-load"],
"26. Golfer's elbow – medial elbow tendinopathy": ["wrist-flexor-load"],
"27. General elbow stiffness": ["elbow-flexion","forearm-supination", "forearm-pronation"],
"28. General wrist pain": ["wrist-mobility", "wrist-flexion"],
"Wrist flexion and extension Radial and ulnar deviation": ["wrist-mobility","wrist-deviation"],
"Pronation and supination Grip strengthening": ["forearm-pronation", "forearm-supination", "foam-grip"],
"29. De Quervain tenosynovitis": ["thumb-spica"],
"30. Trigger finger": ["tendon-glide-start"],
"Pelvic tilt": ["pelvic-tilt"],
"Single knee-to-chest stretch": ["knee-to-chest"],
"Cat-camel exercise": ["cat-camel"],
"Prone press-up": ["prone-prop"],
"Lumbar rotation": ["lumbar-rotation"],
"Dead-bug exercise": ["dead-bug"],
"Open-book rotation Thoracic extension": ["open-book", "thoracic-supported-extension"],
"Pectoral stretch Thoracic expansion": ["doorway-pectoral", "thoracic-expansion", "seated-rotation"],
"Clamshell Standing hip abduction": ["clamshell", "hip-abduction"],
"Hip extension Hip flexor stretch": ["hip-extension", "hip-flexor-stretch"],
"Quadriceps setting": ["quad-setting"],
"Straight-leg raise": ["straight-leg-raise"],
"Heel slides": ["heel-slide"],
"Seated knee extension": ["knee-extension"],
"Mini-squat": ["mini-squat"],
"Step-ups": ["step-up"],
"Ankle alphabet": ["ankle-alphabet"],
"Ankle pumps": ["ankle-dorsiflexion", "ankle-plantarflexion"],
"Resisted ankle movement": ["ankle-band"],
"Calf stretch": ["calf-stretch"],
"Single-leg balance": ["single-leg-balance"],
"Plantar fascia stretch Short-foot exercise": ["plantar-fascia-stretch", "short-foot"],
"Toe towel curls Calf loading": ["toe-towel-curl", "heel-raise"],
"Hamstring stretch Hamstring isometric": ["hamstring-stretch", "hamstring-isometric"],
"Quadriceps stretch Adductor squeeze": ["quadriceps-stretch", "adductor-squeeze"],
"Calf isometric Nordic hamstring exercise": ["calf-isometric", "nordic-hamstring"],
"43. TMJ rehabilitation": ["jaw-opening","tmj-isometric","jaw-relaxation","jaw-mirror-training"],
"Deep breathing": ["diaphragmatic", "pursed-lips"],
"Supported coughing": ["supported-cough"],
"Early mobilisation": ["postop-walking"],
"46. Post-total knee replacement exercises": ["postop-ankles", "heel-slide", "knee-extension"],
"47. Post-total hip replacement exercises": ["walker-training", "hip-abduction"],
"49. Cardiac rehabilitation": ["cardiac-assessment", "stationary-bike"],
"57. Condition-specific exercise prescriptions": ["stationary-bike", "pursed-lips", "walking"],
"Tandem standing Heel-to-toe walking": ["tandem-stance"],
"Sideways stepping Supported marching": ["side-step", "supported-march"],
"Sit-to-stand Tai chi": ["sit-to-stand", "tai-chi"],
"Part 24 – Mindfulness, stress management and mind–body activity": ["mindfulness", "calm-breathing"],
}
MAIN.update({
"Low-carbohydrate diet":["low-carb-foods"],
"Ketogenic diet":["ketogenic-consult"],
"8. Additional dietary approaches":["dietitian-support"],
"12. Other therapeutic diets":["lactose-options","enriched-porridge","clear-fluids","hospital-fluids","soft-food-meal"],
"Resistance-band rows":["band-row"],
"31. Carpal tunnel syndrome":["neutral-wrist-splint"],
"32. Ulnar nerve entrapment – cubital tunnel syndrome":["ulnar-pressure-avoidance"],
"Log-roll bed mobility":["log-roll"],
"48. Pelvic floor exercises":["pelvic-floor-consult"],
"52. Illustrative graded walking programme":["cardiac-walking"],
"57. Condition-specific exercise prescriptions":["diabetes-walking","frailty-strength","pulmonary-rehab","seated-adaptive-exercise","osteoporosis-exercise"],
"Tandem standing Heel-to-toe walking":["tandem-stance","tandem-walk"],
"Sit-to-stand Tai chi":["sit-to-stand","chair-lowering","tai-chi"],
})

MAIN_NOTES = {
"1. Principles of a healthy balanced diet": note("Choose variety, not unnecessary restriction", 'These are examples of food choices, not prescriptive portions. Use the <a href="https://www.eatforhealth.gov.au/food-essentials/five-food-groups">Australian five food groups</a>, assess food security, cultural preferences, medical conditions, food allergies and nutrition risk.'),
"Low-FODMAP diet": note("Three-step treatment for diagnosed IBS", 'With a dietitian, start a time-limited substitution trial, review whether symptoms improve, then challenge FODMAP subgroups individually and personalise. If ineffective, reconsider the diagnosis and treatment. Avoid lifelong blanket restriction. <a href="https://www.monashfodmap.com/blog/3-phases-low-fodmap-diet/">Monash University FODMAP guidance</a>.'),
"11. Renal and urinary disorders": note("Renal nutrition is individual", "There is no single renal meal. Assess eGFR, potassium, phosphate, albuminuria, acid-base status, fluid status, nutritional intake and dialysis history. Renal dietitian input is particularly important for advanced CKD or recurrent electrolyte abnormalities."),
"16. Weight-loss safety considerations": note("Clinical safety", "Screen for eating disorders, malnutrition and unintentional weight change; avoid weight-loss prescriptions in pregnancy, children, frail or undernourished people without appropriate specialist oversight. Very-low-energy interventions, fasting or ketogenic therapies require specific indications, medical and dietetic supervision and medication review. Do not use this chapter as a do-it-yourself restrictive plan."),
"17. Recommended physical activity": note("Current Australian movement guidance", 'Build gradually towards moderate-to-vigorous activity for at least 30 minutes on most days; include strength activity on at least two days, mobility/balance/coordination on at least three days, light activity throughout the day, less sitting and age-appropriate sleep. Adapt to the person and clinical context. <a href="https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians">Australian 24-hour movement guidelines</a>.'),
"22. General rehabilitation principles": note("Progress by response and function", "Document the diagnosis, baseline function, movement quality, pain response and agreed goal. Choose a tolerable starting exercise; change one variable at a time. New neurological deficit, systemic symptoms, major trauma, instability or severe escalating pain require reassessment. Surgical and fracture restrictions override examples."),
"23. Indications": note("Cervical symptoms", "Assess trauma, myelopathy, radiculopathy, severe unremitting pain or vascular symptoms before prescribing exercise. Avoid end-range force and stop with new dizziness, visual symptoms, weakness or numbness."),
"24. Rotator cuff-related pain, subacromial pain and shoulder stiffness": note("Shoulder rehabilitation", "Assess acute trauma, dislocation, fracture and new profound weakness first. Select motion and resistance according to the diagnosis, irritability and postoperative precautions; do not prescribe every depicted exercise to every patient."),
"25. Tennis elbow – lateral elbow tendinopathy": note("Loading principle", "Confirm the likely tendon diagnosis; distinguish referred neck pain, radial nerve conditions and trauma. Introduce controlled loading gradually, reassess pain and function, and adjust if symptoms worsen after exercise."),
"28. General wrist pain": note("Hand safety", "Exclude fracture, infection, progressive weakness, severe median/ulnar nerve symptoms and postoperative restrictions. Tendon glides and strengthening require condition-specific selection."),
"33. Mechanical lower back pain": note("Directional and graded exercise", "Do not prescribe flexion and extension indiscriminately. Choose movement according to symptoms and function. New bladder/bowel dysfunction, saddle sensory disturbance or progressive leg weakness requires urgent assessment."),
"36. Hip osteoarthritis, gluteal tendinopathy and muscular weakness": note("Hip pain", "Choose appropriate range and loading. Avoid compressive positions if they worsen lateral hip pain, and exclude fracture or acute inability to bear weight before exercising."),
"37. Knee osteoarthritis and patellofemoral pain": note("Knee rehabilitation", "Use graded strength and functional training appropriate to diagnosis; assess acute hot swollen knee, true locking, fracture or instability. Monitor walking, stairs and chair-rise function."),
"39. Acute lateral ankle sprain": note("Ankle injury assessment", "Exclude fracture or syndesmotic injury as appropriate; determine safe weight-bearing and support. Begin mobility and progress to strength and balance when clinically suitable, with review if recovery stalls."),
"41. Muscle strain rehabilitation": note("Stage-specific loading", "Grade the injury and exclude rupture or significant haematoma. Begin with tolerated movement, progress loading and return to sport by function rather than fixed dates."),
"43. TMJ rehabilitation": note("Conservative TMD care", 'Painless joint noises alone usually need no treatment. Gentle jaw relaxation and selected movement may be useful; avoid forced opening or exercises during acute locking. Assess dental disease, trauma, infection and persistent limitation. <a href="https://www.nidcr.nih.gov/health-info/tmd">NIDCR: temporomandibular disorders</a>.'),
"44. General postoperative exercises": note("Follow the operating team's instructions", "Mobilisation, range, wound care, weight-bearing and thromboprophylaxis vary by the procedure. New chest pain, breathlessness, calf swelling, fever, wound problems or uncontrolled symptoms need prompt assessment."),
"49. Cardiac rehabilitation": note("Refer to a comprehensive cardiac rehabilitation programme", 'Exercise after an acute event is individualised following assessment of stability, medicines, symptoms and functional capacity. Cardiac rehabilitation also includes medicines, nutrition, risk factors and psychosocial care. <a href="https://www.heartfoundation.org.au/for-professionals/cardiac-rehabilitation">Heart Foundation professional resources</a>.'),
"58. Exercises for older adults": note("Falls prevention and frailty", "Assess falls history, gait, orthostatic symptoms, vision, medications, footwear, home hazards and need for walking aids. Tailor strength and balance exercise to function; use close supervision where required."),
"Part 24 – Mindfulness, stress management and mind–body activity": note("Mind–body activity", "Mindfulness and relaxation may support wellbeing but are adjuncts, not substitutes for assessment of severe distress, serious mental illness, acute cardiopulmonary symptoms or other medical conditions."),
}

def source_label_main(s):
    # Keep all original URLs in the owner chapter. The original uncaptioned
    # source thumbnails are not visually retrievable via GitHub's CDN pointers.
    # Use contextual rather than diagnostic labels; never guess picture anatomy.
    hs = list(HEAD.finditer(s))
    counter = 0
    def change(m):
        nonlocal counter
        chunk=m[0]
        if not re.search(r'\balt=""',chunk): return chunk
        counter+=1
        before=[h for h in hs if h.start()<m.start()]
        after=next((h for h in hs if h.start()>m.start()),None)
        topic=plain(before[-1][2]) if before else "Source chapter"
        following=plain(after[2]) if after else ""
        # Source extracted pictures often precede the heading they depict.
        # Record both nearby headings rather than asserting a specific movement.
        context=topic + (" / "+following if following and following!=topic else "")
        caption=f"Original source illustration {counter}: {context}. Exact pictured subject not independently verified."
        chunk=chunk.replace('alt=""',f'alt="{esc(caption)}"',1)
        if "</figcaption>" not in chunk:
            chunk=chunk.replace("</figure>",f"<figcaption>{esc(caption)}</figcaption></figure>")
        return '<details class="gp-source-picture"><summary>Original source picture — '+esc(topic)+'</summary>'+chunk+'</details>'
    s=re.sub(r'<figure(?:\s[^>]*)?>\s*<img[^>]*>\s*(?:<figcaption>.*?</figcaption>\s*)?</figure>',change,s,flags=re.S)
    s=re.sub(r'(<figure class="eating-plate"><img[^>]+>)(</figure>)',r'\1<figcaption>Healthy eating plate — illustrative proportions for one main meal; individual needs differ.</figcaption>\2',s)
    return s

def readable_flows(s):
    def convert(m):
        text=m[1]
        title=re.search(r'<title>(.*?)</title>',text,re.S)
        if not title: return m[0]
        steps=re.findall(r'<text\b[^>]*>(.*?)</text>',text,re.S)
        cap=re.search(r'<figcaption>(.*?)</figcaption>',text,re.S)
        if not steps: return m[0]
        # Lists allow text to wrap on narrow screens rather than shrinking an SVG.
        if title[1]=="Balanced main meal example":
            steps=["Half: vegetables and salad","Quarter: grains or starchy food","Quarter: protein food","Across the day: fruit, milk or suitable alternatives, unsaturated oils and water","Adjust to individual needs"]
        return '<section class="gp-readable-flow"><strong>'+esc(plain(title[1]))+'</strong><ol>'+''.join('<li>'+esc(plain(x))+'</li>' for x in steps)+'</ol>'+(f'<p>{cap[1]}</p>' if cap else '')+'</section>'
    return re.sub(r'<figure class="gp-new-figure">([\s\S]*?)</figure>',convert,s)

def repair_main(s):
    # PDF extraction artifacts: page numbers masquerading as table headings.
    s=re.sub(r'<table><thead><tr><th>\d+</th></tr></thead><tbody></tbody></table>','',s)
    s=re.sub(r'<thead><tr><th>\d+</th>(?:<th></th>)+</tr></thead><tbody><tr>((?:<td>[^<]+</td>)+)</tr>',
             lambda m:'<thead><tr>'+m[1].replace('<td>','<th>').replace('</td>','</th>')+'</tr></thead><tbody>',s)
    a=s.find('<h3>Adult BMI and weight-loss target calculator</h3>')
    b=s.find('<h3>14. Energy requirements</h3>',a)
    if a>=0 and b>a:
        s=s[:a]+'''<h3>Adult BMI: worked example (not a calculator)</h3><div class="gp-rehab-note"><p>Example values: 90 kg and 175 cm yield BMI 29.4 kg/m². BMI is weight in kilograms divided by height in metres squared.</p><p>Interpret BMI in context: age, ethnicity, muscularity, pregnancy, frailty and nutritional status may alter its usefulness. A BMI category alone does not determine whether weight change is needed. Individualise clinical goals; do not use an example as a prescription.</p></div>'''+s[b:]
    # Invalid paragraph/figure nesting around the original low-FODMAP extract.
    s=s.replace('experienced in IBS.<figure','experienced in IBS.</p><figure').replace('reconsider the diagnosis or treatment.</figcaption></figure></p>','reconsider the diagnosis or treatment.</figcaption></figure>')
    # This formerly linked to a guide that does not exist in the repository; the complete original remains on this page.
    s=re.sub(r'<li><a href="/guide/lifestyle-complete-upload"><b>.*?</li>','',s,flags=re.S)
    return s

HANDBOOK = {
"01 Mediterranean":["mediterranean"],"02 DASH":["dash-breakfast"],"03 Portfolio":["grain-legume"],"04 Low sodium":["low-salt"],
"05 Low GI":["high-fibre"],"06 Carbohydrate controlled":["diabetes-meal"],"11 Low FODMAP":["lower-fodmap","fodmap-swaps"],"12 Gluten free":["gluten-free","gluten-free-ingredients"],
"13 Low fibre":["low-fibre"],"14 High fibre":["high-fibre"],"15 Low lactose":["lactose-options","lactose-free-breakfast"],"16 Renal individualised":["renal-food-selection"],
"21 MASLD diet":["mediterranean"],"22 Cirrhosis nutrition":["nourishing-snack"],"26 High energy":["enriched-porridge"],"27 High protein":["protein-rich"],
"28 Fortified food":["enriched-porridge"],"31 Vegetarian":["plant-based"],"32 Vegan":["vegan-tofu"],"33 Flexitarian":["mediterranean-vegetarian"],"34 Whole-food plant based":["plant-based"],
"40 Low purine":["purine-aware"],"46 Pregnancy nutrition":["vitamin-d-calcium"],"47 Paediatric nutrition":["five-food-groups"],"48 Older adult nutrition":["protein-rich"],"49 Sports nutrition":["protein-variety"],
"51 Culturally adapted diet":["south-asian-balanced"],"01 Walking":["walking"],"02 Sit to stand":["sit-to-stand"],"03 Wall push-up":["wall-push-up"],
"04 Heel raise":["heel-raise"],"05 Supported tandem stance":["tandem-stance"],"06 Knee extension":["knee-extension"],"07 Bridge":["bridge"],"08 Shoulder pendulum":["shoulder-pendulum"],
"09 Scapular setting":["scapular-setting"],"10 Chin tuck":["chin-tuck"],"11 Wrist extensor loading":["wrist-extensor-load"],"12 Ankle range of motion":["ankle-dorsiflexion","ankle-plantarflexion"],
"14 Pursed lip breathing":["pursed-lips"],"15 Cardiac rehabilitation":["cardiac-assessment","stationary-bike"],"16 Gaze stabilisation VOR x1":["gaze-stabilisation"],
"18 Vestibular balance training":["tandem-stance"],"19 TMJ controlled opening":["jaw-opening"],"20 TMJ relaxation":["jaw-relaxation"],"21 TMJ gentle isometrics":["tmj-isometric"],
}
HANDBOOK.update({
"07 Low carbohydrate":["low-carb-foods"],"08 Ketogenic":["ketogenic-consult"],"09 Intermittent fasting":["dietitian-support"],"10 Very low energy":["dietitian-support"],
"17 Potassium modified":["renal-food-selection"],"18 Phosphate modified":["renal-food-selection"],"19 Dialysis nutrition":["dietitian-support"],"20 Protein moderated":["renal-food-selection"],
"23 Pancreatic insufficiency":["gentle-gi-meal"],"24 Modified fat":["gentle-gi-meal"],"25 Gallbladder symptom diet":["gentle-gi-meal"],
"29 Oral supplements":["dietitian-support"],"30 Refeeding nutrition":["dietitian-support"],"35 Food allergy avoidance":["allergy-consult"],
"36 Milk protein exclusion":["allergy-consult"],"37 Egg exclusion":["allergy-consult"],"38 Targeted elimination":["dietitian-support"],"39 Eosinophilic oesophagitis diet":["dietitian-support"],
"41 Stone prevention":["dietitian-support"],"42 Phenylalanine restricted":["dietitian-support"],"43 Galactose restricted":["dietitian-support"],"44 Copper modified":["dietitian-support"],"45 Iron overload diet":["dietitian-support"],
"46 Pregnancy nutrition":["pregnancy-consult","vitamin-d-calcium"],"47 Paediatric nutrition":["child-nutrition"],"48 Older adult nutrition":["older-adult-meal"],"49 Sports nutrition":["sports-nutrition"],
"50 Lactation nutrition":["dietitian-support"],"52 Enteral nutrition":["dietitian-support"],"53 Texture modified":["soft-food-meal"],"54 Parenteral nutrition":["dietitian-support"],"55 Fluid modified":["dietitian-support"],"56 Palliative nutrition":["older-adult-meal"],
"13 Pelvic floor training":["pelvic-floor-consult"],"17 BPPV repositioning":["vestibular-assessment"],
})

HANDBOOK_NOTES={
"11 Low FODMAP":MAIN_NOTES["Low-FODMAP diet"],
"16 Renal individualised":MAIN_NOTES["11. Renal and urinary disorders"],
"53 Texture modified":note("IDDSI safety", 'Do not determine dysphagia diet level visually. A speech pathologist assesses swallowing and prescribes appropriate texture; use <a href="https://www.iddsi.org/standards/framework">IDDSI testing methods</a> at serving conditions.'),
"17 BPPV repositioning":note("Diagnosis before manoeuvre", 'Use appropriate positional assessment to identify canal and side; teach the correct manoeuvre only after checking contraindications. Acute continuous vertigo with neurological signs or severe gait disturbance requires urgent assessment. <a href="https://www.healthdirect.gov.au/symptoms/vertigo">Healthdirect vertigo guidance</a>.'),
"19 TMJ controlled opening":MAIN_NOTES["43. TMJ rehabilitation"],
"15 Cardiac rehabilitation":MAIN_NOTES["49. Cardiac rehabilitation"],
"C / Clinical monitoring and references":MAIN_NOTES["17. Recommended physical activity"],
}
DIET_MAP = [
(r'^(?:\d+\. )?DASH\b',["dash-breakfast","low-salt"]),
(r'^(?:\d+\. )?Mediterranean\b',["mediterranean","mediterranean-vegetarian"]),
(r'^(?:\d+\. )?Sodium-restricted|^\d+\. Heart health',["low-salt"]),
(r'^(?:\d+\. )?Diabetes\b|^\d+\. Low[- ]GI|^\d+\. Low[- ]glycaemic',["diabetes-meal","grain-legume"]),
(r'^\d+\. (?:Renal|Kidney)|^\d+\. Renal /',["renal-food-selection"]),
(r'^\d+\. (?:IBS:|Low[- ]FODMAP)',["lower-fodmap","fodmap-swaps"]),
(r'^\d+\. (?:Coeliac|Gluten[- ]free)',["gluten-free","gluten-free-ingredients"]),
(r'^\d+\. Lactose',["lactose-options","lactose-free-breakfast"]),
(r'^\d+\. (?:High[- ]fibre)',["high-fibre"]),
(r'^\d+\. (?:Low[- ]residue|Low[- ]fibre)',["low-fibre"]),
(r'^\d+\. (?:Plant[- ]based|Wholefood)',["plant-based","vegan-tofu"]),
(r'^\d+\. (?:High[- ]protein|Cancer, cachexia|Weight management and nutritional rehabilitation)',["protein-rich","enriched-porridge"]),
(r'^\d+\. (?:Low[- ]purine|Purine[- ]modified|Gout)',["purine-aware"]),
(r'^\d+\. (?:Clear[- ]fluid|Clear fluids)',["clear-fluids"]),
(r'^\d+\. (?:Pregnancy|Lactation)',["vitamin-d-calcium","iron-foods"]),
(r'^\d+\. Paediatric',["five-food-groups"]),
(r'^\d+\. (?:Liver disease)',["mediterranean"]),
(r'^\d+\. Gastrointestinal',["gluten-free","lower-fodmap","low-fibre"]),
(r'^\d+\. Specialist diets',["plant-based","protein-rich"]),
(r'^\d+\. (?:Recipes:)',["south-asian-dal","balanced-breakfast"]),
]
DIET_MAP.extend([
(r'^\d+\. (?:Low[- ]carbohydrate|LCD)',["low-carb-foods"]),
(r'^\d+\. Ketogenic',["ketogenic-consult"]),
(r'^\d+\. (?:Very[- ]low[- ]energy|VLCD|VLED|Intermittent fasting)',["dietitian-support"]),
(r'^\d+\. (?:Low[- ]fat|Pancreatic|IBD)',["gentle-gi-meal"]),
(r'^\d+\. (?:Texture[- ]modified|Dysphagia)',["soft-food-meal"]),
(r'^\d+\. (?:Full[- ]fluid|Enteral|Parenteral|Fluid-restricted)',["hospital-fluids","dietitian-support"]),
])

SAFETY = note("Clinical use and image interpretation", "These are illustrative food choices and ingredients, not a fixed therapeutic menu. Check allergies, nutrient adequacy, medicines, renal and metabolic status, swallowing safety and cultural preferences. Restrictive diets, VLED/VLCD, ketogenic treatment, enteral/parenteral support and dysphagia diets require individual professional assessment. Do not make medication or texture changes from a picture. <a href=\"https://www.eatforhealth.gov.au/food-essentials/five-food-groups\">Australian five food groups</a>; <a href=\"https://www.iddsi.org/standards/framework\">IDDSI standards</a>.")

def diet_page(s):
    # Explicitly labelled new illustrations replace old small plates as the primary
    # visual reference; original captions and URLs remain visible on expand.
    def archive(m):
        original=m[0]
        name=re.search(r'data-diet-plate="([^"]+)"',original)
        return '<details class="gp-source-picture"><summary>Original supplied illustration — '+esc(name[1].replace("-"," ") if name else "diet")+ '</summary>'+original+'</details>'
    # Retain originals, only move to disclosure where a matching new illustration is used.
    headings=list(HEAD.finditer(s))
    touched=set()
    parts=[]; end=0
    for i,h in enumerate(headings):
        name=plain(h[2])
        keys=next((keys for expr,keys in DIET_MAP if re.search(expr,name,re.I)),None)
        if not keys: continue
        endsection=headings[i+1].start() if i+1<len(headings) else len(s)
        body=s[h.end():endsection]
        body=re.sub(r'<figure class="dp"[^>]*>.*?</figure>',archive,body,flags=re.S)
        parts.append(s[end:h.end()]+gallery(keys)+body)
        end=endsection; touched.add(name)
    parts.append(s[end:])
    return ''.join(parts),touched

def improve(path):
    s=path.read_text()
    if MARKER in s: return s
    old=s
    if path.stem=="lifestyle-diet-exercise":
        s=repair_main(s)
        s=source_label_main(s)
        s=readable_flows(s)
        s, used=insert_by_heading(s,MAIN,MAIN_NOTES)
        # The core guide previously lacked a visible vestibular rehabilitation section.
        vestibular='<section id="lifestyle-vestibular" class="gp-rehab-note"><h3>Vestibular rehabilitation and positional vertigo</h3><p>Identify the cause of dizziness first. Confirmed peripheral vestibular hypofunction may benefit from therapist-guided gaze stabilisation, habituation and balance training. BPPV requires canal- and side-specific repositioning, not generic balance exercise. Acute sustained vertigo with focal neurology, severe gait instability, new headache or vascular concern requires urgent evaluation.</p>'+gallery(["vestibular-assessment","gaze-stabilisation","tandem-stance"])+'<p><a href="/guide/nutrition-rehabilitation-handbook">Detailed vestibular and TMJ exercises in the companion handbook</a> · <a href="https://www.healthdirect.gov.au/symptoms/vertigo">Healthdirect: vertigo</a>.</p></section>'
        anchor=re.search(r'<h2 id="lifestyle-part-21">',s)
        if anchor:s=s[:anchor.start()]+vestibular+s[anchor.start():]
        s=s.replace('<a href="#lifestyle-part-21">', '<a href="#lifestyle-vestibular">Vestibular rehabilitation and positional vertigo</a><a href="#lifestyle-part-21">',1)
    elif path.stem=="nutrition-rehabilitation-handbook":
        s, used=insert_by_heading(s,HANDBOOK,HANDBOOK_NOTES)
    else:
        s, used=diet_page(s)
        if path.stem=="therapeutic-diets-volume-2a":
            s,_=insert_by_heading(s,{
                "Ginger chicken and rice bowl":["ginger-chicken-rice"],
                "Besan and vegetable chilla":["besan-chilla"],
                "Soft fish and potato tray":["fish-potato-tray"],
                "Enriched smooth lentil soup":["lentil-soup"],
                "Lactose-free yoghurt breakfast pot":["yoghurt-pot"],
                "5. Seven-day low-FODMAP menu framework":["lower-fodmap"],
                "6. Seven-day gluten-free menu framework":["gluten-free-rice-bowl"],
            })
    # Preserve existing chapter anchor names; no rewriting of source PDFs.
    s=MARKER+STYLE+SAFETY+'<p><a href="/guide/lifestyle-illustrated-gallery">View the complete labelled exercise and nutrition picture gallery</a></p>'+s
    return s

PAGES=["lifestyle-diet-exercise","nutrition-rehabilitation-handbook","therapeutic-diets-booklet","therapeutic-diets-clinical-guide","therapeutic-diets-expanded-article","therapeutic-diets-illustrated-article","therapeutic-diets-volume-1","therapeutic-diets-volume-2","therapeutic-diets-volume-2a"]

def build_gallery():
    groups = [
       ("Food choices and therapeutic nutrition", ["mediterranean","south-asian-balanced","dash-breakfast","gluten-free","lower-fodmap","protein-rich","plant-based","japanese","nordic","low-salt","high-fibre","lactose-options","gluten-free-ingredients","fodmap-swaps","balanced-breakfast","enriched-porridge","clear-fluids","renal-food-selection","five-food-groups","fibre-breakfast","protein-variety","calcium-foods","iron-foods","grain-legume","mediterranean-vegetarian","south-asian-dal","vegan-tofu","pescatarian","nourishing-snack","egg-toast","lactose-free-breakfast","diabetes-meal","purine-aware","low-fibre","vegetarian-iron","vitamin-d-calcium","low-carb-foods","ketogenic-consult","gentle-gi-meal","soft-food-meal","hospital-fluids","dietitian-support","plant-protein-iron","pregnancy-consult","child-nutrition","older-adult-meal","allergy-consult","sports-nutrition","ginger-chicken-rice","besan-chilla","fish-potato-tray","lentil-soup","yoghurt-pot","gluten-free-rice-bowl"]),
       ("General fitness and falls prevention", ["walking","swimming","cycling","sit-to-stand","chair-lowering","wall-push-up","band-row","heel-raise","tandem-stance","tandem-walk","side-step","supported-march","walker-training","step-up","tai-chi","stationary-bike","side-reach"]),
       ("Cervical and shoulder rehabilitation", ["chin-tuck","cervical-rotation","trapezius-stretch","levator-stretch","neck-isometric","scapular-setting","shoulder-pendulum","wall-climb","band-external-rotation","band-internal-rotation","assisted-elevation","cross-body-stretch"]),
       ("Elbow, wrist and hand rehabilitation", ["wrist-extensor-load","wrist-flexor-load","forearm-supination","forearm-pronation","wrist-mobility","wrist-flexion","finger-spread","foam-grip","putty-grip","straight-fingers","neutral-wrist-splint","ulnar-pressure-avoidance","thumb-spica","tendon-glide-start","wrist-deviation","elbow-flexion"]),
       ("Thoracic and lumbar rehabilitation", ["pelvic-tilt","knee-to-chest","cat-camel","prone-prop","lumbar-rotation","bird-dog","open-book","doorway-pectoral","thoracic-expansion","dead-bug","seated-rotation","thoracic-supported-extension"]),
       ("Hip, knee and lower limb rehabilitation", ["bridge","clamshell","hip-abduction","hip-extension","hip-flexor-stretch","quad-setting","straight-leg-raise","heel-slide","knee-extension","mini-squat","ankle-alphabet","ankle-dorsiflexion","ankle-plantarflexion","ankle-band","calf-stretch","single-leg-balance","toe-towel-curl","plantar-fascia-stretch","short-foot","hamstring-stretch","hamstring-isometric","quadriceps-stretch","adductor-squeeze","calf-isometric","nordic-hamstring","supported-hip-abduction"]),
       ("Vestibular, jaw, pelvic floor and surgical rehabilitation", ["vestibular-assessment","gaze-stabilisation","jaw-opening","pelvic-floor-consult","postop-walking","postop-ankles","log-roll","supported-cough","diaphragmatic","tmj-isometric","jaw-relaxation","jaw-mirror-training"]),
       ("Cardiopulmonary, chronic conditions and mindfulness", ["pursed-lips","cardiac-assessment","cardiac-walking","diabetes-walking","frailty-strength","pulmonary-rehab","seated-adaptive-exercise","osteoporosis-exercise","mindfulness","calm-breathing"]),
    ]
    listed=[k for _,keys in groups for k in keys]
    remaining=sorted(set(PLATES)-set(listed))
    if remaining: groups.append(("Additional teaching illustrations",remaining))
    assert len(set(listed+remaining))==len(PLATES)
    assert set(PLATES)=={x.stem for x in ASSETS.glob("*.webp")}
    head='<h2>Labelled nutrition, fitness and rehabilitation picture atlas</h2><p>Use alongside the clinical chapters. Every image is a generated teaching illustration, not a real clinical photograph. Captions identify each subject and its limits; obtain condition-specific clinical assessment before prescribing exercise or a therapeutic diet.</p><p><a href="/guide/lifestyle-diet-exercise">Main clinical chapter</a> · <a href="/guide/nutrition-rehabilitation-handbook">Clinical handbook</a></p>'
    nav='<nav class="gp-rehab-note"><strong>Picture categories</strong><ul>'+''.join(f'<li><a href="#rehab-gallery-{i}">{esc(title)}</a></li>' for i,(title,_) in enumerate(groups,1))+'</ul></nav>'
    return MARKER+STYLE+head+nav+''.join(f'<h2 id="rehab-gallery-{i}">{esc(title)}</h2>'+gallery(keys) for i,(title,keys) in enumerate(groups,1))

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--write",action="store_true")
    args=parser.parse_args()
    for slug in PAGES:
        p=GUIDES/(slug+".html")
        src=p.read_text()
        out=improve(p)
        urls=re.findall(r'<img[^>]+src="([^"]+)"',src)
        assert all(x in out for x in urls),(slug,"original pictures lost")
        print(slug, len(re.findall(r'data-rehab-plate=',out)), "new photo placements", len(urls), "prior images preserved")
        if args.write:p.write_text(out)
    gallery_page=build_gallery()
    print("Complete picture gallery:",len(PLATES),"unique labelled pictures")
    if args.write: (GUIDES/"lifestyle-illustrated-gallery.html").write_text(gallery_page)
