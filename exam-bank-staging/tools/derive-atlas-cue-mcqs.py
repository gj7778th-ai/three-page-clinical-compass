#!/usr/bin/env python3
"""Construct distinct, source-derived diagnostic cue MCQs for staging only.

Not an AI writer and not a clinical validator. Uses existing Atlas positive
history/exam/test observations and their original mapped differential, with
distractors from the same Atlas presentation. Never invents a patient finding,
rewords a proprietary question, or claims an independently verified exam item.
"""
import collections, hashlib, json, pathlib, random, re
ROOT=pathlib.Path.cwd(); BASE=ROOT/'exam-bank-staging'
MANIFEST=BASE/'2026-12-16/batch-001.json'
EXAMS=['PLAB','AMC','MCCQE','MRCGP','FRACGP','ACRRM','CCFP','NZREX']
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,x):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def norm(s):return re.sub(r'[^a-z0-9]+',' ',str(s).lower()).strip()
def clean(s):return re.sub(r'\s+',' ',s).strip() if isinstance(s,str) else ''
def words(s):return norm(s).split()
def stem(q):return clean(q.get('stem') or q.get('scenario') or q.get('q') or q.get('question') or q.get('brief'))
def full(q):return ' '.join([stem(q),clean(q.get('lead') or q.get('leadIn') or q.get('lead_in'))]).strip()
def shingles(s):
    w=words(s);return set(zip(w,w[1:],w[2:]))
def items(o):
    if isinstance(o,list):return [x for x in o if isinstance(x,dict)]
    if isinstance(o,dict):
        for k in ('mcqs','items','questions'):
            if isinstance(o.get(k),list):return [x for x in o[k] if isinstance(x,dict)]
    return []
seen=set(); index=collections.defaultdict(set); sigs=[]
def register(s):
    n=norm(s)
    if not n or n in seen:return
    seen.add(n); sig=shingles(s)
    if not sig:return
    i=len(sigs);sigs.append(sig)
    for g in sig:index[g].add(i)
def duplicate(s):
    if norm(s) in seen:return True
    sig=shingles(s)
    if len(sig)<8:return False
    hits=collections.Counter()
    for g in sig:hits.update(index.get(g,()))
    for i,v in hits.most_common():
        if v<len(sig)*0.82:break
        union=len(sig)+len(sigs[i])-v
        if union and v/union>=0.82:return True
    return False
live=sorted((ROOT/'exam-bank/exam-studio').glob('mcq-*.json'))+sorted((ROOT/'exam-bank/studio-original').glob('mcq*.json'))
if not live:raise SystemExit('No existing MCQ snapshot found')
staged=sorted((BASE/'banks').glob('*/batch-*.json'))
for p in live+staged:
    for q in items(read(p)):
        register(stem(q));register(full(q))
# Explicitly exclude source-identifying text, high-risk treatment rules, and
# nonspecific causes rather than pretend these are five-option diagnostic items.
local=re.compile(r'\b(?:RACGP|ACRRM|NICE|NHS|Australia|Australian|Canada|Canadian|New Zealand|PHARMAC|CDC|USPSTF|PBS|MBS|Medicare|000|999|111|911|legal|mandatory reporting)\b',re.I)
highrisk=re.compile(r'\b(?:mg/kg|mcg/kg|units/kg|dose|dosage|prescribe|administer|mandatory|sensitivity|specificity|likelihood ratio|diagnostic accuracy|LR\+|LR-)\b',re.I)
nonclinical=re.compile(r'^(?:i need (?:advice|a certificate|a letter|a form)|i want to (?:discuss|ask|talk)|i am here (?:for|to)|i need help with (?:paperwork|a form)|i need to explain)',re.I)
generic=re.compile(r'^(?:other|unknown|unclear|possible|normal|abnormal|red flags?|severity|poor control|control|fitness|cardiac|respiratory|neurological|psychological|medical|surgical|infection|trauma|systemic|medications?|drugs?|age|pregnancy|risk factors?|reassurance|urgent|emergency|screening|history|lifestyle|follow.?up|monitoring|yes|no|none|n/?a)(?:\s+only)?$',re.I)
stop=set('a an the of in on at for to with without and or is are as from by after before during due can may this that patient disease syndrome disorder condition acute chronic primary secondary severe mild moderate associated related type symptoms'.split())
def key_tokens(s):return {w for w in words(s) if w not in stop and (len(w)>3 or (len(w)>=2 and w.isalpha()))}
def overlap_leak(key,cue):
    k=key_tokens(key); c=set(words(cue))
    if not k:return True
    if len(k)==1:return bool(k&c)
    return len(k&c)>=max(2,round(len(k)*.8))
def label(s):
    s=clean(s)
    if not s or len(s)>95 or len(words(s))>12 or generic.fullmatch(s) or local.search(s) or highrisk.search(s):return ''
    if '?' in s or ';' in s or re.search(r'\b(?:and/or|versus|vs\.?|consider|refer|rule out|exclude|requires|management|risk of)\b',s,re.I):return ''
    # Multiple disease labels with slash or explicit "or" make a poor single-best-answer option.
    if re.search(r'\s/\s|\bor\b',s,re.I):return ''
    return s
