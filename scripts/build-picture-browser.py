#!/usr/bin/env python3
"""Picture browser: drafts/picture-browser/register-{500,1000}.json -> public/picture-browser.html
(embedded by iframe at the top of /guide/clinical-picture-atlas). Live Wikimedia Commons search in the
reader's browser; Open-i, Commons, DermNet, CDC PHIL as research links. Zero runtime AI."""
import json, re, urllib.parse as U
D="drafts/picture-browser"; OUT="public/picture-browser.html"; GUIDE="public/chat-guides/clinical-picture-atlas.html"
r5={x["title"].lower():x for x in json.load(open(f"{D}/register-500.json"))}
MED=[(r"derm|skin|hair|nail",["Clinical photograph (close-up + regional view)","Dermoscopy where pigmented/vascular","Scale bar; skin types I–VI"]),
 (r"ophth|eye",["Slit-lamp or external eye photograph","Fundus photograph / OCT where retinal","Label eye (R/L)"]),
 (r"radiol|imaging|chest|respir",["Plain film or CT with orientation marker","Normal comparison view","Arrowed key finding"]),
 (r"haemat|blood|micro|infect|parasit|tropic",["Blood film / microscopy with stain + magnification","Gross lesion photograph","Organism scale"]),
 (r"neuro|gait|movement",["Clinical photograph or short gait sequence","Neuroimaging (CT/MRI) where structural","Side tested labelled"]),
 (r"cardio|vascul",["Clinical sign photograph","ECG / echo still where relevant","Labelled anatomy"]),
 (r"musc|ortho|rheum|joint",["Clinical photograph with comparison side","X-ray AP + lateral","Ultrasound/MRI where soft tissue"]),
 (r"paed|neonat|genetic|congen",["Clinical photograph with parental consent","Growth/feature landmarks","Imaging where skeletal"]),
 (r"ent|ear|nose|throat|oral|mouth",["Otoscopic / endoscopic / intra-oral photograph","Normal comparison","Side labelled"]),
 (r"",["Clinical photograph of the finding","Relevant imaging or pathology specimen","Normal comparison where possible"])]
def crit(title,spec):
    x=r5.get(title.lower()); base=[c for p,c in MED if re.search(p,spec.lower())][0]
    out=([f"Preferred: {x['preferred_medium']}"] if x and x.get("preferred_medium") else [])+base
    return out+["Licence: public domain, CC0 or CC BY with attribution; consent for identifiable patients","Clinically verified before use"]
q=lambda s:U.quote(s)
E=[]
for x in json.load(open(f"{D}/register-1000.json"))["entries"]:
    s=x.get("query") or x["title"]
    E.append({"id":x["id"],"sp":x["specialty"],"t":x["title"],"q":s,"c":crit(x["title"],x["specialty"]),
      "l":[["Wikimedia Commons",f"https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search={q(s)}"],
           ["Open-i (NLM)",f"https://openi.nlm.nih.gov/gridquery?q={q(s)}"],
           ["DermNet",f"https://dermnetnz.org/search?q={q(s)}"],
           ["CDC PHIL",f"https://phil.cdc.gov/searchresults.aspx?q={q(s)}"],
           ["PubMed Central figures",f"https://www.ncbi.nlm.nih.gov/pmc/?term={q(s)}+figure"],
           ["Radiopaedia",f"https://radiopaedia.org/search?q={q(s)}"]]})
