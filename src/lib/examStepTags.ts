// Adds a coloured step tag before examination step headings (<em>/<strong> at the start of a list item).
// Words are never changed; idempotent.
const STEPS: [RegExp, string, string][] = [
  [/red flag|danger|warning|pitfall|trap/i, "ALERT", "step-alert"],
  [/^(prepar|introduc|wiper|consent|hand hygiene|position)/i, "PREP", "step-prep"],
  [/inspect|observ|look|general appearance|stigmata|gait/i, "LOOK", "step-look"],
  [/palpat|feel|percuss|tender/i, "FEEL", "step-feel"],
  [/^move|range of motion|movement|flexion|extension|rotation|power|tone/i, "MOVE", "step-move"],
  [/auscult|listen|bruit|breath sounds|heart sounds/i, "LISTEN", "step-listen"],
  [/special test|provocat|sign$|test$/i, "TEST", "step-test"],
  [/complete (my|the) exam|to complete|further|bedside|urinalysis/i, "COMPLETE", "step-complete"],
];
export function tagExamSteps(html: string): string {
  if (html.includes('class="step-tag')) return html;
  return html.replace(/<li><(em|strong)>([^<]{2,80})<\/\1>/g, (m, tag: string, text: string) => {
    const hit = STEPS.find(([re]) => re.test(text.trim()));
    return hit ? `<li><span class="step-tag ${hit[2]}">${hit[1]}</span> <${tag}>${text}</${tag}>` : m;
  });
}
