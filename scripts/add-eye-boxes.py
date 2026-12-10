#!/usr/bin/env python3
"""Owner rule (10 Dec 2026): two black boxes over the eyes in real face photos.
Deterministic: Haar face + eye detection, falling back to face proportions. Writes boxed
copies to /tmp/eye-boxes/out; originals stay untouched (CDN). Eye-sign photos are skipped
and listed in drafts/eye-boxes/review.json. Needs opencv-python-headless<5."""
import json,re,sys,cv2,numpy as np,requests,os
ATLAS='public/chat-guides/clinical-picture-atlas.html'
EYE_SIGN=re.compile(r'ptosis|ectropion|eyelid|xanthelasma|orbital|ophthalm|thyroid eye|cataract|leucocor|strabism|proptosis|exophthalm|conjunctiv|sclera|pupil|iris',re.I)
fc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
ec=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_eye.xml')
def boxes(im):
  g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); out=[]
  for (x,y,w,h) in fc.detectMultiScale(g,1.1,6,minSize=(60,60)):
    eyes=sorted(ec.detectMultiScale(g[y:y+h//2+h//10,x:x+w],1.1,8,minSize=(w//10,w//10)),key=lambda e:-e[2])[:2]
    if len(eyes)==2 and abs(eyes[0][0]-eyes[1][0])>w//5:
      for ex,ey,ew,eh in eyes:
        cx,cy=x+ex+ew/2,y+ey+eh/2; bw,bh=ew*1.5,eh*0.9; out.append((cx,cy,bw,bh))
    else:
      for fx in (0.31,0.69): out.append((x+w*fx,y+h*0.40,w*0.30,h*0.16))
  return out
# Checked by eye (10 Dec 2026): only these are real face photos; detection elsewhere hit hands, slides, close-ups.
FACES={'clinical-picture-atlas-p003-001':None,
 'clinical-picture-atlas-p003-002':[(0.165,0.41,0.11,0.06),(0.31,0.41,0.11,0.06),(0.865,0.44,0.07,0.06)],
 'clinical-picture-atlas-p003-003':[(0.385,0.505,0.14,0.06),(0.615,0.53,0.14,0.06)],
 'clinical-picture-atlas-p038-138':[(0.165,0.41,0.11,0.06),(0.31,0.41,0.11,0.06),(0.865,0.44,0.07,0.06)]}
def main():
  s=open(ATLAS).read(); os.makedirs('/tmp/eye-boxes/out',exist_ok=True); done=[];review=[]
  for m in re.finditer(r'<img src="(/__l5e/assets-v1/[^"]+clinical-picture-atlas-[^"]+)"',s):
    u=m.group(1); seg=s[max(0,m.start()-1500):m.start()]
    hs=re.findall(r'<h[23][^>]*>(.*?)</h[23]>',seg); head=re.sub('<[^>]+>','',hs[-1]) if hs else ''
    im=cv2.imdecode(np.frombuffer(requests.get('http://localhost:8080'+u,timeout=30).content,np.uint8),cv2.IMREAD_COLOR)
    if im is None: continue
    stem=u.rsplit('/',1)[1].rsplit('.',1)[0]
    H,W=im.shape[:2]
    if stem in FACES and FACES[stem]: b=[(x*W,y*H,w*W,h*H) for x,y,w,h in FACES[stem]]
    elif stem in FACES: b=boxes(im)
    elif EYE_SIGN.search(head) and boxes(im): b=[]
    else: continue
    if not b: review.append({'src':u,'heading':head,'reason':'eyes are the sign'}); continue
    for cx,cy,bw,bh in b: cv2.rectangle(im,(int(cx-bw/2),int(cy-bh/2)),(int(cx+bw/2),int(cy+bh/2)),(0,0,0),-1)
    name=u.rsplit('/',1)[1].rsplit('.',1)[0]+'-eyes-boxed.jpg'
    cv2.imwrite('/tmp/eye-boxes/out/'+name,im,[cv2.IMWRITE_JPEG_QUALITY,92]); done.append({'src':u,'file':name,'heading':head})
  json.dump({'boxed':done},open('/tmp/eye-boxes/boxed.json','w'),indent=1)
  json.dump(review,open('drafts/eye-boxes/review.json','w'),indent=1)
  print(len(done),'boxed',len(review),'for review')
main()
