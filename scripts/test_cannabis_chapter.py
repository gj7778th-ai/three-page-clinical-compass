import re, html, pathlib, importlib.util
R = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("b", R/"scripts/build-cannabis-chapter.py"); b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
page = (R/"public/chat-guides/cannabis-ten-indications.html").read_text()
def norm(t): return re.sub(r" ([,.:;)])", r"\1", re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip().lower())
def test_words():
    txt = norm(page); src = b.debrand(b.SRC.read_text())
    miss = []
    for line in src.splitlines():
        for cell in re.split(r"\|", re.sub(r"[*#`>]|- \[ \] |^\d+\. |^- ", "", line)):
            c = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cell).strip()
            c = re.sub(r"^\d+(\.\d+)?\.? ", "", c)
            if len(c.split()) >= 3 and norm(c) not in txt: miss.append(c)
    assert not miss, miss[:5]
def test_structure():
    assert page.count("<div") == page.count("</div>")
    assert page.count("<section") == page.count("</section>")
    assert len(re.findall(r"<img ", page)) == 11
    assert "<h1>" not in page and not re.search(r"sativex|epidyolex|marinol|cesamet", page, re.I)

def test_pharmacology():
    spec2 = importlib.util.spec_from_file_location("ph", R/"scripts/build-cannabis-pharmacology.py"); ph = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(ph)
    pg = (R/"public/chat-guides/cannabis-pharmacology.html").read_text(); txt = norm(pg)
    miss = [l for l in ph.source().splitlines() if not l.lstrip().startswith(("<", "@@")) and len(l.split()) >= 4
            and norm(markdown_inline(l)) not in txt]
    assert not miss, miss[:5]
    assert pg.count("<div") == pg.count("</div>") and len(re.findall(r"<img ", pg)) == 12 and "<h1>" not in pg

def markdown_inline(l):
    import markdown
    return markdown.markdown(re.sub(r"^#+ |^\s*- \[ \] ", "", l))

if __name__ == "__main__":
    test_words(); test_structure(); test_pharmacology(); print("ok")
