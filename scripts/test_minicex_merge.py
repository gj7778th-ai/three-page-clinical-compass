"""ACRRM miniCEX upload (owner 11 Dec 2026): all 15 upload sections map to a sheet and every point is present after rebuild."""
import re, importlib.util as u
s = u.spec_from_file_location("p", "drafts/chat-extracts/exam-modules/minicex/points.py"); m = u.module_from_spec(s); s.loader.exec_module(m)
SECTIONS = {"respiratory": "resp", "cardiovascular": "cvs", "gastrointestinal": "abdo", "endocrine": "general", "nervous upper": "cns", "nervous lower": "pns",
            "cervical spine": "spine", "shoulder": "shoulder", "knee": "knee", "thoracolumbar spine": "spine", "mental state": "mse", "neonate": "neonate",
            "first antenatal": "obstetric", "paediatric ENT": "child", "paediatric chest": "child"}
assert len(SECTIONS) == 15 and all(v in m.P for v in SECTIONS.values())
for slug, pts in m.P.items():
    t = re.sub(r"<[^>]+>", " ", open(f"public/exam-modules/{slug}.html").read())
    for _, have, point in pts: assert re.search(have, t, re.I), (slug, point)
print("ok minicex merge")
