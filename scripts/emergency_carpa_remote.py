"""Remote clinic fracture and acute pain section for the orthopaedic guide.
Source: CARPA Standard Treatment Manual, 8th edition, 2022 (CC BY-NC 4.0), owner upload read 28 December 2026.
Paraphrased; doses exactly as printed on the cited page; no figures copied."""

SITE = "https://www.remotephcmanuals.com.au"

def carpa() -> str:
    return f"""
<section id="carpa-remote">
<h2>11. Remote clinic guidance — CARPA Standard Treatment Manual, 8th edition (2022)</h2>
<p><strong>Setting label:</strong> written for nurses, Aboriginal and Torres Strait Islander health practitioners and doctors in <strong>remote clinics in central and northern Australia</strong>, where "medical consult" means phoning the on-call doctor and "send to hospital" usually means retrieval. It is shown here as that manual's guidance and is <strong>not merged</strong> with the emergency department, paramedic or children's hospital sources above. Read in full from the owner's copy on 28 December 2026; paraphrased, page numbers are the printed pages. Licence Creative Commons Attribution-NonCommercial 4.0: no drawings copied. <a href="{SITE}">Remote Primary Health Care Manuals</a>.</p>
<p style="border-left:5px solid #a3162e;background:#fdf1f3;padding:.5em .8em;border-radius:6px"><strong>Development addition, not clinician approved.</strong> Doses are reproduced only as printed and need checking against the current edition and local protocol before use.</p>

<h3>11.1 Limb injuries — red flags and checks (pages 106–107)</h3>
<ul>
<li><strong>Large blood loss</strong> can follow a fractured <strong>femur</strong> or other long bone. Hand and finger injuries cause long-term problems if treated poorly — ask someone more experienced.</li>
<li><strong>Red flags — urgent medical consult:</strong> signs of <strong>shock</strong>; <strong>absent or weak pulses</strong>; <strong>visible necrosis</strong>; <strong>gas crepitus</strong>; <strong>reduced sensation</strong>; <strong>altered mental state</strong>; <strong>more pain than expected</strong>.</li>
<li><strong>Ask:</strong> about pain, what happened and when.</li>
<li><strong>Check:</strong> age-appropriate early warning score, weight, blood glucose; signs of shock (raised respiratory rate, weak fast pulse — older people with heart problems may not get a fast pulse, central capillary refill longer than 2 seconds, pale cool moist skin, restlessness or drowsiness, low blood pressure for age or for that person).</li>
<li><strong>Head-to-toe examination:</strong> pain, swelling and deformity; joint movement that is reduced, excessive or painful; compare both sides.</li>
<li><strong>Hand or foot of the injured limb:</strong> pulses and warmth (no pulse or cool skin may mean <strong>arterial damage</strong>) and sensation (numbness may mean <strong>nerve damage</strong>).</li>
<li><strong>If nerve or circulation problems (cool, pulseless limb):</strong> straighten the limb with firm traction until the pulse returns, splint to hold the position, medical consult. Give pain relief.</li>
</ul>

<h3>11.2 Fractured major bones and closed fractures (page 107)</h3>
<ul>
<li><strong>Femur or humerus — do first:</strong> two large-bore intravenous cannulas, or intraosseous access, in an <strong>unaffected limb</strong>. If in shock, fluid boluses of <strong>adult 250 mL, child 20 mL/kg</strong>, reassessing the response. Then treat as closed or compound.</li>
<li><strong>Closed fracture, pulses weak or absent or sensation reduced:</strong> urgent medical consult.</li>
<li><strong>Closed fracture, pulses, movement and sensation normal:</strong> medical consult to send to hospital; pain relief; try to return the limb to normal shape and <strong>stop if pulse, sensation or movement stop feeling normal</strong>; splint, back slab, or strap to the other limb or body so the <strong>joint above and below</strong> cannot move; <strong>recheck pulses and sensation</strong>; keep the limb elevated.</li>
</ul>

<h3>11.3 Compound (open) fractures (page 108)</h3>
<ul>
<li>A fracture is compound if bone or fracture haematoma is exposed to the outside in any way. The bone does not always protrude; there may be only a small puncture. <strong>If unsure, treat any wound near a broken bone as compound.</strong> Facial fractures involving sinuses are treated as compound.</li>
<li><strong>Do not</strong> probe the wound, close or suture it, or let the person eat or drink (surgery will be needed; consider intravenous fluids).</li>
<li><strong>Check:</strong> the broken skin for bone underneath; tetanus immunisation status.</li>
<li><strong>Do:</strong> manage as a closed fracture <strong>and</strong> medical consult to send to hospital (urgent if shock, altered mental state, more pain than expected, visible necrosis or gas crepitus); control bleeding; wash out with normal saline; cover with a saline-soaked sterile dressing, then cling wrap laid <strong>lengthways</strong>.</li>
</ul>
<div style="overflow-x:auto"><table><thead><tr><th>Situation</th><th>Antibiotic as printed on page 108</th></tr></thead><tbody>
<tr><td>All compound fractures</td><td><strong>Cefazolin</strong> intravenous or intraosseous — <strong>adult 2 g, child 50 mg/kg/dose up to 2 g, every 8 hours</strong> until sent to hospital (intramuscular possible but painful)</td></tr>
<tr><td>Heavily contaminated, material embedded in bone or deep soft tissue</td><td>Add <strong>metronidazole</strong> intravenous — <strong>adult 500 mg, child 12.5 mg/kg up to 500 mg, twice a day</strong></td></tr>
<tr><td>Wound immersed in water</td><td>Add <strong>ciprofloxacin</strong> oral — <strong>adult 750 mg twice a day</strong></td></tr>
<tr><td>Allergy to penicillin or cephalosporins</td><td>Medical consult for <strong>clindamycin</strong> intravenous — <strong>adult 600 mg, child 15 mg/kg/dose up to 600 mg, every 8 hours</strong>; if the injury happened in water add ciprofloxacin oral — adult 750 mg, child 20 mg/kg up to 750 mg, twice a day</td></tr>
</tbody></table></div>
<p style="border-left:5px solid #a3162e;background:#fdf1f3;padding:.5em .8em;border-radius:6px"><strong>Discrepancy inside the manual — check before use.</strong> Page 108 prints a child ciprofloxacin dose of <strong>20 mg/kg up to 750 mg</strong> twice a day for water injuries, while the antibiotic doses table (page 504, "water-related skin infections") prints <strong>12.5 mg/kg/dose</strong> twice a day with a largest listed dose of 500 mg. The two are not reconciled here. The table also lists ciprofloxacin as pregnancy category B3, not recommended.</p>

<h3>11.4 Pelvic injury (pages 86–88)</h3>
<ul>
<li>It takes a lot of force to fracture a pelvis: think of it after a side-impact car crash, motorbike crash or pedestrian hit by a car. Liver, spleen and pelvic injuries can bleed to death quickly.</li>
<li><strong>Clues:</strong> pain on leg movement, weight bearing or walking; <strong>shortened or rotated leg, flexed hip</strong>; bleeding or bruising of the genitals; tenderness, swelling or irregularity on <strong>gentle</strong> palpation.</li>
<li><strong>Do not spring the pelvis.</strong> No urinary catheter if there are signs of urethral or bladder injury (blood at the urethra, bruised scrotum) — medical consult. Nothing by mouth.</li>
<li><strong>As soon as pelvic fracture is suspected:</strong> apply a <strong>pelvic binder</strong> (or sheet) <strong>over the greater trochanters</strong>, not over clothing where possible.</li>
<li>Two large cannulas or intraosseous access; pain relief; medical consult and hospital straight away. If in shock: boluses adult 250 mL, child 20 mL/kg (blood if available, otherwise Hartmann's or normal saline), aiming for systolic blood pressure <strong>80–90 mmHg</strong>, or <strong>above 90 mmHg</strong> if there is a head injury or the person is not alert.</li>
<li><strong>Tranexamic acid</strong> (medical consult; shock with suspected uncontrolled internal bleeding and <strong>less than 3 hours</strong> from injury): adult <strong>1 g intravenous over 10 minutes then 1 g over 8 hours</strong>; child <strong>15 mg/kg up to 1 g over 10 minutes then 2 mg/kg/hour for 8 hours</strong> (maximum 125 mg per hour) — page 88.</li>
<li>Deep or open wound: saline-soaked dressing then cling wrap lengthways; cefazolin intravenous adult 2 g, child 50 mg/kg/dose up to 2 g, 8-hourly; add metronidazole (adult 500 mg, child 12.5 mg/kg up to 500 mg, 12-hourly) if heavily contaminated or severe.</li>
</ul>

<h3>11.5 Rib fractures and flail chest (pages 96–97)</h3>
<ul>
<li><strong>Flail chest:</strong> two or more ribs each broken in two places; one part of the rib cage <strong>sucks in as the rest moves out</strong> on breathing in. Urgent medical consult and hospital; oxygen to saturations <strong>94–98%</strong> (88–92% in moderate or severe chronic obstructive pulmonary disease); two cannulas; cardiac monitoring and electrocardiogram; pain relief.</li>
<li><strong>Fractured ribs:</strong> most are uncomplicated. Severe pain or an unwell person suggests flail chest or injury underneath — lung, <strong>liver with right lower ribs, spleen with left lower ribs</strong>. X-rays add little unless pneumothorax or a flail segment is a concern. Electrocardiogram and monitoring if sternal injury is suspected.</li>
<li>Localised rib tenderness; gently squeeze the chest once side to side or front to back — <strong>no pain makes a rib fracture unlikely</strong>.</li>
<li>Pain relief and hourly <strong>10 deep breaths and 2 coughs</strong> to lower the risk of pneumonia; if the person cannot do this, medical consult — they may need hospital.</li>
</ul>

<h3>11.6 Signs of skull fracture (pages 98–103)</h3>
<ul>
<li>Treat every head injury as a possible neck injury. <strong>Signs of skull fracture are a red flag for urgent medical consult.</strong></li>
<li><strong>Look for:</strong> scalp laceration or haematoma; bruising around the eyes or behind the ears; clear or blood-stained fluid from the ear or nose; blood in the ear canal or behind the eardrum; bleeding into the white of the eye with no visible back edge; bogginess or a step under cuts and bruises; limb weakness.</li>
<li>Do not assume altered consciousness is due to alcohol, and do not give sedating medicines to a drowsy, confused or agitated person with a head injury.</li>
<li>Moderate or severe head injury: observations every 15 minutes, head of bed up 15–30°, neck kept still, oxygen to target, cautious fluids (250–500 mL boluses only for shock, systolic 90–100 mmHg).</li>
</ul>

<h3>11.7 Acute pain relief in the remote clinic (pages 326–331)</h3>
<ul>
<li>Aim for <strong>comfort, not complete absence of pain</strong>. A good response to pain relief <strong>does not exclude</strong> serious injury or illness. Give pain relief early in trauma — the person relaxes and assessment is more accurate.</li>
<li>Score pain 0–10 (or faces scale), record a <strong>sedation score</strong>, early warning score, weight and blood glucose. Position for comfort, splint, heat or cold, explain and distract.</li>
<li><strong>Non-steroidal anti-inflammatory medicines are contraindicated</strong> when the estimated glomerular filtration rate is below 60 or unknown, in chronic kidney disease or heart failure with a diuretic plus an ACE inhibitor or angiotensin receptor blocker, severe asthma, high cardiovascular risk, stomach ulcers, or severe bleeding; medical consult first in pregnancy.</li>
<li><strong>Always have naloxone available</strong> when giving an opioid by injection, and seek a medical consult before opioids (morphine alone may be given first if the consult would seriously delay treatment). Observe every 5 minutes for 15 minutes, then every 15 minutes for 1 hour after the last dose.</li>
</ul>
<div style="overflow-x:auto"><table><thead><tr><th>Adult pain level</th><th>Treatment as printed in Table 7.4 (page 331), always with positioning and heat or cold</th></tr></thead><tbody>
<tr><td><strong>Mild (0–3)</strong></td><td><strong>Paracetamol</strong> 500 mg, 1–2 tablets up to 4 times a day as needed (maximum 8 tablets in 24 hours); or, if not contraindicated and the individual protocol recommends it, <strong>ibuprofen</strong> 200 mg, 1–2 tablets up to 3 times a day</td></tr>
<tr><td><strong>Moderate (4–6)</strong></td><td>Paracetamol 500 mg, 1–2 tablets 4 times a day, <strong>and</strong> if not contraindicated ibuprofen 200 mg, 1–2 tablets 3 times a day with food, <strong>and</strong> immediate-release <strong>oxycodone</strong> 5 mg, 1–2 tablets every 3 hours as needed (medical consult); <strong>or</strong> paracetamol–codeine 500 mg + 30 mg, 1–2 tablets up to 4 times a day as needed (only 2 doses without a medical consult; no regular paracetamol alongside; not for children under 12 years)</td></tr>
<tr><td><strong>Severe (7–10)</strong></td><td>Medical consult, and if sedation score is below 2 and respiratory rate above 8: <strong>morphine intravenous</strong>, 10 mg diluted to 10 mL (1 mg per mL) — <strong>under 70 years 1–2 mg, over 70 years 0.5–1 mg</strong>, slowly over 1 minute every 5 minutes, <strong>maximum 10 mg</strong>. Subcutaneous single dose: under 70 years 2.5–10 mg, over 70 years 2.5–5 mg. Intramuscular only as directed by the medical consult.</td></tr>
</tbody></table></div>
<ul>
<li><strong>Paracetamol limits (page 327):</strong> adults no more than 8 × 500 mg or 6 × 665 mg tablets in 24 hours, reduced to 4–6 × 500 mg tablets if fasting, with known liver disease or regular or heavy alcohol use. Children <strong>15 mg/kg/dose</strong> every 4 hours, no more than 6 doses in 24 hours for the first 2 days then 4 a day; if the weight-based dose exceeds the dose for age, use the dose for age.</li>
<li><strong>Sedation score 3</strong> (hard to rouse): life support, high-flow oxygen, <strong>naloxone</strong>, medical consult, no further opioid. Adult naloxone as printed (page 329): 400 micrograms diluted to 4 mL, <strong>100 micrograms every 3–5 minutes</strong> until the sedation score is 2 or less and the respiratory rate is above 10. Child: 10 micrograms/kg/dose up to 200 micrograms.</li>
</ul>
<p><strong>Review boundaries:</strong> this section restates one remote-practice manual. It does not replace Therapeutic Guidelines, local retrieval advice or the fracture-specific rows above, and paediatric opioid dosing is not reproduced here.</p>
</section>
"""
