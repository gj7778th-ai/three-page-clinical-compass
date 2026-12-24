#!/usr/bin/env python3
"""Adds 'Formulas and worked calculations' under the EBM chapter's definitions table, plus a jump link at the top
(owner, 24 Dec 2026: terms and calculations were not properly defined). Deterministic, zero AI, idempotent: blocks sit
between marker comments and are replaced on rerun; no other byte changes. Every number shown is computed here from the
three small data sets below (checked again by scripts/test_ebm_calculations.py). Standard textbook formulas; no source
was opened, so none is cited. Run last, after build-ebm-chapter.py and add-stats-upload-pictures.py. --write to save."""
import sys, math, pathlib, statistics as st
F = pathlib.Path(__file__).resolve().parent.parent / 'public/chat-guides/medical-statistics.html'
S1, E1 = '<!-- ebm-calculations:start -->', '<!-- ebm-calculations:end -->'
S2, E2 = '<!-- ebm-jump:start -->', '<!-- ebm-jump:end -->'
# Data set A: a trial. Control group 200 events in 1000; treated group 150 events in 1000.
CE, CN, TE, TN_ = 200, 1000, 150, 1000
# Data set B: a test in 1000 people, 100 with the disease.
TP, FN, FP, TN = 90, 10, 90, 810
# Data set C: seven measurements.
DATA = [2, 4, 4, 5, 7, 9, 11]

def values():
    cer, eer = CE / CN, TE / TN_
    arr = cer - eer; rr = eer / cer
    odds_t, odds_c = TE / (TN_ - TE), CE / (CN - CE)
    sens, spec = TP / (TP + FN), TN / (TN + FP)
    prev = (TP + FN) / (TP + FN + FP + TN)
    lrp, lrn = sens / (1 - spec), (1 - sens) / spec
    pre_odds = prev / (1 - prev); post_odds = pre_odds * lrp
    mean, sd = st.mean(DATA), st.stdev(DATA); se = sd / math.sqrt(len(DATA))
    q = st.quantiles(DATA, n=4, method='inclusive')
    return dict(cer=cer, eer=eer, arr=arr, rr=rr, rrr=1 - rr, nnt=1 / arr, odds_t=odds_t, odds_c=odds_c, orr=odds_t / odds_c,
                sens=sens, spec=spec, ppv=TP / (TP + FP), npv=TN / (TN + FN), prev=prev, lrp=lrp, lrn=lrn, acc=(TP + TN) / (TP + FN + FP + TN),
                pre_odds=pre_odds, post_odds=post_odds, post_p=post_odds / (1 + post_odds),
                mean=mean, median=st.median(DATA), mode=st.mode(DATA), rng=max(DATA) - min(DATA), var=st.variance(DATA), sd=sd, se=se,
                q1=q[0], q3=q[2], iqr=q[2] - q[0], lo=mean - 1.96 * se, hi=mean + 1.96 * se, z=(11 - mean) / sd)

