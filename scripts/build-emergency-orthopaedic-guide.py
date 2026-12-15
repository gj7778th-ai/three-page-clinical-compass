#!/usr/bin/env python3
"""Build the original, source-linked orthopaedic emergency module. No AI, network or copied artwork."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from emergency_fracture_rows import LOWER, UPPER, render  # noqa: E402

OUT = Path("public/chat-guides/emergency-orthopaedic-care.html")
HTML = r"""<!-- Written by scripts/build-emergency-orthopaedic-guide.py; original wording and schematic SVGs. -->
<aside data-testid="emergency-guide-review-status" role="note"><strong>Clinical review status: AI-drafted, unreviewed. Not clinician approved.</strong> Educational reference only. Use current local emergency, orthopaedic, paediatric and casting protocols; procedures require appropriate training and supervision.</aside>
<h2>Dislocations, fractures, splinting and casting</h2>
<p><strong>Call 000 early</strong> for major trauma, instability, airway or breathing compromise, uncontrolled bleeding, an open fracture with systemic concern, a cold/pale limb, critical neurological deficit, native hip dislocation or true tibiofemoral knee dislocation. Do not delay urgent transfer for GP imaging.</p>
<ul>
<li>Assess ABCDE when unwell or after major trauma. Control catastrophic bleeding, remove rings and constricting clothing, support the injury and prevent weight bearing when indicated.</li>
<li>Before and after every reduction, manipulation, splint or cast, document pain, passive-stretch pain, sensation, motor function, pulses, colour, temperature, capillary refill and swelling. Repeat after every deterioration.</li>
<li>No blind forceful reduction, no repeated failed attempts and no routine office procedural sedation. Threatened skin or perfusion requires immediate action by a competent clinician in an appropriate emergency setting while urgent transfer is arranged.</li>
<li>Palpable pulses do not exclude arterial injury or compartment syndrome. Normal initial imaging does not exclude every fracture or ligament injury.</li>
</ul>
<nav aria-label="Orthopaedic guide contents"><strong>On this page:</strong> <a href="#dislocations">Dislocations</a> · <a href="#upper-matrix">Upper-limb immobilisation</a> · <a href="#lower-matrix">Lower-limb immobilisation</a> · <a href="#splint-cast">Splint versus cast</a> · <a href="#plaster-layers">Plaster layers and padding</a> · <a href="#cast-review-removal">Review and removal</a> · <a href="#referral-tiers">Referral tiers</a> · <a href="#equipment">Equipment</a> · <a href="#procedure-cards">Procedure cards</a> · <a href="#casting-manual">Illustrated splinting and casting manual</a> · <a href="#special-groups">Adults, children and rural practice</a> · <a href="#practice-questions">Practice questions</a> · <a href="#atlas-links">Related Atlas sheets and procedures</a> · <a href="#references">References</a></nav>

<section id="dislocations">
<h2>1. Dislocations: recognition, safe first response and scope</h2>
<article id="tmj">
<h3>Temporomandibular joint (TMJ): atraumatic anterior dislocation</h3>
<p><strong>Recognise:</strong> mouth locked open, inability to close, drooling, preauricular discomfort and often a history of yawning, a large bite or dental treatment. Assess airway, speech, oral bleeding, malocclusion and facial trauma. <a href="/emergency/EMG-203">Open EMG-203</a>.</p>
<ol>
<li>Call 000 for airway compromise or major trauma. Do not force the jaw closed.</li>
<li>If trauma, suspected mandibular/facial fracture, atypical direction or lateral/medial/superior/posterior dislocation is possible, do not attempt routine reduction: arrange emergency or maxillofacial assessment.</li>
<li>For a classic atraumatic anterior dislocation, reduction is by a trained clinician. Use gloves and gauze protection. Place thumbs on the posterior external oblique mandibular ridge, lateral to the molars; placing thumbs on molar biting surfaces increases bite risk.</li>
<li>Support the mandible with the other fingers. Apply steady downward pressure posteriorly, then guide the mandible posteriorly — “down, then back”, never a sudden jerk. The jaw can snap closed; protect against bite injury.</li>
<li>Stop for resistance, atypical findings or failure. Do not make repeated attempts; escalate for emergency/maxillofacial support.</li>
<li>After reduction, confirm comfortable closure and occlusion without testing wide opening. Advise soft food in small bites, avoid wide opening and arrange dental/oral-maxillofacial follow-up.</li>
</ol>
<figure>
<svg viewBox="0 0 760 260" width="100%" role="img" aria-labelledby="tmj-svg-title tmj-svg-desc" xmlns="http://www.w3.org/2000/svg">
<title id="tmj-svg-title">TMJ reduction direction schematic</title><desc id="tmj-svg-desc">Original non-anatomical schematic showing downward distraction followed by posterior guidance by a trained clinician.</desc>
<rect x="1" y="1" width="758" height="258" rx="12" fill="#f8fafc" stroke="#64748b"/>
<path d="M180 75 Q330 15 500 70 L540 115 Q370 85 210 140 Z" fill="#e2e8f0" stroke="#334155" stroke-width="4"/>
<path d="M205 155 Q350 215 520 145" fill="none" stroke="#334155" stroke-width="12" stroke-linecap="round"/>
<text x="70" y="45" font-size="20" fill="#0f172a">Maxilla (fixed)</text><text x="70" y="205" font-size="20" fill="#0f172a">Mandible (mobile)</text>
<path d="M545 150 L545 220" stroke="#b91c1c" stroke-width="8" marker-end="url(#tmj-arrow)"/><text x="565" y="205" font-size="22" font-weight="bold" fill="#b91c1c">1. Down</text>
<path d="M500 120 L410 120" stroke="#1d4ed8" stroke-width="8" marker-end="url(#tmj-arrow)"/><text x="365" y="105" font-size="22" font-weight="bold" fill="#1d4ed8">2. Back</text>
<defs><marker id="tmj-arrow" markerWidth="10" markerHeight="10" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="context-stroke"/></marker></defs>
</svg>
<figcaption><strong>Original schematic SVG — TMJ reduction direction.</strong> Educational direction arrows only, not an anatomical diagram or a substitute for supervised training.</figcaption>
</figure>
<p class="refs">Procedure source: <a href="https://www.merckmanuals.com/professional/dental-disorders/how-to-do-dental-procedures/how-to-reduce-a-mandibular-dislocation">Merck Manual Professional — How To Reduce a Mandibular Dislocation</a> (checked 15 December 2026).</p>
</article>

