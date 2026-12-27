"""Turns leftover typesetting code in recovered chat text into plain readable symbols, deterministically.
"(\\ge 100\\text{--}110\\text{ mmHg})" -> "≥ 100–110 mmHg"; "(\\mu\\text{g/kg})" -> "micrograms/kg". Numbers and words are untouched."""
import re
GROUP = re.compile(r'\(((?:[^()<]|\([^()<]*\))*\\[a-zA-Z]+(?:[^()<]|\([^()<]*\))*)\)')
def _one(m):
    t = m.group(1)
    t = re.sub(r'\\mu\s*\\text\{g', r'\\text{micrograms', t)
    t = re.sub(r'\\text\{([^{}]*)\}', r'\1', t)
    t = re.sub(r'_\{([^{}]*)\}', r'<sub>\1</sub>', t)
    t = re.sub(r'_([A-Za-z0-9])', r'<sub>\1</sub>', t)
    t = t.replace('^\\circ', '°').replace('\\rightarrow', '→').replace('\\ge', '≥').replace('\\le', '≤').replace('\\sum', 'Σ').replace('\\ ', ' ').replace('--', '–')
    if '\\' in t: raise ValueError('unhandled typesetting code: ' + m.group(0))
    return re.sub(r'\s+', ' ', t).strip()
def plain(html_text):
    return GROUP.sub(_one, html_text)
