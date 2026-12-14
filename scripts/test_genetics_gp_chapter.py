"""Every word of the owner's genetics chapter must appear in the built page."""
import re, html
from collections import Counter
src = open("drafts/chat-extracts/raw/genetics-gp-chapter.txt", encoding="utf-8").read()
src = src[src.find("Genetics, Genomics and Pharmacogenomics"):]
out = html.unescape(re.sub("<[^>]+>", " ", open("public/chat-guides/genetics-gp-chapter.html", encoding="utf-8").read()))
w = lambda x: Counter(re.findall(r"[A-Za-z0-9]+", x))
missing = w(src) - w(out)
assert not missing, list(missing)[:20]
print("ok")