<article id="hip">
<h3>Native and prosthetic hip dislocation</h3>
<p><strong>Posterior native hip:</strong> the limb is typically shortened, adducted and internally rotated. <strong>Anterior:</strong> typically abducted and externally rotated. Prosthetic dislocation may follow relatively minor movement or trauma. Limb posture supports but does not prove the diagnosis. <a href="/emergency/EMG-204">Open EMG-204</a>.</p>
<ul>
<li>Call 000 for immediate emergency department and orthopaedic assessment. Begin trauma ABCDE and assess associated injuries.</li>
<li>Document sciatic nerve function and distal perfusion before and after hospital reduction: ankle/toe movement, foot sensation and changing symptoms.</li>
<li>Native hip reduction is urgent, as soon as possible and ideally within 6 hours, by an equipped team with orthopaedic and procedural-sedation capability.</li>
<li>Pre- and post-reduction radiographs and post-reduction CT for native hips are arranged by the receiving orthopaedic/trauma team. Never delay ambulance transfer for GP imaging.</li>
<li>No routine general-practice reduction, office sedation, force or repeated attempts.</li>
</ul>
<p class="refs">Source: <a href="https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/hip-dislocations">Merck Manual Professional — Hip Dislocations</a> (updated February 2026; checked 15 December 2026). Related: <a href="/emergency/EMG-191">EMG-191 unstable pelvic fracture</a>.</p>
</article>

<article id="true-knee">
<h3>True tibiofemoral knee dislocation — including spontaneous reduction</h3>
<p><strong>This is not a patellar dislocation.</strong> True knee dislocation can injure the popliteal artery and peroneal/tibial nerves. Spontaneous reduction, normal alignment and palpable pulses can conceal arterial injury. <a href="/emergency/EMG-205">Open EMG-205</a>.</p>
<ul>
<li>Call 000 and transfer to a trauma centre with orthopaedic and vascular capability. If still dislocated, urgent reduction is performed by an equipped trained clinician.</li>
<li>Document serial pulses, symmetry, colour, temperature, capillary refill, sensation and motor function before/after reduction and splinting.</li>
<li>Hospital ankle-brachial index (ABI): abnormal/asymmetric pulses or <strong>ABI &lt;0.9</strong> require urgent vascular imaging and consultation.</li>
<li>A normal ABI is not outpatient clearance. Hospital serial monitoring and CT angiography follow the receiving trauma protocol.</li>
<li>Do not delay reduction or transfer for GP imaging.</li>
</ul>
<p class="refs">Sources: <a href="https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/knee-tibiofemoral-dislocations">Merck — Knee (Tibiofemoral) Dislocations</a>; <a href="https://www.ncbi.nlm.nih.gov/books/NBK470595/">StatPearls — Knee Dislocation</a> (checked 15 December 2026).</p>
</article>

<article id="patella">
<h3>Lateral patellar dislocation</h3>
<p>The patella is visibly or palpably lateral, or has spontaneously reduced with effusion and peripatellar tenderness. Assess distal neurovascular status and active knee extension. <a href="/emergency/EMG-206">Open EMG-206</a>.</p>
<ul>
<li>A trained clinician may gently extend the knee with controlled medial patellar guidance for an appropriate uncomplicated lateral dislocation. Stop for resistance, atypical findings or failure; no repeated force or routine office sedation.</li>
<li>Assess extensor mechanism integrity and osteochondral fracture. Obtain post-reduction imaging, including after spontaneous reduction.</li>
<li>Use crutches and a knee immobiliser in extension when appropriate; arrange orthopaedic follow-up and rehabilitation advice.</li>
<li>Major trauma, neurovascular compromise, extensor disruption or true knee-dislocation concern requires emergency transfer.</li>
</ul>
<p class="refs">Source: <a href="https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/patellar-dislocations">Merck Manual Professional — Patellar Dislocations</a> (checked 15 December 2026).</p>
</article>

