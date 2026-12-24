#!/usr/bin/env python3
"""Medical Statistics & EBM chapter -> public/chat-guides/medical-statistics.html.
Deterministic, own-words text, inline SVG diagrams, zero runtime AI. Re-run after editing."""
import html
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / "ms_content"))
from boxes_a import BOXES_A  # noqa: E402
from boxes_b import BOXES_B  # noqa: E402
from new_sections import NEW  # noqa: E402
OUT = "public/chat-guides/medical-statistics.html"
e = html.escape
CSS = """<style>.ms-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.ms-card{border:1px solid #b9d3da;border-left:5px solid #176579;border-radius:8px;padding:8px 10px;background:#f7fbfc}
.ms-card h4{margin:0 0 4px;color:#0f4c5c}.ms-f{font-family:Georgia,serif;font-size:15px;background:#fff;border:1px dashed #9bb;padding:4px 6px;border-radius:5px;margin:4px 0}.ms-card small{color:#456}
.ms-fig{display:flex;flex-wrap:wrap;gap:14px}.ms-fig figure{margin:0;border:1px solid #cfdde4;border-radius:8px;padding:8px;background:#fff}.ms-fig figcaption{font-size:12px;color:#456;text-align:center}
table.ms{border-collapse:collapse;font-size:14px}table.ms td,table.ms th{border:1px solid #9bb;padding:4px 8px}table.ms th{background:#e3f0f3}
.ms-box{border:1px solid #cfdde4;border-left:6px solid var(--c);border-radius:10px;padding:10px 14px;margin:10px 0;background:var(--b)}
.ms-box>h4{margin:0 0 6px;color:var(--c);font-weight:800;font-size:15px}.ms-box b{color:var(--c)}
.ms-box.key{--c:#0f6070;--b:#eef8fa}.ms-box.calc{--c:#1e4f9a;--b:#eef3fc}.ms-box.pearl{--c:#1d6b3a;--b:#eef8f1}
.ms-box.trap{--c:#a0442a;--b:#fbf0eb}.ms-box.exam{--c:#6a3d9a;--b:#f5effb}.ms-box.check{--c:#334;--b:#f6f7f9}
.ms-box details{margin:4px 0}.ms-box summary{cursor:pointer;font-weight:600}.ms-scroll{overflow-x:auto}.ms-scroll table{min-width:520px}
.ms-box td,.ms-box th{word-break:normal}.ms-refs{font-size:12px;color:#456}.ms-gl dt{font-weight:800;color:#0f6070}.ms-gl dd{margin:0 0 4px 12px}
.ms-deep{border-top:2px dashed #b9d3da;margin-top:8px;padding-top:4px}</style>"""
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
def svg_icons():
    out = '<svg width="260" height="290" font-size="11" font-family="sans-serif">'
    for i in range(100):
        x = 15 + (i % 10) * 24; y = 15 + (i // 10) * 24
        c = "#a0442a" if i < 5 else ("#1d6b3a" if i < 8 else "#9bb")
        out += f'<circle cx="{x+8}" cy="{y+5}" r="4" fill="{c}"/><rect x="{x+3}" y="{y+10}" width="10" height="9" rx="3" fill="{c}"/>'
    return out + '<text x="10" y="268" fill="#a0442a">■ 5 fracture despite treatment</text><text x="10" y="282" fill="#1d6b3a">■ 3 avoid fracture · grey: 92 unaffected</text></svg>'
def svg_pdsa():
    out = '<svg width="240" height="240" font-size="14" font-family="sans-serif" font-weight="bold">'
    for (t, x, y, c) in [("PLAN", 60, 60, "#0f6070"), ("DO", 180, 60, "#1e4f9a"), ("STUDY", 180, 180, "#6a3d9a"), ("ACT", 60, 180, "#1d6b3a")]:
        out += f'<circle cx="{x}" cy="{y}" r="52" fill="{c}"/><text x="{x}" y="{y+5}" fill="#fff" text-anchor="middle">{t}</text>'
    return out + "</svg>"
def svg_fagan():
    out = '<svg width="260" height="230" font-size="11" font-family="sans-serif">'
    for x, lab in [(40, "Pre-test %"), (130, "LR"), (220, "Post-test %")]:
        out += f'<line x1="{x}" y1="20" x2="{x}" y2="200" stroke="#333"/><text x="{x}" y="215" text-anchor="middle">{lab}</text>'
    out += '<text x="46" y="140">15</text><text x="136" y="70">20</text><text x="226" y="45">78</text><line x1="40" y1="137" x2="220" y2="42" stroke="#a0442a" stroke-width="2.5"/>'
    return out + '<text x="130" y="12" text-anchor="middle">Fagan nomogram (sketch)</text></svg>'
FIGS = [(svg_2x2(), "2×2 table – the basis of every diagnostic formula"), (svg_pyramid(), "Evidence hierarchy"), (svg_roc(), "ROC curve"), (svg_forest(), "Forest plot (meta-analysis)"), (svg_funnel(), "Funnel plot: a gap among smaller studies may suggest publication bias, but asymmetry has other causes."), (svg_km(), "Kaplan–Meier survival curve")]
FIGS += [(svg_icons(), "Icon array: 100 people, 10-year fracture risk with and without treatment"), (svg_pdsa(), "PDSA cycle for quality improvement"), (svg_fagan(), "Fagan nomogram: pre-test 15% × LR 20 → post-test ≈ 78%")]
FIGS = [(re.sub(r'<svg width="(\d+)" height="(\d+)"', lambda m: m[0] + f' viewBox="0 0 {m[1]} {m[2]}"', svg), caption) for svg, caption in FIGS]
def wrap(h):
    return re.sub(r"<table class='ms'>.*?</table>", lambda m: f'<div class="ms-scroll">{m[0]}</div>', h, flags=re.S)
def box(kind, title, h):
    return f'<div class="ms-box {kind}"><h4>{e(title)}</h4>{wrap(h)}</div>'
def checks(qs):
    if not qs:
        return ""
    return box("check", "Check yourself", "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in qs))
LABELS = [("key", "Key idea"), ("calc", "How to calculate — worked GP example"), ("pearl", "Clinical pearl"), ("trap", "Common trap"), ("exam", "Exam tip")]
DEEP = {**BOXES_A, **BOXES_B}
def deep_html(n):
    d = DEEP[n]
    return '<div class="ms-deep">' + "".join(box(k, t, d[k]) for k, t in LABELS) + checks(d["checks"]) + "</div>"
def new_html():
    out = ""
    for title, intro, boxes, qs, refs in NEW:
        out += f"<h3>{e(title)}</h3>{intro}" + "".join(box(k, t, h) for k, t, h in boxes) + checks(qs) + f'<p class="ms-refs"><b>Sources:</b> {e(refs)}</p>'
    return out
def deepen(src):
    parts = re.split(r"(?=<h3>)", src)
    out = []
    for part in parts:
        m = re.match(r"<h3>(\d+)\.", part)
        if m and int(m[1]) in DEEP:
            n = int(m[1])
            out.append(part.rstrip() + deep_html(n) + "\n")
        elif part.startswith("<h3>Further reading"):
            out.append(new_html() + part)
        else:
            out.append(part)
    assert len(DEEP) == 25
    return "".join(out)
body = f"""<article class="ebm25" id="ebm25-chapter">
<h1>GP Atlas – Medical Statistics and Evidence-Based Medicine</h1>
<p><strong>Consolidated master reference for Australian general practice, clinical decision-making and postgraduate examinations.</strong></p>
<p>The complete 66-section owner-authored chapter, question book and answer explanations are assembled by the companion build script. A single searchable glossary and formula guide follows the main text. Interactive calculators are available in the EBM &amp; Statistics Atlas.</p>
{CSS}
<nav aria-label="Chapter overview"><h2>Chapter overview</h2><ol>
<li>Foundations of evidence-based medicine and clinical questions</li><li>Medical statistics, data and distributions</li><li>Epidemiology, diagnostic accuracy and Bayesian reasoning</li><li>Treatment effects, risk communication and survival analysis</li><li>Study designs, bias, confounding and critical appraisal</li><li>Systematic reviews, meta-analysis, GRADE and screening</li><li>Clinical application, health economics and quality improvement</li><li>Formula reference, examination questions and glossary</li></ol></nav>
</article>"""
open(OUT, "w").write(body); print("wrote consolidated EBM chapter shell", OUT)

# Build the single master chapter, owner question book and glossary.
import subprocess; subprocess.run(["python3", "scripts/build-ebm-chapter.py"], check=True)
