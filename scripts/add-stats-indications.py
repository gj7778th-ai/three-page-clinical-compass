#!/usr/bin/env python3
"""Idempotent: add "When to use which ratio, hypothesis test and statistical test" to the Medical Statistics chapter.
Run after build-ebm-chapter.py and add-stats-upload-pictures.py. Original wording; nothing existing is changed."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
PAGE = R / "public/chat-guides/medical-statistics.html"
ANCHOR = "<p><em>Chapter scope:</em>"
MARK = '<section id="stats-indications" data-stats-indications>'

def table(head, rows):
    th = "".join(f"<th>{h}</th>" for h in head)
    tr = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f'<div class="ebm25-scroll"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'

RATIOS = [
 ("<strong>Risk (cumulative incidence)</strong>", "Describing how often a new event occurs in one group over a stated period", "Cohort study or trial arm with complete follow-up", "Needs a defined time period; not valid when follow-up differs greatly between people"),
 ("<strong>Incidence rate and incidence rate ratio</strong>", "People are followed for different lengths of time, or events can recur", "Cohort studies and trials reporting events per person-years", "Assumes a constant rate over time"),
 ("<strong>Prevalence and prevalence ratio</strong>", "Measuring burden of existing disease at one point in time", "Cross-sectional surveys, practice audits", "Cannot show which came first, exposure or disease"),
 ("<strong>Absolute risk reduction (risk difference)</strong>", "Telling a patient how much a treatment changes their chance of an outcome; the basis of the number needed to treat", "Randomised trials; cohort studies", "Depends on baseline risk, so it does not transfer unchanged to a lower-risk or higher-risk patient"),
 ("<strong>Relative risk (risk ratio)</strong>", "Comparing risk between exposed and unexposed, or treated and control groups, when risk can be measured directly", "Randomised trials and cohort studies", "Sounds large when baseline risk is tiny; always read with the absolute risk. Cannot be calculated from a case-control study"),
 ("<strong>Relative risk reduction</strong>", "Summarising treatment efficacy in a way that is fairly stable across baseline risks", "Randomised trials", "Overstates benefit if quoted alone"),
 ("<strong>Number needed to treat / number needed to harm</strong>", "Shared decision-making, comparing treatments, weighing benefit against harm", "Randomised trials; meta-analyses", "Specific to the baseline risk and the duration of the trial; recalculate for the patient's own risk"),
 ("<strong>Odds ratio</strong>", "Case-control studies (the only valid ratio there); output of logistic regression; meta-analysis of binary outcomes", "Case-control studies, logistic regression, some trials", "Approximates relative risk only when the outcome is rare (under about 10%); otherwise it exaggerates the effect"),
 ("<strong>Hazard ratio</strong>", "Outcome is time to an event and follow-up varies or people are censored", "Survival analysis in trials and cohort studies (Cox regression)", "Assumes the ratio of hazards stays constant over time; it is not the same as a relative risk at a single time point"),
 ("<strong>Attributable risk and population attributable fraction</strong>", "Estimating how much disease would be prevented if an exposure were removed; public health priority setting", "Cohort data with population exposure prevalence", "Only meaningful if the exposure is causal"),
 ("<strong>Standardised mortality (or incidence) ratio</strong>", "Comparing observed events in a group with those expected from a reference population after adjusting for age", "Occupational cohorts, regional and Indigenous health comparisons", "Depends on the reference population chosen"),
 ("<strong>Sensitivity and specificity</strong>", "Describing how a test performs against a reference standard; choosing a test to rule out (high sensitivity) or rule in (high specificity)", "Diagnostic accuracy studies", "Vary with disease spectrum and the threshold used"),
 ("<strong>Positive and negative predictive values</strong>", "Answering the patient's question: given this result, how likely is the disease?", "Diagnostic accuracy studies in a population like yours", "Change with prevalence; do not transfer from hospital to general practice"),
 ("<strong>Likelihood ratios</strong>", "Moving from a pre-test to a post-test probability for an individual patient (Fagan nomogram); combining findings", "Diagnostic accuracy studies", "Sequential use assumes the tests are independent"),
 ("<strong>Diagnostic odds ratio and area under the ROC curve</strong>", "Comparing overall accuracy of tests, or choosing a cut-off for a continuous test", "Diagnostic studies and meta-analyses", "A single summary hides the trade-off between false positives and false negatives"),
]
HYP = [
 ("<strong>Use a hypothesis test when</strong>", "A specific comparison was planned in advance (difference between groups, association between variables, change over time) and you need to judge whether the observed result could plausibly be chance."),
 ("<strong>Do not rely on a test when</strong>", "You are simply describing a sample, exploring many outcomes without a prior question, or the study is too small to detect a worthwhile effect. Report estimates with confidence intervals instead."),
 ("<strong>Null and alternative hypotheses</strong>", "Null: no difference or no association. Alternative: a difference exists. State both, the primary outcome and the significance level before looking at the data."),
 ("<strong>Two-sided test</strong>", "The default: the effect could go in either direction."),
 ("<strong>One-sided test</strong>", "Only when one direction is impossible or irrelevant and this was specified in advance, such as a non-inferiority margin."),
 ("<strong>Superiority, non-inferiority or equivalence</strong>", "Superiority: is the new treatment better? Non-inferiority: is it not unacceptably worse than standard care by a pre-set margin? Equivalence: is it within a margin in both directions (for example generic medicines)?"),
 ("<strong>Confidence interval alongside the p-value</strong>", "Always. The interval shows the size and precision of the effect and whether clinically important values are included; the p-value shows only compatibility with the null."),
 ("<strong>Correction for multiple testing</strong>", "Several outcomes, subgroups or interim analyses are tested. Use a pre-specified primary outcome and an adjustment such as Bonferroni; treat unplanned subgroup findings as hypothesis-generating."),
 ("<strong>Power and sample size calculation</strong>", "Before the study: set the smallest clinically important difference, significance level (usually 0.05) and power (usually 80–90%). A non-significant result from an under-powered study is inconclusive, not negative."),
]
TESTS = [
 ("Compare a mean between <strong>two independent groups</strong>", "Continuous, roughly normal", "<strong>Independent (unpaired) t-test</strong>", "<strong>Mann–Whitney U</strong> (Wilcoxon rank-sum) if skewed, ordinal or small sample"),
 ("Compare a mean <strong>before and after</strong> in the same people, or matched pairs", "Continuous differences, roughly normal", "<strong>Paired t-test</strong>", "<strong>Wilcoxon signed-rank</strong>"),
 ("Compare means across <strong>three or more independent groups</strong>", "Continuous, roughly normal, similar spread", "<strong>One-way ANOVA</strong>, then post-hoc comparisons", "<strong>Kruskal–Wallis</strong>"),
 ("Compare <strong>repeated measurements</strong> at three or more times in the same people", "Continuous", "<strong>Repeated-measures ANOVA</strong> or a mixed model", "<strong>Friedman test</strong>"),
 ("Compare <strong>proportions</strong> between independent groups", "Categorical (2 × 2 or larger table)", "<strong>Chi-square test</strong>", "<strong>Fisher exact test</strong> when any expected cell count is below 5"),
 ("Compare <strong>paired proportions</strong> (same people tested twice, matched case-control)", "Binary", "<strong>McNemar test</strong>", "—"),
 ("Trend in proportions across <strong>ordered groups</strong>", "Binary outcome, ordinal exposure", "<strong>Chi-square test for trend</strong>", "—"),
 ("Strength of <strong>linear association</strong> between two measurements", "Both continuous, roughly normal", "<strong>Pearson correlation</strong>", "<strong>Spearman rank correlation</strong> for skewed or ordinal data, or a curved monotonic relationship"),
 ("<strong>Predict a continuous outcome</strong> and adjust for confounders", "Continuous outcome", "<strong>Linear regression</strong> (simple or multiple)", "Transform the outcome or use a non-parametric method if residuals are far from normal"),
 ("<strong>Predict a yes/no outcome</strong> and adjust for confounders", "Binary outcome", "<strong>Logistic regression</strong> (gives adjusted odds ratios)", "—"),
 ("Compare or model <strong>event counts or rates</strong>", "Counts per person-time", "<strong>Poisson regression</strong> (gives rate ratios)", "Negative binomial regression if counts are more variable than expected"),
 ("Describe <strong>survival over time</strong> with censoring", "Time to event", "<strong>Kaplan–Meier curve</strong>", "—"),
 ("Compare <strong>survival curves</strong> between groups", "Time to event", "<strong>Log-rank test</strong>", "—"),
 ("Compare survival while <strong>adjusting for other factors</strong>", "Time to event", "<strong>Cox proportional hazards regression</strong> (gives hazard ratios)", "Check the proportional hazards assumption"),
 ("<strong>Agreement</strong> between two observers or tests on categories", "Categorical ratings", "<strong>Cohen kappa</strong> (weighted kappa for ordered categories)", "—"),
 ("<strong>Agreement</strong> between two methods of measuring a quantity", "Continuous", "<strong>Bland–Altman plot</strong> with limits of agreement; intraclass correlation coefficient", "Correlation alone does not show agreement"),
 ("Check whether data are <strong>normally distributed</strong>", "Continuous", "Histogram or normal plot; <strong>Shapiro–Wilk test</strong>", "With large samples small departures matter little"),
 ("Assess a <strong>diagnostic test with a continuous result</strong>", "Test value against reference standard", "<strong>ROC curve</strong> and area under the curve", "—"),
 ("Combine results of <strong>several studies</strong>", "Effect estimates with standard errors", "<strong>Meta-analysis</strong>: fixed-effect when studies estimate one common effect, random-effects when true effects are expected to vary", "Heterogeneity: <strong>Cochran Q</strong> and <strong>I²</strong>; publication bias: funnel plot and Egger test"),
]
BLOCK = (MARK + "<h2>When to use which ratio, hypothesis test and statistical test — indications at a glance</h2>"
 "<p>Three questions choose the method: <strong>What type of outcome?</strong> (continuous, categorical, count, time to event) · <strong>How many groups, and are they independent or paired?</strong> · <strong>Is the aim to describe, compare, associate, predict or agree?</strong></p>"
 "<h3>A. Indications for calculating each ratio and effect measure</h3>"
 + table(["Measure", "Calculate it when", "Study designs that provide it", "Caution"], RATIOS) +
 "<h3>B. Indications for testing a hypothesis</h3>"
 + table(["Situation", "What to do"], HYP) +
 "<h3>C. Indications for each statistical test</h3>"
 "<p>Parametric tests assume roughly normal data and similar spread between groups. Use the alternative when the data are skewed, ordinal, contain marked outliers or the sample is small.</p>"
 + table(["What you want to do", "Type of data", "Usual test", "Alternative or check"], TESTS) +
 "<p><strong>Common errors:</strong> using an unpaired test on paired data; running many t-tests instead of ANOVA; using chi-square with very small expected counts; reporting a correlation as agreement; quoting an odds ratio as if it were a relative risk for a common outcome; treating a non-significant result from a small study as proof of no effect.</p>"
 "</section>")

h = PAGE.read_text()
if MARK in h:
    print("already present"); sys.exit(0)
assert h.count(ANCHOR) == 1, "anchor"
PAGE.write_text(h.replace(ANCHOR, BLOCK + ANCHOR, 1)); print("added", len(RATIOS), len(HYP), len(TESTS))