<article id="ankle-subtalar">
<h3>Ankle fracture-dislocation and subtalar dislocation</h3>
<p>Inspect for skin tenting, blisters, open wounds and deformity; document perfusion and neurological function. <a href="/emergency/EMG-207">EMG-207 ankle fracture-dislocation</a> · <a href="/emergency/EMG-208">EMG-208 subtalar dislocation</a>.</p>
<ul>
<li>Threatened skin or vascular compromise requires immediate reduction by a competent clinician in an appropriate emergency setting. Do not delay urgent transfer or indicated reduction for radiographs.</li>
<li>Use an injury-appropriate posterior below-knee slab; add a stirrup for an unstable ankle when appropriate. Pad bony points, expose digits and keep non-weight-bearing with urgent orthopaedic referral.</li>
<li>After reduction/splinting, repeat neurovascular examination and obtain post-reduction films; CT is directed by the receiving team.</li>
<li>Cover open wounds with a sterile dressing, start early intravenous antibiotics under local protocol and assess tetanus without delaying transfer. Do not probe or push protruding bone back.</li>
</ul>
<p class="refs">Sources: <a href="https://www.merckmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-an-ankle-dislocation">Merck — How To Reduce an Ankle Dislocation</a>; <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI — adult isolated limb injury</a> (checked 15 December 2026). The subtalar card uses general ankle/hindfoot emergency principles; no subtalar-specific reduction technique is claimed.</p>
</article>

<article id="other-dislocations">
<h3>Shoulder, elbow, finger and toe dislocations</h3>
<ul>
<li><strong>Shoulder:</strong> support in the position of comfort, document axillary nerve and distal neurovascular function, and arrange urgent emergency assessment. Reduction belongs in an emergency/credentialed service with imaging and appropriate monitoring. <a href="/emergency/EMG-192">Open EMG-192</a>.</li>
<li><strong>Elbow:</strong> assess brachial/radial perfusion and median, ulnar and radial nerve function. Prompt trained reduction and pre/post films are required. A posterior above-elbow slab may support the reduced joint; swelling and perfusion limit flexion — do not force 90°. <a href="/emergency/EMG-209">Open EMG-209</a>.</li>
<li><strong>Finger/toe:</strong> assess open wounds, nailbed, fracture, rotation, tendon function and perfusion before a joint-specific reduction by a trained clinician. Refer open, unstable, intra-articular, rotational, tendon, nailbed or neurovascular injuries. <a href="/emergency/EMG-210">Open EMG-210</a>.</li>
<li>For every region: no blind force, repeated attempts or routine office sedation; document neurovascular findings before and after every intervention.</li>
</ul>
<p class="refs">Sources: <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI adult limb injury</a>; <a href="https://www.rch.org.au/clinicalguide/guideline_index/fractures/Phalangeal_Finger_Fractures/">RCH phalangeal finger fractures (paediatric only)</a>; existing <a href="/emergency/EMG-192">shoulder source-linked sheet</a>.</p>
</article>
</section>

<section id="upper-matrix">
<h2>2. Upper-limb fracture immobilisation matrix</h2>
<p><strong>How to read each fracture:</strong> every fracture below has the same nine lines. A duration, review time or numeric threshold is shown only where the named source states it for that pattern and age group; otherwise the line says the checked sources give no figure. Plaster layer ranges are general technique guides, never fracture-specific (see <a href="#plaster-layers">plaster layers, padding and water</a>).</p>
<p>These are initial support options, not automatic definitive treatment. Choose the pattern-specific device through a local pathway, immobilise the joint above and below when indicated, and obtain urgent orthopaedic advice for unstable, open, intra-articular, rotational or neurovascular injury.</p>
<!--UPPER_ROWS-->
<figure>
<svg viewBox="0 0 760 280" width="100%" role="img" aria-labelledby="hand-svg-title hand-svg-desc" xmlns="http://www.w3.org/2000/svg">
<title id="hand-svg-title">Neutral hand splint position schematic</title><desc id="hand-svg-desc">Original schematic showing slight wrist extension, metacarpophalangeal joints flexed 70 to 90 degrees and interphalangeal joints extended for suitable hand injuries.</desc>
<rect x="1" y="1" width="758" height="278" rx="12" fill="#f8fafc" stroke="#64748b"/>
<path d="M90 180 L310 180" stroke="#94a3b8" stroke-width="52" stroke-linecap="round"/><path d="M300 180 Q390 220 455 170" fill="none" stroke="#94a3b8" stroke-width="74" stroke-linecap="round"/>
<path d="M445 170 Q505 145 560 105" stroke="#94a3b8" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M560 105 L680 85" stroke="#94a3b8" stroke-width="18" stroke-linecap="round"/>
<path d="M450 185 L680 150" stroke="#94a3b8" stroke-width="18" stroke-linecap="round"/><path d="M440 200 L660 205" stroke="#94a3b8" stroke-width="18" stroke-linecap="round"/>
<path d="M455 155 Q505 90 535 55" stroke="#94a3b8" stroke-width="20" fill="none" stroke-linecap="round"/>
<path d="M120 220 L355 230 Q480 225 555 150" fill="none" stroke="#b45309" stroke-width="16" stroke-linecap="round"/>
<text x="70" y="65" font-size="21" fill="#0f172a">Slight wrist extension</text><path d="M260 80 L290 145" stroke="#334155" stroke-width="3"/>
<text x="420" y="255" font-size="21" fill="#0f172a">MCP 70–90° flexion · IP extended</text>
<text x="90" y="260" font-size="18" fill="#92400e">Padded splint</text>
</svg>
<figcaption><strong>Original schematic SVG — neutral hand position for suitable injuries.</strong> MCP = metacarpophalangeal; IP = interphalangeal. Position is injury-specific; schematic proportions are not anatomical measurements.</figcaption>
</figure>
<p class="refs">Sources: <a href="https://www.rch.org.au/fracture-education/management_principles/Management_Principles/">RCH fracture management principles (paediatric)</a>; <a href="https://www.rch.org.au/clinicalguide/guideline_index/fractures/Phalangeal_Finger_Fractures/">RCH phalangeal finger fractures (paediatric)</a>; <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI adult limb injury</a>. Adult fracture-pattern decisions require local orthopaedic guidance.</p>
</section>

