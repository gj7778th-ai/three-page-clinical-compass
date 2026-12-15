"""Deterministic: owner upload 'Clinical history-taking beyond SOCRATES' -> public/chat-guides/history-beyond-socrates.html.
Drops only the owner's typed request (first text line). Every other line is kept."""
import html, re, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-uploads/projects/f532aeb2-2279-410b-b067-df582344f277/Socrates_mnemonic_does_not_work_for_every_pasted-2.txt"
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/chat-guides/history-beyond-socrates.html"
lines = [l.strip() for l in open(SRC, encoding="utf-8").read().replace("\r", "").split("\n")]
lines = [l for l in lines if l]
lines = lines[1:]  # owner prompt
chips = {i for i, l in enumerate(lines) if re.fullmatch(r"\+\d+", l)}
chips |= {i - 1 for i in chips}
lines = [l for i, l in enumerate(lines) if i not in chips]  # pasted source chips (e.g. "RACGP", "+2")
HEAD = re.compile(r"^\d+(\.\d+)*\.?\s+\S")
def is_para(l): return len(l) >= 90 or (len(l.split()) >= 12 and l.endswith((".", ":", "?")))
HEADERS = [("Letter","Component","Question"),("Letter","Meaning","Question"),("Nature of presentation","Preferred framework"),("System","Presentations"),
 ("Presentation","Additional discriminating questions"),("Presentation","Discriminating questions"),("Clinical pattern","Possible causes"),
 ("Before","During","After"),("Component","Questions"),("Letter","Component"),("Letter","Meaning")]
e = html.escape; out = []; run = []; dropped = []
def key(c): return (len(c) <= 3 or (len(c) <= 4 and c.isupper())) and c[:1].isupper() and not c.endswith(("?", "."))
def hdr_at(r, i): return next((h for h in HEADERS if tuple(r[i:i+len(h)]) == h), None)
def table(head, rows):
    t = "<table>" + ("<thead><tr>" + "".join(f"<th>{e(c)}</th>" for c in head) + "</tr></thead>" if head else "")
    w = max([len(head or ())] + [len(r) for r in rows])
    return t + "<tbody>" + "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in r) + "<td></td>" * (w - len(r)) + "</tr>" for r in rows) + "</tbody></table>"
def letter_rows(r, i):
    rows = []
    while i < len(r) and key(r[i]) and i + 1 < len(r) and not key(r[i+1]):
        j = i + 1
        while j < len(r) and not key(r[j]) and j - i < 3 and not hdr_at(r, j) and not r[j].endswith(":"): j += 1
        rows.append(r[i:j]); i = j
    return rows, i
def flush():
    global run
    r = run; run = []; i = 0; items = []
    def li():
        nonlocal items
        if items: out.append("<ul>" + "".join(f"<li>{e(c)}</li>" for c in items) + "</ul>"); items = []
    while i < len(r):
        h = hdr_at(r, i)
        if h:
            li(); i += len(h)
            if h[0] == "Letter":
                rows, i = letter_rows(r, i)
                if len(h) == 2 and any(len(x) == 3 for x in rows): h = h + ("Question",)
            else:
                rows = []
                while i + len(h) <= len(r) and not hdr_at(r, i) and not r[i].endswith(":"):
                    rows.append(r[i:i+len(h)]); i += len(h)
            out.append(table(h, rows)); continue
        if key(r[i]) and i + 1 < len(r) and not key(r[i+1]):
            rows, j = letter_rows(r, i)
            if len(rows) >= 1: li(); out.append(table(None, rows)); i = j; continue
        if hdr_at(r, i + 1) or r[i].endswith(":"):
            li(); out.append(f"<h4>{e(r[i])}</h4>"); i += 1; continue
        items.append(r[i]); i += 1
    li()
for i, l in enumerate(lines):
    if i == 0: out.append(f"<h1>{e(l)}</h1>"); continue
    if HEAD.match(l) and len(l) < 110: flush(); out.append(f"<h{3 if re.match(r'^\d+\.\d+', l) else 2}>{e(l)}</h{3 if re.match(r'^\d+\.\d+', l) else 2}>"); continue
    if is_para(l): flush(); out.append(f"<p>{e(l)}</p>"); continue
    run.append(l)
flush()
open(OUT, "w", encoding="utf-8").write("\n".join(out) + "\n")
src_words = sum(len(l.split()) for l in lines)
txt = re.sub(r"<[^>]+>", " ", "\n".join(out)); txt = html.unescape(txt)
print({"lines": len(lines), "srcWords": src_words, "outWords": len(txt.split())})
# owner 16 Dec 2026: GitHub clinical edits re-applied after every rebuild
import owner_corrections
print({"ownerCorrections": owner_corrections.apply("public/chat-guides/history-beyond-socrates.html", OUT)})
