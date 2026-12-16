"""Remove the stool (faeces) photo section from the Atlas (owner request 9 Dec 2026). Idempotent."""
import os, re, shutil
P = "public/chat-guides/clinical-picture-atlas.html"
B = "drafts/chat-extracts/guides-backup/clinical-picture-atlas.before-stool-removal.html"
h = open(P).read()
a = h.find("<h3>3. Atlas of stool")
if a < 0:
    print("already removed"); raise SystemExit
if not os.path.exists(B): shutil.copy(P, B)
b = h.find("<h2>Purple urine bag syndrome</h2>", a)  # urine and pathology pictures stay
assert b > a
removed = h[a:b]
print("removed images:", removed.count("<img"))
print(re.sub(r"<[^>]+>", " ", removed)[:3000])
open(P, "w").write(h[:a] + h[b:])