<section id="lower-matrix">
<h2>3. Lower-limb fracture immobilisation matrix</h2>
<p>Assess venous thromboembolism risk whenever a lower limb is immobilised (NSW ACI). Each fracture has the same nine lines as the upper-limb section.</p>
<!--LOWER_ROWS-->
<figure>
<svg viewBox="0 0 760 300" width="100%" role="img" aria-labelledby="ankle-svg-title ankle-svg-desc" xmlns="http://www.w3.org/2000/svg">
<title id="ankle-svg-title">Posterior slab and stirrup schematic</title><desc id="ankle-svg-desc">Original schematic of a padded lower leg showing a posterior slab, an optional U-shaped stirrup and exposed toes.</desc>
<rect x="1" y="1" width="758" height="298" rx="12" fill="#f8fafc" stroke="#64748b"/>
<path d="M315 35 L380 210" stroke="#94a3b8" stroke-width="70" stroke-linecap="round"/><path d="M380 210 L540 235" stroke="#94a3b8" stroke-width="58" stroke-linecap="round"/>
<path d="M285 45 L340 205 L505 260" fill="none" stroke="#b45309" stroke-width="18" stroke-linecap="round"/>
<path d="M265 50 L255 210 Q260 280 360 285 L455 275" fill="none" stroke="#1d4ed8" stroke-width="13" stroke-linecap="round"/>
<path d="M235 45 L230 205 Q230 250 260 270" fill="none" stroke="#f8fafc" stroke-width="8"/>
<circle cx="560" cy="222" r="8" fill="#334155"/><circle cx="565" cy="238" r="8" fill="#334155"/><circle cx="558" cy="253" r="8" fill="#334155"/>
<text x="50" y="70" font-size="21" fill="#92400e">Posterior slab</text><path d="M190 75 L295 110" stroke="#92400e" stroke-width="3"/>
<text x="40" y="245" font-size="21" fill="#1e3a8a">Optional stirrup</text><path d="M190 235 L250 230" stroke="#1e3a8a" stroke-width="3"/>
<text x="500" y="95" font-size="21" fill="#0f172a">Digits exposed</text><path d="M570 110 L560 190" stroke="#334155" stroke-width="3"/>
<text x="390" y="45" font-size="19" fill="#0f172a">Pad bony points · non-constrictive wrap</text>
</svg>
<figcaption><strong>Original schematic SVG — posterior below-knee slab with optional stirrup.</strong> The exact position and need for a stirrup depend on the injury pattern and specialist/local protocol.</figcaption>
</figure>
<p class="refs">Sources: <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI adult isolated limb injury</a>; <a href="https://www.rch.org.au/fracture-education/management_principles/Management_Principles/">RCH fracture management principles (paediatric)</a>. Specific fifth-metatarsal, Lisfranc, talar and calcaneal patterns require local orthopaedic protocols; this module does not claim a definitive fracture classification.</p>
</section>

