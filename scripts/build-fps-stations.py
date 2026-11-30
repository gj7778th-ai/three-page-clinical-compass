#!/usr/bin/env python3
"""Deterministic: split public/chat-guides/fps-stations.html into playable CCE stations
-> public/exam-studio/fps-stations.json (Item shape used by StationWorkstation)."""
import re, json, html
src = open('public/chat-guides/fps-stations.html').read()
T = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
parts = re.split(r'(?=<pre><code>[^<]*?CANDIDATE TASKS)', src)
parts = [p for p in parts if 'CANDIDATE TASKS' in p[:6000]]
out = []
for n, p in enumerate(parts, 1):
    box = T(p[:p.find('</code></pre>')])
    lines = [l.strip(' │┌┐└┘├┤─').strip() for l in box.splitlines()]
    lines = [l for l in lines if l]
    get = lambda k: next((l.split(':', 1)[1].strip() for l in lines if l.lower().startswith(k)), '')
    pres = []
    on = False
    for l in lines:
        if l.lower().startswith('presentation'): on = True; pres.append(l.split(':', 1)[1].strip()); continue
        if 'CANDIDATE TASKS' in l: break
        if on: pres.append(l)
    tasks = [re.sub(r'^\d+\.\s*', '', l) for l in lines if re.match(r'^\d+\.\s', l)]
    def sect(h):
        m = re.search(r'<h2>' + h + r'.*?</h2>(.*?)(?=<h2>|$)', p, re.S)
        return m.group(1) if m else ''
    actor = [T(x) for x in re.findall(r'<li>(.*?)</li>', sect(r'1\. Actor'), re.S)]
    opening = next((re.sub(r'^.*?:\s*', '', a).strip('"“” ') for a in actor if a.lower().startswith('initial statement')), '')
    prompts = [a for a in actor if a.lower().startswith('if ') or 'say:' in a.lower() or 'ask:' in a.lower()]
    stages = re.findall(r'<h3>(Stage[^<]*)</h3>(.*?)(?=<h3>|<h2>|$)', p, re.S)
    model = '\n\n'.join(T(h) + '\n' + '\n'.join(T(x) for x in re.findall(r'<li>(.*?)</li>', b, re.S)) for h, b in stages)
    ck, cur = [], None
    chk = T(re.search(r'3\. Examiner.*?<pre><code>(.*?)</code></pre>', p, re.S).group(1)) if '3. Examiner' in p else ''
    for l in chk.splitlines():
        c = [x.strip() for x in l.strip().strip('│').split('│')]
        if len(c) < 3: continue
        m = re.match(r'^\d+\.\s*(.+)', c[0]); mk = re.search(r'/\s*(\d+)', c[1])
        if m and mk: cur = {"domain": m.group(1), "marks": int(mk.group(1)), "expected_evidence": ""}; ck.append(cur)
        elif cur and c[0] and not c[1]: cur["domain"] += ' ' + c[0]
        if cur and c[2]:
            cur["expected_evidence"] += (' ' if cur["expected_evidence"] and not c[2].startswith('•') else ('; ' if cur["expected_evidence"] else '')) + c[2].lstrip('• ')
    crit = [T(x) for x in re.findall(r'<li>(.*?)</li>', sect(r'4\.'), re.S)]
    title = ["Behavioural activation for depression", "OCD: exposure and response prevention", "Panic disorder with agoraphobia", "Social anxiety disorder", "PTSD: grounding and trauma-focused care"][n-1] if n <= 5 else f"FPS station {n}"
    out.append({"id": f"FPS-{n:02d}", "title": title, "mode": "FPS consultation (RACGP CCE / ACRRM StAMPS)",
        "brief": f"{get('patient')}. {' '.join(pres)}".strip('. '), "candidate_tasks": tasks,
        "simulated_patient_opening": opening, "patient_prompts": prompts, "examiner_checklist": ck,
        "model_answer_brief": model, "critical_errors": crit[:8], "review": "AI-drafted, unreviewed"})
json.dump(out, open('public/exam-studio/fps-stations.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o["id"], o["title"][:60], len(o["candidate_tasks"]), len(o["patient_prompts"]), len(o["examiner_checklist"]), len(o["critical_errors"]), len(o["model_answer_brief"]))
