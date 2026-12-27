"""Source-linked loperamide update; preserves unrelated records and existing metadata."""
import json
from pathlib import Path

sources=[{'title':'TGA OTC loperamide monograph — updated 16 October 2024','url':'https://www.tga.gov.au/resources/guidance/over-counter-otc-medicine-monograph-loperamide-hydrochloride'}, {'title':'Australian loperamide product/consumer information — ACSQHC Medicine Finder','url':'https://www.safetyandquality.gov.au/medicine-finder/imodium-capsules'}, {'title':'emc UK prescription loperamide 2 mg SmPC — maximum-dose cross-check; UK OTC limits may differ','url':'https://www.medicines.org.uk/emc/product/12451/smpc'}, {'title':'PBS item 1571Q — listing snapshot; recheck full eligibility','url':'https://www.pbs.gov.au/medicine/item/1571Q'}, {'title':'PBS item 10889D — listing snapshot; recheck full eligibility','url':'https://www.pbs.gov.au/medicine/item/10889D'}, {'title':'healthdirect Gastro-Stop — PBS status verified 1 December 2026','url':'https://www.healthdirect.gov.au/medicines/brand/snomed/3292011000036101/gastro-stop'}]
patch={
 'category':'Gastrointestinal — antimotility antidiarrhoeal (peripheral opioid-receptor agonist)',
 'status':'source-linked draft',
 'adult':'Acute diarrhoea, selected adults: 4 mg orally initially, then 2 mg after each unformed stool. Australian 2 mg product information maximum: 16 mg in 24 hours. Stop when symptoms settle; stop and seek reassessment if no improvement within 48 hours. This is symptom relief, not a substitute for oral rehydration or treatment of the cause. Check the exact supplied product; UK over-the-counter limits may differ. Chronic diarrhoea or intestinal-resection dosing requires individual clinician titration.',
 'paediatric':'Do not use in children under 12 years under the Australian product information. Antidiarrhoeal medicines are not recommended for childhood gastroenteritis (RCH). This record supplies no paediatric regimen.',
 'age':'Adult regimen shown. Product information contraindicates use under 12 years; age eligibility alone does not establish suitability for paediatric gastroenteritis.',
 'hypersensitivity':'Contraindicated with hypersensitivity to loperamide or any formulation ingredient. Stop and seek urgent assessment for wheeze, facial/lip/tongue swelling, breathing difficulty or severe blistering skin reactions. Check product-specific excipients.',
 'contraindications':'Do not use for acute dysentery with blood and fever, acute ulcerative colitis or Crohn\'s disease, invasive bacterial enterocolitis, antibiotic-associated pseudomembranous colitis, or where slowing peristalsis risks ileus/megacolon. Stop promptly with constipation, abdominal distension or ileus. Review glaucoma, urinary retention, hepatic disease and concurrent medicines.',
 'effects':'Constipation, nausea, abdominal discomfort, flatulence, headache and dizziness may occur. Serious reactions include ileus/toxic megacolon, severe hypersensitivity and blistering skin reactions. Excessive doses can cause QT/QRS prolongation, torsades de pointes and fatal ventricular arrhythmias; never exceed the product maximum.',
 'monitoring':'Assess hydration, urine output, stool losses and red flags; replace fluids/electrolytes. Review within 48 hours if not improving, earlier for deterioration. Stop with abdominal distension or constipation. Suspected overdose or collapse requires urgent care and Poisons Information Centre advice (13 11 26). This sourced draft is not a complete pharmacist-reviewed monograph.',
 'pregnancy':'Australian product information: category B3; use only when potential benefit justifies risk after clinical assessment. Breastfeeding use is not recommended in the cited product information. Check the current formulation-specific information.',
 'renal':'The cited Australian product information states that dose adjustment is not required for renal impairment; hydration and electrolyte assessment remain essential.',
 'hepatic':'Use cautiously in hepatic insufficiency because reduced first-pass metabolism may produce relative overdose and central nervous system toxicity. No numerical hepatic adjustment is established here.',
 'interactions':[{'drug':'Quinidine or ritonavir','severity':'Exposure increase — assess before coadministration','detail':'P-glycoprotein inhibition increased loperamide concentrations in product-information studies. Clinical relevance at recommended doses is uncertain; do not treat the absence of symptoms as evidence of safety.'},{'drug':'Monoamine oxidase inhibitors','severity':'Potential interaction — clinical review','detail':'The cited Australian product information describes a theoretical potentiation through inhibition of metabolism.'},{'drug':'Tranquillisers, alcohol or other medicines slowing gut motility','severity':'Precaution','detail':'Review additive effects and observe carefully; this selected list is not a comprehensive interaction screen.'}],
 'pbs':'Listing snapshot checked 27 December 2026: loperamide hydrochloride 2 mg capsules, pack of 12. Item 1571Q: Authority Required (STREAMLINED), code 6364, diarrhoea; maximum 1 pack, no repeats. Item 10889D: Authority Required, diarrhoea; maximum 5 packs, no repeats. Full clinical eligibility wording was not retrieved in this check; do not infer that all acute diarrhoea qualifies. healthdirect independently reports PBS availability for these codes as of 1 December 2026. Verify current eligibility and authority requirements before prescribing.',
 'pbsChecked':'2026-12-27', 'sources':[s['url'] for s in sources],
 'reviewNotes':'Source-linked development draft, clinician/pharmacist review still required. Australian dose checked against TGA and Australian product information; UK prescription maximum agrees, but UK OTC limits differ. Individual safety details are supported by product information, not a claim that every fact has three independent guideline confirmations.'}
path=Path('public/tools/prescribing/catalogue.json');text=path.read_text();decoder=json.JSONDecoder();updates=[]
i=text.index('[')+1
while i<len(text):
 while i<len(text) and text[i] in ' \r\n\t,': i+=1
 if i>=len(text) or text[i]==']': break
 obj,end=decoder.raw_decode(text,i)
 if obj.get('name') in ['loperamide','loperamide hydrochloride']:
  new={**obj,**patch};updates.append((i,end,json.dumps(new,ensure_ascii=False,indent=4),obj))
 i=end
for start,end,new,old in reversed(updates): text=text[:start]+new+text[end:]
path.write_text(text)
Path('docs/audits/loperamide-reference-20261227.json').write_text(json.dumps({'checked':'2026-12-27','records':[x[3]['name'] for x in updates],'sources':sources,'limitations':patch['reviewNotes'],'pbsLimitations':'Full clinical criteria not retrieved; listing snapshot is not eligibility confirmation.'},indent=1)+'\n')
print('Updated',len(updates),'exact medicine-name records')
