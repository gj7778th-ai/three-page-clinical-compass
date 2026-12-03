#!/usr/bin/env python3
"""Medical Statistics & EBM chapter -> public/chat-guides/medical-statistics.html.
Deterministic, own-words text, inline SVG diagrams, zero runtime AI. Re-run after editing."""
import html
import re
from pathlib import Path
OUT = "public/chat-guides/medical-statistics.html"
e = html.escape
CSS = """<style>.ms-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.ms-card{border:1px solid #b9d3da;border-left:5px solid #176579;border-radius:8px;padding:8px 10px;background:#f7fbfc}
.ms-card h4{margin:0 0 4px;color:#0f4c5c}.ms-f{font-family:Georgia,serif;font-size:15px;background:#fff;border:1px dashed #9bb;padding:4px 6px;border-radius:5px;margin:4px 0}.ms-card small{color:#456}
.ms-fig{display:flex;flex-wrap:wrap;gap:14px}.ms-fig figure{margin:0;border:1px solid #cfdde4;border-radius:8px;padding:8px;background:#fff}.ms-fig figcaption{font-size:12px;color:#456;text-align:center}
table.ms{border-collapse:collapse;font-size:14px}table.ms td,table.ms th{border:1px solid #9bb;padding:4px 8px}table.ms th{background:#e3f0f3}</style>"""
def card(t, f, ex, note=""):
    return f'<div class="ms-card"><h4>{e(t)}</h4><div class="ms-f">{f}</div><small><b>GP example:</b> {e(ex)}{(" · " + e(note)) if note else ""}</small></div>'
