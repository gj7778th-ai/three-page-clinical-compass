"""Deterministic builder for the single master Medical Statistics & EBM chapter.
Uses the owner-authored 66-section source, question book, answer key and six original diagrams.
No duplicate introductory chapter, duplicate cards or repeated case-study appendices are added."""
import pathlib, re, markdown
G = pathlib.Path("public/chat-guides/medical-statistics.html")
s = G.read_text()
FULL = '<!--owner-full-chapter-->'
head = s.split(FULL, 1)[0]
md = lambda f: markdown.markdown(pathlib.Path("scripts/ebm", f).read_text(), extensions=["tables"])
ch = md("01_Chapter.md").replace("<h1>", "<h2>").replace("</h1>", "</h2>")
qb = md("02_Question_Book.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
an = md("03_Answers_and_Explanations.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
atlas = pathlib.Path("public/tools/ebm-atlas.html").read_text()
n = 0
for m in re.finditer(r'<h2>([^<]+)</h2>\s*(<svg class="diagram".*?</svg>)', atlas, re.S):
    h = f'<h2>{m.group(1)}</h2>'
    assert h in ch, f"chart heading not found in chapter: {m.group(1)}"
    ch = ch.replace(h, h + f'<figure class="ebm-chart">{m.group(2)}</figure>', 1)
    n += 1
assert n == 6, f"expected 6 owner charts, found {n}"
style = ('<style>.ebm-chart{margin:10px 0 14px;padding:10px;border:1px solid #cfdde4;border-radius:10px;background:#fff;max-width:640px}'
         '.ebm-chart svg{width:100%;height:auto;display:block}.ebm-glossary{border-collapse:collapse;width:100%;font-size:.94em}'
         '.ebm-glossary th,.ebm-glossary td{border:1px solid #9bb7bf;padding:.5em .65em;text-align:left;vertical-align:top}'
         '.ebm-glossary th{background:#e3f0f3}.ebm-formula{font-weight:700;background:#eef6f8;padding:.35em .55em;border-left:4px solid #267b8f}</style>')
rows = [
("Evidence-based medicine (EBM)","Integration of the best available research evidence with clinical expertise and the patient's values, preferences and circumstances.","EBM is not simply following a guideline; it is applying evidence to the individual patient."),
("Biostatistics","Application of statistical methods to biological, medical and health data.","Used to describe samples, estimate effects and quantify uncertainty."),
("Population","The complete group to which a research question refers.","All adults with type 2 diabetes in Australia."),
("Sample","The subset of the population actually observed.","The 1,200 participants recruited to a trial."),
("Parameter","A numerical characteristic of a population.","The true population mean systolic blood pressure."),
("Statistic","A numerical summary calculated from a sample.","The sample mean systolic blood pressure."),
("Variable","A characteristic that can take different values.","Age, blood pressure, smoking status."),
("Categorical data","Values assigned to groups; may be nominal or ordinal.","Blood group is nominal; disease stage is ordinal."),
("Continuous data","A measurement that can take any value within a range.","Weight, height, serum creatinine."),
("Discrete data","Countable values, usually whole numbers.","Number of admissions."),
("Mean","Arithmetic average: sum of observations divided by the number of observations.","Sensitive to extreme values; often used for approximately symmetric data."),
("Median","Middle value after observations are ordered.","More robust than the mean for skewed data."),
("Mode","Most frequently occurring value or category.","Useful for the most common blood group or response."),
("Range","Maximum minus minimum.","Quick but highly sensitive to outliers."),
("Interquartile range (IQR)","Third quartile minus first quartile; the middle 50% of observations.","Often reported with the median for skewed data."),
("Variance","Average squared deviation from the mean (with sample variance using n−1 in the denominator).","Expressed in squared units."),
("Standard deviation (SD)","Measure of spread of individual observations around the mean.","Describes variability between patients, not precision of the sample mean."),
("Standard error (SE)","Estimated standard deviation of a sampling distribution; for a mean, SD divided by square root of n.","Describes precision of an estimate, not patient-to-patient variability."),
("Normal distribution","Symmetric, bell-shaped distribution in which mean, median and mode coincide.","Approximately 68%, 95% and 99.7% lie within 1, 2 and 3 SD of the mean."),
("Incidence","Occurrence of new cases in a population at risk over a specified period.","State the denominator and time period."),
("Prevalence","Proportion of a population with a condition at a specified time or over a specified period.","Affected by both incidence and duration."),
("Risk","Probability that an individual experiences an event over a stated period.","A 5-year risk of 10% means 10 events per 100 similar people over 5 years."),
("Rate","Frequency of events relative to person-time at risk.","For example, 4 events per 1,000 person-years."),
("Sensitivity","Proportion of people with the condition who test positive: TP/(TP+FN).","High sensitivity reduces false negatives; a negative result may help rule out disease in an appropriate context."),
("Specificity","Proportion of people without the condition who test negative: TN/(TN+FP).","High specificity reduces false positives; a positive result may help rule in disease."),
("Positive predictive value (PPV)","Proportion of positive test results that are true positives: TP/(TP+FP).","Depends strongly on prevalence/pre-test probability."),
("Negative predictive value (NPV)","Proportion of negative test results that are true negatives: TN/(TN+FN).","Depends strongly on prevalence/pre-test probability."),
("False-positive rate","Proportion without disease who test positive: 1−specificity.","Equals FP/(FP+TN)."),
("False-negative rate","Proportion with disease who test negative: 1−sensitivity.","Equals FN/(TP+FN)."),
("Likelihood ratio positive (LR+)","Sensitivity divided by 1−specificity.","How much more likely a positive result is in someone with than without the condition."),
("Likelihood ratio negative (LR−)","1−sensitivity divided by specificity.","How much a negative result changes the odds of disease."),
("Pre-test probability","Estimated probability of disease before the test, based on history, examination and baseline risk.","It is not the same as population prevalence in every clinical setting."),
("Post-test probability","Probability of disease after incorporating the test result.","Convert pre-test probability to odds, multiply by LR, then convert back to probability."),
("Relative risk (RR)","Risk in the exposed/intervention group divided by risk in the comparator group.","RR=1 indicates no relative difference."),
("Odds ratio (OR)","Odds of an outcome in one group divided by odds in another group.","Commonly used in case-control studies; can overstate RR when outcomes are common."),
("Absolute risk reduction (ARR)","Control event risk minus treatment event risk.","Report as an absolute percentage-point difference and state the time frame."),
("Relative risk reduction (RRR)","ARR divided by control event risk.","Can sound large when the absolute benefit is small."),
("Number needed to treat (NNT)","1 divided by ARR, using ARR as a proportion; round up to the next whole person.","Always state outcome and time period."),
("Absolute risk increase (ARI)","Risk of harm in treatment group minus risk in comparator group.","Use a positive value when treatment increases harm."),
("Number needed to harm (NNH)","1 divided by ARI, using ARI as a proportion; round up.","Always state the adverse outcome and time period."),
("Confidence interval (CI)","Range of values compatible with the data under the statistical model; a 95% CI procedure captures the true parameter in 95% of repeated samples.","Narrower intervals indicate greater precision; assess whether clinically important effects remain plausible."),
("P-value","Probability, assuming the null hypothesis and model assumptions are true, of observing data at least as incompatible with the null as those observed.","Not the probability that the null hypothesis is true; not a measure of effect size."),
("Null hypothesis","Statement that there is no effect, difference or association of the specified type.","The hypothesis tested by a conventional significance test."),
("Type I error (alpha)","Rejecting a true null hypothesis; a false positive statistical conclusion.","The significance threshold is often set at 0.05."),
("Type II error (beta)","Failing to reject a false null hypothesis; a false negative statistical conclusion.","Probability depends on effect size, sample size, variability and alpha."),
("Statistical power","Probability of detecting a specified effect when that effect truly exists; commonly 1−beta.","A study with 80% power has a 20% Type II error probability for the specified effect."),
("Bias","Systematic error that distorts a study estimate away from the truth.","Examples include selection, measurement, recall and publication bias."),
("Confounding","Distortion of an exposure–outcome association by a third variable related to both, and not on the causal pathway.","Control through design or appropriate analysis; residual confounding may remain."),
("Effect modification","A genuine difference in an exposure or treatment effect across levels of another variable.","Report stratum-specific effects rather than treating it simply as bias."),
("Randomisation","Allocation by chance to intervention groups.","Balances measured and unmeasured prognostic factors on average."),
("Allocation concealment","Prevents foreknowledge of the next treatment assignment before enrolment.","Protects against selection bias before allocation."),
("Blinding","Keeps participants, clinicians, assessors or analysts unaware of allocation where feasible.","Reduces performance and detection bias after allocation."),
("Intention-to-treat (ITT)","Analysis in the groups to which participants were randomised, regardless of adherence or treatment changes.","Preserves the benefits of randomisation."),
("Heterogeneity","Variation between study results beyond what would be expected from sampling error alone; may be clinical, methodological or statistical.","Investigate sources; I² describes the proportion of observed variation attributable to heterogeneity, with limitations."),
("Meta-analysis","Statistical combination of results from two or more studies.","A pooled estimate does not correct poor methods or clinical incompatibility."),
("Forest plot","Graph showing individual study estimates and confidence intervals alongside a pooled estimate.","The line of no effect is usually 1 for ratios and 0 for differences."),
("Funnel plot","Scatter plot of study effect against precision or size, used to explore small-study effects and possible publication bias.","Asymmetry is not proof of publication bias."),
("Hazard ratio (HR)","Ratio of instantaneous event rates (hazards) between groups over follow-up.","Not automatically the same as a risk ratio; interpret alongside survival curves and proportional-hazards assumptions."),
("Kaplan–Meier curve","Estimate of the probability of remaining event-free over time, accounting for censoring.","Numbers at risk and censoring matter when curves are interpreted."),
("ROC curve","Plot of sensitivity against 1−specificity across possible test thresholds.","AUC measures discrimination, not calibration or clinical utility."),
("Calibration","Agreement between predicted probabilities and observed event frequencies.","A model may discriminate well but be poorly calibrated."),
("Discrimination","Ability of a model or test to separate people with and without the outcome.","AUC is a common measure for binary outcomes."),
("Regression","Statistical method modelling the relationship between an outcome and one or more predictors.","Association after adjustment does not by itself prove causation."),
("Correlation","Measure of direction and strength of association between variables.","Correlation does not establish causation."),
("QALY","Quality-adjusted life year; survival time weighted by health-related quality of life.","Used in health economic evaluation."),
("ICER","Incremental cost-effectiveness ratio: difference in cost divided by difference in effect between options.","Interpret with the relevant willingness-to-pay threshold and uncertainty."),
("GRADE","Framework assessing certainty of evidence across outcomes and informing recommendation strength.","Certainty and recommendation strength are related but not interchangeable."),
]
glossary = '<section id="ebm-glossary"><h2>Medical statistics and EBM glossary — definitions and clinical interpretation</h2><p>Definitions are written for clinical use. Formulas use TP=true positive, FP=false positive, FN=false negative and TN=true negative. For every risk measure, specify the outcome, comparator and time horizon.</p><div class="ms-scroll"><table class="ebm-glossary"><thead><tr><th>Term</th><th>Definition</th><th>Clinical interpretation / caution</th></tr></thead><tbody>' + ''.join(f'<tr><td><strong>{a}</strong></td><td>{b}</td><td>{c}</td></tr>' for a,b,c in rows) + '</tbody></table></div><h3>Core formula reference</h3><ul><li class="ebm-formula">Sensitivity = TP ÷ (TP + FN)</li><li class="ebm-formula">Specificity = TN ÷ (TN + FP)</li><li class="ebm-formula">PPV = TP ÷ (TP + FP); NPV = TN ÷ (TN + FN)</li><li class="ebm-formula">LR+ = sensitivity ÷ (1 − specificity); LR− = (1 − sensitivity) ÷ specificity</li><li class="ebm-formula">Pre-test odds = probability ÷ (1 − probability); post-test odds = pre-test odds × likelihood ratio</li><li class="ebm-formula">RR = treatment risk ÷ control risk; OR = (a × d) ÷ (b × c)</li><li class="ebm-formula">ARR = control event risk − treatment event risk; RRR = ARR ÷ control event risk</li><li class="ebm-formula">NNT = 1 ÷ ARR; NNH = 1 ÷ absolute risk increase (use proportions and round up)</li><li class="ebm-formula">Standard error of the mean = SD ÷ √n</li></ul><p><strong>Interpretation safeguard:</strong> statistical significance does not establish clinical importance; a non-significant result does not prove equivalence. Examine effect size, confidence interval, bias, applicability, patient-important outcomes and harms.</p></section>'
out = (head + style + FULL + '<section id="full-chapter"><h2>Medical Statistics and Evidence-Based Medicine — full chapter</h2>'
       '<p><a href="/tools/ebm-atlas.html" target="_blank" rel="noopener">Open EBM &amp; Statistics Atlas calculators (2×2 table, likelihood ratios, NNT/NNH and pre/post-test probability)</a></p>'
       '<div class="ms-scroll">' + ch + '</div></section><hr/><section id="check-yourself"><h2>Question book</h2>' + qb
       + '<details><summary><strong>Show answers and explanations</strong></summary>' + an + '</details></section><hr/>'
       + glossary + '</article>')
G.write_text(out)
print(len(out.split()), "words,", n, "charts,", len(rows), "glossary terms")
