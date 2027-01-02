"""Match Part 1 PDF rows by persisted P number and full condition/medicine name; fill only empty cells.
Original sheet files remain byte-identical. Result is a per-sheet overlay, rechecked against the sheet at load time.
No AI writing, no keyword borrowing, no guesses and no overwriting existing content.
"""
import pathlib,json,re,sys,collections,os
ROOT=pathlib.Path(__file__).resolve().parents[1]; OUT=ROOT/'public/data/presentation-fills';OUT.mkdir(exist_ok=True)
rows=json.loads(pathlib.Path(os.environ.get('GP_ATLAS_PDF_ROWS', '/mnt/documents/.lovable/part1-pdf-fills/rows.json')).read_text())
numbers=json.loads((ROOT/'src/data/presentation-numbers.json').read_text()); by={v:int(k) for k,v in numbers.items()}
def norm(s):return re.sub(r'[^a-z0-9]+',' ',str(s).casefold()).strip()
def empty(s):return not str(s or '').strip() or re.fullmatch(r'\s*(?:—|-|n/?a|not applicable|none|nil)?\s*',str(s),re.I) is not None
def acceptable(s):
    return isinstance(s,str) and 5<len(s)<1800 and not re.search(r'companion source|full.source|see complete|P\d+\s*\||Clinical pearls|GP domains|Cautions / monitoring|Medicine / document|Editorial source',s,re.I)
def unique(items,key):
    d={}; counts=collections.Counter(norm(x.get(key,'')) for x in items)
    for x in items:
        k=norm(x.get(key,''))
        if k and counts[k]==1:d[k]=x
    return d
