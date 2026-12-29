// Build four offline Part 2 packs: full sheets and three-page-per-topic summaries.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = 'dist/part2-export';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain = (v) => Array.isArray(v) ? v.map(plain).join(' • ') : v && typeof v === 'object' ? Object.entries(v).map(([k,x]) => `${k}: ${plain(x)}`).join('; ') : String(v ?? '');
const list = (v) => Array.isArray(v) ? '<ul>'+v.map(x=>'<li>'+esc(plain(x))+'</li>').join('')+'</ul>' : '<p>'+esc(plain(v))+'</p>';
const page = (title, body) => `<section class="page"><h1>${esc(title)}</h1>${body}</section>`;
const css = `@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10pt/1.42 Arial,sans-serif;color:#172b36;margin:0}h1{font-size:19pt;color:#174b5a;margin:0 0 10pt}h2{font-size:12pt;color:#176276;margin:10pt 0 4pt}h3{font-size:10pt;margin:8pt 0 3pt}p{margin:3pt 0 6pt}ul,ol{margin:3pt 0 7pt;padding-left:18pt}li{margin:2pt 0}.page{page-break-after:always;break-after:page;min-height:265mm}.page:last-child{page-break-after:auto;break-after:auto}.meta{font-size:8pt;color:#526873;border-bottom:1px solid #b9cbd0;padding-bottom:5pt;margin-bottom:8pt}.warn{border-left:4px solid #b44949;padding:5pt 8pt;background:#fff2ef}.small{font-size:8pt;color:#526873}`;
const doc = (title, sections) => '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>'+css+'</style></head><body>'+sections.join('')+'</body></html>';
const mkdir = (p) => fs.mkdirSync(p,{recursive:true});
const write = (p,s) => {mkdir(path.dirname(p));fs.writeFileSync(p,s)};
const sectionBody = (obj, keys) => keys.filter(k=>obj[k]!=null).map(k=>'<h2>'+esc(k.replace(/[A-Z]/g,' $&'))+'</h2>'+list(obj[k])).join('');
const emergencyIndex = JSON.parse(fs.readFileSync('public/emergency/index.json','utf8')).filter(x=>x.written!==false);
const pathwayIndex = JSON.parse(fs.readFileSync('public/pathways/index.json','utf8')).written;
const dirs = ['emergencies-full','emergencies-3-page','pathways-full','pathways-3-page'];
for(const d of dirs) fs.rmSync(path.join(OUT,d),{recursive:true,force:true});
const fullKeys = ['initialNotification','similarPresentations','urgency','first30Seconds','first5Minutes','teamDelegation','primarySurvey','discriminatingQuestions','focusedHistory','examination','investigations','differentials','management','medications','procedures','specialPopulations','reassessment','disposition','isbar','documentation','safetyNetting','criticalErrors','checklist','references'];
const summaryGroups = [
 ['initialNotification','similarPresentations','urgency','first30Seconds','first5Minutes','teamDelegation','primarySurvey'],
 ['discriminatingQuestions','focusedHistory','examination','investigations','differentials','specialPopulations'],
 ['management','medications','procedures','reassessment','disposition','isbar','documentation','safetyNetting','criticalErrors','checklist','references']
];
let emergencyCount=0;
for(const item of emergencyIndex){
 const f='public/emergency/'+item.id+'.json'; if(!fs.existsSync(f)) continue;
 const s=JSON.parse(fs.readFileSync(f,'utf8')); emergencyCount++;
 const meta='<div class="meta">'+esc(s.id)+' · '+esc(s.category)+' · '+esc(s.region||'Localise to jurisdiction')+' · '+esc(s.review||'AI-drafted; verify locally')+'</div>';
 write(path.join(OUT,'emergencies-full',s.id+'.html'),doc(s.id+' — '+s.title,[page(s.title,meta+sectionBody(s,fullKeys))]));
 const summaries=summaryGroups.map((keys,i)=>page(s.title+' — Quick sheet '+(i+1)+' of 3',meta+sectionBody(s,keys)));
 write(path.join(OUT,'emergencies-3-page',s.id+'.html'),doc(s.id+' — '+s.title+' — three-page summary',summaries));
}
function pathwaySections(html){
 const matches=[...html.matchAll(/<h([1-4])\\b[^>]*>([\\s\\S]*?)<\\/h\\1>/gi)];
 if(!matches.length) return [{title:'Pathway content',text:html.replace(/<[^>]*>/g,' ')}];
 return matches.map((m,i)=>({title:m[2].replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').trim(),text:html.slice(m.index+m[0].length,matches[i+1]?.index??html.length).replace(/<script[\\s\\S]*?<\\/script>/gi,'').replace(/<style[\\s\\S]*?<\\/style>/gi,'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\\s+/g,' ').trim()}));
}
let pathwayCount=0;
for(const slug of pathwayIndex){
 const f='public/pathways/'+slug+'.html'; if(!fs.existsSync(f)) continue;
 const html=fs.readFileSync(f,'utf8'); pathwayCount++;
 const title=slug.replace(/-/g,' ');
 const safeFull='<div class="meta">GP Atlas · Clinical decision pathway · AI-drafted content; check current local guidance</div>'+html;
 write(path.join(OUT,'pathways-full',slug+'.html'),doc(title,[page(title,safeFull)]));
 const parts=pathwaySections(html);
 const buckets=[[],[],[]], weights=[0,0,0];
 for(const part of parts){const text=part.text;const i=weights.indexOf(Math.min(...weights));buckets[i].push(part);weights[i]+=text.length;}
 const summary=buckets.map((bucket,i)=>page(title+' — Quick pathway '+(i+1)+' of 3','<div class="meta">GP Atlas · Condensed navigation summary · verify local pathways</div>'+bucket.map(p=>'<h2>'+esc(p.title)+'</h2><p>'+esc(p.text)+'</p>').join('')));
 write(path.join(OUT,'pathways-3-page',slug+'.html'),doc(title+' — three-page summary',summary));
}
for(const d of dirs){
 const target=path.resolve(OUT,d+'.zip');
 const result=spawnSync('zip',['-qr',target,d],{cwd:OUT,encoding:'utf8'});
 if(result.status!==0) throw new Error('zip failed for '+d+': '+result.stderr);
 const bytes=fs.statSync(target).size;
 if(bytes>=20*1024*1024) throw new Error(d+' exceeds 20 MB ('+bytes+' bytes); split the pack before distribution');
}
write(path.join(OUT,'README.txt'),`GP Atlas Part 2 offline exports\nEmergency files included: ${emergencyCount}\nPathway files included: ${pathwayCount}\nFour ZIP archives are in this directory. Each is checked to be under 20 MB.\nFull files preserve the source sheet/pathway content. Three-page emergency summaries divide the existing sheet sections across three print pages; pathway summaries distribute existing pathway sections across three print pages.\nClinical safety: content is AI-drafted and must be checked against current local protocols and prescribing guidance. No clinician approval is implied.\n`);
console.log(JSON.stringify({emergencyCount,pathwayCount,archives:dirs.map(d=>({name:d+'.zip',bytes:fs.statSync(path.join(OUT,d+'.zip')).size}))},null,2));
