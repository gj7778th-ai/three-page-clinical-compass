"""Owner's Medical Statistics & EBM question book (scripts/ebm) -> drafts/ai-generated/exam/ebm-questions.json.
Deterministic, words unchanged; merged into MCQ/EMQ banks by import-exam-studio.py (owner plan 9 Dec 2026)."""
import json, re
Q = open("scripts/ebm/02_Question_Book.md").read(); A = open("scripts/ebm/03_Answers_and_Explanations.md").read()
ans = {m[0].strip(): (m[1], m[2].strip()) for m in re.findall(r"\*\*((?:MCQ|Revision) \d+|\d+\.\d+) — ([A-Z])\.[^:]*:\*\*\s*(.+)", A)}
def blocks(pat, text): return [(m.group(1), m.group(2)) for m in re.finditer(pat, text, re.S)]
mcq = []
for name, body in blocks(r"### ((?:MCQ|Revision) \d+)\n(.*?)(?=\n### |\n## |\Z)", Q):
    opts = re.findall(r"^- [A-Z]\. (.+)$", body, re.M); stem = body.split("\n- ")[0].strip()
    a = ans.get(name)
    if not a or not opts: continue
    mcq.append({"title": "Medical statistics", "scenario": stem, "question_type": "investigation", "options": opts, "correct_index": ord(a[0]) - 65,
                "explanation": a[1], "topic": "Medical Statistics & EBM", "source": "Owner – Medical Statistics & EBM chapter", "level": "Moderate", "owner_ebm": True})
emq = []
for m in re.finditer(r"### EMQ (\d+): (.+?)\n(.*?)(?=\n### |\n## |\Z)", Q, re.S):
    n, theme, body = m.groups()
    opts = re.findall(r"^- [A-Z]\. (.+)$", body, re.M)
    vs = []
    for vid, stem in re.findall(r"\*\*(\d+\.\d+)\.\*\* (.+)", body):
        a = ans.get(vid)
        if a: vs.append({"stem": stem.strip(), "answer_index": ord(a[0]) - 65, "answer_text": opts[ord(a[0]) - 65], "brief_explanation": a[1]})
    emq.append({"theme": theme.strip(), "lead_in": "For each scenario, choose the single best option.", "question_type": "other", "options": opts, "vignettes": vs, "topic": "Medical Statistics & EBM", "source": "Owner – Medical Statistics & EBM chapter", "level": "Moderate", "owner_ebm": True})
json.dump({"mcq": mcq, "emq": emq}, open("drafts/ai-generated/exam/ebm-questions.json", "w"), indent=1)
print("mcq", len(mcq), "emq sets", len(emq), "cases", sum(len(e["vignettes"]) for e in emq))
