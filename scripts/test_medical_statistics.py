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
if __name__ == "__main__":
    test_original_headings_kept(); test_original_words_kept(); test_expanded(); print("ok")