def pc(x, d=0): return f'{x * 100:.{d}f}%'
def rows():
    v = values(); n = len(DATA)
    return [
     ('Mean', 'Sum of all values ÷ number of values (n)', f'{" + ".join(map(str, DATA))} = {sum(DATA)}; {sum(DATA)} ÷ {n} = {v["mean"]:g}', 'The average. Pulled towards extreme values, so use the median for skewed data.'),
     ('Median', 'Middle value once the values are put in order (average of the two middle values when n is even)', f'Ordered: {", ".join(map(str, sorted(DATA)))} → middle value = {v["median"]:g}', 'Half the values lie below it, half above. Not affected by outliers.'),
     ('Mode', 'The value that occurs most often', f'{v["mode"]} occurs twice → mode = {v["mode"]}', 'Useful for categories and for spotting the commonest result.'),
     ('Range', 'Largest value − smallest value', f'{max(DATA)} − {min(DATA)} = {v["rng"]}', 'Simple but set entirely by the two most extreme values.'),
     ('Interquartile range (IQR)', 'Third quartile (Q3, the 75th centile) − first quartile (Q1, the 25th centile)', f'Q1 = {v["q1"]:g}, Q3 = {v["q3"]:g}; IQR = {v["iqr"]:g}', 'The spread of the middle half of the values. Report it with the median. Software packages use slightly different quartile rules.'),
     ('Variance (sample)', 'Sum of (each value − mean)² ÷ (n − 1)', f'Squared distances from {v["mean"]:g} add to {sum((x - v["mean"]) ** 2 for x in DATA):g}; ÷ {n - 1} = {v["var"]:g}', 'Spread in squared units; mainly a step towards the standard deviation.'),
     ('Standard deviation (SD)', '√variance', f'√{v["var"]:g} = {v["sd"]:.2f}', 'Typical distance of one value from the mean. Describes how varied the patients are.'),
     ('Standard error of the mean (SE)', 'SD ÷ √n', f'{v["sd"]:.2f} ÷ √{n} = {v["se"]:.2f}', 'How precisely the sample mean estimates the true mean. Falls as the sample grows; it does not describe the spread of patients.'),
     ('95% confidence interval for a mean', 'Mean ± 1.96 × SE (large samples; small samples use a t value larger than 1.96)', f'{v["mean"]:g} ± 1.96 × {v["se"]:.2f} = {v["lo"]:.1f} to {v["hi"]:.1f}', 'The range of true values compatible with the data. Narrow = precise. With only seven values the true interval is wider than this.'),
     ('z-score', '(Value − mean) ÷ SD', f'For the value 11: (11 − {v["mean"]:g}) ÷ {v["sd"]:.2f} = {v["z"]:.2f}', 'How many standard deviations a value sits from the mean; about 95% of a normal distribution lies between −1.96 and +1.96.'),
     ('Risk (event rate)', 'People with the event ÷ all people in that group', f'Control: {CE} ÷ {CN} = {pc(v["cer"])}. Treated: {TE} ÷ {TN_} = {pc(v["eer"])}', 'The chance of the outcome in one group over the stated time. Always say over what period.'),
     ('Relative risk (RR, risk ratio)', 'Risk in the treated (or exposed) group ÷ risk in the control group', f'{pc(v["eer"])} ÷ {pc(v["cer"])} = {v["rr"]:.2f}', 'RR 1 = no difference; below 1 = fewer events with treatment; above 1 = more.'),
     ('Relative risk reduction (RRR)', '1 − RR, or ARR ÷ control risk', f'1 − {v["rr"]:.2f} = {pc(v["rrr"])}', 'The proportion of the baseline risk removed. Sounds large even when the baseline risk is small.'),
     ('Absolute risk reduction (ARR)', 'Control risk − treated risk', f'{pc(v["cer"])} − {pc(v["eer"])} = {pc(v["arr"])}', f'{v["arr"] * 100:g} fewer events for every 100 people treated. This is the figure a patient needs.'),
     ('Number needed to treat (NNT)', '1 ÷ ARR (ARR as a decimal); round up', f'1 ÷ {v["arr"]:.2f} = {v["nnt"]:.0f}', f'Treat {v["nnt"]:.0f} people for the trial period to prevent one event. State the period and the comparator.'),
     ('Number needed to harm (NNH)', '1 ÷ absolute risk increase (risk of the harm on treatment − risk without); round down', 'If a side effect occurs in 3% on treatment and 1% on placebo: 1 ÷ 0.02 = 50', 'One extra person harmed for every 50 treated. Compare with the NNT.'),
     ('Odds', 'People with the event ÷ people without the event', f'Treated: {TE} ÷ {TN_ - TE} = {v["odds_t"]:.3f}. Control: {CE} ÷ {CN - CE} = {v["odds_c"]:.2f}', 'Not the same as risk: a risk of 20% is odds of 0.25.'),
     ('Odds ratio (OR)', 'Odds in the treated (or exposed) group ÷ odds in the control group; in a 2 × 2 table, (a × d) ÷ (b × c)', f'{v["odds_t"]:.3f} ÷ {v["odds_c"]:.2f} = {v["orr"]:.2f}', f'Used in case–control studies and logistic regression. Close to the RR only when the outcome is rare; here OR {v["orr"]:.2f} against RR {v["rr"]:.2f}.'),
     ('Sensitivity', 'True positives ÷ (true positives + false negatives)', f'{TP} ÷ ({TP} + {FN}) = {pc(v["sens"])}', 'Of people with the disease, the share the test picks up. A negative result on a highly sensitive test helps rule out.'),
     ('Specificity', 'True negatives ÷ (true negatives + false positives)', f'{TN} ÷ ({TN} + {FP}) = {pc(v["spec"])}', 'Of people without the disease, the share the test correctly clears. A positive result on a highly specific test helps rule in.'),
     ('Positive predictive value (PPV)', 'True positives ÷ all positive results', f'{TP} ÷ ({TP} + {FP}) = {pc(v["ppv"])}', f'The chance a positive result is correct. Depends on prevalence (here {pc(v["prev"])}): the same test gives a lower PPV where disease is rarer.'),
     ('Negative predictive value (NPV)', 'True negatives ÷ all negative results', f'{TN} ÷ ({TN} + {FN}) = {pc(v["npv"], 1)}', 'The chance a negative result is correct. Falls as prevalence rises.'),
     ('Positive likelihood ratio (LR+)', 'Sensitivity ÷ (1 − specificity)', f'{v["sens"]:.2f} ÷ (1 − {v["spec"]:.2f}) = {v["lrp"]:.0f}', 'How much a positive result raises the odds of disease. Above 10 is a strong rule-in test.'),
     ('Negative likelihood ratio (LR−)', '(1 − sensitivity) ÷ specificity', f'(1 − {v["sens"]:.2f}) ÷ {v["spec"]:.2f} = {v["lrn"]:.2f}', 'How much a negative result lowers the odds of disease. Below 0.1 is a strong rule-out test.'),
     ('Post-test probability', 'Pre-test odds = p ÷ (1 − p); post-test odds = pre-test odds × LR; probability = odds ÷ (1 + odds)', f'Pre-test {pc(v["prev"])} → odds {v["pre_odds"]:.3f}; × LR+ {v["lrp"]:.0f} = {v["post_odds"]:.2f}; {v["post_odds"]:.2f} ÷ {1 + v["post_odds"]:.2f} = {pc(v["post_p"])}', 'Matches the PPV above, as it must. Start from the patient in front of you, not the test.'),
     ('Accuracy', '(True positives + true negatives) ÷ everyone tested', f'({TP} + {TN}) ÷ {TP + FN + FP + TN} = {pc(v["acc"])}', 'Can mislead when a disease is rare: a test that calls everyone negative is "accurate" in most people.'),
    ]

