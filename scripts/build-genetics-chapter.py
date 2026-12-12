"""Static Genetics consultation guides and core skills. Preserve consultation source fields."""
from pathlib import Path
import json, html, re
E=html.escape; out=Path('public/chat-guides'); entries=[]
GROUP='Genetics, Genomics & Genetic Counselling'
refs='<h2>Australian references and further reading</h2><ul><li><a href="https://www.racgp.org.au/clinical-resources/clinical-guidelines/key-racgp-guidelines/view-all-racgp-guidelines/genomics-in-general-practice">RACGP: Genomics in general practice</a></li><li><a href="https://www.genetics.edu.au/">NSW Centre for Genetics Education</a></li><li><a href="https://www.eviq.org.au/cancer-genetics">eviQ cancer genetics</a></li><li><a href="https://ranzcog.edu.au/">RANZCOG screening guidance</a></li><li><a href="https://www.mbsonline.gov.au/">Current MBS eligibility</a></li></ul>'
safety='<h2>Safety, consent and follow-through</h2><ul><li>Assess current symptoms on their own merits; a suspected inherited cause must not delay urgent clinical care.</li><li>Seek timely specialist contact for pregnancy findings, an unwell infant, or concerning personal cardiac symptoms. Do not manage urgent findings through an untracked routine referral.</li><li>Before testing, discuss the question, limits, costs, possible uncertain or incidental findings and the right not to know. Use an interpreter where needed.</li><li>Record authorised family information and protect confidentiality. Encourage supported family communication without assuming permission to disclose.</li><li>Confirm who receives and explains the result; arrange follow-up and track referrals. A negative test does not exclude every genetic cause and an uncertain variant is not a confirmed diagnosis.</li></ul>'
fields=[('patient','The patient’s question'),('questions','Focused history'),('assessment','Clinical assessment'),('testing','Testing decisions'),('plan','Management and referral'),('pitfall','Pitfall to avoid'),('checkpoint','Follow-up checkpoint')]
consult=json.loads(Path('drafts/genetics/consultations.json').read_text())
framework=json.loads(Path('scripts/genetics/consultation-framework.json').read_text())
details={}
for line in Path('scripts/genetics/consultation-details.tsv').read_text().splitlines():
 n,genes,clinical,action=line.split('\t'); details[int(n)]=(genes,clinical,action)
assert len(details)==50
STYLE="""<style>.genetics-guide{min-width:0;overflow-wrap:anywhere}.genetics-step{border:1px solid var(--border);border-left:5px solid var(--primary);border-radius:10px;padding:1rem;margin:1rem 0;background:var(--card)}.genetics-step h2{font-size:1.15rem;font-weight:800}.genetics-step:nth-of-type(3n+2){border-left-color:var(--sec-green)}.genetics-step:nth-of-type(3n){border-left-color:var(--sec-orange)}.genetics-guide h2{color:var(--primary)}.genetics-guide h3{font-weight:800;color:#b45309;margin:1rem 0 .5rem}.genetics-guide p{margin:.6rem 0}.genetics-guide table{width:100%;border-collapse:collapse;min-width:650px}.genetics-guide th,.genetics-guide td{padding:.65rem;border:1px solid var(--border);text-align:left;vertical-align:top}.genetics-guide th{background:var(--secondary)}.genetics-table-scroll{max-width:100%;overflow-x:auto}.genetics-guide ul,.genetics-guide ol{padding-left:1.4rem}.genetics-guide li{margin:.5rem 0}.genetics-guide a{color:var(--primary);text-decoration:underline}.genetics-guide tr:nth-child(even) td{background:color-mix(in oklab,var(--sec-green,#15803d) 9%,transparent)}.gm tr:nth-child(even) td{background:color-mix(in oklab,var(--sec-green,#15803d) 9%,transparent)}.gm tr:first-child td{color:var(--primary)}.gm .gm-h2{color:var(--primary)!important}.gm .gm-h3{color:#b45309!important}.genetics-guide h2{color:var(--primary)!important}.genetics-guide h3{color:#b45309!important}</style>"""
def para(text): return '<p>'+E(text)+'</p>'
def step(n,title,text): return f'<section class="genetics-step"><h2>{n}. {title}</h2>{text}</section>'
def consult_body(x):
 genes,clinical,action=details[x['number']]
 body=step(1,'Patient presentation and agenda',para(x['patient'])+para(framework['agenda']))
 body+=step(2,'Three-generation pedigree and focused history',para(x['questions'])+para(framework['pedigree']))
 body+=step(3,'Targeted examination and phenotyping',para(x['assessment'])+para(clinical))
 body+=step(4,'Pre-test counselling and informed consent',para(framework['consent'])+'<h3>Pitfall to avoid</h3>'+para(x['pitfall']))
 body+=step(5,'Insurance, confidentiality and family communication',para(framework['insurance'])+'<p><a href="https://www.genomicsaustralia.gov.au/individuals/genetic-testing-and-life-insurance">Current official Australian life-insurance guidance</a></p>')
 body+=step(6,'GP actions, genetic tests and referral','<h3>Genes and assays relevant to this consultation</h3>'+para(genes)+'<h3>Testing decisions</h3>'+para(x['testing'])+'<h3>Management and referral</h3>'+para(x['plan'])+para(action)+'<h3>Follow-up checkpoint</h3>'+para(x['checkpoint'])+para(framework['closure']))
 body+='<p><a href="/guide/genetic-testing">Full genetic-test directory and GP reference</a> · <a href="/guide/genetics-consultations">Back to Genetics consultations</a></p>'
 return body

