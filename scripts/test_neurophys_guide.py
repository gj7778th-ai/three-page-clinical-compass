"""Every kept line of the owner's EEG/ECG/EMG/NCS text appears in the page; 10 sections; no meta note."""
import html, re
src = re.sub(r"([a-z).])((?:Illustrative|Schematic) )", r"\1\n\2", open("drafts/chat-extracts/raw/neurophysiology-reading.txt", encoding="utf-8").read().replace("\r", ""))
page = html.unescape(re.sub(r"<[^>]+>", "\n", open("public/chat-guides/neurophysiology-reading.html", encoding="utf-8").read()))
norm = lambda s: re.sub(r"\s+", " ", s).strip()
P = norm(page)
drop = re.compile(r"^(I have interpreted|NCBI\+\d|Neurology\+\d|Frontiers\+\d|For your GP Atlas|Eeg,egg|ECG Library Basics$)", re.I)
missing = [c for l in src.split("\n") if norm(l) and not drop.match(norm(l)) for c in l.split("\t") if norm(c) and norm(c) not in P]
assert not missing, missing[:5]
assert len(re.findall(r'<h2 id="s\d+"', open("public/chat-guides/neurophysiology-reading.html").read())) == 10
assert "I have interpreted" not in page
print("ok neurophysiology guide")
