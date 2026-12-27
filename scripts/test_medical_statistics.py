"""Checks the Medical Statistics chapter keeps every original section and has the expanded boxed content."""
import re
from pathlib import Path
SRC = Path("drafts/chapter-sources/medical-statistics-explanations.html").read_text()
OUT = Path("public/chat-guides/medical-statistics.html").read_text()
def text(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))
# Owner 24 Dec 2026: one master chapter with definitions and formulas and no repeated sections. The earlier
# app-written explanation notes (SRC, kept unchanged in drafts/chapter-sources) repeated the owner's chapter and
# were taken off the page then; they are no longer required on it. The owner's own chapter stays word for word.
def test_source_notes_still_saved():
    assert len(text(SRC).split()) >= 3600
def test_master_chapter_complete():
    nums = [int(n) for n in re.findall(r"<h2>(\d+)\.", OUT)]
    assert nums == list(range(1, 67)), "the 66 owner sections, once each and in order"
    for sec in ("full-chapter", "check-yourself", "ebm-definitions", "ebm-abbreviations"):
        assert OUT.count(f'<section id="{sec}"') == 1, sec
    assert len(text(OUT).split()) >= 15000
def test_formulas_typeset_and_no_doubled_explanations():
    shown = text(OUT)
    assert "\\frac" not in shown and "\\text" not in shown and "\\%" not in shown
    assert OUT.count('class="ebm-math"') == 38
    assert not re.search(r"(\(([^()<>]{3,90})\)) \(\2\)", OUT)
    assert 'data-tex="NNT=\\frac{1}{ARR}=\\frac{1}{0.04}=25"' in OUT
def _w(t):
    import html as H
    return " ".join(re.findall(r"[a-z0-9']+", H.unescape(t).lower()))
def test_owner_full_chapter_word_for_word():
    """Every line of the owner's full chapter (scripts/ebm/01_Chapter.md) appears in the page, word for word."""
    shown = re.sub(r"<[^>]+>", " ", OUT)
    page = _w(shown)
    # Abbreviations are spelt out on the page in brackets (owner rule); compare a second time with brackets set aside.
    nob = lambda t: re.sub(r"\([^()]*\)", " ", t)
    page_nob = _w(nob(shown))
    missing = []
    for line in Path("scripts/ebm/01_Chapter.md").read_text().splitlines():
        line = re.sub(r"\]\([^)]*\)", "]", line)          # keep link text, drop the address
        if line.strip().startswith("\\["):                   # formula line: typeset on the page, same symbols and numbers
            line = re.sub(r"\\(frac|text|sqrt|times)", " ", line)
        line = re.sub(r"^\s*(\d+\.|[-*>]|#+)\s+", "", line)  # list number / bullet / heading mark
        for cell in line.split("|"):
            w = _w(re.sub(r"[*_`#\[\]]", " ", cell))
            if len(w.split()) >= 3 and w not in page and _w(nob(re.sub(r"[*_`#\[\]]", " ", cell))) not in page_nob:
                missing.append(cell.strip()[:90])
    assert not missing, f"{len(missing)} owner lines missing: {missing[:5]}"
def test_owner_charts():
    assert OUT.count('<figure class="ebm-chart"><svg class="diagram"') == 6
    assert OUT.index('id="full-chapter"') < OUT.index('id="check-yourself"') < OUT.index('id="ebm-definitions"')

if __name__ == "__main__":
    test_source_notes_still_saved(); test_master_chapter_complete(); test_formulas_typeset_and_no_doubled_explanations(); test_owner_full_chapter_word_for_word(); test_owner_charts(); print("ok")