def labels(rows,field):
    result=[];seen_labels=set()
    for r in rows:
        if not isinstance(r,dict):continue
        s=label(r.get(field))
        n=norm(s)
        if s and n not in seen_labels:
            result.append(s);seen_labels.add(n)
    return result
def similar_label(a,b):
    if norm(a)==norm(b):return True
    x=key_tokens(a);y=key_tokens(b)
    return bool(x and y and len(x&y)/min(len(x),len(y))>=0.8)
def pick_options(correct,others,seed):
    unique=[]
    for o in others:
        if similar_label(correct,o) or any(similar_label(o,x) for x in unique):continue
        unique.append(o)
    if len(unique)<4:return None
    r=random.Random(seed);r.shuffle(unique)
    o=unique[:4]+[correct];r.shuffle(o)
    return o,o.index(correct)
def src_key(title,question,answer):return hashlib.sha256((norm(title)+'|'+norm(question)+'|'+norm(answer)).encode()).hexdigest()[:20]
stats=collections.Counter(); candidates=[]; source_cues=set()
# Prefer source files, with public copies only as fallback; de-duplicate actual cues, not filenames.
source_paths=[]
for folder in ['src/data/pres','src/data/cardio','public/data/pres','public/data/cardio']:
    source_paths.extend(sorted((ROOT/folder).glob('*.json')))
for p in source_paths:
    try:o=read(p)
    except (ValueError,UnicodeError,OSError):stats['parse_error']+=1;continue
    if not isinstance(o,dict):continue
    title=clean(o.get('title'))
    if not title or len(words(title))<3 or len(title)>200 or nonclinical.search(title):continue
    # Use the actual source patient complaint rather than inventing age, sex or examination.
    # The title is included only when it is phrased as a patient complaint.
    if not re.match(r'^(?:i\b|my\b|our\b|we\b|i.m\b)',title,re.I):continue
    stats['clinical_presentation_sources']+=1
    sourceid=o.get('n') or o.get('id') or o.get('number')
    refs=o.get('references')
    refs=refs[:3] if isinstance(refs,list) else []
    system=clean(o.get('system') or o.get('chapter') or o.get('specialty')) or 'Presentation-based clinical reasoning'
    def add(field,i,correct,other,clue,scenario,quality):
        if not correct or len(words(clue))<7 or len(words(scenario))<22:return
        if local.search(scenario) or highrisk.search(scenario) or overlap_leak(correct,title+' '+clue):return
        sk=src_key(title,clue,correct)
        if sk in source_cues:return
        source_cues.add(sk)
        opts=pick_options(correct,other,int(sk[:10],16))
        if not opts:stats['insufficient_distinct_options']+=1;return
        if duplicate(scenario):stats['existing_or_near_duplicate']+=1;return
        # Preserve the original mapping explicitly; no invented independent rationale.
        options,answer_index=opts
        explanation='The Atlas links the recorded finding to '+correct+'. The relevant clinical clue is: '+clue+'. This association supports the differential but does not establish a diagnosis without the rest of the assessment.'
        candidates.append({'sourcePath':str(p.relative_to(ROOT)),'sourceField':field,'sourceRowIndex':i,'sourceSheetTitle':title,'sourceConditionId':sourceid,'sourceKey':sk,'topic':title,'domain':system,'stem':scenario,'lead':'Which of these differentials is most consistent with the recorded clinical clue?','options':options,'answerIndex':answer_index,'explanation':explanation,'unverifiedAtlasReferences':refs,'sourceKind':'atlas_clinical_cue_derived','questionStyle':'structured clinical clue interpretation; not an independently authored full vignette','reviewStatus':'draft_pending_clinical_reference_distractor_and_exam_standard_review','qualityRank':quality})
        register(scenario);stats['candidate_unique']+=1
    rows=o.get('discriminators',[])
    if isinstance(rows,list):
        alternatives=labels(rows,'cause')
        if len(alternatives)>=5:
            for i,r in enumerate(rows):
                if not isinstance(r,dict):continue
                c=label(r.get('cause'));q=clean(r.get('question'));pos=clean(r.get('positive'))
                if not c or not q or not pos or len(q)>300 or len(pos)>250:continue
                if len(words(q))<8 or not q.endswith('?'):continue
                if pos.lower() in ('no','negative','unknown','not applicable','n/a'):continue
                # Multiple questions with a bare yes produce unclear evidence.
                if q.count('?')>1 and len(words(pos))<5:continue
                clue='History question: '+q+' Recorded response: '+pos
                scenario='Presenting complaint: "'+title+'"\nFocused history: "'+q+'"\nPatient response / recorded finding: '+pos
                quality=2 if len(words(pos))>=5 else 1
                add('discriminators',i,c,alternatives,clue,scenario,quality)
    pf=o.get('positiveFindings')
    if isinstance(pf,dict):
        # Restrict distractors to the same presentation's source associations.
        all_rows=[]
        for field in ('exam','ecg','bloods','imaging'):
            v=pf.get(field,[])
            if isinstance(v,list):all_rows.extend(x for x in v if isinstance(x,dict))
        alternatives=labels(all_rows,'suggests')
        if len(alternatives)>=5:
            for field in ('exam','ecg','bloods','imaging'):
                rows=pf.get(field,[])
                if not isinstance(rows,list):continue
                for i,r in enumerate(rows):
                    if not isinstance(r,dict):continue
                    c=label(r.get('suggests'))
                    # Avoid numerical thresholds and unsupported diagnostic accuracy claims.
                    f=clean(r.get('sign') or r.get('finding') or r.get('result') or r.get('pattern'))
                    t=clean(r.get('test') or r.get('modality'))
                    if not f or len(words(f))<5 or len(f)>250 or re.search(r'[<>≥≤%]|\b\d+\s*(?:mg|mmol|mIU|IU|mcg|ng|g/L|mL)\b',f,re.I):continue
                    clue=(t+': ' if t else '')+f
                    scenario='Presenting complaint: "'+title+'"\nDuring the clinical assessment, the following observation is recorded: '+clue+'.'
                    add('positiveFindings.'+field,i,c,alternatives,clue,scenario,2)
