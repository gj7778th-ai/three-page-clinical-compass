"""Extract Step 11 / 12 / 13 information from the uploaded Part 1 Q1–Q6 PDFs.
Input is page-layout text extracted into /tmp/p1/extracted by pypdf; no source PDF is published.
Output is staged as row records. Names are retained exactly, never guessed or assigned by keyword.
"""
import pathlib,json,re,collections,sys,os
ROOT=pathlib.Path(__file__).resolve().parents[1]; IN=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/p1/extracted')
HEAD=re.compile(r'^\s*(\d{1,2}[AB]?)\s+([A-Z][^|]{3,100})\s*$')
TIER=re.compile(r'^(Common|Uncommon|Rare|Masquerade|Dangerous|Must not miss|Not to miss)\s*[·:]\s*',re.I)
def squish(s):return re.sub(r'\s+',' ',s).strip()
def cutcols(text):
    lines=text.splitlines()
    # Right column starts at the section heading, not at the right-hand cell of a table.
    starts=[m.start() for l in lines for m in re.finditer(r'(?<!\d)(?:10|11|15|16|17|18|19)\s+[A-Z]',l) if m.start()>50]
    pos=max(1,min(starts)-2) if starts else 80
    return ('\n'.join(l[:pos].rstrip() for l in lines), '\n'.join(l[pos:].rstrip() for l in lines))
def sections(texts):
    out={}
    for text in texts:
        for col in cutcols(text):
            current=None
            for line in col.splitlines():
                if re.search(r'Editorial source|Source-derived educational|Source references|Source and guidance references|P\d+\s+\d/3',line):current=None; continue
                m=HEAD.match(line)
                if m and m[1] in ['1A','1B','2A','2B','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19']:
                    current=m[1];out.setdefault(current,[]); continue
                if current and line.strip():out[current].append(line)
    return out

def paragraphs(lines):
    out=[]; cur=''
    for line in lines:
        st=line.strip()
        if st.startswith(('•','●','→')):
            if cur:out.append(squish(cur))
            cur=st.lstrip('•●→ ')
        elif cur:cur+=' '+st
    if cur:out.append(squish(cur))
    return out

def ddx(lines):
    # Bulleted or paragraph rows starting with the tier; tables have two fixed columns.
    if not lines:return []
    rows=[]; current=None
    tierlines=[l for l in lines if TIER.match(l.strip().lstrip('•●→ '))]
    table=any(re.search(r' {5,}\S',l.strip()) for l in tierlines)
    cellpos=[]
    if table:
        for l in lines:
            for m in re.finditer(r' {5,}(?=\S)',l):
                if 15<m.end()<45:cellpos.append(m.end())
    pos=collections.Counter(cellpos).most_common(1)[0][0] if cellpos else 30
    for line in lines:
        st=line.strip().lstrip('•●→ ')
        if st.startswith('NOT TO MISS') or st.startswith(('Diagnosis /','Scenario ','Discriminating ')):continue
        m=TIER.match(st)
        if m:
            if current:rows.append(current)
            if table:
                left=line[:pos].strip().lstrip('•●→ '); right=line[pos:].strip()
                current={'tier':m[1].lower(),'condition':TIER.sub('',left),'features':right}
            else:current={'tier':m[1].lower(),'line':TIER.sub('',st)}
        elif current:
            if table:
                if line[:pos].strip():current['condition']+=' '+line[:pos].strip()
                if line[pos:].strip():current['features']+=' '+line[pos:].strip()
            else:current['line']+=' '+st
    if current:rows.append(current)
    result=[]
    for r in rows:
        if 'line' in r:
            if ' — ' not in r['line']:continue
            condition,body=r.pop('line').split(' — ',1);r['condition']=condition
            if 'Features:' in body:
                keys={'Features':'features','Discriminator':'discriminator','Tests':'tests','Expected':'expected','Management':'management','Disposition':'disposition','Pathophysiology':'pathophysiology'}
                for m in re.finditer(r'(Features|Discriminator|Tests|Expected|Management|Disposition|Pathophysiology):\s*(.*?)(?=\s*\|\s*(?:Features|Discriminator|Tests|Expected|Management|Disposition|Pathophysiology):|$)',body):r[keys[m[1]]]=m[2].strip(' |')
            else:r['features']=body
        r={k:squish(v) for k,v in r.items()}
        if r['condition'] and len(r['condition'])<180 and len(r.get('features',''))>5:result.append(r)
    return result