<section id="splint-cast">
<h2>4. Initial splint versus definitive cast</h2>
<div style="overflow-x:auto"><table><thead><tr><th>Feature</th><th>Initial backslab/splint</th><th>Definitive circumferential cast</th></tr></thead><tbody>
<tr><td>Purpose</td><td>Temporary support, analgesia and safe transfer while swelling and alignment are assessed.</td><td>Maintain a selected stable or reduced fracture for definitive management.</td></tr>
<tr><td>Swelling</td><td>Preferred early because it accommodates swelling better.</td><td><strong>Avoid during acute or evolving swelling.</strong> A complete cast can constrict the limb.</td></tr>
<tr><td>Who applies</td><td>Trained staff following an injury-specific protocol.</td><td>Trained casting clinician only, with a clear indication, position and follow-up plan.</td></tr>
<tr><td>Checks</td><td>Neurovascular assessment and documentation before/after and at every deterioration.</td><td>The same checks plus pressure-area review, written care and scheduled clinical/imaging review.</td></tr>
<tr><td>Reduction</td><td>A splint does not prove adequate reduction.</td><td>A cast does not replace required post-reduction films or orthopaedic review.</td></tr>
</tbody></table></div>
<article id="plaster-layers">
<h3>Plaster layers, padding and water — general technique guides, not fracture-specific</h3>
<p><strong>No source gives a layer count for an individual fracture.</strong> The number of layers depends on technique, the product, slab width and the size of the person. The figures below are what each checked source states.</p>
<div style="overflow-x:auto"><table><thead><tr><th>Item</th><th>What the source states</th><th>Source and scope</th></tr></thead><tbody>
<tr><td>Adult plaster backslab — upper limb</td><td>6–10 layers for an average-size adult; forearm backslab about 6–8 layers.</td><td>AAFP 2009 (US); UK Defence guideline (UK).</td></tr>
<tr><td>Adult plaster backslab — lower limb</td><td>10–15 layers overall: below-knee about 10–12; above-knee (long-leg) about 12–15. AAFP 2009 states 12–15 for the lower limb.</td><td>UK Defence guideline (UK); AAFP 2009 (US).</td></tr>
<tr><td>Circumferential cast</td><td>Typically 8–10 layers of plaster, or 2–4 layers of fibreglass, each turn overlapping the last by half.</td><td>MSD Manual Professional.</td></tr>
<tr><td>Children — plaster backslab</td><td>10–12 layers. <strong>This is the Royal Children’s Hospital Melbourne local paediatric nursing protocol; it is not a universal requirement and must not be extrapolated to adults or other services.</strong> Padded fibreglass is the commonly used material there.</td><td>RCH Cast Care (paediatric, local).</td></tr>
<tr><td>Fibreglass, pre-padded and preformed splints, boots, slings, buddy tape</td><td>Follow the product instructions; a plaster layer count does not apply.</td><td>Product and local policy.</td></tr>
<tr><td>Padding</td><td>Wrap with 50% overlap (gives two layers); RCH uses 2–3 layers; MSD describes typically 4 layers under a cast. Add separate extra pieces over bony prominences, keep it smooth, and extend it a few centimetres beyond the slab ends. Padding wrapped too tightly can itself cause compartment syndrome.</td><td>AAFP 2009; RCH Cast Care; MSD Manual.</td></tr>
<tr><td>Water and heat</td><td>Use cool or room-temperature water as the manufacturer directs (RCH: no warmer than 20–25 °C). Warmer water, more layers and tight outer wraps all increase heat and the risk of a thermal burn. Squeeze gently; do not wring plaster.</td><td>RCH Cast Care; UK Defence guideline; AAFP 2009; MSD Manual.</td></tr>
<tr><td>More is not safer</td><td>Extra layers add strength but also weight, bulk and heat. Avoid heavily overlapped or doubled slabs; adapt to the product and local policy.</td><td>AAFP 2009.</td></tr>
</tbody></table></div>
</article>
<article id="cast-review-removal">
<h3>Early review, repeat imaging and cast removal</h3>
<ul>
<li><strong>Swelling phase:</strong> use a non-circumferential slab first. Reassess fit, skin and neurovascular status early.</li>
<li><strong>First review:</strong> use the time on the fracture’s own line. Where that line gives no figure, arrange early review through the local fracture pathway, commonly within 3–7 days. The checked general sources say most splints and casts need first follow-up within one to two weeks.</li>
<li><strong>Repeat imaging:</strong> according to fracture pattern and stability, and immediately after any reduction where indicated.</li>
<li><strong>Removal:</strong> only according to the treatment plan and clinical healing, with X-ray alignment or union where indicated — never automatically on a calendar date. No arbitrary removal date applies to complex fractures.</li>
<li><strong>Who removes:</strong> rigid casts are removed by trained staff with the correct saw technique. No home cutting. The stated exceptions are removable devices, such as a child’s buckle-fracture splint removed by the parent at three weeks (RCH).</li>
</ul>
</article>
<article id="referral-tiers">
<h3>Referral tiers</h3>
<div style="overflow-x:auto"><table><thead><tr><th>Tier</th><th>Features</th></tr></thead><tbody>
<tr><td><strong>Emergency — 000 or emergency department now</strong></td><td>Open injury; threatened or tented skin; vascular deficit; progressive neurological deficit; suspected compartment syndrome; major trauma; hip or femoral fracture; fracture-dislocation; irreducible or gross deformity; unstable injuries.</td></tr>
<tr><td><strong>Urgent emergency review of anyone already in a splint or cast</strong></td><td>Worsening pain despite analgesia, pain on passive stretch, cool or pale digits, pins and needles, numbness or weakness. <strong>Present pulses do not rule out compartment syndrome.</strong> Split or remove the cast and all padding down to skin while arranging transfer.</td></tr>
<tr><td><strong>Early hand or orthopaedic referral</strong></td><td>Malrotation; joint incongruity; tendon injury; displaced or unstable fractures; growth-plate injuries according to age and type; scaphoid proximal-pole or displaced fracture; Jones fracture; suspected Lisfranc injury; loss of reduction; delayed union.</td></tr>
</tbody></table></div>
<p>Numeric alignment and referral thresholds appear only on the fracture lines where a named source states them for that pattern and age. There are no blanket cut-offs.</p>
</article>
<p class="refs">Source: <a href="https://www.rch.org.au/fracture-education/management_principles/Management_Principles/">RCH management principles (paediatric)</a>, adapted as general safety concepts; adult casting decisions follow local casting and orthopaedic protocols.</p>
</section>

