"""Real dislocation photographs and radiographs for the orthopaedic emergency guide.

Hand-written captions for files that were each opened and looked at on 16 December 2026. Every picture is a real clinical
photograph, radiograph or CT image stored through scripts/ingest-dislocation-images.py (licence gate: public domain, CC0,
CC BY, CC BY-SA) and registered in scripts/emergency-dislocation-images.json. Nothing is drawn, generated or re-annotated;
marks on a picture are the original author's. A caption says only what the source states or what is plainly visible.
Pictures from different files are never presented as one patient unless the source itself says so.
Status: AI-drafted, unreviewed. Not clinician approved.
"""
import json
from html import escape
from pathlib import Path

REG = json.loads((Path(__file__).parent / "emergency-dislocation-images.json").read_text())

# (key, type, view and side, what the source states / what is visible, case label)
G = [
    dict(id="dx-shoulder-anterior", title="Shoulder — anterior dislocation", emg=[("EMG-192", "Acute traumatic shoulder dislocation")], note="", items=[
        ("sh-ant-ap-before", "X-ray", "Anteroposterior view, left shoulder, before reduction", "The source describes a 25-year-old man whose shoulder dislocated as he got up from bed. The humeral head sits below and medial to the socket.", "Case A — same patient as the next three pictures, as stated by the source"),
        ("sh-ant-y-before", "X-ray", "Y view, left shoulder, before reduction", "The source states this view shows the dislocation to be anterior.", "Case A"),
        ("sh-ant-y-after", "X-ray", "Y view, left shoulder, after reduction", "The humeral head is back over the socket.", "Case A"),
        ("sh-ant-before-after", "X-ray", "Anteroposterior views, left shoulder, before (left) and after reduction (right)", "After reduction, in internal rotation, the source labels a bony Bankart lesion and a Hill–Sachs lesion. The labels are the original author's.", "Case A"),
        ("sh-ant-annotated", "X-ray", "Two views of one shoulder; side not stated", "Described by the source as a dislocated shoulder. The red outlines were added by the original author.", "Case B — a different file and patient"),
        ("sh-ant-right-ap", "X-ray", "Anteroposterior view, right shoulder", "Described by the source as an anterior dislocation of the right shoulder.", "Case C — a different file and patient"),
    ], links=[]),
    dict(id="dx-shoulder-posterior", title="Shoulder — posterior dislocation", emg=[("EMG-192", "Acute traumatic shoulder dislocation")], note="Posterior dislocation is easily missed on a single front view; these pictures show why a second view matters.", items=[
        ("sh-post-lightbulb", "X-ray", "Anteroposterior views; left image before reduction, right image the same shoulder after reduction (source statement)", "Before reduction the rotated humeral head has the rounded “light bulb” outline the source names.", "Case D"),
        ("sh-post-two-views", "X-ray", "Two views of one shoulder, 43-year-old man; side not stated", "Described by the source as a typical posterior shoulder dislocation.", "Case E — a different file and patient"),
        ("sh-post-axillary", "X-ray", "Axillary view, left shoulder", "Described by the source as a posterior dislocation. The red arrow was added by the original author.", "Case F — a different file and patient"),
        ("sh-post-ct", "CT and X-ray", "Axial CT (left) and X-ray (right) of one shoulder; side not stated", "The source describes the humeral head caught on the back rim of the socket, with an impression fracture (reverse Hill–Sachs lesion).", "Case G — a different file and patient"),
    ], links=[]),
    dict(id="dx-shoulder-inferior", title="Shoulder — inferior dislocation (luxatio erecta)", emg=[("EMG-192", "Acute traumatic shoulder dislocation")], note="", items=[
        ("sh-inf-erecta", "X-ray", "One view, 74-year-old woman; side not stated", "The source describes an inferior dislocation with the humerus fixed pointing upward (luxatio erecta), with a fracture of the humeral head and a possible fracture of the socket.", "Case H"),
        ("sh-inf-ap", "X-ray", "One view; side not stated", "Described by the source as an inferior dislocation of the shoulder after a car accident. Tubing lies over the picture.", "Case I — a different file and patient"),
    ], links=[]),
    dict(id="dx-ac-joint", title="Acromioclavicular joint separation — a different injury from shoulder dislocation", emg=[("EMG-192", "Acute traumatic shoulder dislocation")], note="The joint between the collarbone and the tip of the shoulder blade is separated; the ball-and-socket shoulder joint is in place.", items=[
        ("ac-weighted", "X-ray", "Both shoulders on one film, taken with weights (the film is marked 10 kg)", "The source grades this as Tossy 3 (Rockwood type 3) separation of the left acromioclavicular joint.", "Case J"),
        ("ac-arrow", "X-ray", "One view of one shoulder", "Described by the source as a significant acromioclavicular joint dislocation. The arrow was added by the original author.", "Case K — a different file and patient"),
        ("ac-clinical", "Clinical photograph with inset X-ray", "Front of the chest and shoulders, left shoulder affected", "The source points out that the left shoulder sits lower, with a “piano key” collarbone. It also states that the scar and the screws on the inset X-ray are from an earlier, unrelated injury.", "Case L — a different file and patient"),
    ], links=[]),
    dict(id="dx-hip-native", title="Hip — native joint dislocation", emg=[("EMG-204", "Native or prosthetic hip dislocation")], note="No verified reusable picture of an <strong>anterior</strong> native hip dislocation was found, and no clinical photograph of limb posture. Nothing has been substituted.", items=[
        ("hip-native-ap", "X-ray", "Pelvis, front view", "Described by the source as a hip dislocated upward after trauma. The circle was added by the original author.", "Case M"),
        ("hip-native-left", "X-ray", "Pelvis, front view, left hip", "Described by the source as a dislocation of the left hip; direction not stated.", "Case N — a different file and patient"),
        ("hip-post-ct", "CT", "Axial and sagittal slices with a three-dimensional reconstruction, left hip, 45-year-old man", "The source describes a traumatic <strong>posterior</strong> dislocation without a definite fracture of the socket, and a small impression of the back rim of the socket into the femoral head.", "Case O — a different file and patient"),
    ], links=[]),
    dict(id="dx-hip-prosthetic", title="Hip — dislocated hip replacement", emg=[("EMG-204", "Native or prosthetic hip dislocation")], note="", items=[
        ("hip-prosthesis-ap", "X-ray", "Pelvis, front view, both hips replaced; right side affected, 84-year-old woman", "The source states that the head of the right prosthesis is not centred in its cup.", "Case P"),
        ("hip-prosthesis-lateral", "X-ray", "One view of one hip; side not stated", "Described by the source as a dislocated hip prosthesis: the ball lies outside the cup.", "Case Q — a different file and patient"),
    ], links=[]),
    dict(id="dx-knee-true", title="Knee — true tibiofemoral dislocation", emg=[("EMG-205", "Tibiofemoral knee dislocation")], note="<strong>No verified reusable picture.</strong> The two candidate X-rays are shown on Wikimedia Commons under free licences, but each traces back to a source with non-commercial terms, so they are linked, not copied. A true knee dislocation is a limb-threatening emergency and is not the same as a dislocated kneecap (below).", items=[], links=[
        ("https://commons.wikimedia.org/wiki/File:PosteriorKneeDIsclocation.jpg", "Posterior knee dislocation, side view of a left knee (Duprey and Lin)", "Commons shows CC BY 4.0, but the source article's licence link is CC BY-NC 4.0. Link only."),
        ("https://commons.wikimedia.org/wiki/File:Lateral-knee-dislocation-1.jpg", "Lateral knee dislocation, front view (Andrew Murphy)", "Commons shows CC BY-SA 4.0, but the file comes from a Radiopaedia case, where non-commercial terms normally apply. Link only."),
    ]),
    dict(id="dx-patella", title="Kneecap — lateral patellar dislocation and subluxation", emg=[("EMG-206", "Acute lateral patellar dislocation")], note="", items=[
        ("pat-clinical", "Clinical photograph", "A bent knee seen from the side; side of the body not stated", "The uploader titles this a dislocated kneecap. A rounded prominence is visible at the knee. The source gives no further clinical detail.", "Case R"),
        ("pat-before-after", "X-ray", "Front views of one knee; left image before treatment, right image after reduction (source statement)", "The source describes a lateral dislocation and notes that the kneecap still sits toward the outside after reduction.", "Case S — a different file and patient"),
        ("pat-ap", "X-ray", "Front view of one knee", "Described by the source as a patellar dislocation: the kneecap lies to the side of the femur.", "Case T — a different file and patient"),
        ("pat-child", "X-ray", "Front view of a child's knee (open growth plates)", "Described by the source as a patellar dislocation.", "Case U — a different file and patient"),
        ("pat-subluxation", "X-ray", "Skyline view, 14-year-old boy", "<strong>Subluxation, not a full dislocation.</strong> The source describes a slight lateral shift of the kneecap with a joint effusion after a dislocation, and a small dense spot it considers more likely soft-tissue calcification than a fracture.", "Case V — a different file and patient"),
    ], links=[]),
    dict(id="dx-elbow", title="Elbow — posterior dislocation", emg=[("EMG-209", "Acute elbow dislocation")], note="", items=[
        ("elbow-lateral", "X-ray", "Side view, right elbow", "Described by the source as a dislocated right elbow. The forearm bones lie behind the end of the humerus.", "Case W"),
        ("elbow-ap", "X-ray", "Front view, right elbow", "Described by the source as a dislocated right elbow. The source does not say whether this is the same patient as the side view.", "Case X — a separate file; not stated to be the same patient"),
        ("elbow-post-ap", "X-ray", "Front view of one elbow; side not stated", "Described by the source as a typical dislocation of the elbow backward.", "Case Y — a different file"),
        ("elbow-post-lateral", "X-ray", "Side view of one elbow (film marked L)", "Carries the same source description as the previous picture: a typical dislocation of the elbow backward. The source does not state that the two films are one patient.", "Case Y or a separate case — not stated"),
    ], links=[]),
    dict(id="dx-wrist", title="Wrist — perilunate and lunate dislocation (distinct from a wrist fracture)", emg=[("EMG-210", "Finger or toe dislocation"), ("EMG-132", "Open fracture")], note="These carpal dislocations are easily missed and need urgent hand or orthopaedic care; they are shown here so that they are not mistaken for a sprain.", items=[
        ("perilunate", "X-ray", "Front and side views of one wrist; side not stated", "Described by the source as a perilunate dislocation. The dotted outline was added by the original author.", "Case Z"),
        ("lunate-ap", "X-ray", "Front view of one wrist", "Described by the source as a lunate dislocation.", "Case AA — a different file"),
        ("lunate-lateral", "X-ray", "Side view of one wrist", "Described by the source as a lunate dislocation. The source does not state that this is the same patient as the front view.", "Case AB — not stated to be the same patient"),
    ], links=[]),
    dict(id="dx-ankle", title="Ankle — tibiotalar fracture-dislocation; subtalar dislocation", emg=[("EMG-207", "Ankle fracture-dislocation"), ("EMG-208", "Subtalar dislocation")], note="<strong>No verified reusable picture of a subtalar dislocation</strong> was found, and no clinical photograph of ankle deformity or skin tenting. Nothing has been substituted. In a subtalar dislocation the ankle joint itself stays in place and the foot is displaced beneath the talus.", items=[
        ("ankle-lateral", "X-ray", "Side view, right ankle (film marked R)", "Described by the source as a traumatic dislocation of the tibiotalar (ankle) joint with a fracture of the lower fibula. The arrows were added by the original author.", "Case AC"),
    ], links=[]),
    dict(id="dx-finger-thumb", title="Finger and thumb dislocations", emg=[("EMG-210", "Finger or toe dislocation")], note="", items=[
        ("finger-clinical", "Clinical photograph", "Right hand, little finger", "The uploader describes a dislocation of the right little finger. There is blood on the finger and the cloth, so an open injury cannot be excluded from the picture.", "Case AD — the uploader also supplied the next X-ray under the same description"),
        ("finger-xray", "X-ray", "Side view, right little finger (film marked R)", "The same uploader describes this as the X-ray of the right little finger dislocation. The arrow was added by the uploader.", "Case AD — pairing is the uploader's; not independently confirmed"),
        ("finger-pip-lateral", "X-ray", "Side view of one finger", "Described by the source as a traumatic dislocation of the middle finger joint (proximal interphalangeal joint).", "Case AE — a different file and patient"),
        ("finger-pip-before-after", "X-ray", "Ring and little fingers, before and after reduction (source statement)", "The source describes dislocations of the middle joints of the ring and little fingers, a small fragment marked by its arrow, and pre-existing wear.", "Case AF — a different file and patient"),
        ("finger-dip", "X-ray", "Index finger", "Described by the source as a dislocation of the end joint (distal interphalangeal joint) of the index finger.", "Case AG — a different file and patient"),
        ("finger-dip-before-after", "X-ray", "Middle finger; left images before, right images after reduction (source statement)", "The source describes a dislocation of the end joint of the middle finger and notes that it can hardly be seen on the front view.", "Case AH — a different file and patient"),
        ("finger-mcp", "X-ray", "Right hand, three views", "Described by the source as a dislocation of the knuckle joint (metacarpophalangeal joint) of the little finger.", "Case AI — a different file and patient"),
        ("thumb-clinical", "Clinical photograph", "Left thumb", "The uploader describes a dislocated end bone of the left thumb in an American football player. The tip of the thumb is angled away from its normal line.", "Case AJ — a different file and patient"),
        ("thumb-ip", "X-ray", "Thumb", "Described by the source as a dislocation of the thumb's interphalangeal joint.", "Case AK — a different file and patient"),
    ], links=[
        ("https://commons.wikimedia.org/wiki/File:Dislocated_finger.jpg", "Photograph of a dislocated left index finger, with its X-ray", "The photograph is CC BY-SA 3.0 but its matching X-ray (File:Dislocated finger x-ray.JPG) is under the GNU Free Documentation License only, so the pair is linked rather than split."),
    ]),
    dict(id="dx-toe", title="Toe dislocation", emg=[("EMG-210", "Finger or toe dislocation")], note="", items=[
        ("toe-hallux-before-after", "X-ray", "Forefoot, 40-year-old man; upper pictures dislocated, lower pictures after reduction (source statement)", "The source describes a dislocation of the interphalangeal joint of the big toe.", "Case AL"),
    ], links=[]),
    dict(id="dx-tmj", title="Jaw — temporomandibular joint dislocation", emg=[("EMG-203", "Atraumatic anterior temporomandibular joint dislocation")], note="Acute dislocation is shown. A long-standing (chronic) dislocation is a different problem needing specialist treatment and is linked separately below.", items=[
        ("tmj-xray", "X-ray", "Side view of the skull and jaw (film marked R)", "The published caption reads: lateral X-ray depicting anterior dislocation of the temporomandibular joint. From a report of a bilateral dislocation that went unrecognised after a general anaesthetic.", "Case AM"),
        ("tmj-clinical", "Clinical photograph", "Side of the face; eyes masked by the publishing authors", "The published caption describes a gaping mouth that could not be closed. From a report of bilateral dislocation during childbirth.", "Case AN — a different report and patient"),
        ("tmj-ct", "CT", "Three-dimensional reconstruction, both sides", "The published caption describes a bilateral temporomandibular dislocation. The red arrows are the authors'.", "Case AN — the same case report as the photograph"),
    ], links=[
        ("https://pmc.ncbi.nlm.nih.gov/articles/PMC2925850/", "Bilateral temporomandibular joint dislocation in a 29-year-old man: a case report (acute)", "Open access, CC BY 2.0; no separate figure file could be retrieved, so it is linked."),
        ("https://pmc.ncbi.nlm.nih.gov/articles/PMC6181848/", "Chronic long-standing temporomandibular joint dislocation: three cases, with clinical photographs and panoramic X-rays (<strong>chronic, not acute</strong>)", "Copyright of the publishing association; no reuse licence. Link only."),
    ]),
]


