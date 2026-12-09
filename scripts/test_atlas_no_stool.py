import re
h=open("public/chat-guides/clinical-picture-atlas.html").read()
assert not re.search(r"stool|melaena|bristol", h, re.I), "stool pictures still on Atlas"
assert h.count("<img")==343, h.count("<img")
assert "Purple urine bag syndrome" in h and "Colorectal carcinoma" in h
print("ok")
