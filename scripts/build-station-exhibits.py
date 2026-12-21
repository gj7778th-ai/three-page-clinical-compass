"""Build an explicit 25-station teaching-exhibit register; no model calls or bank rewrites."""
import json, math, random, re, hashlib
from pathlib import Path
ECG = {
'CCE-00573':('svt',190), 'CCE-00620':('af',132), 'CCE-00628':('af',170), 'CCE-00633':('af',132),
'OSCE-00224':('af',132), 'OSCE-00407':('svt',190), 'OSCE-00472':('af',115), 'OSCE-00628':('af',170),
'STAMPS-00172':('svt',190), 'STAMPS-00360':('af',118), 'STAMPS-00416':('af',170),
'CCE-00211':('wide',None),'CCE-00360':('wide',None),'CCE-00550':('wide',None),'CCE-00647':('wide',None),
'OSCE-00232':('wide',None),'OSCE-00253':('wide',None),'OSCE-00512':('wide',None),'STAMPS-00228':('wide',None)}
RAD = { 'CCE-00166':'RAD-005','OSCE-00501':'RAD-005','STAMPS-00656':'RAD-005',
'CCE-00194':'RAD-007','OSCE-00596':'RAD-007','STAMPS-00378':'RAD-007'}
SOURCES={'af':'https://litfl.com/atrial-fibrillation-ecg-library/', 'svt':'https://litfl.com/ecg-differential-diagnosis-ecg-library/', 'wide':'https://litfl.com/hyperkalaemia-ecg-library/'}

def trace(kind, rate, seed):
    rng=random.Random(seed); rr=60/(rate or 75); ts=[]; t=.25
    while t<6.5:
        ts.append(t);t+=rr*(rng.uniform(.65,1.35) if kind=='af' else 1)
    def y(t):
        v=.025*math.sin(t*53)+.02*math.sin(t*37) if kind=='af' else 0
        for b in ts:
            x=t-b
            if kind=='wide':
                # Broad QRS only: not a fabricated potassium-to-ECG severity scale.
                v+=-.15*math.exp(-((x+.055)/.018)**2)+math.exp(-(x/.045)**2)-.3*math.exp(-((x-.065)/.025)**2)
            else:v+=-.12*math.exp(-((x+.025)/.009)**2)+math.exp(-(x/.012)**2)-.25*math.exp(-((x-.026)/.01)**2)
            v+=.25*math.exp(-((x-.23)/.05)**2)
        return 150-v*50
    grid=''.join(f'<path d="M{x} 0V300"/>' for x in range(0,751,5))+''.join(f'<path d="M0 {y}H750"/>' for y in range(0,301,5))
    major=''.join(f'<path d="M{x} 0V300"/>' for x in range(0,751,25))+''.join(f'<path d="M0 {y}H750"/>' for y in range(0,301,25))
    points=' '.join(f'{i},{y(i/125):.2f}' for i in range(751))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 300"><rect width="750" height="300" fill="white"/><g stroke="#f4d8dd" stroke-width=".4">{grid}</g><g stroke="#dda2ae" stroke-width=".8">{major}</g><polyline points="{points}" fill="none" stroke="#171717" stroke-width="1.5"/><text x="12" y="24" font-size="13">Schematic lead II · 6 seconds · 25 mm/s · 10 mm/mV</text><text x="12" y="283" font-size="13">Educational simulation — not a patient recording</text></svg>'

items={}
for fmt in ['cce','osce','stamps']:
 for p in sorted(Path('public/exam-studio').glob(fmt+'-[0-9]*.json')):
  for row in json.loads(p.read_text())['items']:items[row['sid']]=row
scans={r['id']:r for r in json.loads(Path('drafts/radiology-album/sourced-images.json').read_text())}
output=Path('public/exam-studio/exhibits');output.mkdir(exist_ok=True)
rows=[]
for sid,(kind,rate) in ECG.items():
 row=items[sid];title=row['title'].lower()
 assert ('atrial fibrillation' in title if kind=='af' else 'supraventricular tachycardia' in title if kind=='svt' else 'hyperkalaemia' in title),sid
 brief=row.get('brief',row.get('scenario',''))
 if kind=='wide':assert re.search(r'broad QRS',brief,re.I),sid
 src=f'/exam-studio/exhibits/{sid}.svg';svg=trace(kind,rate,sid);(output/f'{sid}.svg').write_text(svg)
 finding={'af':'Irregular ventricular intervals without discrete P waves; narrow QRS complexes.','svt':'Regular narrow-complex tachycardia; no distinct preceding P waves. This strip alone does not identify the tachycardia mechanism.','wide':'Illustration of QRS widening described in the case. Rhythm and rate are illustrative, not additional patient findings.'}[kind]
 rows.append(dict(stationId=sid,kind='ecg',src=src,width=750,height=300,reviewOnly=False,interpretation=finding,caption='Simulated lead II rhythm strip — not a patient recording or a diagnostic 12-lead ECG.',source=SOURCES[kind],author='Vita Clinical Education',license='Original schematic',review='Clinician review required',sourceTitle=row['title'],sourceSha256=hashlib.sha256(json.dumps(row,sort_keys=True).encode()).hexdigest(),rate=rate))
for sid,rid in RAD.items():
 row=items[sid];scan=scans[rid]
 assert ('intracerebral' if rid=='RAD-005' else 'subdural') in row['title'].lower()
 rows.append(dict(stationId=sid,kind='radiology',src=scan['url'],width=640,height=640,reviewOnly=True,interpretation=scan['teaching_note'],caption='Reference scan from a different patient; shown in review only. Not the simulated patient’s scan; do not infer laterality, extent or treatment from this example.',source=scan['source'],author=scan['author'],license=scan['license'],review='Clinician review required',sourceTitle=row['title'],sourceSha256=hashlib.sha256(json.dumps(row,sort_keys=True).encode()).hexdigest(),rate=None))
assert len(rows)==25
(output/'index.json').write_text(json.dumps(rows,indent=2)+'\n')
print('25 attachments: 19 simulated ECGs and 6 review-only licensed CT examples')