# Select diverse source complaints; prioritize more detailed cues over short ones.
rng=random.Random(261216)
by_title=collections.defaultdict(list)
for q in candidates:by_title[norm(q['sourceSheetTitle'])].append(q)
for v in by_title.values():
    rng.shuffle(v);v.sort(key=lambda q:q['qualityRank'],reverse=True)
titles=sorted(by_title);rng.shuffle(titles)
ordered=[];used_concepts=set()
# First take one best unique item per presentation. Then use additional distinct
# source clues only if the target cannot be met with one per presentation.
while titles:
    nxt=[]
    for t in titles:
        v=by_title[t]
        while v:
            q=v.pop(0);concept=(t,norm(q['options'][q['answerIndex']]))
            if concept not in used_concepts:
                used_concepts.add(concept);ordered.append(q);break
        if v:nxt.append(t)
    titles=nxt
manifest=read(MANIFEST); mb={b['exam']:b for b in manifest['banks']}
report={'requested_remaining':750,'source_paths_scanned':len(source_paths),'unique_source_titles_with_candidates':len(by_title),'candidate_count':len(ordered),'stats':dict(stats),'batches':[],'counts':{e:0 for e in EXAMS},'status':'draft_cue_questions_not_clinically_validated','notes':['Constructed from existing Atlas history/positive-finding rows; same-presentation alternatives, no invented patient demographics or findings. These are structured clinical cue interpretation MCQs, not independently authored full vignettes.','Exact and high-trigram-similarity deduplication against existing live bank snapshot and staged items; clinical semantic duplication not fully excluded.','Source associations and references are unverified. Clinical review, option plausibility, jurisdiction fit and difficulty calibration required. Not for live use. NZREX is supplementary written practice.']}
cursor=0
for batch in range(5,9):
    n=0
    for exam in EXAMS:
        # First two banks of batch 005 already contain 25 original items.
        if batch==5 and exam in ('PLAB','AMC'):continue
        subset=ordered[cursor:cursor+25];cursor+=len(subset)
        if not subset:continue
        qs=[]
        for j,q in enumerate(subset,1):
            q={k:v for k,v in q.items() if k!='qualityRank'}
            q.update({'id':f'STG-261216-B{batch:02d}-{exam}-MCQ-{j:03d}','type':'MCQ','exam':exam})
            if exam=='NZREX':q['practiceFormat']='supplementary_written_practice'
            assert len(q['options'])==5 and len(set(map(norm,q['options'])))==5 and 0<=q['answerIndex']<5 and q['explanation']
            qs.append(q)
        p=BASE/'banks'/exam.lower()/f'batch-{batch:03d}.json'
        if p.exists():raise SystemExit('Refusing to overwrite: '+str(p))
        write(p,{'schemaVersion':'staging-1','batchId':f'STG-261216-{batch:03d}','exam':exam,'status':'draft_not_for_live_import','sourceKind':'atlas_clinical_cue_derived','mcqs':qs})
        b=mb[exam];b['batchPaths'].append(str(p.relative_to(ROOT)));b['counts']['MCQ']+=len(qs)
        n+=len(qs);report['counts'][exam]+=len(qs)
    report['batches'].append({'batch':batch,'derived_count':n,'total_with_previously_authored':n+(50 if batch==5 else 0)})
report['actual_added']=cursor;report['remaining_to_requested']=750-cursor
manifest['stagedTotals']['MCQ']+=cursor
manifest['latestCueDerivation']={'report':'exam-bank-staging/atlas-cue-005-008-report.json','newlyConstructedCueMCQs':cursor,'clinicalReviewPending':True}
write(BASE/'atlas-cue-005-008-report.json',report);write(MANIFEST,manifest)
print(json.dumps({k:report[k] for k in ('actual_added','remaining_to_requested','counts','batches','stats')},indent=2))
