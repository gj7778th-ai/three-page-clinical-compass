function assess(p){
 const r={chc:[],mht:[],pop:[],notes:[],urgent:[],regimen:[],contraception:[],alternatives:[]};
 const add=(k,s,t)=>r[k].push({s,t}); const yes=k=>!!p.risks[k];
 if(!p.complete||!Number.isFinite(p.age)||p.age<12||p.age>100||!p.stage||!p.uterus||!p.pregnancy||!p.need||!p.symptoms){r.incomplete=true;return r;}
 const age=p.age, bp=Number(p.sys), dia=Number(p.dia), bmi=Number(p.bmi), m=p.months===''?NaN:Number(p.months);
 const bpKnown=p.sys!==''&&p.dia!==''&&bp>=60&&bp<=300&&dia>=30&&dia<=180&&bp>dia;
 const severe=bpKnown&&(bp>=160||dia>=100), moderate=bpKnown&&(bp>=140||dia>=90);
 if(!bpKnown){add('chc','review','Record valid measured blood pressure before CHC initiation.');add('mht','review','Measure blood pressure before systemic MHT.');}
 if(bpKnown&&(bp>=180||dia>=120))r.urgent.push('Markedly elevated BP: assess promptly for acute target-organ damage; emergency referral if symptomatic.');
 if(yes('acute'))r.urgent.push('Acute chest pain, dyspnoea, focal neurology, syncope or severe bleeding: urgent emergency assessment (000 if unstable).');
 if(yes('bleed')){add('mht','stop','Unexplained abnormal or postmenopausal bleeding: investigate before systemic MHT.');add('chc','review','Investigate abnormal bleeding before using CHC to suppress it.');add('pop','review','Assess unexplained bleeding before selecting a method; do not insert an IUD before appropriate evaluation.');}
 if(p.pregnancy!=='excluded'){['chc','mht','pop'].forEach(k=>add(k,'review','Pregnancy possible or uncertain: assess timing, testing and emergency contraception; no MHT initiation.'));}
 if(p.pregnancy==='confirmed'){['chc','mht','pop'].forEach(k=>add(k,'stop','Confirmed pregnancy: these are not indicated; arrange pregnancy care.'));}
 if(age>=50)add('chc','stop','Australian guidance: switch from combined hormonal contraception at age 50.');
 if(p.uterus==='total'){add('chc','stop','No contraceptive indication after total hysterectomy.');add('pop','stop','No contraceptive indication after total hysterectomy.');}
 if(p.uterus==='subtotal'){add('mht','review','Subtotal hysterectomy: residual endometrium may need protection; verify operative history.');}
 if(p.stage==='post'&&(!Number.isFinite(m)||m<12)){add('mht','review','Reported postmenopause conflicts with fewer than 12 months of natural amenorrhoea; clarify.');}
 if(p.smoke==='unknown'||p.postpartum==='unknown'){add('chc','review','Clarify smoking or postpartum status.');add('pop','review','Clarify postpartum status and smoking history.');}
 if(age>=35&&['light','heavy'].includes(p.smoke))add('chc','stop',p.smoke==='heavy'?'Smoking ≥15 cigarettes/day at age ≥35: unacceptable risk.':'Smoking at age ≥35: generally avoid CHC.');
 if(p.smoke==='recent'&&age>=35)add('chc','review','Recent smoking cessation after age 35: review local eligibility guidance.');
 if(yes('aura')){add('chc','stop','Migraine with aura: avoid CHC (stroke risk).');r.notes.push('Aura alone does not exclude MHT; if otherwise appropriate, favour stable low-dose transdermal estradiol.');}
 if(yes('migraine')&&!yes('aura')){add('chc','review','Migraine without aura: assess age, new symptoms and other stroke risks.');r.notes.push('Transdermal MHT may be better tolerated in migraine.');}
 if(severe)add('chc','stop','BP ≥160 systolic or ≥100 diastolic: CHC contraindicated.');else if(moderate||yes('htn'))add('chc','stop','Hypertension (including treated hypertension): generally avoid CHC.');
 if(severe||moderate)add('mht','review','Confirm and manage elevated BP before starting systemic MHT.');
 if(yes('vte')||yes('thromb')){add('chc','stop','Personal VTE or thrombophilia: avoid CHC in this screening pathway.');add('mht','review','VTE/thrombophilia: no routine systemic MHT initiation; specialist review, transdermal route may be considered in selected cases.');add('pop','review','Review VTE history and method-specific eligibility; avoid assuming all progestogens equivalent.');}
 if(yes('cvd')){add('chc','stop','Stroke/TIA/ischaemic heart disease: avoid CHC.');add('mht','review','Established cardiovascular disease: specialist assessment before systemic MHT.');add('pop','review','Method-specific review for arterial disease.');}
 if(yes('cancer')){['chc','pop','mht'].forEach(k=>add(k,'stop','Current or previous breast/hormone-sensitive cancer: no routine hormone initiation; discuss with treating specialist.'));}
 if(yes('liver')){['chc','mht','pop'].forEach(k=>add(k,'review','Active/severe liver disease or hepatic tumour: defer routine hormonal prescribing pending specific diagnosis and specialist/product review.'));}
 if(yes('diabetes')){add('chc','review','Diabetes with vascular complications or long duration: assess MEC and cardiovascular risk.');add('mht','review','Assess vascular disease and overall cardiometabolic risk.');}
 if(yes('sle')){add('chc','stop','SLE with positive/unknown antiphospholipid antibodies: avoid CHC.');add('pop','review','Assess antiphospholipid status and method-specific eligibility.');add('mht','review','Assess thrombosis risk and specialist advice.');}
 if(yes('surgery')){add('chc','stop','Major surgery with prolonged immobilisation: avoid CHC.');add('mht','review','Review perioperative and immobilisation-related VTE risk.');}
 if(yes('interact')){add('chc','review','Potential interaction: enzyme inducers may reduce effectiveness; estrogen may reduce lamotrigine levels.');add('pop','review','Enzyme inducers can affect oral/implant efficacy; consider IUD or other unaffected method after review.');add('mht','review','Check medication interactions, including lamotrigine.');}
 if(yes('renal')){add('chc','review','Significant renal disease: assess specific diagnosis and MEC.');add('pop','review','Drospirenone may be unsuitable in renal/adrenal disease or hyperkalaemia; verify PI and potassium interactions.');add('mht','review','Review renal disease and comorbidities.');}
 if(yes('family')){add('chc','review','Strong early family history of VTE: review risk and need for specialist advice.');add('mht','review','Assess family history and thrombotic risk.');}
 if(Number.isFinite(bmi)&&bmi>=35){add('chc','review','BMI ≥35: review local MEC and cumulative VTE risk; consider alternatives.');r.notes.push('Higher BMI: favour transdermal MHT if otherwise suitable.');}
 if(p.bmi===''||!Number.isFinite(bmi)||bmi<10||bmi>100)add('chc','review','Record a valid BMI and assess overall thrombotic risk.');
 if(p.postpartum==='early'){add('chc','stop','<6 weeks postpartum: defer CHC in this conservative screening pathway.');add('mht','review','Postpartum symptoms require separate assessment; MHT not routinely indicated.');add('pop','review','Review breastfeeding, postpartum timing and method-specific eligibility.');}
 if(p.postpartum==='later'){add('chc','review','Check current breastfeeding and individual postpartum risks.');add('mht','review','Assess lactation-related symptoms separately.');}
 if(p.postpartum==='late'){add('chc','review','6 weeks–6 months postpartum: check breastfeeding and VTE risks before CHC.');add('mht','review','Assess postpartum/lactation-related symptoms separately.');}
 if(age>=60||(Number.isFinite(m)&&m>=120))add('mht','review','Starting MHT at age ≥60 or ≥10 years since natural menopause: individualised benefit–risk review; not an automatic stop for established therapy.');
 if(p.stage==='unknown')add('mht','review','Clarify reproductive stage; hormonal contraception can mask menstrual patterns.');
 if(p.stage==='pre')add('mht','review','Premenopausal symptoms: assess other causes; routine MHT not indicated unless a defined hypoestrogenic condition.');
 if(p.stage==='poi'||p.stage==='early'){add('mht','review','Suspected POI/early menopause: confirm diagnosis, investigate cause and bone/fertility implications; replacement often indicated until usual menopause age when safe.');}
 if((age<40&&['peri','post'].includes(p.stage))||(age<45&&p.stage==='post'))add('mht','review','Age below usual menopause range: evaluate POI/early menopause rather than assume natural menopause.');
 if(yes('endo'))add('mht','review','Residual endometriosis may warrant combined MHT even after hysterectomy; specialist advice.');
 if(p.current==='chc') {add('mht','review','Do not add systemic MHT to CHC; arrange transition and contraception cover.');r.notes.push('FSH is unreliable while using CHC.');}
 if(p.current==='mht')add('chc','review','Do not combine CHC and systemic MHT; review transition and existing regimen.');
 if(p.symptoms==='gsm')add('mht','review','Isolated GSM: consider local therapy first, not routine systemic MHT.');
 if(p.symptoms==='none')add('mht','review','No bothersome menopausal symptoms reported; routine symptom-directed MHT not indicated. POI/bone indications require individual assessment.');
 if(p.symptoms==='gsm')r.notes.push('Isolated genitourinary symptoms: consider moisturisers/lubricants and low-dose vaginal estrogen rather than systemic MHT; cancer history requires individual discussion.');
 if(p.current==='other'){add('chc','review','Clarify current hormone use and interactions.');add('mht','review','Clarify current hormone use before initiation.');}
 if(p.need==='unknown')r.notes.push('Clarify pregnancy intentions and contraception need.');
 if(p.need==='yes'&&age<55&&p.uterus!=='total')r.contraception.push('Maintain effective contraception while pregnancy remains possible. MHT does not prevent pregnancy.');
 if(age>=55)r.contraception.push('Contraception can generally cease at 55; review unusual circumstances.');
 else if(Number.isFinite(m)&&p.stage==='post'&&p.current==='none'&&m>=(age>=50?12:24))r.contraception.push('Natural amenorrhoea may meet stopping criteria if age at final period and absence of hormone masking are confirmed: 2 years if <50 at final period; 1 year if ≥50.');
 else r.contraception.push('If relevant, continue contraception until stopping criteria are confirmed; hormonal methods may mask amenorrhoea.');
 if(p.need==='yes'&&p.uterus==='total')r.contraception.push('Confirm hysterectomy details; pregnancy prevention is not normally required after total hysterectomy.');
 if(p.need==='yes'&&age<55&&p.uterus!=='total'&&p.pregnancy!=='confirmed')r.alternatives.push('Condoms; copper IUD if eligible; 52 mg LNG-IUD or implant if eligible; progestogen-only pill if eligible. Check method-specific MEC before use.');
 if(p.uterus==='intact'&&['peri','post','surgical','poi','early'].includes(p.stage)){r.regimen.push(p.stage==='post'&&m>=12?'Continuous combined estradiol + adequate daily progestogen is a typical postmenopausal option.':'Sequential estradiol + cyclic progestogen is a typical perimenopausal option; specialist individualisation for POI/surgical cases.');r.regimen.push('Never prescribe systemic estrogen alone with an intact uterus. A suitable 52 mg LNG-IUD within its 5-year MHT protection interval may provide protection and contraception. Other POPs/implants and lower-dose LNG-IUDs are not adequate MHT endometrial protection.');}
 if(p.uterus==='total')r.regimen.push('After confirmed total hysterectomy, estrogen alone is generally sufficient; exceptions include residual endometriosis or relevant cancer history.');
 if(p.uterus==='subtotal')r.regimen.push('No estrogen-only recommendation until residual endometrium is assessed.');
 if(p.uterus==='unknown')add('mht','review','Confirm uterine status before systemic estrogen.');
 if(p.symptoms==='gsm')r.regimen.push('Low-dose vaginal estrogen generally does not require progestogen; investigate abnormal bleeding.');
 if(yes('cancer')||r.mht.some(x=>x.s==='stop'||x.s==='review'))r.alternatives.push('For vasomotor symptoms consider menopause-specific CBT, venlafaxine/escitalopram, gabapentin or fezolinetant where suitable; check interactions, liver monitoring and PI.');
 if(r.urgent.length){['chc','mht','pop'].forEach(k=>add(k,'stop','Resolve urgent clinical issue before routine prescribing.'));}
 return r;
}
if(typeof module!=='undefined')module.exports={assess};
