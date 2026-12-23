"""Deterministic (no AI at run time). Owner 23 Dec 2026: Australian CPR, anaphylaxis and asthma action plans in Emergencies.
Writes public/chat-guides/emergency-action-plans.html. Every number comes from a source in SRC that was opened on the
`read` date; sources that could not be opened are marked read=None and are links only (no numbers taken from them).
Official plan pictures are copyright: links only, never copied or redrawn. Review status stays "AI-drafted, unreviewed"."""
import pathlib, html

OUT = pathlib.Path("public/chat-guides/emergency-action-plans.html")
READ = "23 Dec 2026"
SRC = {
 "g8": ("ANZCOR Guideline 8 – Cardiopulmonary Resuscitation (CPR)", "Australian and New Zealand Committee on Resuscitation", "approved April 2021", "https://www.anzcor.org/home/basic-life-support/guideline-8-cardiopulmonary-resuscitation-cpr/", READ),
 "g6": ("ANZCOR Guideline 6 – Compressions", "Australian and New Zealand Committee on Resuscitation", "approved April 2021", "https://www.anzcor.org/home/basic-life-support/guideline-6-compressions", READ),
 "g112": ("ANZCOR Guideline 11.2 – Protocols for Adult Advanced Life Support", "Australian and New Zealand Committee on Resuscitation", "approved June 2024", "https://www.anzcor.org/home/adult-advanced-life-support/guideline-11-2-protocols-for-adult-advanced-life-support/", READ),
 "g121": ("ANZCOR Guideline 12.1 – Paediatric Basic Life Support for Health Professionals", "Australian and New Zealand Committee on Resuscitation", "approved April 2026", "https://www.anzcor.org/home/paediatric-advanced-life-support/guideline-12-1-paediatric-basic-life-support-pbls-for-health-professionals", READ),
 "g122": ("ANZCOR Guideline 12.2 – Paediatric Advanced Life Support", "Australian and New Zealand Committee on Resuscitation", "approved April 2026", "https://www.anzcor.org/home/paediatric-advanced-life-support/guideline-12-2-paediatric-advanced-life-support-pals", READ),
 "g134": ("ANZCOR Guideline 13.4 – Airway Management and Mask Ventilation of the Newborn", "Australian and New Zealand Committee on Resuscitation", "current web version", "https://www.anzcor.org/home/neonatal-resuscitation/guideline-13-4-airway-management-and-mask-ventilation-of-the-newborn", READ),
 "g136": ("ANZCOR Guideline 13.6 – Chest Compressions during Resuscitation of the Newborn", "Australian and New Zealand Committee on Resuscitation", "approved April 2021", "https://www.anzcor.org/home/neonatal-resuscitation/guideline-13-6-chest-compressions-during-resuscitation-of-the-newborn", READ),
 "g137": ("ANZCOR Guideline 13.7 – Medication or Fluids for the Resuscitation of the Newborn", "Australian and New Zealand Committee on Resuscitation", "approved April 2021", "https://www.anzcor.org/home/neonatal-resuscitation/guideline-13-7-medication-or-fluids-for-the-resuscitation-of-the-newborn", READ),
 "nls": ("ANZCOR Newborn Life Support flowchart", "Australian and New Zealand Committee on Resuscitation", "official flowchart", "https://www.anzcor.org/home/algorithms-and-flowcharts/newborn-life-support", None),
 "flow": ("ANZCOR guidelines and flowcharts (home)", "Australian and New Zealand Committee on Resuscitation", "official flowcharts", "https://www.anzcor.org/", None),
 "acute": ("ASCIA Guidelines – Acute Management of Anaphylaxis", "Australasian Society of Clinical Immunology and Allergy", "updated 2026", "https://allergy.org.au/hp/anaphylaxis/acute-management-guidelines/", READ),
 "initial": ("ASCIA Initial Management of Anaphylaxis flowchart", "Australasian Society of Clinical Immunology and Allergy", "2026", "https://allergy.org.au/wp-content/uploads/ASCIA_HP_Initial_Anaphylaxis_Management_Flowchart_2026.pdf", READ),
 "refr": ("ASCIA Management of Refractory Anaphylaxis flowchart", "Australasian Society of Clinical Immunology and Allergy", "2026 version 2", "https://allergy.org.au/wp-content/uploads/ASCIA_HP_Refractory_Anaphylaxis_Management_Flowchart_2026_v2.pdf", READ),
 "doses": ("ASCIA Adrenaline (Epinephrine) Doses for Anaphylaxis", "Australasian Society of Clinical Immunology and Allergy", "2026", "https://allergy.org.au/wp-content/uploads/ASCIA_HP_Adrenaline_Doses_Anaphylaxis_2026.pdf", READ),
 "fa": ("ASCIA First Aid Plan for Anaphylaxis", "Australasian Society of Clinical Immunology and Allergy", "2027 plan, page updated December 2026", "https://allergy.org.au/hp/anaphylaxis/ascia-first-aid-plan-for-anaphylaxis/", READ),
 "plans": ("ASCIA Action Plans for Anaphylaxis – general information", "Australasian Society of Clinical Immunology and Allergy", "updated December 2026", "https://allergy.org.au/hp/anaphylaxis/ascia-action-plan-for-anaphylaxis", READ),
 "allplans": ("ASCIA action and treatment plans (all plans)", "Australasian Society of Clinical Immunology and Allergy", "official plan library", "https://allergy.org.au/hp/ascia-plans-action-and-treatment/", None),
 "fafa": ("Asthma first aid (web page)", "National Asthma Council Australia", "current web version", "https://www.nationalasthma.org.au/asthma-first-aid", READ),
 "fafa12": ("First aid for asthma chart, ages 12 and over", "National Asthma Council Australia", "chart copyright 2022", "https://www.nationalasthma.org.au/resources/first-aid-for-asthma-ages-12", READ),
 "fafau12": ("First aid for asthma chart, children under 12", "National Asthma Council Australia", "chart copyright 2022", "https://www.nationalasthma.org.au/resources/first-aid-for-asthma-children-under-12", READ),
 "mart": ("First aid for asthma using combination inhalers with formoterol", "National Asthma Council Australia", "2023 chart", "https://www.nationalasthma.org.au/resources/first-aid-for-asthma-using-combination-inhalers", READ),
 "aap": ("Asthma action plan (written plan form)", "National Asthma Council Australia", "2023 update, last reviewed 1 August 2023", "https://www.nationalasthma.org.au/resources/asthma-action-plans-by-national-asthma-council-australia", READ),
 "aaplib": ("Asthma action plan library", "National Asthma Council Australia", "official plan library", "https://www.nationalasthma.org.au/health-professionals/asthma-action-plan-library", None),
 "aah": ("Australian Asthma Handbook – acute asthma in primary care", "National Asthma Council Australia", "not read (page could not be opened)", "https://www.asthmahandbook.org.au/acute-asthma", None),
}
def a(k, text=None):
    t, org, ver, url, _ = SRC[k]
    return f'<a href="{html.escape(url)}" target="_blank" rel="noopener">{html.escape(text or t)}</a>'
