#!/usr/bin/env python3
"""Idempotent: add "What each ratio, hypothesis-testing term and statistical test is" to the Medical Statistics chapter,
directly above the indications section written by add-stats-indications.py. Run after that script.
Original wording; nothing existing is changed."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
PAGE = R / "public/chat-guides/medical-statistics.html"
ANCHOR = '<section id="stats-indications" data-stats-indications>'
MARK = '<section id="stats-definitions" data-stats-definitions>'

def table(head, rows):
    th = "".join(f"<th>{h}</th>" for h in head)
    tr = "".join("<tr>" + f"<td><strong>{r[0]}</strong></td>" + "".join(f"<td>{c}</td>" for c in r[1:]) + "</tr>" for r in rows)
    return f'<div class="ebm25-scroll"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'

RATIOS = [
 ("Risk (cumulative incidence)", "The proportion of people at risk who develop a new event during a stated period.", "New events ÷ people at risk at the start"),
 ("Incidence rate", "How fast new events occur, counting the time each person was actually followed.", "New events ÷ person-time at risk"),
 ("Incidence rate ratio", "How many times faster events occur in one group than in another.", "Rate in exposed ÷ rate in unexposed"),
 ("Prevalence", "The proportion of a population that has the condition at one point in time (old and new cases together).", "Existing cases ÷ total population"),
 ("Prevalence ratio", "How many times more common an existing condition is in one group than in another.", "Prevalence in exposed ÷ prevalence in unexposed"),
 ("Absolute risk reduction (risk difference)", "The plain difference in risk between two groups, in percentage points.", "Risk in control − risk in treated"),
 ("Relative risk (risk ratio)", "How many times more (or less) likely the event is in one group compared with another. A value of 1 means no difference.", "Risk in exposed ÷ risk in unexposed"),
 ("Relative risk reduction", "The proportion of the baseline risk that the treatment removes.", "1 − relative risk, or absolute risk reduction ÷ control risk"),
 ("Number needed to treat", "The number of people who must receive the treatment for one extra person to benefit over the study period.", "1 ÷ absolute risk reduction"),
 ("Number needed to harm", "The number of people who must receive the treatment for one extra person to be harmed.", "1 ÷ absolute risk increase"),
 ("Odds", "The chance of an event happening divided by the chance of it not happening.", "Probability ÷ (1 − probability)"),
 ("Odds ratio", "The odds of the event (or exposure) in one group divided by the odds in the other. A value of 1 means no association.", "(a × d) ÷ (b × c) from a two-by-two table"),
 ("Hazard ratio", "The ratio of the moment-to-moment event rates in two groups across the whole follow-up period.", "Hazard in treated ÷ hazard in control (from Cox regression)"),
 ("Attributable risk", "The amount of risk in exposed people that is due to the exposure.", "Risk in exposed − risk in unexposed"),
 ("Population attributable fraction", "The share of all cases in the population that would not occur if the exposure were removed.", "(Population risk − unexposed risk) ÷ population risk"),
 ("Standardised mortality (or incidence) ratio", "Observed deaths (or cases) in a group compared with the number expected if the group had the reference population's age-specific rates.", "Observed ÷ expected (often × 100)"),
 ("Sensitivity", "The proportion of people with the disease whom the test correctly reports as positive.", "True positives ÷ (true positives + false negatives)"),
 ("Specificity", "The proportion of people without the disease whom the test correctly reports as negative.", "True negatives ÷ (true negatives + false positives)"),
 ("Positive predictive value", "The proportion of people with a positive test who truly have the disease.", "True positives ÷ all positives"),
 ("Negative predictive value", "The proportion of people with a negative test who truly do not have the disease.", "True negatives ÷ all negatives"),
 ("Positive likelihood ratio", "How much more often a positive result is seen in people with the disease than in people without it.", "Sensitivity ÷ (1 − specificity)"),
 ("Negative likelihood ratio", "How much less often a negative result is seen in people with the disease than in people without it.", "(1 − sensitivity) ÷ specificity"),
 ("Diagnostic odds ratio", "A single figure for test accuracy: the odds of a positive test in the diseased divided by the odds in the non-diseased.", "Positive likelihood ratio ÷ negative likelihood ratio"),
 ("Area under the ROC curve", "The chance that the test ranks a randomly chosen diseased person above a randomly chosen healthy person. 0.5 is no better than chance; 1.0 is perfect.", "Area under the plot of sensitivity against (1 − specificity)"),
]
HYP = [
 ("Hypothesis testing", "A formal way of asking whether a difference or association seen in a sample is larger than would be expected from chance alone."),
 ("Null hypothesis", "The starting assumption that there is no difference between groups or no association between variables."),
 ("Alternative hypothesis", "The statement that a real difference or association exists. It is what the study hopes to show."),
 ("Test statistic", "A number calculated from the data (such as t, chi-square or F) that measures how far the result lies from what the null hypothesis predicts."),
 ("p-value", "The probability of obtaining a result at least as extreme as the one observed if the null hypothesis were true. It is not the probability that the null hypothesis is true."),
 ("Significance level (alpha)", "The cut-off chosen in advance, usually 0.05, below which the p-value is called statistically significant."),
 ("Confidence interval", "A range of values around the estimate that is likely to contain the true value. A 95% interval would capture the true value in about 95 of 100 repeated studies."),
 ("Type I error (false positive)", "Rejecting the null hypothesis when it is actually true — finding a difference that is not real. Its probability is alpha."),
 ("Type II error (false negative)", "Failing to reject the null hypothesis when it is actually false — missing a real difference. Its probability is beta."),
 ("Power", "The probability that the study detects a real difference of a stated size. Power = 1 − beta; 80% or 90% is usual."),
 ("One-sided and two-sided tests", "A two-sided test looks for a difference in either direction; a one-sided test looks in one stated direction only."),
 ("Statistical versus clinical significance", "Statistical significance says the result is unlikely to be chance; clinical significance says the size of the effect matters to patients. A result can be one without the other."),
 ("Parametric and non-parametric tests", "Parametric tests assume the data follow a known distribution, usually normal. Non-parametric tests use ranks and make no such assumption."),
]
TESTS = [
 ("Independent (unpaired) t-test", "Compares the average of a measurement between two separate groups."),
 ("Paired t-test", "Compares the average change within the same people (or matched pairs) measured twice."),
 ("Mann–Whitney U test", "Rank-based alternative to the independent t-test; compares two separate groups without assuming a normal distribution."),
 ("Wilcoxon signed-rank test", "Rank-based alternative to the paired t-test for two related measurements."),
 ("One-way analysis of variance (ANOVA)", "Compares the averages of three or more separate groups in a single test."),
 ("Kruskal–Wallis test", "Rank-based alternative to one-way ANOVA for three or more separate groups."),
 ("Repeated-measures ANOVA", "Compares averages measured at three or more times in the same people."),
 ("Friedman test", "Rank-based alternative to repeated-measures ANOVA."),
 ("Chi-square test", "Compares observed counts in categories with the counts expected if there were no association, for example proportions in two or more groups."),
 ("Fisher exact test", "Does the same job as the chi-square test for a two-by-two table when numbers are small, by calculating the exact probability."),
 ("McNemar test", "Compares paired yes/no results, such as the same people before and after, by looking at the pairs that changed."),
 ("Chi-square test for trend", "Tests whether a proportion rises or falls steadily across ordered groups."),
 ("Pearson correlation", "Measures the strength and direction of a straight-line relationship between two continuous measurements, from −1 to +1."),
 ("Spearman rank correlation", "Measures how consistently two variables rise or fall together using ranks; suits skewed or ordinal data."),
 ("Linear regression", "Fits a straight line that predicts a continuous outcome from one or more factors, giving the change in outcome per unit of each factor."),
 ("Logistic regression", "Models a yes/no outcome from one or more factors, giving an odds ratio for each factor adjusted for the others."),
 ("Poisson regression", "Models counts or rates of events, giving rate ratios."),
 ("Kaplan–Meier curve", "A step graph showing the proportion of people still event-free over time, allowing for those lost to follow-up."),
 ("Log-rank test", "Tests whether two or more survival curves differ over the whole follow-up period."),
 ("Cox proportional hazards regression", "Models time to an event from several factors at once, giving an adjusted hazard ratio for each."),
 ("Cohen kappa", "Measures agreement between two raters or tests on categories beyond the agreement expected by chance; 1 is perfect, 0 is chance."),
 ("Bland–Altman plot", "Plots the difference between two measurement methods against their average to show bias and limits of agreement."),
 ("Intraclass correlation coefficient", "Measures how closely repeated or paired continuous measurements agree, from 0 to 1."),
 ("Shapiro–Wilk test", "Tests whether a set of values departs from a normal distribution."),
 ("ROC curve", "Plots sensitivity against (1 − specificity) at every cut-off of a continuous test, showing the trade-off between them."),
 ("Meta-analysis", "Combines the results of several studies into one weighted pooled estimate, usually shown on a forest plot."),
]

BLOCK = (MARK + "<h2>What each ratio, hypothesis-testing term and statistical test is — plain explanations</h2>"
 "<p>Read this first, then use the indications section below to decide <strong>when</strong> to use each one.</p>"
 "<h3>A. What each ratio and effect measure is</h3>" + table(["Measure", "What it is", "How it is calculated"], RATIOS)
 + "<h3>B. What hypothesis testing is</h3>" + table(["Term", "What it is"], HYP)
 + "<h3>C. What each statistical test is</h3>" + table(["Test", "What it does"], TESTS) + "</section>")

h = PAGE.read_text()
if MARK in h:
    print("already present"); sys.exit(0)
if h.count(ANCHOR) != 1:
    sys.exit("anchor not found exactly once; run add-stats-indications.py first")
before = len(h)
h = h.replace(ANCHOR, BLOCK + ANCHOR)
assert len(h) == before + len(BLOCK)
PAGE.write_text(h)
print(f"added: {len(RATIOS)} measures, {len(HYP)} hypothesis terms, {len(TESTS)} tests")