<section id="equipment">
<h2>5. Equipment and preparation</h2>
<ul>
<li>Appropriate examination lighting, gloves, analgesia and monitoring equipment, emergency transfer plan and a competent assistant.</li>
<li>Stockinette when indicated, correctly sized slab or cast material, adequate padding and extra padding for bony points, cool/tepid water according to the manufacturer, and a non-constrictive securing wrap.</li>
<li>Scissors or suitable cutting equipment, protective coverings, documentation form and post-procedure instructions.</li>
<li>For open wounds: sterile saline-moistened dressing according to local protocol, wound-covering supplies and tetanus/antibiotic protocol access. Do not probe, scrub or replace protruding bone.</li>
<li>Confirm the required position, material, water temperature and setting behaviour from the manufacturer and local procedure; never improvise with a tight circumferential wrap.</li>
</ul>
</section>

<section id="procedure-cards">
<h2>6. Stepwise educational procedure cards</h2>
<article id="nv-card"><h3>Card A — neurovascular and skin assessment around any intervention</h3>
<ol>
<li>Record time, mechanism, symptoms, analgesia and baseline function. Compare with the other limb when useful.</li>
<li>Document pain severity and progression, pain on passive stretch, sensation, active motor function, pulses, colour, temperature, capillary refill and swelling.</li>
<li>Inspect skin tenting, wounds, blisters and pressure points. Expose digits and remove constricting jewellery.</li>
<li>Repeat immediately after reduction, manipulation, splinting or casting, after every deterioration and at the frequency required by the receiving protocol.</li>
<li>Escalate immediately for worsening or passive-stretch pain, numbness, weakness, cool/pale digits, abnormal/asymmetric pulses or increasing swelling. Pulses do not exclude compartment syndrome.</li>
</ol>
<p class="refs">Source: <a href="https://aci.health.nsw.gov.au/ecat/adult/assessment/neurovascular-skin">NSW ACI neurovascular and skin assessment (adult)</a>.</p>
</article>
<article id="backslab-card"><h3>Card B — initial backslab application (trained staff)</h3>
<ol>
<li>Confirm injury, indication, intended position and whether hospital reduction or transfer must take priority. Explain the procedure and obtain consent.</li>
<li>Perform and document the neurovascular/skin baseline. Prepare stockinette, slab, padding, water and wrap before positioning.</li>
<li>Use stockinette when indicated and adequate padding, with additional protection over bony points. Avoid wrinkles and pressure areas.</li>
<li>Use cool/tepid water exactly as the manufacturer directs. Prepare the correct slab length and layers under the local procedure.</li>
<li>Hold the injury in the prescribed position without forcing flexion or alignment. Apply the longitudinal slab, leaving room for swelling.</li>
<li>Mould gently with the palms, not fingertips, to avoid pressure dents. Secure with a non-constrictive wrap and expose digits.</li>
<li>Repeat and document neurovascular findings; arrange post-reduction films when reduction occurred and give written care plus a scheduled review.</li>
</ol>
<p class="refs">Technique source: <a href="https://www.rch.org.au/fracture-education/management_principles/Management_Principles/">RCH fracture management principles (paediatric)</a>. This is educational, not supervised competency certification.</p>
</article>
<article id="open-card"><h3>Card C — open fracture first response</h3>
<ol>
<li>Call 000 and begin trauma ABCDE; control major bleeding and arrange urgent emergency/orthopaedic transfer.</li>
<li>Cover with a sterile dressing (saline-moistened under the local protocol). Do not probe, scrub or push protruding bone back.</li>
<li>Document distal neurovascular status and immobilise without delaying transfer.</li>
<li>Start early intravenous antibiotics according to the current local open-fracture protocol and assess tetanus status. Do not delay transport to obtain medicines or imaging.</li>
<li>Hand over mechanism, contamination, wound size, photographs only if appropriately consented and secure, antibiotics, tetanus, neurovascular trends and tourniquet time if used.</li>
</ol>
<p><a href="/emergency/EMG-132">Open the expanded EMG-132 open-fracture sheet</a>.</p>
<p class="refs">Sources: <a href="https://www.boa.ac.uk/resource/boast-4-pdf.html">BOAST — Open Fractures (UK)</a>; <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI adult limb injury</a>. Australian local antibiotic protocols take precedence; no dose is supplied here.</p>
</article>
<article id="deterioration-card"><h3>Card D — increasing pain or neurovascular deterioration in a splint/cast</h3>
<ol>
<li>Arrange immediate emergency and orthopaedic/surgical assessment for suspected compartment syndrome or arterial compromise.</li>
<li>Remove external constriction according to competence and local emergency protocol; a complete cast may need full splitting including padding by trained staff.</li>
<li>Repeat and document the complete neurovascular examination and provide monitored analgesia without delaying transfer.</li>
<li>Do not reassure because pulses or capillary refill remain normal, and do not wait for imaging or pressure measurement when clinical suspicion is high.</li>
</ol>
<p><a href="/emergency/EMG-133">Open the expanded EMG-133 compartment-syndrome sheet</a>.</p>
<p class="refs">Sources: <a href="https://www.boa.ac.uk/resource/boast-10-pdf.html">BOAST — Diagnosis and Management of Compartment Syndrome of the Extremities (UK)</a>; <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">NSW ACI adult limb injury</a>.</p>
</article>
</section>

