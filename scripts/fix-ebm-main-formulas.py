#!/usr/bin/env python3
"""Deterministic, idempotent repair of the main Medical Statistics & EBM page (no model call, no wording change):
1. typesets the owner's formulas that were showing as raw code ([NNT=\\frac{1}{ARR}...]) as readable fractions,
   keeping the original line in data-tex; 2. removes an abbreviation explanation printed twice in a row
   ("ROC (x) (x)" -> "ROC (x)") and any explanation that had been inserted inside a formula.
Run after build-ebm-chapter.py / add-ebm-calculations.py. Usage: python3 scripts/fix-ebm-main-formulas.py [--check]"""
import html, re, sys
from pathlib import Path
G = Path("public/chat-guides/medical-statistics.html")
STYLE = ('<style id="ebm-math">.ebm-math{font-weight:700;background:#eef6f8;padding:.45em .7em;border-left:4px solid #267b8f;'
         'overflow-x:auto;white-space:nowrap;font-size:1.02em}.ebm-frac{display:inline-flex;flex-direction:column;'
         'vertical-align:middle;text-align:center;margin:0 .2em;line-height:1.25}.ebm-frac>span:first-child{border-bottom:1.5px solid currentColor;'
         'padding:0 .3em}.ebm-frac>span:last-child{padding:0 .3em}.ebm-root{border-top:1.5px solid currentColor;padding:0 .15em}</style>')

def group(s, i):
    """s[i] == '{' -> (content, index after the closing brace)."""
    assert s[i] == "{", s[i:i + 20]
    d, j = 0, i
    while True:
        d += s[j] == "{"; d -= s[j] == "}"
        if d == 0: return s[i + 1:j], j + 1
        j += 1

def tex(s):
    out, i = "", 0
    while i < len(s):
        if s.startswith("\\frac", i):
            a, j = group(s, i + 5); b, j = group(s, j)
            out += f'<span class="ebm-frac"><span>{tex(a)}</span><span>{tex(b)}</span></span>'; i = j
        elif s.startswith("\\text", i):
            a, j = group(s, i + 5); out += html.escape(a, quote=False); i = j
        elif s.startswith("\\sqrt", i):
            a, j = group(s, i + 5); out += f'√<span class="ebm-root">{tex(a)}</span>'; i = j
        elif s.startswith("\\times", i): out += " × "; i += 6
        elif s.startswith("\\%", i): out += "%"; i += 2
        elif s.startswith("\\$", i): out += "$"; i += 2
        elif s[i] == "^":
            if s[i + 1] == "{": a, j = group(s, i + 1)
            else: a, j = s[i + 1], i + 2
            out += f"<sup>{tex(a)}</sup>"; i = j
        elif s[i] == "_":
            if s[i + 1] == "{": a, j = group(s, i + 1)
            else: a, j = s[i + 1], i + 2
            out += f"<sub>{tex(a)}</sub>"; i = j
        elif s[i] == "=": out += " = "; i += 1
        elif s[i] == "-" and not (i and s[i - 1] == "+") and not s.startswith("-=", i) and not (i and s[i - 1] == "R" and s.startswith("-=", i)):
            out += " − "; i += 1
        elif s[i] == "\\": raise ValueError("unhandled command: " + s[i:i + 12])
        else: out += html.escape(s[i], quote=False); i += 1
    return out

def formula(m):
    src = html.unescape(m.group(1))
    src = re.sub(r" \([A-Za-z][^()]*\)", "", src)          # explanation inserted inside a formula
    body = tex(src.replace("LR-=", "LR−=").replace("LR+=", "LR+="))
    body = re.sub(r"\s+", " ", body).strip()
    return f'<p class="ebm-math" data-tex="{html.escape(src)}">{body}</p>'

s = G.read_text()
n_f = len(re.findall(r"<p>\[([^<]*(?:\\|=)[^<]*)\]</p>", s))
t = re.sub(r"<p>\[([^<]*(?:\\|=)[^<]*)\]</p>", formula, s)
t, n_d = re.subn(r"(\(([^()<>]{3,90})\)) \(\2\)", r"\1", t)
if n_f and 'id="ebm-math"' not in t:
    t = t.replace("<!--owner-full-chapter-->", STYLE + "<!--owner-full-chapter-->", 1)
    assert 'id="ebm-math"' in t
strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))
assert "\\frac" not in strip(t) and "\\text" not in strip(t), "raw formula code remains"
print(f"formulas typeset: {n_f}; doubled explanations removed: {n_d}")
if "--check" in sys.argv: sys.exit(1 if (n_f or n_d) else 0)
G.write_text(t)