for x in consult:
 slug=f"genetics-consultation-{x['number']:02}"
 body=STYLE+f"<article class='genetics-guide' data-review='AI-drafted, unreviewed'><h1>{E(x['title'])}</h1><p>Genetics consultation {x['number']} · Australian general practice</p>"+consult_body(x)+refs+'</article>'
 out.joinpath(slug+'.html').write_text(body)
 entries.append({'slug':slug,'title':x['title'],'group':GROUP})
core=json.loads(Path('scripts/genetics/core.json').read_text())
for i,x in enumerate(core,1):
 slug=f'genetics-core-{i:02}'
 body=f'<h1>{E(x[0])}</h1>'+''.join(f'<h2>{label}</h2><p>{E(text)}</p>' for label,text in zip(['Key concepts','Interpreting the clinical problem','Practical GP actions'],x[1:]))+safety+refs
 linked=[1,43,45,4,30,35,34,14,44,23,1,7,14,2,41,16,50,48][i-1]
 body=STYLE+'<article class="genetics-guide" data-review="AI-drafted, unreviewed">'+body+step(4,'Applying this concept in a GP consultation',consult_body(consult[linked-1]))+'</article>'
 out.joinpath(slug+'.html').write_text(body); entries.append({'slug':slug,'title':x[0],'group':GROUP})
