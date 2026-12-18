// Append-only study drills from the owner's paired-problem lists in the existing CCFP guide.
// These are study exercises, not official CFPC cases, calibrated scores or clinical management keys.
import {readFileSync,writeFileSync} from "node:fs";
const file="public/chat-guides/exam-guide-ccfp.html";
const begin="<!--CCFP-PAIRED-PRACTICE-->",end="<!--/CCFP-PAIRED-PRACTICE-->";
const pairs=[
 ["Type 2 diabetes","Depression and medication unaffordability"],
 ["Chronic back pain","Opioid dependence"],
 ["Menopausal symptoms","Caregiver burnout"],
 ["Erectile dysfunction","Depression and marital problems"],
 ["Child with behavioural problems","Parental separation"],
 ["Adolescent acne","Bullying and low self-esteem"],
 ["Insomnia","Alcohol dependence"],
 ["Infertility","Anxiety and relationship difficulties"],
 ["COPD","Housing insecurity"],
 ["Dementia","Caregiver exhaustion"],
 ["Recurrent falls","Elder abuse"],
 ["Unplanned pregnancy","Intimate partner violence"],
];
export const practiceCount=pairs.length;
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
let source=readFileSync(file,"utf8");
for(const [a,b] of pairs)if(!source.includes(escape(a))||!source.includes(escape(b)))throw new Error(`Pair not present in source guide: ${a} / ${b}`);
const base=source.includes(begin)?source.slice(0,source.indexOf(begin))+source.slice(source.indexOf(end)+end.length):source;
const drills=pairs.map(([medical,context],i)=>`<details class="ccfp-drill"><summary>Practice ${i+1}: ${escape(medical)} and ${escape(context)}</summary><p><b>Purpose:</b> use the two existing study topics as a paired consultation exercise. Agree a realistic case with a practice partner; these outlines do not supply a patient record or verified clinical management key.</p><h3>Three progressive consultation prompts</h3><ol><li>Explore the patient's reason for attending about ${escape(medical)}. What do they think is happening, how do they feel, how does it affect function and what do they expect?</li><li>When ${escape(context)} emerges, clarify the relationship between the two concerns. Explore the patient's priorities, supports, practical barriers and any immediate safety concerns.</li><li>Explain how you would agree a feasible plan addressing both concerns, check understanding and establish follow-up. Justify the clinical parts using current Canadian guidance.</li></ol><div><h3>Practice-partner feedback and written drill</h3><h3>Discussion feedback — not an official scoring rubric</h3><ul><li>Both concerns explored, without forcing a hidden agenda.</li><li>Feelings, ideas, function and expectations addressed for each concern.</li><li>The effect of family, social and practical context explored respectfully.</li><li>A shared priority and realistic next steps agreed.</li><li>Safety, uncertainty, follow-up ownership and understanding checked.</li></ul><h3>Bounded written-response practice</h3><p>This is key-feature study practice, not a CFPC SAMP item or a validated marking key.</p><ol><li>List THREE additional pieces of information you need before deciding on a plan.</li><li>List TWO immediate priorities, explaining why each is relevant to the case your partner supplied.</li><li>List TWO follow-up or safety-net arrangements, identifying who takes responsibility.</li></ol><p><b>Self-review:</b> keep to the requested answer count; ensure each response is case-specific, distinguish urgent from routine actions and check prescribing, screening and legal decisions against current Canadian sources. Do not transplant Australian rules.</p></div></details>`).join("\n");
const block=`${begin}<section id="ccfp-paired-practice"><style>.ccfp-drill{border:1px solid #94a3b8;border-radius:6px;margin:10px 0;padding:10px}.ccfp-drill summary{color:#166534;font-weight:bold;cursor:pointer}.ccfp-drill h3{color:#1e3a8a}.ccfp-drill li{margin:6px 0}</style><h2>12 paired-problem CCFP study drills</h2><p>Additional practice built from the paired-problem topics already supplied in this guide. Original GP Atlas exercises, not official CFPC questions, complete simulated office oral stations or scored SAMP cases. No new clinical doses, results or Canadian legal rules are supplied.</p>${drills}</section>${end}`;
const updated=base+block;
if(!updated.startsWith(base))throw new Error("Original guide changed");
writeFileSync(file,updated);
console.log(`Added ${practiceCount} paired-problem study drills; original guide retained.`);