def block():
    body = ''.join(f'<tr><td><strong>{t}</strong></td><td>{f}</td><td>{w}</td><td>{h}</td></tr>' for t, f, w, h in rows())
    return (f'{S1}<h3 id="ebm-calculations">Formulas and worked calculations</h3>'
            f'<p>Three small examples are used throughout. <strong>A trial:</strong> {CE} of {CN} people in the control group and {TE} of {TN_} in the treated group have the event. '
            f'<strong>A test:</strong> {TP + FN + FP + TN} people, {TP + FN} with the disease; the test is positive in {TP} of them and in {FP} of the {FP + TN} without it. '
            f'<strong>Seven measurements:</strong> {", ".join(map(str, DATA))}.</p>'
            f'<div class="ms-scroll"><table class="ebm-glossary"><thead><tr><th>Measure</th><th>Formula in words</th><th>Worked example</th><th>How to read it</th></tr></thead><tbody>{body}</tbody></table></div>'
            f'<p><strong>Rounding:</strong> give percentages to the nearest whole number unless the difference is small; round the number needed to treat up and the number needed to harm down; never report a relative figure without the absolute one.</p>{E1}')
JUMP = f'{S2}<p><a href="#ebm-definitions"><strong>Definitions of every term</strong></a> · <a href="#ebm-calculations"><strong>Formulas and worked calculations</strong></a></p>{E2}'

def strip(s, a, b):
    while a in s: s = s[:s.index(a)] + s[s.index(b) + len(b):]
    return s
if __name__ == '__main__':
    s0 = F.read_text(encoding='utf-8'); s = strip(strip(s0, S1, E1), S2, E2)
    i = s.index('<section id="ebm-definitions">'); j = s.index('</table>', i); j = s.index('</div>', j) + 6
    s = s[:j] + block() + s[j:]
    k = s.index('<h2>Part I – Foundations of evidence-based medicine</h2>'); s = s[:k] + JUMP + s[k:]
    print(len(rows()), 'calculations;', 'changed' if s != s0 else 'unchanged')
    if '--write' in sys.argv: F.write_text(s, encoding='utf-8'); print('written')