<!--CASTING_MANUAL-->
<section id="special-groups">
<h2>7. Region, age and scope caveats</h2>
<ul>
<li><strong>Adults:</strong> NSW ACI links here are adult emergency guidance. Use the receiving trauma, vascular and orthopaedic pathway for reduction, ABI, CT angiography and admission decisions.</li>
<li><strong>Children:</strong> RCH links are paediatric only. Consider growth-plate injury, non-accidental injury where relevant, age-appropriate analgesia and a paediatric fracture service. Supracondylar fractures and Seymour-type open phalangeal injuries require particular care.</li>
<li><strong>GP clinic:</strong> recognise, resuscitate, document, support, provide protocol-guided analgesia and transfer. Selected uncomplicated reductions or splints require demonstrated competence, suitable equipment and a local follow-up pathway.</li>
<li><strong>Hospital:</strong> native hip, true knee, threatened ankle/subtalar, open, unstable, intra-articular and neurovascular injuries require emergency specialist capability. Routine office sedation and repeated attempts are inappropriate.</li>
<li><strong>Rural/remote:</strong> call retrieval and the receiving orthopaedic team early. Send documented examination trends, treatment times and available consented images through the approved clinical channel; do not create a GP-imaging detour.</li>
<li><strong>Plaster/cast service:</strong> initial backslab and definitive casting are different competencies. Follow manufacturer instructions and scheduled clinical/imaging review.</li>
</ul>
</section>

<section id="practice-questions">
<h2>8. Concise practice MCQs with rationale</h2>
<article><h3>Question 1</h3><p>A patient describes major knee deformity that resolved before arrival. The foot is warm and both distal pulses are palpable. What is the safest next step?</p>
<ol type="A"><li>Discharge because the joint reduced spontaneously</li><li>Outpatient physiotherapy</li><li>Emergency trauma assessment with serial neurovascular observations and hospital vascular protocol</li><li>GP radiograph next week</li></ol>
<details><summary>Answer and rationale</summary><p><strong>C.</strong> Spontaneously reduced tibiofemoral dislocation can conceal popliteal arterial injury; palpable pulses and a normal ABI do not provide outpatient clearance.</p></details></article>
<article><h3>Question 2</h3><p>A deformed ankle has blanched, tented skin. GP radiographs are available nearby. What takes priority?</p>
<ol type="A"><li>Routine radiographs before any action</li><li>Immediate competent emergency reduction planning and urgent transfer without an imaging delay</li><li>A tight circumferential cast</li><li>Repeated unsupervised reductions</li></ol>
<details><summary>Answer and rationale</summary><p><strong>B.</strong> Threatened skin or perfusion requires immediate action by a competent clinician in an appropriate emergency setting; imaging must not delay indicated reduction or transfer.</p></details></article>
<article><h3>Question 3</h3><p>Six hours after a backslab, a patient has escalating pain, pain on passive finger stretch and new numbness, but a radial pulse is present. What is the safest interpretation?</p>
<ol type="A"><li>Compartment syndrome is excluded by the pulse</li><li>Simple expected fracture pain</li><li>Possible compartment syndrome requiring urgent surgical assessment and serial examination</li><li>Wait for tomorrow’s routine review</li></ol>
<details><summary>Answer and rationale</summary><p><strong>C.</strong> Escalating and passive-stretch pain with neurological change are danger features; palpable pulses do not exclude compartment syndrome.</p></details></article>
<article><h3>Question 4</h3><p>A person has a classic recurrent atraumatic anterior TMJ dislocation. Which reduction direction is correct for a trained clinician after fracture risk is excluded?</p>
<ol type="A"><li>Upward then anterior</li><li>Direct lateral force</li><li>Downward posterior distraction, then posterior guidance</li><li>Repeated forceful jaw closure</li></ol>
<details><summary>Answer and rationale</summary><p><strong>C.</strong> Merck describes steady downward force at the posterior mandible followed by posterior guidance, with bite protection and no jerking.</p></details></article>
</section>

<section id="atlas-links">
<h2>9. Related Atlas sheets and procedures</h2>
<h3>Emergency and presentation sheets</h3>
<ul>
<li><a href="/emergency/EMG-132">EMG-132 Open fracture</a> · <a href="/emergency/EMG-133">EMG-133 Compartment syndrome</a> · <a href="/emergency/EMG-192">EMG-192 Shoulder dislocation</a></li>
<li><a href="/emergency/EMG-203">EMG-203 TMJ</a> · <a href="/emergency/EMG-204">EMG-204 Hip</a> · <a href="/emergency/EMG-205">EMG-205 True knee</a> · <a href="/emergency/EMG-206">EMG-206 Patella</a></li>
<li><a href="/emergency/EMG-207">EMG-207 Ankle</a> · <a href="/emergency/EMG-208">EMG-208 Subtalar</a> · <a href="/emergency/EMG-209">EMG-209 Elbow</a> · <a href="/emergency/EMG-210">EMG-210 Finger/toe</a></li>
<li><a href="/p/171">Presentation: I have fractured a bone</a> · <a href="/p/3032">Presentation: injury X-ray: fractures and dislocation</a> · <a href="/p/3010">Presentation: pain under a cast</a> · <a href="/p/3076">Presentation: numb, cold fingers after a cast</a></li>
</ul>
<h3>Existing procedure sheets</h3>
<p>Part 4 access rules still apply; these links do not change public release flags.</p>
<ul>
<li><a href="/procedures/det-014-plaster-splints-casts">Plaster Splints and Casts</a></li>
<li><a href="/procedures/det-007-hip-dislocation-reduction">Hip Dislocation: Recognition and Reduction</a></li>
<li><a href="/procedures/det-008-knee-patella-ankle-dislocations">Knee, Patella and Ankle Dislocations: First Response</a></li>
<li><a href="/procedures/det-009-finger-toe-dislocations">Finger and Toe Dislocations</a></li>
<li><a href="/procedures/det-033-elbow-dislocation-reduction-splint">Elbow Dislocation: Reduction and Posterior Long-Arm Splint</a></li>
<li><a href="/procedures/det-034-distal-radius-fracture-reduction-splint">Distal Radius Fracture: Reduction and Splint</a></li>
<li><a href="/procedures/det-035-ankle-fracture-reduction-splint">Ankle Fracture: Reduction and Posterior Splint</a></li>
<li><a href="/procedures/safpm-111-apply-plaster-casts-and-splints">Apply Plaster Casts and Splints</a></li>
</ul>
</section>

