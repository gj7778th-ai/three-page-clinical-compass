#!/usr/bin/env python3
"""Deterministic schematic ECG rhythm strips (SVG) for the Emergencies ECG module.
Writes the block between <!--tracings--> markers in public/chat-guides/emergency-ecg.html. No AI."""
import math, random, re, pathlib
W, H, BASE = 900, 120, 70
def beat(t, amp=1, st=0, tw=1, qrs=0.04, p=True, pr=0.16):
    y = 0
    if p: y += 0.15*math.exp(-((t+pr)/0.03)**2)
    y += -0.1*math.exp(-((t+0.02)/0.008)**2)*amp + amp*math.exp(-(t/(qrs/4))**2) - 0.25*amp*math.exp(-((t-0.025)/0.01)**2)
    # Smooth ST shift: rises off the J point and blends into the T wave, with no square steps.
    if st: y += st/((1+math.exp(-(t-0.045)/0.006))*(1+math.exp((t-0.27)/0.02)))
    y += 0.3*tw*math.exp(-((t-0.28)/0.05)**2)
    return y
def strip(fn, secs=6):
    pts=[]
    for i in range(W):
        t=i/W*secs; pts.append(f"{i},{BASE-fn(t)*45:.1f}")
    grid=''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}" stroke="#f3b6b6" stroke-width="{1 if x%75 else 1.6}"/>' for x in range(0,W+1,15))
    grid+=''.join(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#f3b6b6" stroke-width="{1 if y%75 else 1.6}"/>' for y in range(0,H+1,15))
    return f'<svg viewBox="0 0 {W} {H}" role="img" style="width:100%;height:auto;background:#fff5f5;border:1px solid #e5a0a0;border-radius:6px">{grid}<polyline fill="none" stroke="#111" stroke-width="1.6" points="{" ".join(pts)}"/></svg>'
def regular(rate, **kw):
    rr=60/rate; return lambda t: beat(((t+rr/2)%rr)-rr/2, **kw)
rnd=random.Random(7); af_rr=[rnd.uniform(0.45,0.95) for _ in range(20)]; af_t=[sum(af_rr[:i]) for i in range(20)]
def af(t): return min((beat(t-b,p=False) for b in af_t), key=lambda v:-abs(v))+0.04*math.sin(t*37)+0.03*math.sin(t*53)
def vf(t): return 0.6*math.sin(t*25+math.sin(t*3)*2)*(0.6+0.4*math.sin(t*1.3))
def vt(t): rr=0.3; x=(t%rr)/rr; return 1.1*math.sin(2*math.pi*x)*(1 if x<0.5 else 0.6)
def chb(t):
    q=beat(((t+0.75)%1.5)-0.75,p=False,qrs=0.12); pp=0.15*math.exp(-(((t%0.75)-0.3)/0.03)**2); return q+pp
def asys(t): return 0.02*math.sin(t*4)
def peaked(t): return regular(80, tw=2.6)(t)
def stemi(t): return regular(80, st=0.45, tw=1.6)(t)
def svt(t): return regular(180, p=False)(t)
def brady(t): return regular(35)(t)
def _phase(rate, t): rr=60/rate; return ((t+rr/2)%rr)-rr/2
def pe(t):
    x=_phase(108,t)  # sinus tachycardia, deep S wave, inverted T (RV strain)
    return beat(x, tw=-1.1) - 0.45*math.exp(-((x-0.03)/0.012)**2)
def pericarditis(t):
    x=_phase(85,t)
    y=beat(x)
    if -0.12 < x < -0.03: y -= 0.13  # PR segment depression
    if 0.04 < x < 0.24: y += 0.12 + 0.16*((x-0.04)/0.2)**2  # concave (saddle) ST elevation
    return y
STRIPS=[("Normal sinus rhythm (75/min)","Regular, P before every QRS, narrow QRS.",regular(75)),
("Sinus bradycardia (35/min)","Slow regular rhythm; check perfusion — atropine, pacing if unstable.",brady),
("Atrial fibrillation","Irregularly irregular, no P waves, fibrillatory baseline.",af),
("Supraventricular tachycardia (180/min)","Regular narrow-complex tachycardia, no visible P waves — vagal manoeuvres, adenosine.",svt),
("Ventricular tachycardia","Regular broad complexes ~200/min — pulseless: defibrillate; with pulse: urgent transfer.",vt),
("Ventricular fibrillation","Chaotic waveform, no QRS — shockable: defibrillate, CPR.",vf),
("Asystole","Flat line — check leads and gain; non-shockable: CPR, adrenaline.",asys),
("Complete (third-degree) heart block","P waves and broad QRS dissociated; slow escape — pacing pathway.",chb),
("ST elevation (STEMI pattern)","ST raised after QRS in contiguous leads — call 000, aspirin, reperfusion.",stemi),
("Hyperkalaemia","Tall peaked T waves; later broad QRS — calcium, insulin-glucose, urgent transfer.",peaked),
("Pulmonary embolism (sinus tachycardia 108/min, S1Q3T3, RV strain)","Sinus tachycardia is the commonest finding; deep S in lead I, Q wave and inverted T in lead III (S1Q3T3), T inversion V1–V4, right axis or new RBBB. A normal ECG does not exclude PE — assess with Wells/PERC, oxygen, anticoagulate, urgent transfer if unstable.",pe),
("Acute pericarditis (85/min)","Widespread concave (saddle-shaped) ST elevation with PR depression; PR elevation and ST depression only in aVR, no reciprocal ST depression elsewhere (unlike STEMI); may show Spodick's sign. Check for effusion/tamponade; NSAID plus colchicine if uncomplicated.",pericarditis)]
html='<!--tracings--><h3>Rhythm strips (schematic tracings)</h3><p>Schematic lead II strips at 25 mm/s for quick recognition. Always confirm on a 12-lead ECG and treat the patient, not the monitor.</p>'
html+=''.join(f'<figure style="margin:12px 0"><figcaption><b>{t}</b> — {d}</figcaption>{strip(f)}</figure>' for t,d,f in STRIPS)+'<!--/tracings-->'
p=pathlib.Path('public/chat-guides/emergency-ecg.html'); s=p.read_text()
s=re.sub(r'<!--tracings-->.*?<!--/tracings-->','',s,flags=re.S)
s=s.replace('</h2>','</h2>'+html,1); p.write_text(s); print('ok',len(s))
