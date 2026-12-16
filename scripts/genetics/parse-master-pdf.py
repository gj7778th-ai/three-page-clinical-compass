import pdfplumber, json, re, sys
PDF=sys.argv[1]
def lines_of(words):
    words=sorted(words,key=lambda w:(round(w['top']),w['x0']))
    L=[]
    for w in words:
        if L and abs(L[-1][0]['top']-w['top'])<3: L[-1].append(w)
        else: L.append([w])
    return [sorted(l,key=lambda w:w['x0']) for l in L]
def segs(line):
    S=[[line[0]]]
    for a,b in zip(line,line[1:]):
        if b['x0']-a['x1']>7: S.append([b])
        else: S[-1].append(b)
    return S
out=[]
with pdfplumber.open(PDF) as pdf:
  for pi,pg in enumerate(pdf.pages):
    ws=[w for w in pg.extract_words(use_text_flow=False,keep_blank_chars=False) if not re.match(r'(07/12/2026|https://chatgpt)',w['text'])]
    ws=[w for w in ws if w['top']>30 and w['bottom']<pg.height-30]
    rules=sorted({round(r['top']) for r in pg.rects if r['height']<1.6 and r['width']>60})
    blocks=[]  # ('p',text) or ('row',[cells])
    LS=lines_of(ws)
    # assign lines into bands by rules
    def band(y):
        for i,(a,b) in enumerate(zip(rules,rules[1:])):
            if a<=y<b: return i
        return None
    items=[]
    for l in LS:
        items.append((band(l[0]['top']),l))
    # group consecutive lines with same non-None band
    grp=[]
    for b,l in items:
        if grp and b is not None and grp[-1][0]==b: grp[-1][1].append(l)
        else: grp.append([b,[l]])
    for b,ls in grp:
        multi=b is not None and any(len(segs(l))>1 for l in ls)
        if not multi:
            for l in ls: blocks.append(['p',' '.join(w['text'] for w in l),l[0]['x0']])
        else:
            blocks.append(['row',[s for l in ls for s in segs(l)]])
    out.append(blocks)
# resolve rows into cells using column starts within table runs
pages=[]
for blocks in out:
    res=[];i=0
    while i<len(blocks):
        if blocks[i][0]!='row': res.append(blocks[i][:2]); i+=1; continue
        j=i
        while j<len(blocks) and blocks[j][0]=='row': j+=1
        run=blocks[i:j]
        xs=sorted(s[0]['x0'] for r in run for s in r[1])
        cl=[]
        for x in xs:
            if cl and x-cl[-1][-1]<6: cl[-1].append(x)
            else: cl.append([x])
        starts=[min(c) for c in cl if len(c)>=max(2,len(run)//3) or len(run)<3]
        if not starts or min(xs)<starts[0]: starts=[min(xs)]+starts
        rows=[]
        for r in run:
            cells=['']*len(starts)
            for s in sorted(r[1],key=lambda s:(s[0]['top'],s[0]['x0'])):
                k=max(n for n,st in enumerate(starts) if st<=s[0]['x0']+2)
                cells[k]=(cells[k]+' '+' '.join(w['text'] for w in s)).strip()
            rows.append(cells)
        res.append(['table',rows]); i=j
    pages.append(res)
json.dump(pages,open('/tmp/gen/pages.json','w'),indent=0)