# Detailed testing article adds decision tables without replacing any existing text.
slug='genetic-testing'; body='<h1>Genetic testing in general practice – choosing, consenting and interpreting</h1><h2>Start with a clinical question</h2><p>Distinguish diagnostic testing in a symptomatic patient, predictive testing for a familial disorder, reproductive carrier screening and pharmacogenomics. Ask what the result would change. Obtain the original familial report and consider an affected relative first.</p><h2>Choose the assay, not the largest panel</h2><table><tr><th>Clinical question</th><th>Test and limits</th></tr>'
for a,b in [('Chromosome number or large rearrangement','Karyotype; limited resolution and no general sequence assessment.'),('Copy-number changes','Microarray; may not detect balanced rearrangements or all mosaicism.'),('Known familial sequence variant','Targeted variant assay matched to the actual report.'),('A clinically coherent gene group','Panel; coverage and included genes vary by laboratory.'),('Unexplained phenotype after specialist assessment','Exome or genome with genetics advice; additional or uncertain findings are possible.'),('Repeat expansion or imprinting disorder','Specific repeat or methylation testing; routine exome is not a substitute.')]: body+=f'<tr><td>{a}</td><td>{b}</td></tr>'
body+='</table><h2>Interpret the result</h2><ul><li>Pathogenic or likely pathogenic: confirm phenotype and inheritance, obtain specialist advice and plan appropriate surveillance and cascade testing.</li><li>Negative with a known familial variant: interpretation depends on the exact tested variant and clinical circumstances.</li><li>Negative without a known familial cause: often uninformative; maintain indicated care based on phenotype and family history.</li><li>Variant of uncertain significance: do not treat as disease or use alone for irreversible decisions. Ask about a reclassification and review plan.</li></ul><h2>Australian access and costs</h2><p>MBS funding is indication-specific, not universal. Check current item requirements, who may request testing, eligible conditions and frequency limits. Reproductive items 73451 and 73452 have specific requirements; expanded panels may involve out-of-pocket costs. Ask the laboratory for written costs before collection.</p>'+safety+refs
body=STYLE+'<article class="genetics-guide" data-review="AI-drafted, unreviewed">'+body+Path('scripts/genetics/testing-reference.html').read_text()+'</article>'
out.joinpath(slug+'.html').write_text(body); entries.append({'slug':slug,'title':'Genetic testing in general practice – choosing, consenting and interpreting','group':GROUP})
# Index preserves the owner’s 50 numbers without claiming new P/S identifiers.
body='<h1>Genetics – 50 patient consultation guides</h1><p>Choose a patient question, then use the focused history, testing decisions, management and follow-up sections.</p><p><b><a href="/guide/genetics-master">Start here: Genetics &amp; Genomics chapter – pedigrees, inheritance, 95-condition directory and 18 complete counselling consultations</a></b></p><h2>Consultation guides</h2><ol>'+''.join(f'<li><a href="/guide/genetics-consultation-{x["number"]:02}">{E(x["title"])}</a></li>' for x in consult)+'</ol><h2>Core genetics and inheritance</h2><ol>'+''.join(f'<li><a href="/guide/genetics-core-{i:02}">{E(x[0])}</a></li>' for i,x in enumerate(core,1))+'</ol><p><a href="/guide/genetic-testing">Genetic testing: full practical article</a></p>'
body=STYLE+'<article class="genetics-guide">'+body+'<p><a href="/guide/genetic-counselling">Genetics and Genomics: comprehensive chapter with preserved earlier material</a></p></article>'
out.joinpath('genetics-consultations.html').write_text(body); entries.append({'slug':'genetics-consultations','title':'Genetics – 50 patient consultation guides','group':GROUP})
Path('drafts/genetics/published-guides.json').write_text(json.dumps(entries,indent=2))
print('Published',len(entries),'Genetics pages')

# Preserve all available earlier prose; supersede dated clinical statements explicitly.
earlier=Path('scripts/genetics/earlier-chapter.html').read_text()
current=STYLE+'<article class="genetics-guide" data-review="AI-drafted, unreviewed"><h1>Genetics, Genomics &amp; Genetic Counselling in General Practice</h1><p><a href="/guide/genetics-consultations">50 patient consultation guides</a> · <a href="/guide/genetic-testing">Full genetic-test directory</a></p>'+Path('scripts/genetics/testing-reference.html').read_text()
current+='<details><summary>Earlier chapter material — preserved in full</summary><p><b>Currency note:</b> This earlier material is kept for continuity, not as the current prescribing, surveillance or billing standard. In particular the former FSC moratorium has been superseded by October 2026 life-insurance protections. Cancer surveillance/aspirin advice is gene- and patient-specific, not one schedule or dose for all patients; use current eviQ protocols. Fragile X repeat expansion is not a simple X-linked recessive model. Reproductive partner testing differs for recessive and X-linked conditions. The current guidance and directory above supersede these earlier shorthand statements.</p>'+earlier+'</details></article>'
out.joinpath('genetic-counselling.html').write_text(current)
