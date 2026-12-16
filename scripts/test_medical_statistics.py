"""Checks the Medical Statistics chapter keeps every original section and has the expanded boxed content."""
import re
from pathlib import Path
SRC = Path("drafts/chapter-sources/medical-statistics-explanations.html").read_text()
OUT = Path("public/chat-guides/medical-statistics.html").read_text()
def text(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))
def test_original_headings_kept():
    for h in re.findall(r"<h3>(\d+\..*?)</h3>", SRC):
        assert f"<h3>{h}</h3>" in OUT
def test_original_words_kept():
    out = text(OUT)
    for chunk in re.split(r"(?<=[.!?])\s", text(SRC)):
        chunk = chunk.strip()
        if len(chunk) > 20:
            assert chunk in out, chunk[:80]
def test_expanded():
    nums = {int(n) for n in re.findall(r"<h3>(\d+)\.", OUT)}
    assert set(range(1, 38)) <= nums
    assert OUT.count('class="ms-box') >= 200
    assert len(text(OUT).split()) >= 15000
def _w(t):
    import html as H
    return " ".join(re.findall(r"[a-z0-9']+", H.unescape(t).lower()))
def test_owner_full_chapter_word_for_word():
    """Every line of the owner's full chapter (scripts/ebm/01_Chapter.md) appears in the page, word for word."""
    page = _w(re.sub(r"<[^>]+>", " ", OUT))
    missing = []
    for line in Path("scripts/ebm/01_Chapter.md").read_text().splitlines():
        line = re.sub(r"\]\([^)]*\)", "]", line)          # keep link text, drop the address
        line = re.sub(r"^\s*(\d+\.|[-*>]|#+)\s+", "", line)  # list number / bullet / heading mark
        for cell in line.split("|"):
            w = _w(re.sub(r"[*_`#\[\]]", " ", cell))
            if len(w.split()) >= 3 and w not in page:
                missing.append(cell.strip()[:90])
    assert not missing, f"{len(missing)} owner lines missing: {missing[:5]}"
def test_owner_charts():
    assert OUT.count('<figure class="ebm-chart"><svg class="diagram"') == 6
    assert OUT.index('id="full-chapter"') < OUT.index('id="additional-notes"')

if __name__ == "__main__":
    test_original_headings_kept(); test_original_words_kept(); test_expanded(); test_owner_full_chapter_word_for_word(); test_owner_charts(); print("ok")
