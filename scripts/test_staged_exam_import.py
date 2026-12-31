"""College bank import: ids unique and stable, keys valid, level mix by exam group, no Australian-only wording overseas."""
import json, glob, re, importlib.util
s = importlib.util.spec_from_file_location("m", "scripts/import-staged-exam-banks.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
items = [it for f in sorted(glob.glob("exam-bank/exam-studio/college/mcq-*.json")) for it in json.load(open(f))["items"]]
def test_ids_and_keys():
    assert len({it["sid"] for it in items}) == len(items) > 0
    main = {it["sid"] for f in glob.glob("exam-bank/exam-studio/mcq-*.json") for it in json.load(open(f))["items"]}
    assert not main & {it["sid"] for it in items}
    for it in items: assert len(it["options"]) == 5 and 0 <= it["correct_index"] < 5 and it["explanation"]
def test_levels_by_group():
    for it in items:
        if set(it["exams"]) & {"amc", "plab2", "mccqe", "nzrex"}: assert it["level"] != "Very difficult"
        assert it["level"] == m.level_for({"facrrm": "acrrm", "plab2": "plab"}.get(it["exams"][0], it["exams"][0]), it["id"])
def test_no_australian_wording_overseas():
    for it in items:
        if set(it["exams"]) & {"plab2", "mrcgp", "mccqe", "ccfp", "nzrex"}: assert not m.AU_ONLY.search(it["scenario"] + " ".join(it["options"]) + it["explanation"])
