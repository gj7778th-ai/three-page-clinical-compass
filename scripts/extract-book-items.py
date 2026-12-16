#!/usr/bin/env python3
"""DEVELOPMENT ONLY. Splits uploaded question books (text from pdftotext or OCR) into page chunks
under drafts/book-extracts/<book>/chunks.json for reworded import via
`bun scripts/generate-exam-items.mjs --from-draft <book>`. Never served; deterministic; exclusive create.
Usage: python3 scripts/extract-book-items.py <book-id> <text-file> "<Book title>" [pages-per-chunk]"""
import json, os, re, sys

book, src, title = sys.argv[1], sys.argv[2], sys.argv[3]
per = int(sys.argv[4]) if len(sys.argv) > 4 else 4
pages = open(src, encoding="utf-8", errors="ignore").read().split("\f")
chunks = []
for i in range(0, len(pages), per):
    text = re.sub(r"[ \t]+", " ", "\n".join(pages[i:i + per])).strip()
    qs = len(re.findall(r"(?m)^\s*\d{1,3}\.?\s+[A-Z]", text))
    if len(text) > 400 and qs:
        chunks.append({"id": f"{book}-{i // per:04d}", "pages": [i + 1, min(i + per, len(pages))], "questionMarkers": qs, "text": text})
out = f"drafts/book-extracts/{book}"
os.makedirs(out, exist_ok=True)
with open(f"{out}/chunks.json", "x", encoding="utf-8") as f:
    json.dump({"book": book, "title": title, "chunks": chunks}, f)
print(json.dumps({"book": book, "pages": len(pages), "chunks": len(chunks), "questionMarkers": sum(c["questionMarkers"] for c in chunks)}))