CARDS = [
 ("Sensitivity", "TP / (TP + FN)", "D-dimer sensitivity ~95% for PE: a negative result in low-risk patients helps rule out (SnNOut)."),
 ("Specificity", "TN / (TN + FP)", "Positive Murphy sign with high specificity helps rule in cholecystitis (SpPIn)."),
 ("Positive predictive value", "TP / (TP + FP)", "Rises with prevalence – the same test means more in a specialist clinic than in general practice."),
 ("Negative predictive value", "TN / (TN + FN)", "High NPV of a normal troponin at 3 h in low-risk chest pain."),
 ("Positive likelihood ratio", "LR+ = Sens / (1 − Spec)", ">10 strongly rules in; 5–10 moderate; 2–5 small."),
 ("Negative likelihood ratio", "LR− = (1 − Sens) / Spec", "<0.1 strongly rules out; 0.1–0.2 moderate."),
 ("Pre- and post-test odds", "odds = p / (1 − p) · post-odds = pre-odds × LR · p = odds / (1 + odds)", "Pre-test 20% (odds 0.25) × LR 8 = odds 2 → post-test 67%.", "Use the Fagan nomogram for a quick visual"),
 ("Prevalence", "existing cases / population at a time point", "Diabetes prevalence in a practice list on 1 July."),
 ("Incidence", "new cases / population at risk over time", "New dementia diagnoses per 1000 person-years."),
 ("Relative risk (RR)", "[a/(a+b)] / [c/(c+d)]", "Cohort studies and RCTs; RR 0.75 = 25% lower risk."),
 ("Odds ratio (OR)", "(a × d) / (b × c)", "Case–control studies; approximates RR when the outcome is rare (<10%)."),
 ("Absolute risk reduction (ARR)", "CER − EER", "Stroke 4% control vs 3% treated → ARR 1%."),
 ("Relative risk reduction (RRR)", "(CER − EER) / CER = 1 − RR", "Same trial: RRR 25% – sounds bigger than ARR 1%."),
 ("NNT / NNH", "NNT = 1 / ARR · NNH = 1 / ARI", "ARR 1% → NNT 100 over the trial duration; always state the time frame."),
 ("Standard error & 95% CI", "SE = SD / √n · 95% CI = mean ± 1.96 × SE", "CI for a ratio crossing 1 (or a difference crossing 0) = not statistically significant."),
 ("Cohen's kappa", "κ = (Po − Pe) / (1 − Pe)", "Agreement between two GPs reading the same ECGs beyond chance; >0.8 very good."),
 ("Accuracy", "(TP + TN) / all", "Misleading when prevalence is very low or high."),
 ("Youden index", "Sens + Spec − 1", "Picks the best cut-off point on an ROC curve."),
]
SECTIONS = [
 ("Types of data", "<ul><li><b>Categorical:</b> nominal (blood group), ordinal (pain mild/moderate/severe).</li><li><b>Numerical:</b> discrete (number of admissions), continuous – interval (temperature °C) or ratio (weight, true zero).</li><li>The data type decides the summary statistic, the graph and the test.</li></ul>"),
 ("Describing data", "<ul><li><b>Centre:</b> mean (symmetrical data), median (skewed data, outliers), mode (categories).</li><li><b>Spread:</b> SD with the mean; interquartile range with the median; range.</li><li><b>Normal distribution:</b> mean ± 1 SD ≈ 68%, ± 2 SD ≈ 95%, ± 3 SD ≈ 99.7%. Positive skew: mean > median (e.g. length of stay).</li></ul>"),
 ("Hypothesis testing", "<ul><li>Null hypothesis (H₀): no difference. The p-value is the probability of results at least this extreme <i>if H₀ were true</i> – not the probability H₀ is true.</li><li><b>Type I error (α):</b> false positive, usually 0.05. <b>Type II error (β):</b> false negative. <b>Power</b> = 1 − β (aim ≥ 80%); rises with sample size and effect size.</li><li>Statistical significance ≠ clinical importance – look at the size of the effect and its CI.</li><li>Multiple comparisons inflate false positives (Bonferroni: α / number of tests).</li></ul>"),
 ("Choosing a statistical test", "<table class='ms'><tr><th>Comparing</th><th>Normal (parametric)</th><th>Not normal / ordinal</th></tr><tr><td>2 independent groups</td><td>Unpaired t-test</td><td>Mann–Whitney U</td></tr><tr><td>2 paired measurements</td><td>Paired t-test</td><td>Wilcoxon signed-rank</td></tr><tr><td>≥3 groups</td><td>One-way ANOVA</td><td>Kruskal–Wallis</td></tr><tr><td>Two categorical variables</td><td colspan=2>Chi-squared (Fisher exact if expected count &lt;5); McNemar if paired</td></tr><tr><td>Association of two numeric variables</td><td>Pearson r</td><td>Spearman ρ</td></tr><tr><td>Predicting an outcome</td><td colspan=2>Linear regression (numeric), logistic regression (yes/no), Cox regression (time to event)</td></tr></table>"),
 ("Study designs & the evidence hierarchy", "<ul><li><b>Systematic review / meta-analysis</b> of RCTs → <b>RCT</b> → <b>cohort</b> (prospective, gives incidence and RR) → <b>case–control</b> (rare diseases, gives OR) → <b>cross-sectional</b> (prevalence) → <b>case series / reports</b> → expert opinion.</li><li>NHMRC levels I–IV and GRADE (high, moderate, low, very low certainty) are used in Australian guidelines.</li><li>Diagnostic accuracy studies: compare the index test with a reference standard in a representative spectrum of patients.</li></ul>"),
 ("Bias and confounding", "<ul><li><b>Selection bias</b> (healthy-worker effect, volunteer bias), <b>information bias</b> (recall bias in case–control studies, observer bias), <b>lead-time and length-time bias</b> in screening, <b>publication bias</b> (funnel plot asymmetry), <b>attrition bias</b>.</li><li><b>Confounder:</b> linked to both exposure and outcome, not on the causal path (smoking confounds coffee and lung cancer). Control by randomisation, restriction, matching, stratification or multivariable analysis.</li><li>Bradford Hill criteria for causation: strength, consistency, specificity, temporality, dose–response, plausibility, coherence, experiment, analogy.</li></ul>"),
 ("Appraising a trial", "<ul><li><b>PICO:</b> population, intervention, comparison, outcome.</li><li>Randomisation with concealed allocation, blinding, similar baseline groups, complete follow-up, <b>intention-to-treat</b> analysis (per-protocol overstates benefit).</li><li>Patient-oriented outcomes over surrogates; composite end points can hide which part changed.</li><li>Tools: CONSORT (trials), PRISMA (reviews), STARD (diagnostic), CASP checklists.</li></ul>"),
 ("Screening", "<ul><li>Wilson–Jungner criteria: important problem, known natural history with a latent phase, acceptable test and treatment, cost-effective, continuing process.</li><li>Australian programs: bowel (iFOBT 45–74), breast (mammography 50–74), cervical (HPV self-collection 25–74).</li><li>Overdiagnosis and false positives are harms; lead-time bias makes survival look longer without changing death date.</li></ul>"),
]
def svg_2x2():
    return """<svg width="300" height="190" font-size="13" font-family="sans-serif"><text x="190" y="18" text-anchor="middle" font-weight="bold">Disease</text><text x="145" y="40" text-anchor="middle">Present</text><text x="245" y="40" text-anchor="middle">Absent</text>
<text x="20" y="85" font-weight="bold">Test +</text><text x="20" y="145" font-weight="bold">Test −</text>
<rect x="95" y="50" width="100" height="60" fill="#d8efe0" stroke="#176579"/><rect x="195" y="50" width="100" height="60" fill="#f8dfd6" stroke="#176579"/><rect x="95" y="110" width="100" height="60" fill="#f8dfd6" stroke="#176579"/><rect x="195" y="110" width="100" height="60" fill="#d8efe0" stroke="#176579"/>
<text x="145" y="85" text-anchor="middle">a  TP</text><text x="245" y="85" text-anchor="middle">b  FP</text><text x="145" y="145" text-anchor="middle">c  FN</text><text x="245" y="145" text-anchor="middle">d  TN</text></svg>"""
def svg_pyramid():
    lv = ["Systematic reviews / meta-analyses", "Randomised controlled trials", "Cohort studies", "Case–control studies", "Cross-sectional studies", "Case series / reports", "Expert opinion"]
    out = '<svg width="400" height="240" font-size="11" font-family="sans-serif">'
    for i, t in enumerate(lv):
        w = 220 + i * 25; x = 200 - w / 2; y = 10 + i * 31
        out += f'<rect x="{x}" y="{y}" width="{w}" height="29" fill="hsl({190 - i*14},45%,{40 + i*6}%)"/><text x="200" y="{y+19}" fill="#fff" text-anchor="middle">{e(t)}</text>'
    return out + "</svg>"
