"""Keep owner posters unchanged on their exact matching examination/EBM page."""
import pathlib,json,html,re
for row in json.loads(pathlib.Path('scripts/owner-dec27-pictures.json').read_text()):
 p=pathlib.Path('public/exam-modules' if row['page'].startswith('exam/') else 'public/chat-guides')/(row['page'].split('/')[1]+'.html')
 t=p.read_text();key=pathlib.Path(row['pointer']).stem;mark=f'<!-- owner-dec27:{key} -->'
 t=re.sub(re.escape(mark)+'.*?<!-- /owner-dec27 -->','',t,flags=re.S)
 url=json.loads(pathlib.Path(row['pointer']).read_text())['url'];title=html.escape(row['title'])
 block=f'{mark}<figure style="margin:1rem 0"><h3>{title}</h3><img src="{html.escape(url)}" alt="{title}" width="{row["width"]}" height="{row["height"]}" loading="lazy" style="width:100%;height:auto;max-height:800px;object-fit:contain"/><figcaption>Owner-supplied teaching poster, unchanged. Illustration and labels require clinical review before use.</figcaption></figure><!-- /owner-dec27 -->'
 p.write_text(t+block)
 print(row['page'],row['title'])
