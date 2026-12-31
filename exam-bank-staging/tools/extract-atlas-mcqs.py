#!/usr/bin/env python3
"""Extract existing Atlas-authored MCQs into separate staging banks, without AI.
Never import live, modify the clinical sheets, or count source items already in Exam Studio.
Five batches of at most 200, 25 per exam per batch. All results remain unreviewed.
"""
import collections, hashlib, json, random, re, pathlib, sys
ROOT=pathlib.Path.cwd()
BASE=ROOT/'exam-bank-staging'
MANIFEST=BASE/'2026-12-16/batch-001.json'
EXAMS=['PLAB','AMC','MCCQE','MRCGP','FRACGP','ACRRM','CCFP','NZREX']
AU={'AMC','FRACGP','ACRRM'}
def read(p):
    return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def norm(s):
    return re.sub(r'[^a-z0-9]+',' ',str(s).lower()).strip()
def stem_of(q):
    return str(q.get('stem') or q.get('scenario') or q.get('q') or q.get('question') or q.get('brief') or '')
def full_stem(q):
    s=stem_of(q)
    lead=str(q.get('lead') or q.get('leadIn') or q.get('lead_in') or q.get('task') or '')
    return s+' '+lead if lead and norm(lead) not in norm(s) else s
def items(obj):
    if isinstance(obj,list):return [x for x in obj if isinstance(x,dict)]
    if isinstance(obj,dict):
        for key in ['mcqs','items','questions']:
            if isinstance(obj.get(key),list):return [x for x in obj[key] if isinstance(x,dict)]
    return []
def relative(p):return str(p.relative_to(ROOT))
def trigrams(s):
    words=norm(s).split()
    return set(zip(words,words[1:],words[2:]))
# Index existing questions and their exact / near-duplicate signatures.
existing=set(); existing_short=set(); shingle_index=collections.defaultdict(set); signatures=[]
def register(s):
    n=norm(s)
    if not n or n in existing:return
    existing.add(n);existing_short.add(n[:220])
    sig=trigrams(s)
    if not sig:return
    i=len(signatures);signatures.append(sig)
    for g in sig:shingle_index[g].add(i)
def duplicate(s):
    n=norm(s)
    if n in existing or n[:220] in existing_short:return True
    sig=trigrams(s)
    if len(sig)<8:return False
    # Jaccard comparison using only overlapping triples; avoid quadratic full-bank scan.
    hits=collections.Counter()
    for g in sig:
        hits.update(shingle_index.get(g,()))
    for i,overlap in hits.most_common():
        if overlap<0.80*len(sig):break
        union=len(sig)+len(signatures[i])-overlap
        if union and overlap/union>=0.80:return True
    return False
live_paths=sorted((ROOT/'exam-bank/exam-studio').glob('mcq-*.json'))
original_paths=sorted((ROOT/'exam-bank/studio-original').glob('mcq*.json'))
if not live_paths or not original_paths:
    raise SystemExit('Existing bank files missing; refusing to count potential duplicates')
for p in live_paths+original_paths:
    for q in items(read(p)):
        register(stem_of(q));register(full_stem(q))
# Legacy bank files may still be available separately.
for p in sorted((ROOT/'public/exam').glob('*.json')):
    try:
        obj=read(p)
        for q in obj.get('mcqs',[]) if isinstance(obj,dict) else []:
            if isinstance(q,dict):register(stem_of(q));register(full_stem(q))
    except (ValueError,AttributeError):pass
for p in sorted((BASE/'banks').glob('*/batch-*.json')):
    for q in read(p).get('mcqs',[]):
        register(stem_of(q));register(full_stem(q))
