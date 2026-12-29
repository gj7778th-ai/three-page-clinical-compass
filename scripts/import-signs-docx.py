#!/usr/bin/env python3
"""Lossless owner Word import: native paragraphs/tables/images, never a 50-page extract."""
import json,hashlib,zipfile,html,re,posixpath,sys
from pathlib import Path
from lxml import etree as E
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
NS={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'}
W='{'+NS['w']+'}';R='{'+NS['r']+'}'
DOCS=[('physical-volume-1','GP_Atlas_Clinical_and_Physical_Signs_1.docx'),('illustrated-signs-2','GP Atlas Illustrated Signs.docx'),('paediatric-signs','GP_Atlas_Paediatric_Signs.docx')]
def prepare(folder):
 out=ROOT/'drafts/chapter-sources/signs-dec29';temp=Path('/tmp/signs-uploads/media');temp.mkdir(parents=True,exist_ok=True)
 known={p.name.split('.')[0]:json.loads(p.read_text())['url'] for p in (ROOT/'src/assets/signs-upload').glob('*.json')}
 batch={}
 for slug,name in DOCS:
  path=Path(folder)/name
  with zipfile.ZipFile(path) as z:
   root=E.fromstring(z.read('word/document.xml'));body=root.find('w:body',NS)
   rels={n.get('Id'):n.get('Target') for n in E.fromstring(z.read('word/_rels/document.xml.rels'))}
   images=[];expected=[];headings=[]
   def inline(n,label):
    tag=E.QName(n).localname
    if tag=='t':return html.escape(n.text or '')
    if tag=='br':return '<br>'
    if tag=='tab':return ' '
    if tag=='drawing':
     parts=[]
     for b in n.findall('.//a:blip',NS):
      target=rels.get(b.get(R+'embed'));assert target, 'Missing embedded image relationship'
      data=z.read(posixpath.normpath('word/'+target));sha=hashlib.sha256(data).hexdigest();ext=Path(target).suffix.lower()
      if ext not in ['.png','.jpg','.jpeg','.webp','.gif']:raise ValueError('Unsupported picture '+target)
      file=temp/(sha+ext)
      if not file.exists():file.write_bytes(data)
      with Image.open(file) as im:width,height=im.size
      url=known.get(sha[:20])
      pointer=ROOT/'src/assets/signs-dec29'/(sha+ext+'.asset.json')
      if not url:
       batch[sha]={'file':str(file),'pointer':str(pointer)}
       url='asset:'+pointer.name
      images.append({'hash':sha,'url':url,'label':label,'width':width,'height':height})
      parts.append(f'<figure><img src="{html.escape(url)}" alt="{html.escape(label,quote=True)}" width="{width}" height="{height}" loading="lazy" decoding="async"></figure>')
     return ''.join(parts)
    if tag=='hyperlink':
     a=n.get(W+'anchor');u=rels.get(n.get(R+'id'),'')
     href='#'+a if a else u
     text=''.join(inline(c,label) for c in n)
     return f'<a href="{html.escape(href,quote=True)}">{text}</a>' if href and re.match(r'^(https?://|/|#)',href) else text
    text=''.join(inline(c,label) for c in n if E.QName(c).localname not in ['rPr','pPr'])
    if tag=='r':
     if n.find('w:rPr/w:b',NS) is not None:text='<strong>'+text+'</strong>'
     if n.find('w:rPr/w:i',NS) is not None:text='<em>'+text+'</em>'
    return text
   def blocks(parent,label=name,top=False):
    result=[]
    for n in parent:
     tag=E.QName(n).localname
     if tag=='p':
      text=''.join(n.xpath('.//w:t/text()',namespaces=NS));expected.append(text)
      st=n.find('w:pPr/w:pStyle',NS);style=st.get(W+'val') if st is not None else ''
      # Bookmarks retain links from the document contents.
      marks=''.join(f'<span id="{html.escape(v,quote=True)}"></span>' for v in n.xpath('./w:bookmarkStart/@w:name',namespaces=NS) if v!='_GoBack')
      content=marks+inline(n,label)
      if style in ['Heading1','Heading2','Heading3','Title'] and top:
       level='h2' if style in ['Heading1','Title'] else 'h3';ident=f'{slug}-{len(headings)+1}';headings.append({'id':ident,'text':text,'level':level,'style':style});result.append(f'<{level} id="{ident}">{content}</{level}>')
      elif content:result.append('<p>'+content+'</p>')
     elif tag=='tbl':
      rows=[];hasimg=bool(n.findall('.//a:blip',NS));colmax=0
      for tr in n.findall('w:tr',NS):
       cells=[];tcs=tr.findall('w:tc',NS);colmax=max(colmax,len(tcs))
       rowlabel=''.join(tcs[1].xpath('.//w:t/text()',namespaces=NS)) if len(tcs)>=5 else label
       for tc in tcs:
        paras=tc.findall('w:p',NS);local=next((''.join(p.xpath('.//w:t/text()',namespaces=NS)) for p in paras if ''.join(p.xpath('.//w:t/text()',namespaces=NS)).strip()),rowlabel)
        picturelabel=rowlabel if len(tcs)>=5 else local
        span=tc.find('w:tcPr/w:gridSpan',NS);attr=f' colspan="{span.get(W+"val")}"' if span is not None else ''
        cells.append('<td'+attr+'>'+blocks(tc,picturelabel)+'</td>')
       rows.append('<tr>'+''.join(cells)+'</tr>')
      cl='sign-card-table' if colmax<=2 and hasimg else 'source-table'
      result.append(f'<div class="{cl}"><table>'+''.join(rows)+'</table></div>')
     elif tag not in ['sectPr','tcPr']:result.append(blocks(n,label))
    return ''.join(result)
   text=blocks(body,top=True)
   # Assert complete Word text traversal, including tables and document tail.
   original=root.xpath('.//w:body//w:t/text()',namespaces=NS)
   from bs4 import BeautifulSoup
   shown=BeautifulSoup(text,'html.parser').get_text()
   def compact(t):return re.sub(r'\s+','',t)
   assert compact(''.join(original))==compact(shown),slug+' text differs'
   assert len(images)==len(root.findall('.//a:blip',NS)),slug+' image missing'
   record={'slug':slug,'filename':name,'sourceSha256':hashlib.sha256(path.read_bytes()).hexdigest(),'html':text,'headings':headings,'images':images,'paragraphs':len(expected),'tables':len(root.findall('.//w:tbl',NS)),'textSha256':hashlib.sha256(compact(shown).encode()).hexdigest()}
   (out/(slug+'.json')).write_text(json.dumps(record,ensure_ascii=False,indent=1)+'\n')
   print(slug,len(images),'pictures',len(headings),'headings',len(expected),'paragraphs, all words preserved')
 (Path('/tmp/signs-uploads')/'batch.json').write_text(json.dumps(list(batch.values())))
 print('New deduplicated media:',len(batch))
if __name__=='__main__':prepare(sys.argv[1])
