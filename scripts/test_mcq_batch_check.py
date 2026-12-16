"""Pre-import MCQ gate must catch short scenarios, uneven choices and answer changes, and pass a clean item."""
import importlib.util as u
s = u.spec_from_file_location("c", "scripts/check_mcq_batch.py"); c = u.module_from_spec(s); s.loader.exec_module(c)
story = " ".join(["word"] * 60)
opts = ["Oral amoxicillin", "Oral doxycycline", "Intravenous ceftriaxone", "Oral azithromycin", "Supportive care"]
clean = {"repair_key": "k1", "scenario": story, "options": opts, "correct_index": 0}
snap = {"k1": {"answer": "Oral amoxicillin", "problems": set()}}
assert c.check([clean], snap) == ([], []), "clean item flagged"
short = dict(clean, scenario="Cough for 3 days.")
assert any("under 3 lines" in r for _, r in c.check([short], snap)[0])
lop = dict(clean, options=opts[:4] + ["Admit for intravenous antibiotics, oxygen, blood cultures and senior review today"])
assert any("uneven" in r for _, r in c.check([lop], snap)[0])
four = dict(clean, options=opts[:4])
assert any("not 5" in r for _, r in c.check([four], snap)[0])
swapped = dict(clean, correct_index=1)
assert any("answer changed" in r for _, r in c.check([swapped], snap)[0])
shuffled = dict(clean, options=opts[1:] + opts[:1], correct_index=4)
assert c.check([shuffled], snap)[0] == [], "shuffle alone must not block"
old = {"k1": {"answer": "Oral amoxicillin", "problems": {"scenario under 3 lines (3 words)"}}}
assert c.check([short], old)[0] == [], "existing problem should report, not block"
print("ok mcq batch check")