<section id="references">
<h2>10. Checked references and scope</h2>
<p>All links checked for this draft on 15 December 2026. Original paraphrasing only. ACI pages are adult guidance; RCH pages are paediatric only; BOAST documents are UK standards used as supplemental safety references, not substitutes for Australian protocols.</p>
<ol>
<li>NSW Agency for Clinical Innovation. <a href="https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury">Isolated limb injury — adult</a>.</li>
<li>NSW Agency for Clinical Innovation. <a href="https://aci.health.nsw.gov.au/ecat/adult/assessment/neurovascular-skin">Neurovascular and skin assessment — adult</a>.</li>
<li>Royal Children’s Hospital Melbourne. <a href="https://www.rch.org.au/fracture-education/management_principles/Management_Principles/">Fracture management principles</a> (paediatric).</li>
<li>Royal Children’s Hospital Melbourne. <a href="https://www.rch.org.au/clinicalguide/fractures/">Fracture guidelines index</a> (paediatric).</li>
<li>Merck Manual Professional. <a href="https://www.merckmanuals.com/professional/dental-disorders/how-to-do-dental-procedures/how-to-reduce-a-mandibular-dislocation">How To Reduce a Mandibular Dislocation</a>.</li>
<li>Merck Manual Professional. <a href="https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/hip-dislocations">Hip Dislocations</a>.</li>
<li>Merck Manual Professional. <a href="https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/knee-tibiofemoral-dislocations">Knee (Tibiofemoral) Dislocations</a>.</li>
<li>StatPearls. <a href="https://www.ncbi.nlm.nih.gov/books/NBK470595/">Knee Dislocation</a>.</li>
<li>Merck Manual Professional. <a href="https://www.merckmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-an-ankle-dislocation">How To Reduce an Ankle Dislocation</a>.</li>
<li>British Orthopaedic Association. <a href="https://www.boa.ac.uk/resource/boast-4-pdf.html">BOAST — Open Fractures</a> (UK).</li>
<li>British Orthopaedic Association. <a href="https://www.boa.ac.uk/resource/boast-10-pdf.html">BOAST — Diagnosis and Management of Compartment Syndrome of the Extremities</a> (UK).</li>
<li>Royal Children’s Hospital Melbourne. <a href="https://www.rch.org.au/clinicalguide/guideline_index/fractures/Phalangeal_Finger_Fractures/">Phalangeal Finger Fractures</a> (paediatric).</li>
</ol>
<h3>Sources for the fracture-specific lines, plaster guidance and removal rules</h3>
<p>Opened 15–16 December 2026. Each fracture lists its own sources. United States and United Kingdom sources are labelled and do not replace Australian protocols. <strong>Not opened:</strong> Queensland Health Clinical Prioritisation Criteria — Orthopaedics (<a href="https://www.health.qld.gov.au/cpc/orthopaedics">link</a>) blocked automated access, so nothing in this guide is drawn from it. For AAFP 2024 only the summary and key recommendations were readable.</p>
<!--FX_REFS-->

<p><strong>Review boundaries:</strong> structural checks and targeted wording tests do not constitute clinician approval. Subtalar-specific reduction, detailed fifth-metatarsal/Lisfranc/talus/calcaneus definitive treatment, every region-specific splint indication and all medicine choices require clinician review against current local protocols.</p>
</section>
<p><a href="#dislocations">↑ Back to dislocations</a> · <a href="/emergencies">Back to Emergencies in Primary Care</a></p>
"""

from emergency_fracture_rows import SRC  # noqa: E402
from emergency_casting_manual import manual  # noqa: E402
HTML = (HTML.replace("<!--CASTING_MANUAL-->", manual()).replace("<!--UPPER_ROWS-->", render(UPPER)).replace("<!--LOWER_ROWS-->", render(LOWER))
        .replace("<!--FX_REFS-->", "<ul>" + "".join(f'<li><a href="{u}">{t}</a></li>' for t, u in SRC.values()) + "</ul>"))
old = OUT.read_text() if OUT.exists() else None
if old != HTML:
    OUT.write_text(HTML)
    print(f"Wrote {OUT} ({len(HTML)} characters)")
else:
    print(f"Unchanged {OUT}")