def svg_roc():
    return """<svg width="240" height="230" font-size="11" font-family="sans-serif"><line x1="30" y1="200" x2="220" y2="200" stroke="#333"/><line x1="30" y1="200" x2="30" y2="10" stroke="#333"/>
<line x1="30" y1="200" x2="220" y2="10" stroke="#999" stroke-dasharray="4"/><path d="M30 200 C 40 70, 90 30, 220 10" fill="none" stroke="#176579" stroke-width="3"/>
<circle cx="70" cy="60" r="4" fill="#a0522d"/><text x="78" y="58">best cut-off</text><text x="125" y="222" text-anchor="middle">1 − specificity</text><text x="12" y="105" transform="rotate(-90 12 105)" text-anchor="middle">sensitivity</text><text x="150" y="150" fill="#999">AUC 0.5 = chance</text></svg>"""
def svg_forest():
    rows = [("Trial A", .7, .5, .95), ("Trial B", .85, .6, 1.2), ("Trial C", .6, .4, .9), ("Trial D", .95, .7, 1.3)]
    X = lambda v: 60 + (v - .3) * 180
    out = '<svg width="320" height="200" font-size="11" font-family="sans-serif">'
    out += f'<line x1="{X(1)}" y1="10" x2="{X(1)}" y2="170" stroke="#333"/>'
    for i, (n, m, lo, hi) in enumerate(rows):
        y = 25 + i * 30
        out += f'<text x="5" y="{y+4}">{n}</text><line x1="{X(lo)}" y1="{y}" x2="{X(hi)}" y2="{y}" stroke="#176579" stroke-width="2"/><rect x="{X(m)-4}" y="{y-4}" width="8" height="8" fill="#176579"/>'
    y = 150; out += f'<text x="5" y="{y+4}" font-weight="bold">Pooled</text><polygon points="{X(.62)},{y} {X(.76)},{y-6} {X(.9)},{y} {X(.76)},{y+6}" fill="#a0522d"/>'
    return out + f'<text x="{X(.55)}" y="190" text-anchor="middle">favours treatment</text><text x="{X(1.25)}" y="190" text-anchor="middle">favours control</text></svg>'
