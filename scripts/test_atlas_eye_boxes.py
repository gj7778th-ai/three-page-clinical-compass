"""Owner 10 Dec 2026: every real face photo in the Atlas shows the eye-boxed copy."""
import glob,json
s=open('public/chat-guides/clinical-picture-atlas.html').read()
for f in glob.glob('src/assets/eye-boxed/*.asset.json'):
  u=json.load(open(f))['url']; stem=u.rsplit('/',1)[1].replace('-eyes-boxed.jpg','')
  assert u in s, u
  assert stem+'.jpg"' not in s, 'original face photo still shown: '+stem
print('ok', s.count('<img'))