counts=collections.Counter(); changes=[]; held=[]; conflicts=[]; missing=[]; fills=[]
for src in rows:
    n=by.get(src['display']); file=ROOT/f'src/data/pres/{str(n).zfill(4)}.json'
    if not n or not file.exists(): held.append({'display':src['display'],'reason':'P number does not resolve to a packaged sheet'});continue
    p=json.loads(file.read_text()); t=p.get('template') or {}; current=t.get('ddxRows') or []
    dd=unique(src['ddx'],'condition'); mg=unique(src['management'],'condition'); meds=unique(src['medicines'],'drug')
    occurrence=collections.Counter(norm(x.get('condition','')) for x in current)
    rowfills=[]; drugfills=[]; mgfills=[]; addrows=[]; supplement=[]
    all_names=set(norm(x.get('condition','')) for x in current)
    d=p.get('differentials') or {}
    if isinstance(d,dict):
        for a in ('common','lessCommon','rare'):all_names.update(norm(x) for x in d.get(a,[]) if isinstance(x,str))
    all_names.update(norm(x.get('condition','')) for x in p.get('notToBeMissed',[]))
    for index,r in enumerate(current):
        k=norm(r.get('condition','')); source=dd.get(k); manage=mg.get(k)
        if occurrence[k]!=1: continue
        proposals={}
        if source:
            for f in ['features','discriminator','tests','expected','pathophysiology']:
                if acceptable(source.get(f)):
                    if empty(r.get(f)):proposals[f]=source[f]
                    elif norm(source[f])!=norm(r[f]):counts['existingDifferentDdxCells']+=1; conflicts.append({'display':src['display'],'number':n,'condition':r['condition'],'field':f,'existing':r[f],'pdf':source[f]})
        if manage and r.get('tier')!='masquerade':
            for f in ('management','disposition'):
                if acceptable(manage.get(f)):
                    if empty(r.get(f)):proposals[f]=manage[f]
                    elif norm(manage[f])!=norm(r[f]):counts['existingDifferentManagementCells']+=1; conflicts.append({'display':src['display'],'number':n,'condition':r['condition'],'field':f,'existing':r[f],'pdf':manage[f]})
        if proposals:rowfills.append({'index':index,'condition':r['condition'],'fields':proposals});counts['ddxCells']+=len(proposals)
    # A PDF condition absent from the table is only added if already named by the same sheet's differential lists.
    for k,r in dd.items():
        if k not in {norm(x.get('condition','')) for x in current} and k in all_names:
            tier={'common':'common','uncommon':'uncommon','rare':'rare','masquerade':'masquerade','dangerous':'mustNotMiss','must not miss':'mustNotMiss'}.get(r['tier'],'uncommon')
            fields={f:r[f] for f in ('features','discriminator','tests','expected','pathophysiology') if acceptable(r.get(f))}
            if not fields:continue
            if tier!='masquerade' and k in mg:
                fields.update({f:mg[k][f] for f in ('management','disposition') if acceptable(mg[k].get(f))})
            addrows.append({'condition':r['condition'],'tier':tier,**fields});counts['addedDdxRows']+=1;counts['ddxCells']+=len(fields)
    # Named medicines in the sheet: only fill exactly one row, no guessed class or dose.
    drugrows=p.get('drugs') or []; occurrence=collections.Counter(norm(x.get('drug','')) for x in drugrows)
    for index,r in enumerate(drugrows):
        k=norm(r.get('drug','')); m=meds.get(k)
        if not m or occurrence[k]!=1 or empty(r.get('drug')) or k in ['not applicable','none','nil','not required']:continue
        proposals={}
        for f in ('dose','sideEffects','contraindications','interactions','monitoring'):
            if acceptable(m.get(f)):
                if empty(r.get(f)):proposals[f]=m[f]
                elif norm(m[f])!=norm(r[f]):counts['existingDifferentMedicineCells']+=1; conflicts.append({'display':src['display'],'number':n,'drug':r['drug'],'field':f,'existing':r[f],'pdf':m[f]})
        if proposals:drugfills.append({'index':index,'drug':r['drug'],'fields':proposals});counts['medicineCells']+=len(proposals)
    # A PDF medication not already in the sheet is not inserted: the three-page edition omits doses and indications.
    for k,m in meds.items():
        if k not in {norm(x.get('drug','')) for x in drugrows}:held.append({'display':src['display'],'medicine':m['drug'],'reason':'named in the PDF but no dose/indication given; not invented'})
    for r in current:
        if any(empty(r.get(f)) for f in ['features','discriminator','tests','expected','management','disposition']):counts['rowsWithGapsBefore']+=1
    if rowfills or drugfills or addrows:
        o={'number':n,'display':src['display'],'source':f"Owner Part 1 PDF {src['volume']}, pp.{src['page']}–{src['page']+2}; applied 2 Jan 2027; copied wording, not independently verified.",'rowFills':rowfills,'drugFills':drugfills,'addedRows':addrows}
        (OUT/f'{n}.json').write_text(json.dumps(o,ensure_ascii=False));fills.append(n)
        changes.append({'number':n,'display':src['display'],'volume':src['volume'],'page':src['page'],'rowsFilled':len(rowfills),'drugRowsFilled':len(drugfills),'rowsAdded':len(addrows),'cells':sum(len(x['fields']) for x in rowfills+drugfills)+sum(len(x)-2 for x in addrows)})
    counts['matchedTopics']+=1;counts['sourceDdxRows']+=len(src['ddx']);counts['sourceManagementRows']+=len(src['management']);counts['sourceMedicineRows']+=len(src['medicines'])
(OUT/'index.json').write_text(json.dumps(sorted(fills)))
report={'date':'2027-01-02','scope':'All 2388 Part 1 topic pages, matched by P number; exact condition/medicine names; only empty cells filled; new rows only when the same sheet already names the condition in its differential list. No dose invented, no existing content overwritten. Original sheet files unchanged.','counts':dict(counts),'sheetsChanged':len(changes),'changes':changes,'held':held,'existingDifferencesPreserved':conflicts,'sourceLimitations':'Q1–Q6 are the three-page edition. Most Step 13 entries contain cautions/monitoring and refer to full-source medication tables for doses, rather than printing them. These omissions are not invented. The PDFs are educational drafts, not independently verified clinical or prescribing guidance.'}
(ROOT/'docs/audits/part1-pdf-fills-20270102.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
print(json.dumps({**dict(counts),'sheetsChanged':len(changes),'heldMedicineRows':len(held)},indent=1))