data=json.dumps(E,separators=(",",":")).replace("</","<\\/")
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Picture browser</title><style>
:root{font-family:system-ui,sans-serif;color:#172b38}body{margin:0;padding:10px;background:#f7f9fa}button,select,input{font:inherit;padding:7px 10px;border:1px solid #a9b9c2;border-radius:6px;background:#fff}button{cursor:pointer;color:#0b5b4a}
.c{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.c input{flex:1;min-width:200px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.k{background:#fff;border:1px solid #d6e0e5;border-left:4px solid #0b5b4a;border-radius:8px;padding:10px;font-size:13px}.k h3{margin:2px 0 4px;font-size:15px}.k ul{margin:4px 0;padding-left:18px}.k a{color:#0b5b4a}
.r img{width:100%;height:150px;object-fit:contain;background:#eef2f3;border-radius:4px;cursor:zoom-in}.w{color:#8a3b12;font-weight:600}.m{color:#536775;font-size:12px}
#z{position:fixed;inset:0;background:#000c;display:none;align-items:center;justify-content:center}#z img{max-width:95%;max-height:95%}</style><body>
<div class="c"><input id="s" placeholder="Search the 1,000 targets, or type any finding" aria-label="Search pictures"><select id="sp" aria-label="Specialty"><option value="">All specialties</option></select>
<button id="free">Search Commons for my words</button><button id="all">Find pictures on this page</button></div>
<div class="c m"><span id="st"></span><button id="pv">‹ Previous</button><span id="pg"></span><button id="nx">Next ›</button></div>
<p class="m w">Live search results are unverified candidates, not confirmed diagnoses. Check licence, consent and clinical accuracy before reuse.</p>
<div id="fr"></div><div class="g" id="g"></div><div id="z"><img alt="Enlarged picture"></div><script>
const D=__DATA__;const $=i=>document.getElementById(i);let p=0,list=[];const N=12,cache=new Map();
for(const s of [...new Set(D.map(x=>x.sp))]){const o=document.createElement('option');o.textContent=s;$('sp').append(o)}
const el=(t,x,c)=>{const n=document.createElement(t);if(x)n.textContent=x;if(c)n.className=c;return n};
const ln=(t,u)=>{const a=el('a',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
const plain=s=>new DOMParser().parseFromString(s||'','text/html').body.textContent.trim();
async function commons(q){if(cache.has(q))return cache.get(q);const u=new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:'4',prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:'420',format:'json',origin:'*'});
const j=await (await fetch('https://commons.wikimedia.org/w/api.php?'+u)).json();const o=Object.values(j.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).map(a=>({...a.imageinfo?.[0],title:a.title})).filter(a=>a.thumburl&&a.mime?.startsWith('image/'));cache.set(q,o);return o}
function pics(box,items){box.replaceChildren();if(!items.length){box.append(el('p','No Commons match. Try Open-i or the other links.','m'));return}
for(const i of items){const d=el('div',null,'r');const im=document.createElement('img');im.src=i.thumburl;im.alt=i.title;im.loading='lazy';im.ondblclick=im.onclick=()=>{$('z').firstChild.src=i.url||i.thumburl;$('z').style.display='flex'};
d.append(im,ln(i.title.replace(/^File:/,''),i.descriptionurl),el('div','Licence: '+plain(i.extmetadata?.LicenseShortName?.value||'not given')+' · '+plain(i.extmetadata?.Artist?.value||'creator not given'),'m'));box.append(d)}}
async function load(q,box){box.textContent='Searching Wikimedia Commons…';try{pics(box,await commons(q))}catch(e){box.textContent='Online search unavailable. Use the links above.'}}
$('z').onclick=()=>$('z').style.display='none';
function show(){const q=$('s').value.toLowerCase().trim(),s=$('sp').value;const f=D.filter(x=>(!s||x.sp===s)&&(!q||(x.t+' '+x.id+' '+x.sp).toLowerCase().includes(q)));
const mx=Math.max(0,Math.ceil(f.length/N)-1);p=Math.min(Math.max(p,0),mx);list=f.slice(p*N,p*N+N);$('st').textContent=f.length+' of '+D.length+' slots';$('pg').textContent='Page '+(p+1)+' of '+(mx+1);$('pv').disabled=p==0;$('nx').disabled=p==mx;$('g').replaceChildren();
for(const x of list){const k=el('article',null,'k');k.append(el('div',x.id+' · '+x.sp,'m'),el('h3',x.t),el('b','Imaging criteria'));const u=el('ul');x.c.forEach(c=>u.append(el('li',c)));k.append(u,el('b','Research links'));const L=el('div');x.l.forEach(([t,h],i)=>{if(i)L.append(' · ');L.append(ln(t,h))});
const b=el('button','Find pictures');b.style.margin='6px 0';const r=el('div');b.onclick=()=>load(x.q,r);k.append(L,b,r);x.box=r;$('g').append(k);if(cache.has(x.q))pics(r,cache.get(x.q))}}
$('free').onclick=()=>{const q=$('s').value.trim();if(!q)return;const f=$('fr');f.replaceChildren(el('h3','Your search: '+q),ln('Open in Open-i','https://openi.nlm.nih.gov/gridquery?q='+encodeURIComponent(q)));const r=el('div',null,'g');f.append(r);load(q,r)};
$('all').onclick=async()=>{for(const x of list)await load(x.q,x.box)};$('s').oninput=()=>{p=0;show()};$('sp').onchange=()=>{p=0;show()};$('pv').onclick=()=>{p--;show()};$('nx').onclick=()=>{p++;show()};show();
</script></body></html>""".replace("__DATA__",data)
open(OUT,"w").write(html)
g=open(GUIDE).read(); M="<!--picture-browser-->"
blk=f'{M}<h2>Live picture browser – 1,000 signs and pathology slots</h2><p>Search each slot, pull live pictures from Wikimedia Commons, and open Open-i, DermNet, CDC PHIL, PubMed Central and Radiopaedia searches. Click a picture to enlarge.</p><iframe src="/picture-browser.html" title="Live picture browser" style="width:100%;height:900px;border:1px solid #d6e0e5;border-radius:8px" loading="lazy"></iframe>{M}\n'
g=re.sub(re.escape(M)+r"[\s\S]*?"+re.escape(M)+"\n?","",g); open(GUIDE,"w").write(blk+g)
print("entries",len(E))
