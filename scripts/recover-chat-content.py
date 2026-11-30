#!/usr/bin/env python3
"""DEVELOPMENT ONLY. Deterministic recovery of chat-only replies (drafts/chat-extracts/raw/2026-11-30-chat)
into (1) Exam Studio MCQ drafts and (2) static guide pages in public/chat-guides. Copies chat wording,
removes trade names (vaccines excepted), never invents text. Re-run after editing the drafts."""
import re, json, glob, os, html
import markdown

RAW = "drafts/chat-extracts/raw/2026-11-30-chat"
OUT_HTML = "public/chat-guides"
OUT_MCQ = "drafts/ai-generated/exam/mcq-chat-recovered.json"

BRANDS = {
 "Daivobet": "calcipotriol + betamethasone", "Wegovy": "semaglutide", "Mounjaro": "tirzepatide", "Saxenda": "liraglutide",
 "Contrave": "naltrexone/bupropion", "Duromine": "phentermine", "Xenical": "orlistat", "Champix": "varenicline", "Zyban": "bupropion SR",
 "Implanon NXT": "etonogestrel implant", "Implanon": "etonogestrel implant", "Mirena": "LNG-IUD 52 mg", "Kyleena": "LNG-IUD 19.5 mg",
 "Slinda": "drospirenone POP", "NuvaRing": "vaginal ring", "Depo-Provera": "DMPA", "EllaOne": "ulipristal", "Postinor-1": "levonorgestrel 1.5 mg",
 "Postinor": "levonorgestrel", "NorLevo": "levonorgestrel", "Livial": "tibolone", "Testogel": "testosterone gel", "Reandron": "testosterone undecanoate",
 "Nyxoid": "intranasal naloxone", "Prenoxad": "IM naloxone", "Buvidal": "depot buprenorphine", "Sublocade": "depot buprenorphine",
 "Vyvanse": "lisdexamfetamine", "MS Contin": "MR morphine", "Sevredol": "IR morphine", "Ordine": "oral morphine liquid", "Paxlovid": "nirmatrelvir/ritonavir",
 "Plaquenil": "hydroxychloroquine", "Oralair": "grass pollen SLIT tablet", "Grastek": "grass pollen SLIT tablet", "Actair": "house dust mite SLIT tablet",
 "Acarizax": "house dust mite SLIT tablet", "Staloral": "SLIT drops", "EpiPen": "adrenaline autoinjector", "Saf-T-Intima": "subcutaneous cannula",
 "Ferro-Gradual": "ferrous sulfate MR", "Ferro-F-Tab": "ferrous fumarate + folic acid", "Actrapid": "neutral insulin", "Neo-B12": "hydroxocobalamin",
 "Ostelin": "colecalciferol", "Panadol": "paracetamol", "Nurofen": "ibuprofen", "Ventolin": "salbutamol", "Symbicort": "budesonide/formoterol",
 "Seretide": "fluticasone/salmeterol", "Lantus": "insulin glargine", "Novorapid": "insulin aspart", "NovoMix": "biphasic insulin aspart", "Ozempic": "semaglutide",
 "Trulicity": "dulaglutide", "Jardiance": "empagliflozin", "Forxiga": "dapagliflozin", "Entresto": "sacubitril/valsartan", "Xarelto": "rivaroxaban",
 "Eliquis": "apixaban", "Pradaxa": "dabigatran", "Praxbind": "idarucizumab", "Clexane": "enoxaparin", "Lexapro": "escitalopram", "Zoloft": "sertraline",
 "Effexor": "venlafaxine", "Valium": "diazepam", "Xanax": "alprazolam", "Stilnox": "zolpidem", "Ritalin": "methylphenidate", "Concerta": "methylphenidate ER",
 "Strattera": "atomoxetine", "Intuniv": "guanfacine XR", "Suboxone": "buprenorphine/naloxone", "Antabuse": "disulfiram", "Campral": "acamprosate",
 "Revia": "naltrexone", "Roaccutane": "isotretinoin", "Humira": "adalimumab", "Dupixent": "dupilumab", "Xolair": "omalizumab", "Cosentyx": "secukinumab",
 "Stelara": "ustekinumab", "Keytruda": "pembrolizumab", "Tamiflu": "oseltamivir", "Valtrex": "valaciclovir", "Zovirax": "aciclovir", "Duac": "clindamycin/benzoyl peroxide",
}
VACCINES_OK = {"Priorix", "M-M-R II", "Priorix-Tetra", "ProQuad", "Varilrix", "Varivax", "Zostavax", "Shingrix", "Rotarix", "Stamaril", "Vivotif", "Abrysvo", "Boostrix", "Adacel"}

