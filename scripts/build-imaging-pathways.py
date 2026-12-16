"""Imaging pathways guide (own words, cited) -> public/chat-guides/imaging-pathways.html. Deterministic."""
import html
ROWS = {
 "Head and neuro": [
  ("Minor head injury, adult", "No imaging if Canadian CT Head Rule negative", "Non-contrast CT brain if any high-risk factor (GCS <15 at 2 h, suspected open/depressed fracture, signs of base-of-skull fracture, ≥2 vomits, age ≥65, anticoagulated)", "Skull X-ray has no role"),
  ("Minor head injury, child", "Observation if PECARN/CATCH/PREDICT low risk", "CT brain only when high-risk features; observe 4–6 h if intermediate", "Minimise radiation in children"),
  ("Thunderclap headache", "Urgent ED referral", "Non-contrast CT brain within 6 h; if negative after 6 h, lumbar puncture or CT angiography", "Do not reassure on a normal GP exam"),
  ("Chronic headache, normal examination", "No imaging", "MRI brain only with red flags (new after 50, progressive, focal signs, papilloedema, immunosuppression, cancer)", "Imaging rarely changes management"),
  ("Suspected TIA or stroke", "Same-day stroke pathway", "CT/CT angiography brain and carotids; carotid duplex for anterior circulation TIA", "Do not delay with outpatient tests"),
 ],
 "Spine": [
  ("Acute low back pain, no red flags", "No imaging for 6 weeks", "X-ray, CT or MRI only if red flags (cancer history, fever, weight loss, cauda equina, progressive deficit, major trauma, osteoporotic fracture risk)", "Imaging finds incidental degeneration and increases sick leave"),
  ("Suspected cauda equina", "Emergency MRI lumbar spine", "Same day via ED", "Urinary retention, saddle anaesthesia, bilateral leg symptoms"),
  ("Neck injury", "No imaging if Canadian C-spine Rule low risk", "CT cervical spine if high-risk (age ≥65, dangerous mechanism, paraesthesia) or unable to rotate 45°", "X-ray is a poor alternative to CT in adults"),
 ],
 "Chest": [
  ("Suspected pneumonia", "Clinical diagnosis; chest X-ray if uncertain, severe or not improving", "Repeat chest X-ray at 6 weeks in smokers or over 50 to exclude underlying cancer", ""),
  ("Haemoptysis or persistent cough >3 weeks in smoker", "Chest X-ray", "CT chest if X-ray normal but suspicion high", "A normal chest X-ray does not exclude lung cancer"),
  ("Suspected pulmonary embolism", "Wells score, then PERC if low", "D-dimer if low/intermediate; CT pulmonary angiography if high or D-dimer positive; V/Q scan in pregnancy or renal impairment", "Age-adjusted D-dimer over 50"),
 ],
 "Abdomen and pelvis": [
  ("Right upper quadrant pain", "Ultrasound abdomen (fasting)", "MRCP if duct stones suspected with normal ultrasound", "CT is less sensitive for gallstones"),
  ("Suspected appendicitis, child or pregnant", "Ultrasound first", "MRI in pregnancy if ultrasound inconclusive; CT in adults", ""),
  ("Renal colic", "Non-contrast low-dose CT KUB", "Ultrasound first in pregnancy, children and recurrent known stone formers", "Plain KUB X-ray useful for follow-up of radio-opaque stones"),
  ("Early pregnancy bleeding or pain", "Quantitative β-hCG and transvaginal ultrasound", "Repeat hCG at 48 h if pregnancy of unknown location", "Ectopic must be excluded"),
  ("Postmenopausal bleeding", "Transvaginal ultrasound", "Endometrial thickness >4 mm → gynaecology for biopsy", "Biopsy regardless if bleeding persists"),
 ],
 "Musculoskeletal": [
  ("Ankle injury", "Ottawa ankle and foot rules", "X-ray only if rules positive", "Rules ~98–100% sensitive in adults"),
  ("Knee injury", "Ottawa knee rule", "X-ray if positive; MRI for suspected internal derangement not settling at 4–6 weeks", ""),
  ("Shoulder dislocation", "X-ray before reduction (AP and lateral/Y or axillary view)", "X-ray after reduction; MRI if recurrent or under 25", "Posterior dislocation is easily missed on AP view alone"),
  ("Suspected hip fracture, normal X-ray", "MRI hip (CT if MRI unavailable)", "Same day if unable to weight-bear", "Occult fractures are common in older people"),
  ("Scaphoid tenderness, normal X-ray", "Immobilise and repeat X-ray at 10–14 days, or MRI/CT now", "MRI preferred where available", "Risk of avascular necrosis"),
 ],
 "Neck, breast and vascular": [
  ("Thyroid nodule", "TSH first, then thyroid ultrasound", "Fine-needle aspiration guided by ultrasound risk category (TI-RADS)", "Nuclear scan only if TSH low"),
  ("New breast lump", "Triple test: examination, imaging, biopsy", "Ultrasound under 35; mammogram plus ultrasound 35 and over", "All three must be concordant"),
  ("Suspected deep vein thrombosis", "Wells score and D-dimer", "Compression duplex ultrasound if Wells likely or D-dimer positive", ""),
  ("Abdominal aortic aneurysm screen", "Ultrasound aorta", "Men 65–74 who have ever smoked, or with family history", "CT angiography for surgical planning"),
 ],
}
REFS = ["Diagnostic Imaging Pathways, Government of Western Australia Department of Health (diagnosticimagingpathways.org)",
 "RANZCR Choosing Wisely recommendations",
 "Therapeutic Guidelines and RACGP Red Book (current editions)",
 "Stiell IG et al. Canadian CT Head Rule; Canadian C-spine Rule; Ottawa ankle and knee rules",
 "NICE NG232 Head injury (2023); NICE NG59 Low back pain and sciatica"]
h = ["<h1>Imaging Pathways in General Practice</h1>",
 "<p>Which test first, when not to image, and what comes next. Summarised in our own words from the sources below; check local referral pathways and Medicare criteria.</p>",
 "<style>.ip table{width:100%;border-collapse:collapse;margin:8px 0 18px}.ip th{background:#064e3b;color:#fff;text-align:left;padding:6px}.ip td{border:1px solid #cbd5d1;padding:6px;vertical-align:top}.ip h2{color:#064e3b;margin-top:18px}.ip td:first-child{font-weight:700;color:#1e3a8a}</style><div class='ip'>"]
for sec, rows in ROWS.items():
  h.append(f"<h2>{html.escape(sec)}</h2><table><tr><th>Situation</th><th>First step</th><th>Next step</th><th>Key point</th></tr>")
  for r in rows: h.append("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>")
  h.append("</table>")
h.append("<h2>Radiation and cost</h2><ul><li>Chest X-ray ≈ 0.02 mSv (a few days of background radiation); CT abdomen ≈ 8–10 mSv (several years).</li><li>Ultrasound and MRI carry no ionising radiation; prefer them in children and pregnancy.</li><li>Check Medicare eligibility: some MRI requires specialist referral.</li></ul>")
h.append("<h2>References</h2><ol>" + "".join(f"<li>{html.escape(r)}</li>" for r in REFS) + "</ol></div>")
open("public/chat-guides/imaging-pathways.html", "w").write("\n".join(h))
print("ok")
