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
conv("GP_Telehealth_Complete_Integrated_Handbook.docx", "teleconsultation", "<p><a href=\"/telehealth-note\"><b>Teleconsultation Note Template (fill in &amp; copy) →</b></a></p><h2>Safety checklist and quick-reference plates</h2>" + "".join(plates))
conv("Teleconsultation_Handbook_2_2.docx", "teleconsultation-handbook")

# Further owner sources (Dec 2026): each kept as its own sheet, words unchanged.
import html as _h
from pypdf import PdfReader
conv("Teleconsult_Shortcuts.docx", "teleconsult-shortcuts")
conv("Telehealth_Clinical_Reference_Handbook_6.docx", "telehealth-clinical-reference")
_a = json.load(open("src/assets/telehealth/checklist-one-page-pdf.png.asset.json"))
_t = PdfReader(f"{U}/Universal_Teleconsultation_Safety_Checklist_One_Page.pdf").pages[0].extract_text()
open("public/chat-guides/teleconsult-checklist-one-page.html", "w").write(
  f'<figure><img src="{_a["url"]}" alt="Universal Teleconsultation Safety Checklist, one page" style="width:100%;height:auto"></figure>'
  "<h2>Checklist text</h2>" + "".join(f"<p>{_h.escape(l)}</p>" for l in _t.splitlines() if l.strip()))
open("public/chat-guides/telehealth-workspace.html", "w").write(
  '<p><a href="/telehealth-workspace/index.html" target="_blank" rel="noopener"><b>Open the workspace full-screen ↗</b></a></p>'
  '<iframe src="/telehealth-workspace/index.html" title="GP Telehealth Clinical Workspace" style="width:100%;height:85vh;border:1px solid #ccc;border-radius:6px"></iframe>')