def debrand(t):
    for b, g in sorted(BRANDS.items(), key=lambda x: -len(x[0])):
        eb = re.escape(b)
        t = re.sub(rf"\s*\((?:e\.g\.\s*)?\*{{0,2}}{eb}\*{{0,2}}[^()]*?\)", "", t)  # "(Brand ...)" annotations
        t = re.sub(rf"\b{eb}\b", g, t)
    return t

def delatex(t):
    t = re.sub(r"\\text\{([^}]*)\}", r"\1", t)
    t = re.sub(r"\\frac\{([^}]*)\}\{([^}]*)\}", r"(\1)/(\2)", t)
    for a, b in [("\\times", "×"), ("\\ge", "≥"), ("\\le", "≤"), ("\\geq", "≥"), ("\\leq", "≤"), ("\\mu", "µ"), ("\\alpha", "α"), ("\\beta", "β"),
                 ("\\rightarrow", "→"), ("\\to", "→"), ("\\implies", "⇒"), ("\\pm", "±"), ("\\approx", "≈"), ("^\\circ", "°"), ("\\%", "%"), ("\\,", " "), ("\\ ", " ")]:
        t = t.replace(a, b)
    t = re.sub(r"\\\(|\\\)|\\\[|\\\]|\$\$|\$", "", t)
    t = re.sub(r"_\{([^}]*)\}", r"\1", t); t = re.sub(r"\^\{([^}]*)\}", r"\1", t)
    return t.replace("{", "").replace("}", "")

def content(path):
    s = open(path, encoding="utf-8").read()
    i = s.find("\nContent:\n")
    return s[i + 10:] if i >= 0 else s

def clean(t): return debrand(delatex(t))

def strip_tail(t):
    """Drop the chat-only 'next steps / would you like' closing block."""
    return re.split(r"\n#{2,4}\s*(?:Suggested Next|Next Steps|Next Options|What to (?:Do|Explore) Next|Recommended Next|Concrete Next|Progress Tracking|Continuing Question)", t)[0].rsplit("\nWould you like", 1)[0]

# ---------- MCQs ----------
QHEAD = re.compile(r"^#{3}\s+(?:Question|Item)\s+\d+[^\n]*$", re.M)
def mcqs_from(t, src):
    out = []
    parts = QHEAD.split(t); heads = QHEAD.findall(t)
    for h, body in zip(heads, parts[1:]):
        body = body.split("\n---\n\n### ")[0]
        lines = body.split("\n"); stem, opts, expl, phase, ans = [], [], [], "stem", -1
        for raw in lines:
            l = raw.strip()
            m = re.match(r"^[*-]\s+\*\*([A-E])[.)]\*\*\s+(.+)$", l) or re.match(r"^[*-]\s+\*\*([A-E])\)\*\*\s+(.+)$", l)
            a = re.search(r"Correct Answer:?\*{0,2}:?\s*\*{0,2}\s*([A-E])\b", l)
            if a: ans = ord(a.group(1)) - 65; phase = "expl"; continue
            if m and phase != "expl": opts.append(re.sub(r"\*\*", "", m.group(2)).strip()); phase = "opts"; continue
            if re.match(r"^\*\*(Domain|Question Type|Correct Answer)", l) or re.match(r"^#{4}\s*Answer", l): 
                if "Answer" in l: phase = "expl"
                continue
            if not l or l == "---": continue
            if phase == "stem": stem.append(re.sub(r"\*\*", "", l).lstrip("*- ").strip())
            elif phase == "expl": expl.append(re.sub(r"\*\*", "", l).lstrip("*- ").strip())
        if len(opts) == 5 and 0 <= ans < 5 and len(" ".join(stem).split()) >= 40:
            topic = re.sub(r"^#+\s*(?:Question|Item)\s+\d+:?\s*", "", h).split("(")[0].strip()
            ex = " ".join(expl)
            out.append({"title": "Recovered chat MCQ", "scenario": clean(" ".join(stem)), "options": [clean(o) for o in opts], "correct_index": ans,
                        "explanation": clean(ex)[:2400], "answer_explanation_brief": clean(ex.split(". ")[0])[:240],
                        "difficulty": "very difficult", "topic": topic.lower() or "general practice", "source": f"Recovered chat {src}", "review": "AI-drafted, unreviewed"})
    return out