def _fig(key, kind, view, text, case):
    r = REG[key]
    lic = f'<a href="{r["licence_url"]}">{escape(r["licence"])}</a>' if r.get("licence_url") else escape(r["licence"])
    alt = escape(f"{kind}. {view}. " + text.replace("<strong>", "").replace("</strong>", ""))
    return (f'<figure class="cast-photo" data-dx-image="{key}" data-dx-kind="{escape(kind)}"><img src="{r["url"]}" alt="{alt}" width="{r["width"]}" height="{r["height"]}" loading="lazy" decoding="async">'
            f'<figcaption><strong>{escape(kind)}.</strong> {escape(view)}. {text} <em>{escape(case)}.</em> '
            f'<span class="cast-credit">Source: {escape(r["author"].rstrip("."))}. Licence: {lic}. <a href="{r["source"]}">Original</a>. Change made: {escape(r["change"])}.</span></figcaption></figure>')


def gallery():
    groups = []
    for g in G:
        items = [i for i in g["items"] if i[0] in REG]
        emg = " · ".join(f'<a href="/emergency/{i}">{i} {escape(t)}</a>' for i, t in g["emg"])
        if items: status = f'<p class="cast-status" data-photo-status="stored"><strong>Real pictures stored in the Atlas: {len(items)}.</strong> Separate files are separate cases unless the caption says the source pairs them.</p>'
        else: status = '<p class="cast-status" data-photo-status="none"><strong>No verified reusable picture.</strong> Nothing has been drawn or substituted. Use the external reference links below.</p>'
        note = f'<p>{g["note"]}</p>' if g["note"] else ""
        links = "".join(f'<li><a href="{u}">{t}</a> — {why}</li>' for u, t, why in g["links"])
        links = f'<p><strong>External reference pictures (links only; not copied):</strong></p><ul data-dx-links>{links}</ul>' if links else ""
        groups.append(f'<article id="{g["id"]}" data-dx-group><h3>{escape(g["title"])}</h3><p><strong>Emergency sheet:</strong> {emg}</p>{note}{status}'
                      f'<div class="cast-photos">{"".join(_fig(*i) for i in items)}</div>{links}</article>')
    idx = " · ".join(f'<a href="#{g["id"]}">{escape(g["title"].split(" — ")[0])}</a>' for g in G)
    used = [i[0] for g in G for i in g["items"] if i[0] in REG]
    credits = "".join(f'<tr><td>{escape(REG[k]["file"])}</td><td>{escape(REG[k]["author"])}</td><td>{escape(REG[k]["licence"])}</td><td>{escape(REG[k]["change"])}</td><td><a href="{REG[k]["source"]}">Source</a></td></tr>' for k in used)
    return f'''<section id="dislocation-gallery" data-testid="dislocation-gallery">
<h2>Dislocation picture gallery — real photographs and X-rays</h2>
<aside role="note" data-testid="dislocation-gallery-status"><strong>AI-drafted, unreviewed. Not clinician approved.</strong> Every picture here is a real clinical photograph, X-ray or CT image; none is drawn or computer-generated. Each names its author, licence, source and any change made. Arrows, circles and labels on a picture were put there by its original author. Captions repeat what the source states; they are teaching examples and do not replace a radiologist's report. Each picture is a separate patient unless its caption says the source pairs it with another.</aside>
<nav aria-label="Dislocation gallery contents"><strong>Jump to a joint:</strong> {idx}</nav>
<p><strong>Elsewhere in the Atlas:</strong> <a href="/guide/radiology-album">Radiology Album</a> · <a href="/guide/radiology-interpretation">How to interpret radiology</a> · <a href="/guide/diagnostic-imaging">Diagnostic imaging handbook</a> · <a href="/signs">Clinical signs atlas</a> · <a href="/emergencies">Emergencies in Primary Care</a></p>
{"".join(groups)}
<article id="dx-credits">
<h3>Picture sources and licences</h3>
<p>Each file was opened and looked at on 16 December 2026. Only public domain, CC0, CC BY and CC BY-SA files were stored. A file was refused when the source it came from carries non-commercial terms, even if Wikimedia Commons shows a freer licence.</p>
<div style="overflow-x:auto"><table data-testid="dx-credits"><thead><tr><th>File or figure</th><th>Author</th><th>Licence</th><th>Change made</th><th>Link</th></tr></thead><tbody>{credits}</tbody></table></div>
<p><strong>Pending clinician review:</strong> whether each caption's diagnosis, view and side are right; cases where the source gives no side or direction; and the pairing of pictures that rest only on an uploader's description.</p>
</article>
</section>
'''
