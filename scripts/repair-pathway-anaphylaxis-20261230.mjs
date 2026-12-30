// Guarded, source-linked corrections; dry run unless --write. No content generation.
import fs from 'node:fs';
const patches = {
  "adult-anaphylaxis-emergency-management": [
    [
      "give <strong>adrenaline 0.5 mg IM</strong> (0.5 mL of 1 mg/mL, 1:1,000)",
      "give <strong>adrenaline 0.01 mg/kg IM, maximum 0.5 mg</strong> (0.01 mL/kg of 1 mg/mL, 1:1,000; maximum 0.5 mL)"
    ],
    [
      "treat as refractory anaphylaxis, urgently obtain expert help and prepare for a monitored IV adrenaline infusion under local protocol.",
      "treat as refractory anaphylaxis, urgently obtain expert help and arrange a monitored IV adrenaline infusion under local protocol. Keep repeating IM adrenaline at 5-minute intervals for persistent compromise until the infusion is established."
    ],
    [
      "approximately <strong>20 mL/kg</strong>",
      "<strong>10–20 mL/kg</strong>"
    ],
    [
      "Consider overnight admission for higher-risk or refractory reactions.",
      "Overnight observation is strongly recommended for severe or refractory reactions, repeated adrenaline or fluid resuscitation, a history of severe or biphasic reactions, significant comorbidity (including severe asthma), limited access to care, or late-evening presentation."
    ],
    [
      "Adult: <strong>0.5 mg</strong> = 0.5 mL of <strong>1 mg/mL (1:1,000)</strong>, mid-outer thigh; repeat every <strong>5 minutes</strong> if needed. Child: <strong>0.01 mg/kg</strong> of the same solution, maximum 0.5 mg per dose. Pregnancy: same adult dose and timing.",
      "Adult, child and pregnancy: <strong>0.01 mg/kg IM</strong> (0.01 mL/kg of <strong>1 mg/mL, 1:1,000</strong>), maximum 0.5 mg (0.5 mL) per dose; mid-outer thigh. Repeat every <strong>5 minutes</strong> for persistent symptoms. Do not withhold adrenaline in pregnancy."
    ],
    [
      "reserve for appropriately trained clinicians or cardiac arrest protocols.",
      "not recommended in routine anaphylaxis care; reserve for cardiac arrest protocols or specialist-directed peri-arrest use."
    ],
    [
      "adult 4–12 puffs via spacer",
      "adult 8–12 puffs of 100 micrograms via spacer"
    ],
    [
      "  <li>Australian Resuscitation Council. <em>Guideline 11.5: Medications in Adult Cardiac Arrest.</em></li>",
      "  <li>Australian Resuscitation Council. <em>Guideline 11.5: Medications in Adult Cardiac Arrest.</em></li>\n  <li>ASCIA. <a href=\"https://allergy.org.au/wp-content/uploads/ASCIA_HP_Initial_Anaphylaxis_Management_Flowchart_2026.pdf\">Initial management of anaphylaxis flowchart (2026)</a>; <a href=\"https://allergy.org.au/wp-content/uploads/ASCIA_HP_Refractory_Anaphylaxis_Management_Flowchart_2026_v2.pdf\">refractory anaphylaxis flowchart (2026 v2)</a>. Targeted comparison, 30 December 2026; not clinician approved.</li>"
    ]
  ],
  "anaphylaxis-in-children-ascia-guidelines": [
    [
      "give a 20 mL/kg isotonic crystalloid bolus for shock and reassess.",
      "give a 10–20 mL/kg bolus of sodium chloride 0.9% IV (or IO when IV access is unsuccessful and scope permits) for shock, reassessing response."
    ],
    [
      "seek urgent specialist and ambulance support for an IV adrenaline infusion by trained clinicians.",
      "seek urgent specialist and ambulance support for an IV adrenaline infusion by trained clinicians. Continue IM adrenaline every 5 minutes for persistent compromise until the infusion is established."
    ],
    [
      "Consider longer or overnight observation for severe or refractory symptoms, repeated adrenaline, poorly controlled asthma, late presentation or difficult access to care.",
      "Overnight observation is strongly recommended after severe or refractory symptoms, repeat adrenaline or fluid resuscitation, previous severe or biphasic reactions, major comorbidity such as severe asthma, late-evening presentation or difficult access to care."
    ],
    [
      "In pregnancy, the usual adult IM dose is <strong>0.5 mg</strong>;",
      "In pregnancy use the same weight-based IM dose, up to <strong>0.5 mg</strong>;"
    ],
    [
      "  <li><a href=\"https://www.pbs.gov.au/\">Pharmaceutical Benefits Scheme: current adrenaline autoinjector listings</a>.</li>",
      "  <li><a href=\"https://www.pbs.gov.au/\">Pharmaceutical Benefits Scheme: current adrenaline autoinjector listings</a>.</li>\n  <li>ASCIA. <a href=\"https://allergy.org.au/wp-content/uploads/ASCIA_HP_Initial_Anaphylaxis_Management_Flowchart_2026.pdf\">Initial management of anaphylaxis flowchart (2026)</a>; <a href=\"https://allergy.org.au/wp-content/uploads/ASCIA_HP_Refractory_Anaphylaxis_Management_Flowchart_2026_v2.pdf\">refractory anaphylaxis flowchart (2026 v2)</a>. Targeted comparison, 30 December 2026; not clinician approved.</li>"
    ]
  ]
};
const pending = [];
for (const [slug, edits] of Object.entries(patches)) {
  const path = 'public/pathways/' + slug + '.html';
  let html = fs.readFileSync(path, 'utf8');
  const original = html;
  for (const [before, after] of edits) {
    if (html.includes(after)) continue;
    if (html.split(before).length !== 2) throw new Error(path + ': expected unique wording missing; stop without writing');
    html = html.replace(before, after);
  }
  if (html !== original) pending.push({path, html});
}
if (process.argv.includes('--write')) for (const {path, html} of pending) fs.writeFileSync(path, html);
console.log(pending.length + ' pathways requiring guarded update');
if (process.argv.includes('--check') && pending.length) process.exitCode = 1;