# ---------- guides ----------
GUIDES = [
 ("prescribing-safety", "Prescribing Safety & Organ Toxicity", [2782]),
 ("vaccine-safety", "Vaccine Contraindications & Live/Inactivated Spacing", [2784]),
 ("biologics-antivirals", "Biologics, Antivirals, Immunomodulators & Allergen Immunotherapy", [2786]),
 ("weight-smoking", "Weight-Loss Medicines & Smoking/Vaping Cessation", [2788]),
 ("hormone-therapy", "Menopausal Hormone Therapy & Testosterone Replacement", [2790]),
 ("contraception", "Choice of Contraception", [2792, 2795]),
 ("psychiatric-assessment", "Psychiatric Assessment Algorithm", [2797]),
 ("cbt-fps", "CBT & Focused Psychological Strategies – Step by Step", [2799]),
 ("fps-stations", "FPS Practice Stations (BA, OCD ERP, Panic, Social Anxiety, PTSD)", [2801, 2803, 2805, 2807, 2809]),
 ("psychotropics", "Psychotropic Prescribing", [2811]),
 ("benzo-adhd", "Benzodiazepine Deprescribing & Adult ADHD Medicines", [2813]),
 ("addiction", "Opioid, Alcohol, Stimulant & Inhalant Use Disorders", [2815]),
 ("diabetes-hypertension", "Type 1 & 2 Diabetes and Hypertension Algorithms", [2819]),
 ("cvs-examination", "Cardiovascular Examination – Step by Step", [2729, 2731]),
 ("clinical-pathways", "Clinical Decision Pathways", [2733, 2735, 2738, 2741, 2744, 2747, 2750, 2753]),
 ("pathway-catalogue", "200 Clinical Pathways – Catalogue", [2739]),
 ("fellowship-practice", "Fellowship Practice Cases (MCQ, OSCE, CCE, StAMPS, KFP, EMQ)", [2822]),
 ("exam-blueprints", "AKT, ACRRM & MRCGP Exam Blueprints", [2761, 2763]),
]

def build():
    os.makedirs(OUT_HTML, exist_ok=True)
    files = {int(re.search(r"msg-(\d+)", f).group(1)): f for f in glob.glob(f"{RAW}/msg-*.md")}
    index = []
    for slug, title, ids in GUIDES:
        got = [i for i in ids if i in files]
        if not got: continue
        md = "\n\n---\n\n".join(clean(strip_tail(content(files[i]))) for i in got)
        md = re.sub(r"^(Here is|Here are|We remain in Chat mode|Understood)[^\n]*\n", "", md, flags=re.M)
        body = markdown.markdown(md, extensions=["tables", "fenced_code", "sane_lists"])
        open(f"{OUT_HTML}/{slug}.html", "w", encoding="utf-8").write(body)
        index.append({"slug": slug, "title": title, "sources": got})
    json.dump(index, open(f"{OUT_HTML}/index.json", "w"), indent=1)
    items, seen = [], set()
    for i in sorted(files):
        for q in mcqs_from(content(files[i]), i):
            k = q["scenario"][:120]
            if k not in seen: seen.add(k); items.append(q)
    json.dump({"mcq": items}, open(OUT_MCQ, "w"), indent=1, ensure_ascii=False)
    print(f"guides {len(index)}  mcqs {len(items)}")

if __name__ == "__main__": build()