def svg_funnel():
    import random; random.seed(3)
    out = '<svg width="240" height="200" font-size="11" font-family="sans-serif"><polygon points="120,15 30,180 210,180" fill="#eef6f8" stroke="#9bb"/><line x1="120" y1="15" x2="120" y2="180" stroke="#999" stroke-dasharray="3"/>'
    for i in range(22):
        y = 25 + random.random() * 150; spread = (y - 15) / 165 * 85
        x = 120 + (random.random() - .2) * spread * 1.1
        out += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3" fill="#176579"/>'
    return out + '<text x="120" y="196" text-anchor="middle">Effect estimate</text><text x="10" y="100" transform="rotate(-90 10 100)" text-anchor="middle">Standard error</text></svg>'
def svg_km():
    def step(pts, c):
        d = "M30 20"; x0, y0 = 30, 20
        for x, y in pts: d += f" H{x} V{y}"
        return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="2.5"/>'
    out = '<svg width="260" height="210" font-size="11" font-family="sans-serif"><line x1="30" y1="180" x2="250" y2="180" stroke="#333"/><line x1="30" y1="180" x2="30" y2="15" stroke="#333"/>'
    out += step([(70, 35), (110, 50), (150, 62), (200, 72), (240, 80)], "#176579") + step([(60, 45), (90, 75), (130, 100), (170, 120), (240, 135)], "#a0522d")
    return out + '<text x="140" y="198" text-anchor="middle">time</text><text x="12" y="100" transform="rotate(-90 12 100)" text-anchor="middle">proportion surviving</text><text x="170" y="66" fill="#176579">treatment</text><text x="170" y="150" fill="#a0522d">control</text></svg>'
FIGS = [(svg_2x2(), "2×2 table – the basis of every diagnostic formula"), (svg_pyramid(), "Evidence hierarchy"), (svg_roc(), "ROC curve"), (svg_forest(), "Forest plot (meta-analysis)"), (svg_funnel(), "Funnel plot: a gap among smaller studies may suggest publication bias, but asymmetry has other causes."), (svg_km(), "Kaplan–Meier survival curve")]
FIGS = [(re.sub(r'<svg width="(\d+)" height="(\d+)"', lambda m: m[0] + f' viewBox="0 0 {m[1]} {m[2]}"', svg), caption) for svg, caption in FIGS]
body = f"""<h1>Medical Statistics &amp; Evidence-Based Medicine</h1>
<p><b>AI-drafted, unreviewed.</b> A GP-oriented summary for reading papers, explaining risk to patients and the AKT. Written in our own words; sources: NHMRC, GRADE, CONSORT/PRISMA/STARD, Cochrane Handbook, BMJ “Statistics at Square One”, Oxford CEBM.</p>
{CSS}
{Path('drafts/chapter-sources/medical-statistics-explanations.html').read_text()}
<h2>Diagrams</h2><div class="ms-fig">{"".join(f'<figure>{s}<figcaption>{e(c)}</figcaption></figure>' for s, c in FIGS)}</div>
{Path('drafts/chapter-sources/medical-statistics-topic-cards.html').read_text()}
<h2>Formula cards</h2><div class="ms-cards">{"".join(card(*c) for c in CARDS)}</div>
{"".join(f'<h2>{e(t)}</h2>{h}' for t, h in SECTIONS)}
<h2>Explaining risk to patients</h2><ul><li>Use absolute numbers and natural frequencies: “out of 100 people like you, 4 have a stroke in 5 years without the tablet and 3 with it”.</li><li>Give NNT and NNH together; use the same denominator and time frame; pictographs (100-person icon arrays) help.</li><li>Australian CVD risk calculator (AusCVDRisk) reports 5-year absolute risk.</li></ul>"""
open(OUT, "w").write(body); print("wrote", OUT)