existing_count=len(existing)
source_roots=['src/data/cond','public/data/cond','src/data/pres','public/data/pres','src/data/cardio','public/data/cardio','data/chapters']
paths=sorted({p for folder in source_roots for p in (ROOT/folder).rglob('*.json') if p.is_file()})
stats=collections.Counter(); pool=collections.defaultdict(list)
# Require an explicit existing MCQ stem, five choices, defensible index and rationale.
# Do not fabricate clinical findings from a condition title.
regional=re.compile(r'\b(?:RACGP|ACRRM|RANZCOG|Australian|Australia|PBS|MBS|TGA|NICE|UK|United Kingdom|Canada|Canadian|New Zealand|NZREX|PHARMAC|Medicare|NHS|CDC|USPSTF|US guidelines)\b',re.I)
high_risk=re.compile(r'\b(?:mg/kg|mcg/kg|micrograms/kg|units/kg|dosage|dose adjustment|dosage regimen|treatment dose|screening interval|screening age|mandatory reporting|legal requirement|notify authorities|fitness to drive)\b',re.I)
def source_questions(obj):
    if not isinstance(obj,dict):return
    for key in ['questions','mcqs','mcq','quiz']:
        value=obj.get(key)
        if isinstance(value,list):
            for i,q in enumerate(value):
                if isinstance(q,dict):yield key,i,q
        elif isinstance(value,dict) and isinstance(value.get('items'),list):
            for i,q in enumerate(value['items']):
                if isinstance(q,dict):yield key,i,q
for p in paths:
    try: obj=read(p)
    except (ValueError,UnicodeError,OSError):
        stats['source_parse_failure']+=1;continue
    if not isinstance(obj,dict):continue
    title=str(obj.get('title') or obj.get('shortTitle') or '')
    system=str(obj.get('system') or obj.get('chapter') or obj.get('specialty') or 'Unclassified')
    if not title:continue
    stats['source_sheets']+=1
    for field,i,q in source_questions(obj):
        stats['source_mcqs_seen']+=1
        stem=stem_of(q).strip()
        lead=str(q.get('lead') or q.get('leadIn') or q.get('lead_in') or '').strip()
        options=q.get('options') or q.get('choices')
        explanation=q.get('explanation') or q.get('rationale') or q.get('answer_explanation')
        if not (isinstance(options,list) and len(options)==5 and all(isinstance(x,str) and x.strip() for x in options) and len(set(map(norm,options)))==5 and isinstance(explanation,str) and len(explanation.split())>=10 and len(stem.split())>=25 and ('?' in stem or lead)):
            stats['structural_or_short_reject']+=1;continue
        correct=None
        for k in ('correct_index','answerIndex','answer_index','correctIndex'):
            if isinstance(q.get(k),int) and 0<=q[k]<5:correct=q[k];break
        if correct is None:
            answer=q.get('answer') or q.get('correct_answer') or q.get('answer_text')
            if isinstance(answer,str):
                matching=[j for j,o in enumerate(options) if norm(o)==norm(answer)]
                if len(matching)==1:correct=matching[0]
        if correct is None:
            stats['key_reject']+=1;continue
        combined=' '.join([stem,lead,*options,explanation])
        if high_risk.search(combined):
            stats['high_risk_or_local_rule_hold']+=1;continue
        # Region-bound content remains eligible only for Australian banks if explicitly Australian.
        regions=regional.findall(combined)
        if regions and any(re.search(r'^(?:NICE|UK|United Kingdom|Canada|Canadian|New Zealand|NZREX|PHARMAC|NHS|CDC|USPSTF|US guidelines)$',r,re.I) for r in regions):
            stats['non_Australian_specific_hold']+=1;continue
        local=bool(regions)
        if duplicate(stem) or duplicate(full_stem(q)):
            stats['existing_or_near_duplicate']+=1;continue
        # Preserve exact source content, not rephrased variants; only shuffle options.
        source_id=hashlib.sha256((relative(p)+'#'+field+'#'+str(i)+'#'+stem).encode()).hexdigest()[:20]
        entry={'sourcePath':relative(p),'sourceField':field,'sourceQuestionIndex':i,'sourceSheetTitle':title,'sourceConditionId':obj.get('n') or obj.get('id') or obj.get('number'),'sourceKey':source_id,'topic':title,'domain':system,'stem':stem,'lead':lead,'options':options,'answerIndex':correct,'explanation':explanation,'sourceReference':q.get('citation') or q.get('reference') or None,'localAustralian':local}
        pool[system].append(entry)
        register(stem);register(full_stem(q))
        stats['eligible_unique']+=1
# Round-robin the source specialties, deterministically mixing condition and presentation material.
rng=random.Random(261216)
queues={}
for k,v in sorted(pool.items()):
    rng.shuffle(v);queues[k]=collections.deque(v)
