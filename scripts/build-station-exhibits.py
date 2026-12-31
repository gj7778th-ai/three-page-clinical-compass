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
        for i,b in enumerate(ts):
            x=t-b
            # T wave ends before the next beat, so fast or closely coupled beats are never drawn over each other.
            gap=(ts[i+1]-b) if i+1<len(ts) else rr; toff=min(.23,.55*gap); tw=max(.02,toff*.22)
            if kind=='wide':
                # Broad QRS only: not a fabricated potassium-to-ECG severity scale.
                v+=-.15*math.exp(-((x+.055)/.018)**2)+math.exp(-(x/.045)**2)-.3*math.exp(-((x-.065)/.025)**2)
            else:v+=-.12*math.exp(-((x+.025)/.009)**2)+math.exp(-(x/.012)**2)-.25*math.exp(-((x-.026)/.01)**2)
            v+=.25*math.exp(-((x-toff)/tw)**2)
        return 150-v*50
    grid=''.join(f'<path d="M{x} 0V300"/>' for x in range(0,751,5))+''.join(f'<path d="M0 {y}H750"/>' for y in range(0,301,5))
    major=''.join(f'<path d="M{x} 0V300"/>' for x in range(0,751,25))+''.join(f'<path d="M0 {y}H750"/>' for y in range(0,301,25))
    points=' '.join(f'{i},{y(i/125):.2f}' for i in range(751))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 300"><rect width="750" height="300" fill="white"/><g stroke="#f4d8dd" stroke-width=".4">{grid}</g><g stroke="#dda2ae" stroke-width=".8">{major}</g><polyline points="{points}" fill="none" stroke="#171717" stroke-width="1.5"/><text x="12" y="24" font-size="13">Schematic lead II · 6 seconds · 25 mm/s · 10 mm/mV</text><text x="12" y="283" font-size="13">Educational simulation — not a patient recording</text></svg>'

items={}
for fmt in ['cce','osce','stamps']:
 for p in sorted(Path('exam-bank/exam-studio').glob(fmt+'-[0-9]*.json')):
  for row in json.loads(p.read_text())['items']:items[row['sid']]=row
scans={r['id']:r for r in json.loads(Path('drafts/radiology-album/sourced-images.json').read_text())}
output=Path('exam-bank/exam-studio/exhibits');output.mkdir(exist_ok=True)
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

# Genetic counselling stations (owner, 23 Dec 2026): a standard-symbol family tree for the inheritance pattern of the
# condition already named in the case. No words are drawn on the picture; the pattern is named only after submission.
PEDIGREE={'CCE-00098':'ad','CCE-00132':'ad','OSCE-00218':'ad','CCE-00329':'ad','CCE-00379':'ad','CCE-00222':'ad',
 'CCE-00487':'ar','CCE-00722':'ar','OSCE-00254':'ar','OSCE-00727':'xlr'}
PED_TITLE={'ad':('autosomal dominant',r'cardiomyopathy|lynch|huntington'),'ar':('autosomal recessive',r'carrier|ferritin'),'xlr':('X-linked recessive',r'carrier')}
PED_NOTE={'ad':'Autosomal dominant pattern: affected people in each generation, both sexes, including father-to-son transmission; each child of an affected parent has a 1 in 2 chance of inheriting the variant. Penetrance and expression vary by condition.',
 'ar':'Autosomal recessive pattern: two carrier parents; in each pregnancy 1 in 4 affected, 1 in 2 carrier, 1 in 4 neither. Affected people are usually in one sibship, with unaffected carrier parents.',
 'xlr':'X-linked recessive pattern: carrier mother; each son has a 1 in 2 chance of being affected and each daughter a 1 in 2 chance of being a carrier. There is no father-to-son transmission.'}
PED_SOURCE='https://www.genetics.edu.au/SitePages/Fact-sheets.aspx'
# (generation, x, sex, status) with status u=unaffected, a=affected, c=carrier; couples and their children by index.
PED={'ad':([(0,150,'m','a'),(0,230,'f','u'),(1,90,'f','a'),(1,190,'m','u'),(1,290,'m','a'),(1,370,'f','u'),(2,250,'f','a'),(2,330,'m','u'),(2,410,'f','u')],[((0,1),[2,3,4]),((4,5),[6,7,8])]),
 'ar':([(0,150,'m','c'),(0,230,'f','c'),(1,90,'f','u'),(1,190,'f','c'),(1,290,'m','c'),(1,370,'f','c'),(2,210,'m','a'),(2,290,'f','c'),(2,370,'m','c'),(2,450,'f','u')],[((0,1),[2,3,4]),((4,5),[6,7,8,9])]),
 'xlr':([(0,150,'m','u'),(0,230,'f','c'),(1,70,'m','a'),(1,150,'m','u'),(1,230,'f','u'),(1,310,'f','c'),(1,390,'m','u'),(2,230,'m','a'),(2,310,'m','u'),(2,390,'f','c'),(2,470,'f','u')],[((0,1),[2,3,4,5]),((5,6),[7,8,9,10])])}
def pedigree(kind):
    people,families=PED[kind]; Y=[50,150,250]; R=17; out=[]
    line=lambda x1,y1,x2,y2: out.append(f'<path d="M{x1} {y1}L{x2} {y2}"/>')
    for (a,b),kids in families:
        ga,xa=people[a][0],people[a][1]; xb=people[b][1]; y=Y[ga]; mid=(xa+xb)/2; bar=y+50
        line(xa+R,y,xb-R,y); line(mid,y,mid,bar)
        xs=[people[k][1] for k in kids]; line(min(xs+[mid]),bar,max(xs+[mid]),bar)
        for k in kids: line(people[k][1],bar,people[k][1],Y[people[k][0]]-R)
    shapes=[]
    for g,x,sex,st in people:
        y=Y[g]; fill='#1f2937' if st=='a' else 'white'
        shapes.append(f'<rect x="{x-R}" y="{y-R}" width="{2*R}" height="{2*R}" fill="{fill}"/>' if sex=='m' else f'<circle cx="{x}" cy="{y}" r="{R}" fill="{fill}"/>')
        if st=='c': shapes.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="#1f2937" stroke="none"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 300"><rect width="540" height="300" fill="white"/><g fill="none" stroke="#1f2937" stroke-width="2">{"".join(out)}</g><g stroke="#1f2937" stroke-width="2">{"".join(shapes)}</g></svg>'
for kind in PED: (output/f'pedigree-{kind}.svg').write_text(pedigree(kind))
for sid,kind in PEDIGREE.items():
 row=items[sid]; text=(row['title']+' '+str(row.get('scenario',row.get('brief','')))).lower()
 assert re.search(PED_TITLE[kind][1],text),sid
 rows.append(dict(stationId=sid,kind='pedigree',src=f'/exam-studio/exhibits/pedigree-{kind}.svg',width=540,height=300,reviewOnly=False,interpretation=PED_NOTE[kind],caption='Illustrative family tree, not this patient’s own family. Square: male. Circle: female. Filled: affected. Centre dot: unaffected carrier.',source=PED_SOURCE,author='Vita Clinical Education',license='Original schematic',review='Clinician review required',sourceTitle=row['title'],sourceSha256=hashlib.sha256(json.dumps(row,sort_keys=True).encode()).hexdigest(),rate=None))
(output/'index.json').write_text(json.dumps(rows,indent=2)+'\n')
print(f'{len(rows)} attachments: 19 simulated ECGs, 6 review-only licensed CT examples and {len(PEDIGREE)} family trees')
