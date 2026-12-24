"""Every word of the owner's diet and rehabilitation handbooks is on its chapter page (page headers and numbers aside)."""
import re, html, pathlib, pdfplumber, importlib.util, collections
spec = importlib.util.spec_from_file_location('b', pathlib.Path(__file__).with_name('build-diet-handbooks.py')); b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
def words(s): return re.findall(r"[A-Za-z][A-Za-z0-9]+", s.lower())
def test_words_kept():
    for slug, name in b.BOOKS.items():
        page = collections.Counter(words(html.unescape(re.sub(r'<style>.*?</style>|<nav class="dh-toc">.*?</nav>|<[^>]+>', ' ', (b.OUT / f'{slug}.html').read_text(encoding='utf-8'), flags=re.S))))
        src = collections.Counter()
        for p in pdfplumber.open(b.SRC / name).pages:
            for l in p.extract_text_lines():
                if l['top'] > 795 or 'Times' in l['chars'][0]['fontname']: continue
                src.update(words(l['text'].replace('(cid:127)', ' ')))
        _, toc = b.convert(b.SRC / name)
        running = set(words(' '.join(toc)))  # a running heading repeated on every page is shown once
        missing = {w: n - page[w] for w, n in src.items() if page[w] < n and not (w in running and page[w] > 0)}
        assert not missing, (slug, dict(list(missing.items())[:12]))
