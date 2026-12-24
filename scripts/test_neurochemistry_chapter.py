"""Every word of the owner's neurochemistry chapter (bar the package picture list) is on the page."""
import re, html, importlib.util, pathlib
spec = importlib.util.spec_from_file_location('b', pathlib.Path(__file__).with_name('build-neurochemistry-chapter.py')); b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
def words(s): return re.findall(r"[A-Za-z0-9]+", s.lower())
def test_all_words_kept():
    md = re.sub(r'!\[[^\]]*\]\([^)]+\)', '', b.source_text()).split('\n', 1)[1]  # the title line is the page heading
    page = html.unescape(re.sub(r'<style>.*?</style>|<nav class="nc-toc">.*?</nav>|<figure.*?</figure>|<[^>]+>', ' ', b.OUT.read_text(encoding='utf-8'), flags=re.S))
    md = re.sub(r'(?m)^\s*\d+\.\s+(?=\S)', '', md)  # list numbers are drawn by the browser; heading numbers stay
    page = re.sub(r'(?m)^\s*\d+\.\s+(?=\S)', '', page)
    src = [w for w in words(md) if not w.isdigit()]; got = [w for w in words(page) if not w.isdigit()]
    assert src == got, next((i, src[i:i+6], got[i:i+6]) for i in range(min(len(src), len(got))) if src[i] != got[i]) if src[:len(got)] != got[:len(src)] else (len(src), len(got))
def test_held_pictures_absent():
    out = b.OUT.read_text(encoding='utf-8')
    assert out.count('<figure') == 9 and 'overview' not in out.lower().split('<div class="nc">')[1][:3000]