keys=list(queues);rng.shuffle(keys)
candidates=[]
while keys:
    nextkeys=[]
    for k in keys:
        candidates.append(queues[k].popleft())
        if queues[k]:nextkeys.append(k)
    keys=nextkeys
# Allocate only one exam per item. Prefer international-neutral questions for the five non-AU banks.
international=[x for x in candidates if not x['localAustralian']]
australian=[x for x in candidates if x['localAustralian']]
allocated={e:[] for e in EXAMS}
intl=collections.deque(international);aus=collections.deque(australian)
# Fill non-Australian targets first, reserving Australian-specific material for Australian banks.
for _ in range(125):
    for e in [x for x in EXAMS if x not in AU]:
        if intl:allocated[e].append(intl.popleft())
for _ in range(125):
    for e in [x for x in EXAMS if x in AU]:
        if aus:allocated[e].append(aus.popleft())
        elif intl:allocated[e].append(intl.popleft())
# No silent substitution or duplicate questions. Missing targets remain missing.
manifest=read(MANIFEST)
report={'status':'draft_source_extraction_not_clinically_reviewed','requested':1000,'source_stats':dict(stats),'source_files_scanned':len(paths),'existing_unique_stem_signatures':existing_count,'existing_live_files_checked':len(live_paths)+len(original_paths),'counts':{},'batches':[],'notes':['These are existing Atlas-authored embedded questions newly staged for exam practice, not newly written questions.','Five distinct options and key/rationale validated structurally; exact and high-trigram-similarity checks against the staged snapshot and existing published exam-bank files. Semantic duplicates and clinical accuracy are not independently verified.','Country-specific screening, dosing and legal content held where detected. All items require target-jurisdiction review, item-level references, stem/distractor review and exam-format review before live import. NZREX written practice is supplementary.','No AI calls, no live-app files modified, no merge.']}
manifest_banks={b['exam']:b for b in manifest['banks']}
written=0
for batch in range(4,9):
    batch_count=0
    for exam in EXAMS:
        start=(batch-4)*25
        subset=allocated[exam][start:start+25]
        if not subset:continue
        qs=[]
        for i,c in enumerate(subset,1):
            opts=c['options'];key=opts[c['answerIndex']]
            order=list(range(5));rng.shuffle(order)
            q={k:v for k,v in c.items() if k not in ('localAustralian','options','answerIndex')}
            q.update({'id':f'STG-261216-B{batch:02d}-{exam}-MCQ-{i:03d}','type':'MCQ','exam':exam,'options':[opts[j] for j in order],'answerIndex':order.index(c['answerIndex']),'sourceKind':'existing_atlas_embedded_mcq','reviewStatus':'draft_pending_clinical_jurisdiction_reference_and_editorial_review'})
            if exam=='NZREX':q['practiceFormat']='supplementary_written_practice'
            assert q['options'][q['answerIndex']]==key
            qs.append(q)
        p=BASE/'banks'/exam.lower()/f'batch-{batch:03d}.json'
        if p.exists():raise SystemExit('Refusing to overwrite existing batch: '+str(p))
        write(p,{'schemaVersion':'staging-1','batchId':f'STG-261216-{batch:03d}','exam':exam,'status':'draft_not_for_live_import','sourceKind':'existing_atlas_embedded_mcq','mcqs':qs})
        b=manifest_banks[exam];b.setdefault('batchPaths',[b['path']]).append(relative(p));b['counts']['MCQ']+=len(qs)
        batch_count+=len(qs);written+=len(qs)
    report['batches'].append({'batch':batch,'count':batch_count})
report['counts']={e:len(allocated[e]) for e in EXAMS}
report['actual_added']=written
report['remaining_to_requested']=1000-written
manifest['stagedTotals']['MCQ']+=written
manifest['latestExtraction']={'report':'exam-bank-staging/atlas-extraction-004-008-report.json','newlyStagedMCQ':written,'sourceKind':'existing_atlas_embedded_mcq','notNewlyAuthored':True}
write(BASE/'atlas-extraction-004-008-report.json',report);write(MANIFEST,manifest)
print(json.dumps({k:report[k] for k in ['actual_added','remaining_to_requested','counts','source_stats','batches']},indent=2))