def management(lines):
    rows=[]
    for text in paragraphs(lines):
        if ' — ' not in text:continue
        name,body=text.split(' — ',1)
        if len(name)>180:continue
        body=re.sub(r'^Management:\s*','',body)
        parts=re.split(r'\s*\|\s*(?:Disposition:|Next step:)?\s*',body,maxsplit=1)
        rows.append({'condition':name,'management':parts[0].strip(' ;'),'disposition':parts[1] if len(parts)>1 else ''})
    return rows

def medicines(lines):
    rows=[]
    # Strip the general pointer paragraph; table entries start at the drug name.
    table=any('Medicine / document' in l for l in lines)
    if table:
        header=next(l for l in lines if 'Medicine / document' in l); pos=header.find('Cautions')
        if pos<0:pos=30
        current=None
        for l in lines:
            if l==header or 'Confirm dose' in l or 'suitability against' in l or 'medication tables.' in l:continue
            left=l[:pos].strip().lstrip('•●→ '); right=l[pos:].strip()
            if left and not left.startswith(('●','•')):
                if current:rows.append(current)
                current={'drug':left,'line':right}
            elif current:current['line']+=' '+right
        if current:rows.append(current)
    else:
        ps=paragraphs(lines)
        # Q5 has unbulleted named medicines; join lines then split at "drug — Contraindications".
        text=squish(' '.join(lines))
        if not ps and ' — ' in text:ps=[text]
        for t in ps:
            if ' — ' not in t:continue
            name,body=t.split(' — ',1)
            if len(name)>100 or not re.search(r'Cautions:|Contraindications:|Monitoring:|Monitor:|Adverse:',body):continue
            rows.append({'drug':name,'line':body})
    result=[]
    for r in rows:
        body=squish(r['line']); d={'drug':squish(r['drug'])}
        keys={'Cautions':'contraindications','Contraindications':'contraindications','Monitor':'monitoring','Monitoring':'monitoring','Adverse':'sideEffects','Side effects':'sideEffects','Interactions':'interactions','Dose':'dose'}
        for m in re.finditer(r'(Cautions|Contraindications|Monitor|Monitoring|Adverse|Side effects|Interactions|Dose):\s*(.*?)(?=\s*(?:;|\|)\s*(?:Cautions|Contraindications|Monitor|Monitoring|Adverse|Side effects|Interactions|Dose):|$)',body): d[keys[m[1]]]=m[2].strip(' ;|')
        if len(d)>1 and len(d['drug'])<100:result.append(d)
    return result

out=[]
for f in sorted(IN.glob('GP_Atlas_Q[1-6]_Vol01.json')):
    pages=json.loads(f.read_text()); topics=[]
    for i,p in enumerate(pages):
        m=re.search(r'\bP0*(\d+)\s*\|\s*(.+)',p,re.M)
        foot=re.search(r'P0*(\d+)\s*(?:\|\s*)?1/3',p)
        if m and foot and int(m[1])==int(foot[1]):topics.append((i,int(m[1]),m[2].strip()))
    for i,n,title in topics:
        secs=sections(pages[i:i+3]); out.append({'display':n,'title':title,'volume':f.stem,'page':i+1,'ddx':ddx(secs.get('11',[])),'management':management(secs.get('12',[])),'medicines':medicines(secs.get('13',[])),'sections':{k:paragraphs(v) for k,v in secs.items() if k not in ['11','12','13']}})
    print(f.name,len(topics),flush=True)
target = pathlib.Path(os.environ.get('GP_ATLAS_PDF_ROWS', '/mnt/documents/.lovable/part1-pdf-fills/rows.json')); target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(out,ensure_ascii=False))
print('topics',len(out),'ddx',sum(len(x['ddx']) for x in out),'management',sum(len(x['management']) for x in out),'medicines',sum(len(x['medicines']) for x in out))
