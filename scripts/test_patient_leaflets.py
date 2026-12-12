#!/usr/bin/env python3
"""Owner 9 Dec 2026: patient information leaflets must be at least 400 common general practice topics and detailed, not simple."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "public/tools/patient-info"
JSON = APP / "leaflets.json"
PAGE = APP / "index.html"
TOPICS = ROOT / "scripts/patient-leaflet-topics.json"
FIELDS = ["system","problem","name","intro","symptoms","diagnosis","home","course","treatment","review","urgent","emergency","prevention","source"]
FLOOR = {"intro":20,"symptoms":40,"diagnosis":35,"home":55,"course":25,"treatment":55,"review":20,"urgent":25,"emergency":20,"prevention":25}
BRANDS = re.compile(r"\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Mounjaro|Wegovy|Saxenda|Duromine|Contrave|Xenical|Eliquis|Xarelto|Pradaxa|Lasix|Nexium|Somac|Seroquel|Zyprexa|Risperdal|Tramal|Targin|Palexia)\b", re.I)
ALLOWED = ["https://www.healthdirect.gov.au/","https://www.healthdirect.gov.au/conditions","https://www.healthdirect.gov.au/medicines","https://www.betterhealth.vic.gov.au/health/healthyliving","https://www.racgp.org.au/clinical-resources/clinical-guidelines","https://www.cancer.org.au/","https://www.cancer.org.au/cancer-information","https://www.diabetesaustralia.com.au/","https://www.heartfoundation.org.au/","https://lungfoundation.com.au/","https://www.kidney.org.au/","https://arthritis.org.au/","https://www.sane.org.au/","https://www.beyondblue.org.au/","https://www.pregnancybirthbaby.org.au/"]

def words(s): return len(re.findall(r"\S+", str(s or "")))
def bullets(s): return [l for l in str(s or "").split("\n") if l.strip().startswith("- ")]

def main():
    leaflets = json.loads(JSON.read_text())
    assert len(leaflets) >= 400, f"only {len(leaflets)} leaflets; owner asked for at least 400"
    seen = set()
    for d in leaflets:
        key = (d.get("system"), d.get("name"))
        assert key not in seen, f"duplicate leaflet {key}"
        seen.add(key)
        for f in FIELDS:
            assert str(d.get(f, "")).strip(), f"{key} missing {f}"
        for f, n in FLOOR.items():
            assert words(d[f]) >= n, f"{key} {f} too short ({words(d[f])} < {n} words)"
        assert words(d["symptoms"]) + words(d["home"]) + words(d["treatment"]) + words(d["diagnosis"]) + words(d["course"]) >= 200, f"{key} not detailed enough"
        for f in ["symptoms","home","treatment","urgent","emergency"]:
            assert len(bullets(d[f])) >= 2, f"{key} {f} needs at least 2 bullet lines"
        assert not BRANDS.search(json.dumps(d)), f"{key} contains a brand name"
        assert d["source"].strip() in ALLOWED, f"{key} source not in the allowed list: {d['source']}"
        assert re.search(r"000|ambulance|emergency number|emergency department", d["emergency"], re.I), f"{key} emergency must name emergency help"
        assert not re.search(r"[#*_`]", json.dumps(d)), f"{key} contains markdown markup"
    page = PAGE.read_text()
    m = re.search(r"const DATA=(\[.*?\]);\s*(?=const \$=)", page, re.S)
    assert m, "inline DATA array not found in the app page"
    inline = json.loads(m.group(1))
    assert len(inline) == len(leaflets), f"app page carries {len(inline)} leaflets but leaflets.json has {len(leaflets)}"
    assert {d["name"] for d in inline} == {d["name"] for d in leaflets}, "app page and leaflets.json hold different leaflets"
    assert ".sheet p{white-space:pre-line" in page, "bullet lines will not print on separate lines"
    topics = json.loads(TOPICS.read_text())
    have = {d["name"] for d in leaflets}
    stale = [n for n in json.loads((ROOT / "scripts/patient-leaflet-replace.json").read_text()) if n not in have]
    assert not stale, f"replace list names leaflets that are not in the app: {stale}"
    missing = [t["name"] for t in topics if t["name"] not in have]
    print(f"ok {len(leaflets)} leaflets; {len(missing)} of {len(topics)} planned topics still to write")
    if missing: print("missing:", ", ".join(missing[:10]))

if __name__ == "__main__":
    try:
        main()
    except AssertionError as e:
        print("FAIL", e); sys.exit(1)


def test_no_country_specific_help():
    import json as _j
    html = open(PAGE if 'PAGE' in globals() else 'public/tools/patient-info/index.html').read()
    assert 'Where to get more help' not in html
    for d in _j.load(open('public/tools/patient-info/leaflets.json')):
        for k, v in d.items():
            if k != 'source' and isinstance(v, str):
                assert not re.search(r"\b1[38]00 ?\d|\b13 \d{2} \d{2}|https?://|www\.", v), (d['name'], k)