def ul(items): return "<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"
def ol(items): return "<ol>" + "".join(f"<li>{i}</li>" for i in items) + "</ol>"
def table(head, rows):
    return ('<div class="ap-scroll"><table><thead><tr>' + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead><tbody>" +
            "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div>")
def official(*keys):
    return '<p class="ap-official"><b>Official version (open and print from the source):</b> ' + " · ".join(a(k) for k in keys) + "</p>"
B = lambda s: f"<strong>{s}</strong>"

STYLE = """<style>
.ap-scroll{overflow-x:auto}.ap-scroll table{border-collapse:collapse;width:100%;margin:8px 0 12px}
.ap-scroll th,.ap-scroll td{border:1px solid #cfdde4;padding:6px 8px;text-align:left;vertical-align:top}
.ap-scroll th{background:#eef5f8}
.ap-danger{border-left:5px solid #b3261e;background:#fdf1f0;padding:8px 12px;margin:10px 0;border-radius:6px}
.ap-official{border:1px solid #cfdde4;background:#f6fafc;padding:8px 12px;border-radius:6px}
.ap-status{border-left:5px solid #c2570c;background:#fff6ee;padding:8px 12px;border-radius:6px}
</style>"""

parts = [STYLE,
 "<h2>Resuscitation, Anaphylaxis and Asthma Action Plans</h2>",
 '<aside class="ap-status" data-testid="emergency-review-status" aria-label="Clinical review status"><b>Review status:</b> AI-drafted, unreviewed. Not clinician approved. '
 "Steps are summarised in our own words from the official Australian sources listed at the end; always act from the current official plan.</aside>",
 "<p>Three plans every practice should be able to carry out without looking anything up: " + B("cardiopulmonary resuscitation") + ", " + B("anaphylaxis") + " and " + B("acute asthma") +
 ". The official flowcharts and plans are copyright of their organisations, so they are linked rather than copied here.</p>",
 '<p><a href="#ap-cpr">1. Cardiopulmonary resuscitation</a> · <a href="#ap-anaphylaxis">2. Anaphylaxis</a> · <a href="#ap-asthma">3. Asthma</a> · <a href="#ap-sources">Sources</a></p>',

 '<h2 id="ap-cpr">1. Cardiopulmonary resuscitation (Australian and New Zealand Committee on Resuscitation)</h2>',
 "<h3>1.1 Basic life support – all ages (DRSABCD)</h3>",
 ol([B("Danger") + " – check for danger to yourself, bystanders and the person.",
     B("Response") + " – check for a response to talk and touch.",
     B("Send for help") + " – call " + B("000") + " and send for a defibrillator.",
     B("Airway") + " – open the airway.",
     B("Breathing") + " – check breathing. " + B("Unresponsive and not breathing normally = start resuscitation."),
     B("CPR") + " – " + B("30 chest compressions then 2 breaths (30:2)") + " for all ages, at about " + B("100 to 120 compressions per minute") + ". If unwilling or unable to give breaths, give continuous compressions.",
     B("Defibrillation") + " – attach an automated external defibrillator as soon as it arrives and follow its prompts."]),
 ul(["Press on the " + B("lower half of the breastbone") + " to about " + B("one third of the depth of the chest") + ": more than 5 cm in adults, about 5 cm in children and about 4 cm in infants.",
     "Infants under 1 year: " + B("two-thumb encircling technique") + ".",
     B("Keep interruptions to compressions as short as possible") + "; do not stop to re-check for a response or breathing."]),
 official("g8", "g6", "flow"),

 "<h3>1.2 Adult advanced life support</h3>",
 table(["", "Shockable rhythm (ventricular fibrillation or pulseless ventricular tachycardia)", "Non-shockable rhythm (pulseless electrical activity or asystole)"], [
   ["First action", B("Shock") + ", then resume compressions straight away", B("Continue resuscitation") + "; no shock"],
   ["Energy", "Biphasic default first shock " + B("200 joules") + "; monophasic at maximum (usually 360 joules)", "—"],
   ["Loop", B("2 minutes") + " of resuscitation (5 sets of 30:2) after each shock, then check the rhythm", B("2 minutes") + " of resuscitation, then check the rhythm"],
   ["Adrenaline", B("1 mg") + " intravenous or intraosseous " + B("after the 2nd shock") + ", then every second loop (about every 4 minutes)", B("1 mg") + " intravenous or intraosseous " + B("as soon as feasible") + ", then every second loop (about every 4 minutes)"],
   ["Antiarrhythmic", "Amiodarone " + B("300 mg") + " directly " + B("after the 3rd shock") + "; lidocaine (lignocaine) may be used as an alternative", "—"]]),
 "<p>Throughout: high-quality compressions, airway and oxygen, vascular access, and a search for reversible causes. Rhythm analysis happens during resuscitation; a 12-lead electrocardiogram is recorded after return of circulation.</p>",
 official("g112", "flow"),

 "<h3>1.3 Paediatric life support (infant and child)</h3>",
 ul(["Unresponsive with absent or gasping breathing: " + B("start resuscitation") + ". Feeling for a pulse is not reliable as the only test for cardiac arrest.",
     "If a bag and mask is immediately at hand give " + B("2 initial ventilations") + " before compressions; otherwise start compressions while it is fetched.",
     "Ratio: rescuers trained in paediatric advanced life support use " + B("15 compressions to 2 breaths (15:2)") + "; health professionals unfamiliar with the paediatric sequence use " + B("30:2") + ". Rate " + B("100 to 120 per minute") + ".",
     "Depth: at least one third of the chest – about " + B("4 cm in an infant") + ", " + B("5 cm in a child") + ", 5 to 6 cm in an adolescent.",
     "Shockable rhythm: " + B("4 joules per kilogram") + " for the first and later shocks (up to the adult dose), each followed by 2 minutes of resuscitation.",
     "Adrenaline: " + B("10 micrograms per kilogram") + " intravenous or intraosseous (" + B("maximum single dose 1 mg") + "); non-shockable rhythm as early as possible, shockable rhythm after the 2nd shock; repeat about every 4 minutes (every second loop).",
     "Shock-resistant rhythm: amiodarone " + B("5 mg per kilogram") + " (" + B("maximum 300 mg") + ") as a bolus; lidocaine (lignocaine) " + B("1 mg per kilogram") + " if amiodarone is not available."]),
 official("g121", "g122", "flow"),

 "<h3>1.4 Newborn resuscitation (at birth)</h3>",
 ul(["Dry, keep warm and stimulate while assessing breathing and heart rate.",
     "Heart rate " + B("below 100 per minute and not rising") + ", with apnoea or inadequate breathing: start " + B("positive pressure ventilation") + " at " + B("40 to 60 inflations per minute") + ". Suggested starting pressure 30 cm of water for term newborns, 20 to 25 cm of water for premature newborns.",
     "No chest rise or heart rate not rising above 100: " + B("improve the ventilation technique first") + " (mask seal, head and jaw position).",
     "Heart rate " + B("below 60 per minute despite 30 seconds of effective ventilation") + ": chest compressions with inflations at " + B("3:1") + " – 90 compressions per minute with a half-second pause after every third compression for an inflation.",
     "Adrenaline, intravenous: " + B("10 to 30 micrograms per kilogram") + " (0.1 to 0.3 mL per kilogram of 1:10,000 solution) as a quick push.",
     "Volume expansion when indicated: " + B("10 mL per kilogram") + " intravenously over several minutes; may be repeated after reviewing the response."]),
 official("g134", "g136", "g137", "nls"),

 '<h2 id="ap-anaphylaxis">2. Anaphylaxis (Australasian Society of Clinical Immunology and Allergy)</h2>',
 "<h3>2.1 Recognise</h3>",
 "<p>" + B("Any one") + " of these signs means anaphylaxis: " + B("difficult or noisy breathing") + ", " + B("swelling of the tongue") + ", " + B("swelling or tightness in the throat") + ", " + B("wheeze or persistent cough") + ", " +
 B("difficulty talking or hoarse voice") + ", " + B("persistent dizziness or collapse") + ", " + B("pale and floppy") + " (young children). Abdominal pain and vomiting count as anaphylaxis in insect allergy. "
 "Anaphylaxis can occur " + B("without skin signs") + " and without a milder reaction first.</p>",
 "<p>Mild to moderate allergic reaction: swelling of lips, face or eyes; hives or welts; tingling mouth; abdominal pain or vomiting. Stay with the person, call for help, locate the adrenaline device, and watch for the signs above.</p>",
 "<h3>2.2 Act – in this order</h3>",
 ol([B("Lay the person flat. Do not let them stand or walk.") + " Unconscious or pregnant: recovery position (left side in pregnancy). Breathing difficulty: allow sitting with legs outstretched. Hold young children flat, not upright.",
     B("Give adrenaline") + " into the outer mid-thigh (intramuscular), by device or by ampoule and syringe: " + B("0.01 mL per kilogram of 1:1,000, up to 0.5 mL per dose") + ". " + B("If in doubt, give adrenaline."),
     "Call an ambulance (" + B("000") + ") if not in hospital. Remove the trigger (stop an infusion, flick out a sting, freeze a tick and let it drop off).",
     B("Repeat adrenaline after 5 minutes") + " if there is no or an inadequate response.",
     "Supportive care: monitoring, oxygen, consider intravenous access and a fluid bolus of " + B("10 to 20 mL per kilogram") + " of sodium chloride 0.9%.",
     "Start resuscitation at any time if the person is unresponsive or not breathing normally.",
     B("No improvement after two doses of adrenaline") + " = refractory anaphylaxis: call for expert help and follow the refractory flowchart."]),
 '<div class="ap-danger"><b>Danger:</b> death can occur within minutes if the person stands or walks, even after adrenaline and even if they look recovered. Move them only by stretcher, trolley or wheelchair with legs outstretched. '
 "Always give adrenaline " + B("before") + " an asthma reliever when someone with asthma and a known allergy has sudden breathing difficulty.</div>",
 "<h3>2.3 Adrenaline dose by age and weight</h3>",
 table(["Approximate age", "Volume of adrenaline 1:1,000 ampoule (intramuscular)"], [
   ["Under 1 year (under 7.5 kg)", B("0.1 mL")], ["1 to 2 years", B("0.1 mL")], ["2 to 3 years (about 15 kg)", B("0.15 mL")], ["4 to 6 years (about 20 kg)", B("0.2 mL")],
   ["7 to 10 years (about 30 kg)", B("0.3 mL")], ["10 to 12 years (about 40 kg)", B("0.4 mL")], ["Over 12 years and adults (over 50 kg)", B("0.5 mL")]]),
 table(["Adrenaline device", "Dose", "Weight band on the official dose chart"], [
   ["EpiPen Jr, Jext Jnr (injector)", B("150 micrograms"), "7.5 to 20 kg (a 150 microgram device may be prescribed for an infant of 7.5 to 10 kg after a considered assessment)"],
   ["EpiPen, Jext (injector)", B("300 micrograms"), "20 kg and over"],
   ["Anapen 500 (injector)", B("500 micrograms"), "50 kg and over"],
   ["neffy 1 mg (nasal spray)", B("1 mg"), "15 to 30 kg, minimum age 4 years"],
   ["neffy 2 mg (nasal spray)", B("2 mg"), "30 kg and over"]]),
 "<p>Read the exact weight column on the official dose chart before drawing up a dose for a small child.</p>",
 "<h3>2.4 Refractory anaphylaxis (after two doses)</h3>",
 ul(["Keep giving adrenaline every " + B("5 minutes") + " until an infusion is running.",
     "Infusion in a non-tertiary or pre-hospital setting, with senior and retrieval advice: " + B("1 mL of 1:1,000 adrenaline in 1,000 mL sodium chloride 0.9%") + ", start at about " + B("5 mL per kilogram per hour") + " (about 0.1 microgram per kilogram per minute); without a pump, about 2 drops per second for an adult through a standard giving set. Titrate to response; continuous electrocardiogram, oximetry and frequent blood pressure.",
     "Emergency department protocol (infusion pump only): 1 mL of 1:1,000 in 100 mL sodium chloride 0.9% at " + B("0.5 mL per kilogram per hour") + ".",
     B("Intravenous boluses of adrenaline are not recommended") + " outside specialist settings and cardiac arrest.",
     "Upper airway obstruction or stridor: nebulised adrenaline " + B("5 mL of 1:1,000") + ". Persistent wheeze: salbutamol " + B("8 to 12 puffs of 100 micrograms") + " through a spacer or " + B("5 mg") + " nebulised, with ipratropium, and oxygen.",
     "Hypotension: fluid bolus " + B("10 to 20 mL per kilogram") + " of sodium chloride 0.9%.",
     "No infusion available: repeat intramuscular adrenaline, give oxygen and fluid, and arrange transfer."]),
 "<h3>2.5 Other medicines – adjuncts only, never instead of adrenaline</h3>",
 ul(["Corticosteroid: oral prednisolone or prednisone " + B("1 mg per kilogram (maximum 50 mg)") + " or intravenous hydrocortisone " + B("5 mg per kilogram (maximum 200 mg)") + "; benefit unproven.",
     "Antihistamines have " + B("no role") + " in treating breathing or circulation problems; a non-sedating antihistamine may ease skin symptoms after treatment. Avoid sedating oral antihistamines.",
     '<span class="cp-positive-finding">' + B("Do not use injectable promethazine") + "</span> – it can worsen hypotension and cause muscle necrosis."]),
 "<h3>2.6 After adrenaline</h3>",
 ul(["Observe for " + B("at least 4 hours after the last dose") + ". Overnight observation is strongly recommended after severe or refractory anaphylaxis, a past severe or biphasic reaction, severe asthma or arrhythmia, living alone or remote, or a late-evening presentation.",
     "No standing or walking until stable: usually at least 1 hour after one dose, 4 hours after more than one dose.",
     "Before discharge: " + B("prescribe an adrenaline device") + ", teach its use with a trainer, give a completed action plan, review asthma control.",
     B("Refer every person with anaphylaxis") + " to a clinical immunology and allergy specialist.",
     "Pregnancy: same adrenaline dose, left lateral position. Infants: more than two doses may cause hypertension and tachycardia that mimic ongoing anaphylaxis – check blood pressure."]),
 "<h3>2.7 The written plans</h3>",
 "<p>Action plans are medical documents completed and signed by the prescriber of the adrenaline device. They come as a general version (two pages, both must be printed) and device-specific single pages. They do not expire but are reviewed at each new device prescription (about every 12 to 18 months), with an updated photograph for a child. "
 "The First Aid Plan is for posters and for storage with general-use devices. Write antihistamines by generic name.</p>",
 official("initial", "refr", "doses", "fa", "plans", "allplans", "acute"),

 '<h2 id="ap-asthma">3. Asthma (National Asthma Council Australia)</h2>',
 "<h3>3.1 First aid for asthma – blue or grey reliever puffer (all ages)</h3>",
 ol([B("Sit the person upright.") + " Stay calm and reassure them. Do not leave them alone.",
     B("Give 4 separate puffs") + " of the blue or grey reliever through a spacer – 1 puff at a time, " + B("4 breaths") + " in and out of the spacer after each puff. Children: with a mask for younger children.",
     B("Wait 4 minutes.") + " Stay with the person and watch.",
     "Still cannot breathe normally: " + B("give 4 more puffs") + ". If still not breathing normally within a few minutes, " + B("call 000") + " and say it is an asthma emergency. " + B("Keep giving 4 puffs every 4 minutes") + " until the ambulance arrives."]),
 "<p>Salbutamol puffers named on the chart: Asmol, Ventolin, Zempreon. No spacer: a plastic drink bottle or rolled paper can be used. Breathing normally afterwards: arrange a medical check-up.</p>",
 '<div class="ap-danger"><b>Call 000 straight away if:</b> the person is drowsy; looks blue around the lips; has a breathing problem and allergies to foods, insect stings or medicines; the breathing problem is severe; the person is not getting better; or you are not sure what to do. '
 "Unconscious: start life support. Known severe allergy with sudden breathing problems: " + B("adrenaline first, then the reliever") + ".</div>",
 "<h3>3.2 First aid with a budesonide–formoterol or beclometasone–formoterol reliever</h3>",
 ul(["Use only if this is the person's usual reliever: Symbicort Turbuhaler, Symbicort Rapihaler, DuoResp Spiromax, BiResp Spiromax, Fostair.",
     "Give " + B("2 separate inhalations") + ", 1 at a time (" + B("4 puffs for Symbicort Rapihaler") + ", through a spacer). Wait " + B("4 minutes") + ".",
     "Not breathing normally: give 2 more inhalations (4 for Symbicort Rapihaler) and repeat every 4 minutes; call 000 if the person still cannot breathe normally. Do not wait 4 minutes if symptoms are severe.",
     "Age limits printed on the chart: Symbicort 12 years and over; DuoResp Spiromax, BiResp Spiromax and Fostair 18 years and over."]),
 "<h3>3.3 The written asthma action plan</h3>",
 table(["Section of the plan", "How the person recognises it", "What the plan tells them to do"], [
   [B("When well"), "Asthma under control, almost no symptoms", "Usual preventer and reliever; always carry the reliever"],
   [B("When not well"), "Needing more reliever than usual, more symptoms, waking with asthma, asthma interfering with usual activities", "Doses written by the doctor; contact the doctor"],
   [B("If symptoms worsen"), "Severe flare-up: needing reliever again " + B("within 3 hours") + ", increasing difficulty breathing, waking often at night", "Doses written by the doctor, including prednisolone if prescribed; " + B("contact the doctor today")],
   ['<span class="cp-positive-finding">' + B("Danger signs") + "</span>", "Severe breathing problems, symptoms worsening very quickly, reliever has little or no effect", B("Dial 000") + ", say it is an asthma emergency, keep taking the reliever as often as needed"]]),
 "<p>The plan is written with the person or carer and matched to age, language and culture. Peak flow targets are optional and are not recommended for children under 12 years. Review it at every asthma check-up.</p>",
 '<p><a href="/gp-aids#asthma-tools">Open the asthma action plan and inhaler posters in GP Aids</a> · <a href="/emergency/EMG-009">Severe asthma – adult</a> · <a href="/emergency/EMG-010">Severe asthma – child</a></p>',
 "<p>Clinic treatment doses for acute asthma are in the Australian Asthma Handbook, which could not be opened for this page (" + B("not read") + "); use the link and the two emergency sheets above.</p>",
 official("fafa12", "fafau12", "mart", "fafa", "aap", "aaplib", "aah"),

 '<h2 id="ap-sources">Sources</h2>',
 table(["Source", "Organisation", "Version", "Read"], [[a(k), html.escape(v[1]), html.escape(v[2]), v[4] or "Not read – link only"] for k, v in SRC.items()]),
 '<p class="refs">Summarised in our own words. Official flowcharts and plans are copyright of the Australian and New Zealand Committee on Resuscitation, the Australasian Society of Clinical Immunology and Allergy and the National Asthma Council Australia and are linked, not reproduced. Device trade names appear because they are device-form products.</p>',
]
OUT.write_text("\n".join(parts) + "\n")
print(OUT, len(OUT.read_text().split()), "words;", sum(1 for v in SRC.values() if v[4]), "sources read,", sum(1 for v in SRC.values() if not v[4]), "link only")
