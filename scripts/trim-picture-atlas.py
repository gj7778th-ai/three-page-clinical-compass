"""Owner 9 Dec 2026: the Atlas (public/chat-guides/clinical-picture-atlas.html) keeps only its pictures with
their names and captions; text before, between-section prose and text after the pictures is removed. Title "Atlas".
Deterministic, idempotent; the untrimmed page is backed up once to drafts/chat-extracts/guides-backup. Run last,
after tidy-picture-atlas.py / add-derm-posters.py."""
import pathlib, re
P = pathlib.Path("public/chat-guides/clinical-picture-atlas.html")
B = pathlib.Path("drafts/chat-extracts/guides-backup/clinical-picture-atlas-before-trim-2026-12-09.html")
s = P.read_text()
if "<!--atlas-trim-v1-->" in s: print("already trimmed"); raise SystemExit
B.parent.mkdir(parents=True, exist_ok=True)
if not B.exists(): B.write_text(s)
lines = [l for l in s.split("\n") if l.strip()]
pic = lambda l: "<img" in l or "<figure" in l
CHAT = re.compile(r"^(Absolutely|I can|I would|I will|Yes|Certainly|Sure|Daily development|Next instalment)|\b(I would develop|I can restore|Would you like)\b")
keep = []
for i, l in enumerate(lines):
    if pic(l):
        # a picture block may start with leading markers/headings on the same line (derm posters section)
        keep.append(re.sub(r"^.*?(?=<!--derm-posters-->|<section|<div|<figure)", "", l, count=1, flags=re.S)); continue
    nxt = lines[i + 1] if i + 1 < len(lines) else ""; prv = lines[i - 1] if i else ""
    if l.startswith("<h3") and (pic(nxt) or (pic(prv) and nxt.startswith('<p class="atlas-caption">'))): keep.append(l); continue  # picture name
    if l.startswith("<h2") and "Master inventory" not in l and (pic(nxt) or (nxt.startswith("<h3") and i + 2 < len(lines) and pic(lines[i + 2]))):
        keep.append(l); continue                                                           # body-system heading over pictures
    if l.startswith('<p class="atlas-caption">') and (pic(prv) or (prv.startswith("<h3") and i >= 2 and pic(lines[i - 2]))):
        text = re.sub(r"<[^>]+>", "", l).strip()
        if CHAT.search(text): continue
        keep.append(re.sub(r"\s*Diagnostic comparison: red and brown urine\s*(?=</p>)", "", l)); continue
out = "<!--atlas-trim-v1-->\n" + "\n".join(keep) + "\n"
P.write_text(out)
w = lambda t: len(re.sub(r"<[^>]+>", " ", t).split())
print("lines", len(lines), "->", len(keep), "| words", w(s), "->", w(out), "| imgs", s.count("<img"), "->", out.count("<img"))
