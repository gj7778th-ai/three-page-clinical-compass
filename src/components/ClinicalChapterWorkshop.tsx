import { useState } from "react";

const table = "w-full border-collapse text-sm leading-relaxed [&_th]:border [&_td]:border [&_td]:p-2 [&_th]:p-2 [&_th]:bg-muted [&_th]:text-left [&_td]:align-top";
const panel = "min-w-0 rounded-lg border bg-card p-4";
const scroll = "overflow-x-auto";
function RiskWorkshop() {
  const [baseline, setBaseline] = useState(20);
  const [rr, setRr] = useState(0.75);
  const [pre, setPre] = useState(10);
  const [sens,setSens] = useState(90);
  const [spec,setSpec] = useState(80);
  const treated = baseline * rr, reduction = baseline-treated;
  const nnt = Math.abs(reduction) < 1e-10 ? null : Math.ceil(100/Math.abs(reduction)-1e-10);
  const lrPlus = (sens/100)/(1-spec/100), lrMinus=(1-sens/100)/(spec/100);
  const tp=10*pre*sens/100,fn=10*pre-tp,tn=(1000-10*pre)*spec/100,fp=1000-10*pre-tn;
  const pct=(x:number)=>x.toFixed(1)+"%";
  const num=(x:number)=>Number(x.toFixed(1)).toString();
  const ppos=tp+fp>0?100*tp/(tp+fp):null, pneg=tn+fn>0?100*fn/(tn+fn):null;
  return <section className="mb-4 rounded-xl border bg-card p-4 sm:p-6 space-y-4" aria-labelledby="stats-workshop">
    <h2 id="stats-workshop" className="font-display text-xl font-bold text-primary">Clinical statistics workshop</h2><p>Original interactive teaching examples: these hypothetical values are not estimates for a particular treatment, patient or disease. The full chapter below is preserved.</p>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={panel}><h3 className="font-bold text-primary mb-2">1. Absolute versus relative treatment effect</h3>
        <label className="block mb-2">Baseline event risk: {pct(baseline)}<input className="block w-full" type="range" min={1} max={80} value={baseline} onChange={e=>setBaseline(Number(e.target.value))}/></label>
        <label className="block mb-3">Risk ratio: {rr.toFixed(2)}<input className="block w-full" type="range" min={0.25} max={1.5} step={0.05} value={rr} onChange={e=>setRr(Number(e.target.value))}/></label>
        <div className="space-y-2" role="img" aria-label={`Baseline risk ${pct(baseline)}, intervention risk ${pct(treated)}`}>
          <div>Control: {pct(baseline)}<div className="h-4 rounded bg-muted"><div className="h-full rounded bg-slate-500" style={{width:baseline+"%"}}/></div></div>
          <div>Intervention: {pct(treated)}<div className="h-4 rounded bg-muted"><div className="h-full rounded bg-primary" style={{width:Math.min(100,treated)+"%"}}/></div></div>
        </div>
        {treated>100?<p className="mt-3 font-semibold">This baseline risk and RR combination implies an impossible probability. Select a different combination.</p>:<div className="mt-3 grid grid-cols-2 gap-3"><div><p className="text-sm">Absolute risk {reduction>=0?"reduction":"increase"}</p><p className="text-xl font-bold">{pct(Math.abs(reduction))} <span className="text-sm">points</span></p></div><div><p className="text-sm">{reduction>=0?"NNTB":"NNTH"}</p><p className="text-xl font-bold">{nnt===null?"No difference":nnt}</p></div></div>}
        <p className="mt-2 text-sm">Compare the same outcome and time horizon. A 25% relative reduction changes 20% to 15% (NNTB 20) but 4% to 3% (NNTB 100).</p>
      </div>
      <div className={panel}><h3 className="font-bold text-primary mb-2">2. Diagnostic probability and a 1,000-person cohort</h3>
        {([["Pre-test probability",pre,setPre],["Sensitivity",sens,setSens],["Specificity",spec,setSpec]] as const).map(([label,value,set])=><label key={label} className="block mb-2">{label}: {value}%<input className="block w-full" type="range" min={1} max={99} value={value} onChange={e=>set(Number(e.target.value))}/></label>)}
        <div className={scroll}><table className={table}><thead><tr><th>Test</th><th>Disease</th><th>No disease</th></tr></thead><tbody><tr><th>Positive</th><td>{num(tp)} TP</td><td>{num(fp)} FP</td></tr><tr><th>Negative</th><td>{num(fn)} FN</td><td>{num(tn)} TN</td></tr></tbody></table></div>
        <div className="mt-3 grid grid-cols-2 gap-3"><div><p className="text-sm">Disease after positive</p><p className="text-xl font-bold">{ppos===null?"Undefined":pct(ppos)}</p></div><div><p className="text-sm">Disease after negative</p><p className="text-xl font-bold">{pneg===null?"Undefined":pct(pneg)}</p></div></div>
        <div className="mt-3 grid grid-cols-2 gap-3 border-t pt-3"><div><p className="text-sm">LR+</p><p className="text-xl font-bold">{lrPlus.toFixed(2)}</p></div><div><p className="text-sm">LR−</p><p className="text-xl font-bold">{lrMinus.toFixed(2)}</p></div><div><p className="text-sm">Positive predictive value</p><p className="font-semibold">{ppos===null?"Undefined":pct(ppos)}</p></div><div><p className="text-sm">Negative predictive value</p><p className="font-semibold">{pneg===null?"Undefined":pct(100-pneg)}</p></div></div>
        <p className="text-sm mt-2">Expected counts may be fractional. Post-test odds = pre-test odds × likelihood ratio. A negative test can leave an unacceptable residual risk; apply clinical thresholds and safety-netting.</p>
      </div>
    </div>
    <h3 className="font-bold text-primary">3. Critical appraisal and exam traps</h3><div className={scroll}><table className={table}><thead><tr><th>Result</th><th>Interpretation</th><th>Avoid</th></tr></thead><tbody>{[
      ["RR 0.80; 95% CI 0.62–1.03","Compatible with benefit and a small relative risk increase under model assumptions.","Calling non-significance proof of no effect."],
      ["OR 2; baseline risk 40%","Corresponding risk is 57.1% under the assumed odds model; RR about 1.43.","Interpreting OR as RR for common outcomes."],
      ["HR 0.70","Relative instantaneous hazard under model assumptions.","Calling this a 30-percentage-point absolute risk reduction."],
      ["AUC 0.82","Discrimination across thresholds; examine calibration and external validation separately.","Equating AUC with 82% classification accuracy."],
      ["Subgroup result","Check interaction, prespecification, precision and multiplicity.","Comparing significance in two subgroups instead of testing interaction."],
      ["Non-inferiority trial","Compare the confidence interval to the prespecified, defensible margin.","Treating absence of superiority as non-inferiority."]
    ].map(row=><tr key={row[0]}>{row.map(cell=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
    <h3 className="font-bold text-primary">4. Worked recall questions</h3>{[
      ["8% to 6% over three years: RR, ARR and NNTB?","RR 0.75; ARR 2 percentage points; NNTB 50 over three years."],
      ["Pre-test probability 20%; LR− 0.2: residual probability?","Odds 0.25 × 0.2 = 0.05; probability 0.05/1.05 = 4.76%."],
      ["Adverse events increase from 10 to 30 per 1,000. NNTH?","Absolute increase 2%; NNTH 50 for the stated time horizon. Consider severity and reversibility alongside benefit."],
      ["Sensitivity 90%, specificity 80%, prevalence 10%. What are PPV and NPV?","In 1,000 people: TP 90, FP 180, FN 10, TN 720. PPV = 90/270 = 33.3%; NPV = 720/730 = 98.6%. Residual disease probability after a negative result = 1.4%."],
      ["A trial reports RR 0.80 with a 95% CI of 0.70–0.92. At a comparator event risk of 10%, what is the approximate absolute effect?","Assuming the RR applies, intervention risk 8%, ARR 2 percentage points, NNTB 50. CI endpoints imply approximately 7–9.2% intervention risk, or 0.8–3 percentage points absolute benefit. This illustration does not include uncertainty in baseline risk."]
    ].map(([q,a])=><details key={q} className="rounded border p-3"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2">{a}</p></details>)}
    <p className="text-sm">Sources: <a className="underline" href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06">Cochrane Handbook: effect measures</a>; <a className="underline" href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15">interpreting results</a>; <a className="underline" href="https://www.cebm.ox.ac.uk/resources/ebm-tools/likelihood-ratios">Oxford CEBM: likelihood ratios</a>.</p>
  </section>;
}
function GeneticsWorkshop(){
  const [mode,setMode]=useState<"AD"|"AR">("AR");
  const g1=["A","a"],g2=mode==="AD"?["a","a"]:["A","a"];
  return <section className="mb-4 rounded-xl border bg-card p-4 sm:p-6 space-y-4" aria-labelledby="gen-workshop">
    <h2 id="gen-workshop" className="font-display text-xl font-bold text-primary">Clinical genetics workshop — pedigree to decision</h2><p>Illustrative counselling examples. Actual family risks depend on confirmed variants, penetrance, phenotype and test limitations.</p>
    <div className="grid gap-4 lg:grid-cols-2"><div className={panel}><h3 className="font-bold text-primary mb-2">1. Mendelian inheritance</h3>
      <label className="block mb-3">Inheritance model <select className="ml-2 rounded border bg-background p-1" value={mode} onChange={e=>setMode(e.target.value==="AD"?"AD":"AR")}><option value="AR">Autosomal recessive (Aa × Aa)</option><option value="AD">Autosomal dominant (Aa × aa)</option></select></label>
      <table className={table}><thead><tr><th>Gametes</th>{g1.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{g2.map((x,i)=><tr key={i}><th>{x}</th>{g1.map((y,k)=>{const label=[x,y].sort().join("");return <td key={k} className={mode==="AD"&&label==="Aa"||mode==="AR"&&label==="aa"?"font-bold text-primary":""}>{label}</td>})}</tr>)}</tbody></table>
      <p className="mt-3">{mode==="AR"?"25% affected genotype (aa), 50% carrier, 25% neither variant, per pregnancy for this fully penetrant model.":"50% chance of inheriting the familial A variant per pregnancy; expression may vary."}</p>
      <p className="mt-2 text-sm">Each pregnancy is a new event under the model. Inheritance of a variant does not invariably predict severity or clinical disease.</p></div>
      <div className={panel}><h3 className="font-bold text-primary mb-2">2. Three-generation pedigree</h3><svg viewBox="0 0 400 225" className="w-full max-w-lg" role="img" aria-label="Affected grandfather and unaffected grandmother have an affected daughter, who has an affected son and unaffected daughter with an unaffected partner.">
      <g fill="none" stroke="currentColor" strokeWidth="2"><path d="M140 35H220 M180 35V91 M194 105H256 M225 105V156 M185 156H265 M185 156V176 M265 156V176"/><rect x="112" y="21" width="28" height="28" fill="#17806b"/><circle cx="234" cy="35" r="14"/><circle cx="180" cy="105" r="14" fill="#17806b"/><rect x="256" y="91" width="28" height="28"/><rect x="171" y="176" width="28" height="28" fill="#17806b"/><circle cx="265" cy="190" r="14"/></g><g fontSize="12" fill="currentColor"><text x="14" y="39">Generation I</text><text x="14" y="109">Generation II</text><text x="14" y="194">Generation III</text><text x="115" y="220">Filled = affected; open = unaffected</text></g></svg><p className="text-sm mt-2">Record diagnoses, ages, age at onset/death, relationships and confirmed results; consider both sides of the family. Vertical transmission suggests, but does not prove, dominant inheritance.</p></div></div>
    <div className={panel}><h3 className="font-bold text-primary mb-2">X-linked inheritance: illustrative carrier mother and unaffected father</h3><p className="mb-3 text-sm">X* denotes the familial variant. This is an idealised X-linked recessive example; actual expression in heterozygous XX people varies.</p><div className={scroll}><table className={table}><thead><tr><th>Egg / sperm</th><th>X</th><th>Y</th></tr></thead><tbody><tr><th>X</th><td>XX: no familial variant</td><td>XY: no familial variant</td></tr><tr><th>X*</th><td>X*X: heterozygous; expression can vary</td><td>X*Y: hemizygous; typically affected for this model</td></tr></tbody></table></div><p className="mt-3">Conditional on sex chromosome complement, 50% of XX children and 50% of XY children inherit the variant. In the alternative model of an affected XY father and an XX mother without the variant, all daughters inherit his variant and sons do not. Confirm the condition and parental variants before counselling.</p><p className="mt-2 text-sm"><a className="underline" href="https://www.genetics.edu.au/understanding-genetics/genetic-inheritance/x-linked-inheritance">Centre for Genetics Education: X-linked inheritance</a>.</p></div>
    <h3 className="font-bold text-primary">3. Interpretation pitfalls</h3><div className={scroll}><table className={table}><thead><tr><th>Finding</th><th>Clinical interpretation</th></tr></thead><tbody>{[
      ["Unaffected sibling of affected child; both parents confirmed carriers","2/3 carrier probability under a fully penetrant recessive model, conditional on being unaffected."],
      ["X-linked disorder","Use specific parental genotypes, chromosome inheritance and condition-specific expression; heterozygous individuals may have symptoms."],
      ["Mitochondrial disorder","mtDNA inheritance is maternal with variable heteroplasmy; nuclear-gene disorders can follow other patterns."],
      ["De novo variant","Recurrence may be low, not necessarily zero, because of germline mosaicism."],
      ["VUS","Uncertain significance is not a confirmed pathogenic result; do not use alone for irreversible management or predictive cascade testing."],
      ["Uninformative negative","Consider test coverage and family history; a negative test need not restore population-level risk."]
    ].map(row=><tr key={row[0]}>{row.map(cell=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
    <h3 className="font-bold text-primary">4. Six practical GP consultations</h3><div className={scroll}><table className={table}><thead><tr><th>Case</th><th>Assess</th><th>Next decision</th></tr></thead><tbody>{[
      ["Familial hypercholesterolaemia","Untreated LDL-C, premature cardiovascular disease, clinical criteria and known variant.","Refer to lipid/cardiology service as indicated; organise appropriate family screening."],
      ["Early breast cancer in sister","Cancer type, age, both sides of family and confirmed familial results.","Assess familial cancer referral criteria; test an affected relative first if feasible."],
      ["Child with cystic fibrosis","Confirm report and parental carrier status; family planning goals.","Coordinate CF/genetics teams; explain recurrence under confirmed genotype model."],
      ["Parent with ADPKD","Family diagnosis, age, blood pressure, renal history and implications of screening.","Individualise imaging or predictive testing with renal/genetics services."],
      ["Developmental delay and congenital anomalies","Development, growth, clinical phenotype, pregnancy and three-generation history.","Paediatric/genetics assessment; normal microarray does not rule out all monogenic causes."],
      ["Preconception thalassaemia concern","FBC, iron status, haemoglobin studies and partner results when appropriate.","Clarify alpha/beta-thalassaemia and reproductive risks; refer if both may carry relevant variants."]
    ].map(row=><tr key={row[0]}>{row.map(cell=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
    <h3 className="font-bold text-primary">5. Pre-test and post-test checklist</h3><ol className="list-decimal pl-6 space-y-1"><li>Clarify the clinical question and possible effect on care.</li><li>Obtain a three-generation family history and confirm familial reports with permission.</li><li>Discuss test limitations, incidental/uncertain findings, privacy, family implications and reproductive choices.</li><li>Choose the appropriate test or specialist pathway; verify laboratory and current MBS requirements.</li><li>Record consent, result ownership and a follow-up appointment; use laboratory advice and specialist input.</li></ol>
    <p className="text-sm">Sources: <a className="underline" href="https://www.genetics.edu.au/understanding-genetics/genetic-inheritance/autosomal-dominant-inheritance">Centre for Genetics Education: dominant inheritance</a>; <a className="underline" href="https://www.genetics.edu.au/publications-and-resources/facts-sheets/fact-sheet-7-autosomal-recessive-inheritance">recessive inheritance</a>; <a className="underline" href="https://www.genetics.edu.au/testing/test-results/genomic-testing-results-variant-of-uncertain-significance">VUS results</a>; <a className="underline" href="https://www.racgp.org.au/clinical-resources/clinical-guidelines/key-racgp-guidelines/view-all-racgp-guidelines/genomics-in-general-practice">RACGP Genomics in general practice</a>. Review current clinical criteria before use.</p>
  </section>;
}
export function ClinicalChapterWorkshop({slug}:{slug:string}) {
  if(slug==="medical-statistics")return <RiskWorkshop/>;
  if(["genetics-gp-chapter","genetics-master","genetics-master-01"].includes(slug))return <GeneticsWorkshop/>;
  return null;
}
