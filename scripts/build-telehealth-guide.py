#!/usr/bin/env python3
"""Deterministic: owner telehealth DOCX handbooks -> public/chat-guides/*.html (owner words unchanged; embedded images dropped; owner poster plates from src/assets/telehealth)."""
import json, re, subprocess, glob, os
U = "/mnt/user-uploads/project"
plates = []
for p in sorted(glob.glob("src/assets/telehealth/*.asset.json")):
    a = json.load(open(p)); t = os.path.basename(p).split(".")[0].replace("-", " ").title()
    plates.append(f'<figure style="margin:1rem 0"><img src="{a["url"]}" alt="{t}" style="width:100%;height:auto" loading="lazy"><figcaption><b>{t}</b></figcaption></figure>')
def conv(src, out, lead=""):
    h = subprocess.run(["pandoc", f"{U}/{src}", "-t", "html", "--wrap=none"], capture_output=True, text=True, check=True).stdout
    h = re.sub(r"<img[^>]*>", "", h); h = re.sub(r"<(script|style)[\s\S]*?</\1>", "", h, flags=re.I)
    h = re.sub(r"<h1([^>]*)>", r"<h2\1>", h).replace("</h1>", "</h2>")
    open(f"public/chat-guides/{out}.html", "w").write(lead + h)
conv("GP_Telehealth_Complete_Integrated_Handbook.docx", "teleconsultation", "<h2>Safety checklist and quick-reference plates</h2>" + "".join(plates))
conv("Teleconsultation_Handbook_2_2.docx", "teleconsultation-handbook")
