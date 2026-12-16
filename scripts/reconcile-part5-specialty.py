#!/usr/bin/env python3
"""Reconcile the 268 Part 5 specialty source topics (drafts/chapter-sources/part5-expanded-*.json) against the condition
catalogue. Decisions are explicit (made by reading the candidate matches), never fuzzy at run time:
  link  = a built monograph already covers the concept; no new sheet, cross-link only
  fill  = an unbuilt catalogue entry is the same concept; the sheet is written under that existing number
  done  = covered by a record already authored in scripts/specialty-conditions/*.txt
  merge = same concept as another topic in this list; covered by that topic's sheet
  new   = no catalogue entry; keeps the number PR 43 gave it when one exists, otherwise a new number
Writes scripts/specialty-conditions/reconcile.json and the seed packs in drafts/specialty-conditions/seeds."""
import json, glob, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
LINK = {5:2878,10:254,11:4637,12:4650,13:273,14:249,15:905,17:4647,18:2960,19:2963,20:2903,23:2933,25:2943,26:666,27:3024,28:1799,29:1719,30:1735,31:829,42:645,46:4613,54:3666,57:3670,59:3671,61:3091,78:4636,80:4649,81:4652,82:4631,83:4654,84:4634,104:4577,111:2967,114:4574,115:3908,116:3005,119:2907,120:2881,122:3896,136:1756,137:1565,138:1690,139:1853,143:1619,145:1825,146:1677,147:1561,148:1666,149:1841,150:4558,152:574,154:1821,155:1533,156:1820,157:1794,158:1793,159:4566,160:1740,161:1664,162:1718,163:1697,164:1708,165:1705,166:1699,167:1721,175:618,195:3117,201:4646,205:4653,207:4572,213:2885,219:2936,222:3437,223:4571,225:4579,226:4569,242:275,264:1712,265:4592,267:3672,268:4655}
FILL = {37:4482,56:2550,66:3915,69:4575,71:4586,73:2968,77:2965,79:4642,105:797,125:2944,140:760,153:831,253:4484,33:1221,67:3023}
DONE = {34:"Acute mountain sickness",88:"Jet lag disorder",89:"Travel-related venous thromboembolism",90:"Fitness to fly after surgery, pneumothorax and acute illness",91:"Aircrew fatigue and microsleep",94:"Arterial gas embolism in divers",95:"Pulmonary barotrauma of ascent",96:"Immersion pulmonary oedema",98:"Nitrogen narcosis",99:"Oxygen toxicity in diving",100:"Inner ear and sinus barotrauma in divers",101:"C796",102:"C798",187:"In-flight hypoxaemia and fitness to fly with lung disease",196:"Motion sickness",259:"Motion sickness",261:"Decompression sickness",262:"High-altitude pulmonary oedema",263:"High-altitude cerebral oedema",211:"Sleep disturbance and periodic breathing at altitude"}
MERGE = {215:69,212:106,258:106}
DOMAIN = {"Sports medicine":"Sports Medicine","Occupational medicine":"Occupational Medicine","Addiction medicine":"Addiction Medicine","Infectious diseases":"Infectious Diseases","Insects and arthropods":"Bites, Stings & Arthropods","Aviation and Travel Medicine":"Aviation Medicine","Aviation and in-flight medicine":"Aviation Medicine","Marine medicine and envenomation":"Marine Bites & Stings","Parasitic infections":"Parasitic Infections","Travel medicine":"Travel Medicine","Geriatrics":"Geriatric Medicine","Bites and clinical toxicology":"Clinical Toxicology","Diving medicine":"Diving & Hyperbaric Medicine","Zoonotic diseases":"Zoonoses","Expedition and wilderness medicine":"Expedition & Wilderness Medicine","Palliative care":"Palliative Care","Environmental medicine":"Environmental Medicine","Plant-related disease":"Plant-Related Disease","High altitude medicine":"High-Altitude Medicine","Clinical toxicology":"Clinical Toxicology"}
DOMAIN_OVERRIDE = {"Dog bite":"Bites, Stings & Arthropods","Cat bite":"Bites, Stings & Arthropods","Human bite":"Bites, Stings & Arthropods","Funnel-web spider bite":"Envenomation","Redback spider envenomation":"Envenomation","Australian snakebite":"Envenomation","Sea snake bite":"Envenomation"}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()

def main():
    cat = {c["n"]: c for c in json.load(open("src/data/conditions.json"))}
    mons = {}
    for f in sorted(glob.glob("drafts/chapter-sources/part5-expanded-*.json")):
        for m in json.load(open(f))["monographs"]: mons[m["title"]] = (os.path.basename(f), m)
    pr43 = json.load(open("scripts/specialty-conditions/pr43-numbers.json"))
    out, seeds = [], []
    titles = list(mons)
    for i, t in enumerate(titles, 1):
        f, m = mons[t]
        dom = DOMAIN_OVERRIDE.get(t, DOMAIN[m["system"]])
        e = {"i": i, "title": t, "sourceFile": f, "draftKey": m["draftKey"], "domain": dom}
        if i in LINK: e.update(action="link", n=LINK[i], to=cat[LINK[i]]["t"])
        elif i in DONE: e.update(action="done", record=DONE[i])
        elif i in MERGE: e.update(action="merge", into=titles[MERGE[i] - 1])
        elif i in FILL: e.update(action="fill", n=FILL[i], to=cat[FILL[i]]["t"])
        else: e.update(action="new", **({"n": pr43[t]} if t in pr43 else {}))
        out.append(e)
        if e["action"] in ("new", "fill"):
            L, S = m["long"], m["short"]
            seeds.append({"header": f"## {e['n']}" if e["action"] == "fill" else f"## new | {t} | <subcategory>",
                          "catalogueTitle": e.get("to", t), "domain": dom,
                          "seed": {"definition": L["definition"], "pathophysiology": L["pathophysiology"], "riskFactors": m["mc"].get("riskFactors"),
                                   "features": S["keyFeatures"], "redFlags": S["redFlags"], "history": L["history"], "examination": L["examination"],
                                   "investigations": L["investigations"], "differentials": L["differentials"], "management": L["management"],
                                   "drugs": L["drugs"], "complications": L["complications"], "referral": L["referral"], "followUp": L["followUp"]}})
    json.dump(out, open("scripts/specialty-conditions/reconcile.json", "w"), indent=0, ensure_ascii=False)
    by = {}
    for s in seeds: by.setdefault(s["domain"], []).append(s)
    for f in glob.glob("drafts/specialty-conditions/seeds/*.json"): os.remove(f)
    k = 0
    for dom, items in by.items():
        for j in range(0, len(items), 10):
            k += 1; chunk = items[j:j + 10]
            if len(items) - j - 10 in range(1, 4): chunk = items[j:]; 
            json.dump(chunk, open(f"drafts/specialty-conditions/seeds/{k:02d}.json", "w"), indent=0, ensure_ascii=False)
            if len(chunk) > 10: break
    import collections
    print(collections.Counter(e["action"] for e in out)); print(collections.Counter(e["domain"] for e in out if e["action"] in ("new", "fill")))
    for f in sorted(glob.glob("drafts/specialty-conditions/seeds/*.json")):
        d = json.load(open(f)); print(os.path.basename(f), len(d), d[0]["domain"], os.path.getsize(f))
if __name__ == "__main__": main()
