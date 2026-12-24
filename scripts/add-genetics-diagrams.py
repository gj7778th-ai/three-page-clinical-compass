#!/usr/bin/env python3
"""Adds a labelled inheritance-pattern diagram and a labelled example pedigree to every genetic counselling
article about a named condition or pattern (owner, 23 Dec 2026). Deterministic, zero AI, idempotent: the block sits
between marker comments under the article heading and is replaced on rerun; no other byte of the article changes.
Run after build-genetics-chapter.py, scripts/genetics/build-master-chapter.py and build-pedigree-pages.py.
Patterns below are standard teaching; the Centre for Genetics Education fact sheets (SOURCE) are given as further reading and were not opened."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'chat-guides'
SOURCE = 'https://www.genetics.edu.au/SitePages/Fact-sheets.aspx'
INK, RED, MUTED = '#1f2937', '#b91c1c', '#4b5563'

KIND = {
 'ad': ('Autosomal dominant', 'Each child of an affected parent has a 1 in 2 (50%) chance of inheriting the variant, whatever their sex. Whether and when the condition develops depends on penetrance.'),
 'ar': ('Autosomal recessive', 'When both parents are carriers, each pregnancy has a 1 in 4 (25%) chance of an affected child, a 1 in 2 (50%) chance of a carrier and a 1 in 4 (25%) chance of a child who is neither.'),
 'xl': ('X-linked', 'When the mother is a carrier, each son has a 1 in 2 (50%) chance of being affected and each daughter a 1 in 2 (50%) chance of being a carrier. An affected father passes the variant to all his daughters and none of his sons.'),
 'mt': ('Mitochondrial (maternal)', 'The variant passes only through the mother: all children of an affected mother may inherit it, with severity varying widely; children of an affected father do not inherit it.'),
 'ch': ('Chromosomal (trisomy 21)', 'About 95% of Down syndrome is free trisomy 21 from non-disjunction and is not inherited; about 3–4% is a Robertsonian translocation, which a parent may carry in balanced form; about 1–2% is mosaic. Parental karyotypes are needed only when a translocation is found.'),
}

# slug -> list of (kind, condition label, condition-specific note)
PAGES = {
 'genetics-master-06': [('ar', 'Cystic fibrosis (CFTR)', 'Carriers are well. Carrier testing of relatives and partners follows the family variant.')],
 'genetics-master-07': [('ad', 'Hereditary breast and ovarian cancer (BRCA1, BRCA2)', 'Applies only when a pathogenic variant is found; most breast cancer is not caused by a single gene. Penetrance is incomplete, and men can carry and pass on the variant.')],
 'genetics-master-08': [('ad', 'Familial adenomatous polyposis (APC)', 'A proportion of cases are new variants with no family history.')],
 'genetics-master-09': [('ad', 'Familial hypercholesterolaemia (LDLR, APOB, PCSK9)', 'Cascade testing of first-degree relatives finds one affected person in every two tested, on average.')],
 'genetics-master-10': [('ch', 'Down syndrome (trisomy 21)', '')],
 'genetics-master-11': [('ar', 'Thalassaemia (HBA1/HBA2, HBB)', 'Carriers usually have a low MCV or MCH and are well. Partner testing decides the risk for a pregnancy.')],
 'genetics-master-12': [('ar', 'Hereditary haemochromatosis (HFE C282Y)', 'Penetrance is low: many people with two copies never develop iron overload.')],
 'genetics-master-13': [('ad', 'Inherited cardiomyopathy (sarcomere and other genes)', 'Penetrance is age-related and expression varies within a family, so relatives need clinical screening as well as genetic testing.')],
 'genetics-master-14': [('ad', 'Autosomal dominant polycystic kidney disease (PKD1, PKD2)', 'Cysts may not be visible in young adults, so a normal early scan does not exclude it.')],
 'genetics-master-15': [('ad', 'Huntington disease (HTT CAG repeat)', 'Repeat size can expand between generations, most often through the father, giving earlier onset (anticipation).')],
 'genetics-master-16': [('xl', 'Haemophilia A and B (F8, F9)', 'X-linked recessive. About one third of cases have no family history. Carrier women may have low factor levels and bleed.')],
 'genetics-master-17': [('ad', 'Marfan syndrome (FBN1)', 'About one quarter of cases are new variants with unaffected parents.')],
 'genetics-master-18': [('ad', 'Lynch syndrome (MLH1, MSH2, MSH6, PMS2, EPCAM)', 'Penetrance is incomplete and differs by gene and by sex.')],
 'genetics-master-19': [('xl', 'Fragile X syndrome (FMR1 CGG repeat)', 'X-linked with a repeat expansion: a premutation can expand to a full mutation when passed on by the mother. Females with a full mutation may also be affected, usually more mildly.')],
 'genetics-master-20': [('ar', 'Lysosomal storage diseases (most types)', 'Most are autosomal recessive. Fabry disease and Hunter syndrome (MPS II) are X-linked.'), ('xl', 'Fabry disease and Hunter syndrome (MPS II)', 'Carrier women with Fabry disease are often symptomatic.')],
 'genetics-master-21': [('xl', 'Duchenne muscular dystrophy (DMD)', 'X-linked recessive. About one third of cases are new variants; the mother of an isolated case still needs carrier testing.')],
 'genetics-master-22': [('ad', 'Familial early-onset Alzheimer disease (APP, PSEN1, PSEN2)', 'Applies to the rare families with onset before 65 in several generations; most Alzheimer disease is multifactorial.')],
 'genetics-consultation-03': [('ar', 'Recessive conditions found by carrier screening (cystic fibrosis, spinal muscular atrophy)', ''), ('xl', 'Fragile X syndrome (FMR1)', 'Tested in the woman; a premutation can expand when passed on.')],
 'genetics-consultation-04': [('ar', 'Cystic fibrosis and spinal muscular atrophy', ''), ('xl', 'Fragile X syndrome (FMR1)', 'Tested in the woman; a premutation can expand when passed on.')],
 'genetics-consultation-05': [('ar', 'Recessive conditions in related couples', 'Related parents are more likely to carry the same recessive variant, inherited from a shared ancestor.')],
 'genetics-consultation-09': [('ch', 'Down syndrome (trisomy 21)', '')],
 'genetics-consultation-16': [('ad', 'Hereditary breast and ovarian cancer (BRCA1, BRCA2, PALB2)', 'Applies when a pathogenic variant is found. Penetrance is incomplete, and the variant can be inherited from either parent.')],
 'genetics-consultation-17': [('ad', 'Lynch syndrome and familial adenomatous polyposis', 'MUTYH-associated polyposis is the exception: it is autosomal recessive.')],
 'genetics-consultation-18': [('ad', 'Hereditary prostate cancer (BRCA2, BRCA1, HOXB13)', 'Applies when a pathogenic variant is found; most prostate cancer is multifactorial.')],
 'genetics-consultation-19': [('ad', 'Hereditary cancer syndromes (for example Li-Fraumeni syndrome, TP53)', 'Several different cancers at young ages in one side of the family suggest a single dominant variant.')],
 'genetics-consultation-20': [('ad', 'BRCA1 and BRCA2', 'Men and women carry and pass on the variant equally. Penetrance is incomplete.')],
 'genetics-consultation-21': [('ad', 'Lynch syndrome (MLH1, MSH2, MSH6, PMS2, EPCAM)', 'Penetrance is incomplete and differs by gene and by sex.')],
 'genetics-consultation-22': [('ad', 'Familial hypercholesterolaemia (LDLR, APOB, PCSK9)', 'Inheriting a variant from both parents causes severe disease from childhood.')],
 'genetics-consultation-23': [('ad', 'Familial hypercholesterolaemia as a cause of premature cardiovascular disease', 'Most premature cardiovascular disease is multifactorial; this pattern applies when familial hypercholesterolaemia is confirmed.')],
 'genetics-consultation-24': [('ad', 'Inherited arrhythmia syndromes and cardiomyopathies (long QT, Brugada, hypertrophic cardiomyopathy)', 'Most are autosomal dominant with variable penetrance, so first-degree relatives need clinical screening.')],
 'genetics-consultation-25': [('ad', 'Inherited cardiomyopathy', 'Penetrance is age-related; a normal screen in a young relative is repeated at intervals.')],
 'genetics-consultation-26': [('ar', 'Hereditary haemochromatosis (HFE C282Y)', 'Penetrance is low: many people with two copies never develop iron overload.')],
 'genetics-consultation-27': [('ar', 'Thalassaemia (HBA1/HBA2, HBB)', 'Carriers are well. Partner testing decides the risk for a pregnancy.')],
 'genetics-consultation-28': [('ar', 'Sickle cell disease (HBB)', 'A child who inherits sickle haemoglobin from one parent and beta thalassaemia from the other is also affected.')],
 'genetics-consultation-29': [('xl', 'G6PD deficiency (G6PD)', 'X-linked. Males are affected more often; carrier females can have haemolysis because of X-inactivation.')],
 'genetics-consultation-30': [('xl', 'Haemophilia A and B (F8, F9)', 'X-linked recessive. Carrier women may have low factor levels and bleed.'), ('ad', 'Von Willebrand disease (VWF), types 1 and 2', 'Most types are autosomal dominant with variable bleeding; type 3 is autosomal recessive.')],
 'genetics-consultation-31': [('ad', 'Factor V Leiden and prothrombin G20210A', 'One copy raises clot risk modestly and most carriers never have a clot; two copies raise it further.')],
 'genetics-consultation-32': [('ad', 'Autosomal dominant polycystic kidney disease (PKD1, PKD2)', 'Cysts may not be visible in young adults, so a normal early scan does not exclude it.')],
 'genetics-consultation-33': [('ad', 'Familial early-onset Alzheimer disease (APP, PSEN1, PSEN2)', 'Applies to the rare families with onset before 65 in several generations; most dementia is multifactorial.')],
 'genetics-consultation-34': [('ad', 'Huntington disease (HTT CAG repeat)', 'Repeat size can expand between generations, most often through the father, giving earlier onset (anticipation).')],
 'genetics-consultation-35': [('ad', 'Dominant neurological conditions (Huntington disease, myotonic dystrophy, Charcot-Marie-Tooth type 1A)', ''), ('ar', 'Recessive neurological conditions (Friedreich ataxia, spinal muscular atrophy)', ''), ('xl', 'X-linked neurological conditions (Duchenne muscular dystrophy)', '')],
 'genetics-consultation-36': [('ad', 'Maturity-onset diabetes of the young (HNF1A, GCK, HNF4A)', 'Diabetes in each generation, diagnosed young and without features of type 1 or type 2 diabetes.')],
 'genetics-consultation-37': [('ad', 'Hypermobile Ehlers-Danlos syndrome and hypermobility spectrum', 'Usually runs as a dominant pattern, but no gene has been identified, so diagnosis is clinical.')],
 'genetics-consultation-38': [('ad', 'Marfan syndrome (FBN1)', 'About one quarter of cases are new variants with unaffected parents.')],
 'genetics-consultation-39': [('ad', 'Ehlers-Danlos syndromes: classical (COL5A1, COL5A2) and vascular (COL3A1)', 'Most types are autosomal dominant; a few rare types are autosomal recessive.')],
 'genetics-consultation-40': [('ar', 'Cystic fibrosis (CFTR)', 'Carriers are well. Carrier testing of relatives and partners follows the family variant.')],
 'genetics-core-03': [('ad', 'Autosomal dominant inheritance', '')],
 'genetics-core-04': [('ar', 'Autosomal recessive inheritance', '')],
 'genetics-core-05': [('xl', 'X-linked inheritance', 'In X-linked dominant conditions, carrier females are affected too.')],
 'genetics-core-06': [('mt', 'Mitochondrial inheritance', '')],
}

def box(x, y, w, h, lines, fill='white', ink=INK):
    t = ''.join(f'<text x="{x + w / 2}" y="{y + 20 + 17 * i}" text-anchor="middle" font-size="{13 if i else 14}" font-weight="{400 if i else 700}" fill="{ink}">{l}</text>' for i, l in enumerate(lines))
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{fill}" stroke="{INK}" stroke-width="1.5"/>{t}'

CROSS = {
 'ad': ([('Affected parent', 'D d'), ('Unaffected parent', 'd d')], [('D d', 'Affected', RED), ('D d', 'Affected', RED), ('d d', 'Unaffected', None), ('d d', 'Unaffected', None)], '1 in 2 inherit the variant · 1 in 2 do not', 'D = variant copy · d = usual copy'),
 'ar': ([('Carrier parent', 'N r'), ('Carrier parent', 'N r')], [('N N', 'Not a carrier', None), ('N r', 'Carrier', '#e5e7eb'), ('N r', 'Carrier', '#e5e7eb'), ('r r', 'Affected', RED)], '1 in 4 neither · 1 in 2 carrier · 1 in 4 affected', 'N = usual copy · r = variant copy'),
 'xl': ([('Carrier mother', 'X Xv'), ('Unaffected father', 'X Y')], [('X X', 'Daughter, not a carrier', None), ('X Xv', 'Daughter, carrier', '#e5e7eb'), ('X Y', 'Son, unaffected', None), ('Xv Y', 'Son, affected', RED)], 'Sons: 1 in 2 affected · Daughters: 1 in 2 carriers', 'Xv = X chromosome carrying the variant'),
}
def cross(kind):
    if kind == 'mt':
        body = (box(40, 16, 200, 46, ['Affected mother', 'variant in mitochondria'], RED, 'white') + box(40, 150, 200, 46, ['All children', 'may inherit, severity varies'], '#e5e7eb')
                + box(320, 16, 200, 46, ['Affected father', 'variant in mitochondria'], RED, 'white') + box(320, 150, 200, 46, ['No children', 'inherit the variant']))
        arrows = '<path d="M140 62V146" stroke="#1f2937" stroke-width="2" fill="none" marker-end="url(#ga)"/><path d="M420 62V146" stroke="#1f2937" stroke-width="2" fill="none" marker-end="url(#ga)"/>'
        foot = 'Mitochondria are passed on in the egg, not the sperm'
        return svg(560, 240, body + arrows + f'<text x="280" y="225" text-anchor="middle" font-size="13" fill="{MUTED}">{foot}</text>')
    if kind == 'ch':
        body = (box(50, 16, 210, 46, ['Egg', 'two copies of chromosome 21'], '#e5e7eb') + box(300, 16, 210, 46, ['Sperm', 'one copy of chromosome 21'])
                + box(170, 140, 220, 46, ['Trisomy 21', 'three copies of chromosome 21'], RED, 'white'))
        arrows = '<path d="M160 62L240 136" stroke="#1f2937" stroke-width="2" fill="none" marker-end="url(#ga)"/><path d="M400 62L320 136" stroke="#1f2937" stroke-width="2" fill="none" marker-end="url(#ga)"/>'
        foot = 'Non-disjunction: a chromosome pair fails to separate, usually when the egg forms'
        return svg(560, 240, body + arrows + f'<text x="280" y="225" text-anchor="middle" font-size="13" fill="{MUTED}">{foot}</text>')
    parents, kids, foot, key = CROSS[kind]
    body = ''.join(box(90 + 220 * i, 14, 160, 46, [lab, g], RED if lab.startswith('Affected') else '#e5e7eb' if lab.startswith('Carrier') else 'white', 'white' if lab.startswith('Affected') else INK) for i, (lab, g) in enumerate(parents))
    body += '<path d="M250 37H310M280 37V92M77 92H483" stroke="#1f2937" stroke-width="2" fill="none"/>'
    for i, (g, lab, fill) in enumerate(kids):
        x = 12 + 136 * i
        body += f'<path d="M{x + 64} 92V118" stroke="{INK}" stroke-width="2"/>' + box(x, 118, 128, 46, [g, lab], fill or 'white', 'white' if fill == RED else INK).replace('font-size="13"', 'font-size="11.5"')
    body += f'<text x="280" y="192" text-anchor="middle" font-size="14" font-weight="700" fill="{INK}">In each pregnancy: {foot}</text><text x="280" y="214" text-anchor="middle" font-size="13" fill="{MUTED}">{key}</text>'
    return svg(560, 228, body)

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" font-family="system-ui, sans-serif">'
            f'<defs><marker id="ga" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="{INK}"/></marker></defs>'
            f'<rect width="{w}" height="{h}" fill="white"/>{body}</svg>')

# (generation, x, sex, status): u unaffected, a affected, c carrier; couples (a, b) with children by index.
PED = {
 'ad': ([(0,150,'m','a'),(0,230,'f','u'),(1,90,'f','a'),(1,190,'m','u'),(1,290,'m','a'),(1,370,'f','u'),(2,250,'f','a'),(2,330,'m','u'),(2,410,'m','a')], [((0,1),[2,3,4]),((4,5),[6,7,8])],
        'Affected people in every generation · both sexes · father-to-son transmission occurs'),
 'ar': ([(0,150,'m','c'),(0,230,'f','u'),(1,90,'f','u'),(1,190,'m','c'),(1,290,'f','c'),(2,130,'m','a'),(2,210,'f','c'),(2,290,'m','u'),(2,370,'f','a')], [((0,1),[2,3]),((3,4),[5,6,7,8])],
        'Affected brothers and sisters in one generation · parents are well carriers'),
 'xl': ([(0,150,'m','u'),(0,230,'f','c'),(1,70,'m','a'),(1,150,'m','u'),(1,230,'f','u'),(1,310,'f','c'),(1,390,'m','u'),(2,230,'m','a'),(2,310,'m','u'),(2,390,'f','c'),(2,470,'f','u')], [((0,1),[2,3,4,5]),((5,6),[7,8,9,10])],
        'Affected males linked through carrier females · no father-to-son transmission'),
 'mt': ([(0,150,'m','u'),(0,230,'f','a'),(1,60,'f','u'),(1,140,'m','a'),(1,250,'f','a'),(1,330,'m','u'),(2,60,'m','u'),(2,140,'f','u'),(2,250,'m','a'),(2,330,'f','a')], [((0,1),[3,4]),((2,3),[6,7]),((4,5),[8,9])],
        'Passed on by mothers only · the affected son\'s children are unaffected'),
 'ch': ([(0,150,'m','u'),(0,230,'f','u'),(1,90,'f','u'),(1,190,'m','u'),(1,290,'f','u'),(2,130,'m','u'),(2,210,'f','a'),(2,290,'m','u')], [((0,1),[2,3]),((3,4),[5,6,7])],
        'Usually a single affected person with no other affected relatives'),
}
def pedigree(kind):
    people, families, foot = PED[kind]; Y = [46, 138, 230]; R = 16; lines, shapes = [], []
    line = lambda x1, y1, x2, y2: lines.append(f'M{x1} {y1}L{x2} {y2}')
    for (a, b), kids in families:
        ga, xa, xb = people[a][0], people[a][1], people[b][1]; y = Y[ga]; mid = (xa + xb) / 2; bar = y + 46
        line(min(xa, xb) + R, y, max(xa, xb) - R, y); line(mid, y, mid, bar)
        xs = [people[k][1] for k in kids]; line(min(xs + [mid]), bar, max(xs + [mid]), bar)
        for k in kids: line(people[k][1], bar, people[k][1], Y[people[k][0]] - R)
    count = [0, 0, 0]
    for g, x, sex, st in sorted(people, key=lambda p: (p[0], p[1])):
        y = Y[g]; fill = RED if st == 'a' else 'white'; count[g] += 1
        shapes.append(f'<rect x="{x - R}" y="{y - R}" width="{2 * R}" height="{2 * R}" fill="{fill}"/>' if sex == 'm' else f'<circle cx="{x}" cy="{y}" r="{R}" fill="{fill}"/>')
        if st == 'c': shapes.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{INK}" stroke="none"/>')
        shapes.append(f'<text x="{x}" y="{y + R + 14}" text-anchor="middle" font-size="11" stroke="none" fill="{MUTED}">{"I" * (g + 1)}-{count[g]}</text>')
    gens = ''.join(f'<text x="14" y="{Y[g] + 5}" font-size="14" font-weight="700" fill="{INK}">{"I" * (g + 1)}</text>' for g in range(3))
    ky = 292
    key = (f'<g stroke="{INK}" stroke-width="1.5"><rect x="20" y="{ky - 11}" width="14" height="14" fill="white"/><circle cx="117" cy="{ky - 4}" r="7" fill="white"/>'
           f'<rect x="206" y="{ky - 11}" width="14" height="14" fill="{RED}"/><circle cx="305" cy="{ky - 4}" r="7" fill="white"/></g><circle cx="305" cy="{ky - 4}" r="2.5" fill="{INK}"/>'
           f'<g font-size="12" fill="{INK}"><text x="40" y="{ky}">Male</text><text x="130" y="{ky}">Female</text><text x="226" y="{ky}">Affected</text><text x="318" y="{ky}">Carrier (well)</text>'
           f'<text x="420" y="{ky}">I, II, III = generation</text></g>')
    return svg(560, 330, f'{gens}<path d="{"".join(lines)}" fill="none" stroke="{INK}" stroke-width="2"/><g stroke="{INK}" stroke-width="2">{"".join(shapes)}</g>{key}'
               f'<text x="280" y="318" text-anchor="middle" font-size="12.5" fill="{MUTED}">{foot}</text>')

STYLE = ('<style>.gen-diagrams{margin:1rem 0;padding:.8rem;border:1px solid var(--border);border-left:5px solid var(--sec-green,#15803d);border-radius:10px;background:var(--card)}'
         '.gen-diagrams h2{font-size:1.1rem;font-weight:800;color:var(--primary);margin:0 0 .4rem}.gen-diagrams h3{font-size:1rem;font-weight:800;margin:.8rem 0 .2rem}'
         '.gen-diagrams .gen-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:.8rem}'
         '.gen-diagrams figure{margin:0}.gen-diagrams svg{width:100%;max-width:560px;height:auto}.gen-diagrams figcaption{font-size:.85rem;color:var(--muted-foreground);margin-top:.3rem}'
         '.gen-diagrams p{margin:.35rem 0;line-height:1.5}</style>')
START, END = '<!-- genetics-diagrams:start -->', '<!-- genetics-diagrams:end -->'
def block(entries):
    parts = [START, STYLE, '<section class="gen-diagrams" aria-label="Inheritance pattern and pedigree"><h2>Inheritance pattern and pedigree</h2>']
    for kind, label, note in entries:
        name, rule = KIND[kind]
        parts.append(f'<h3>{label}</h3><p><strong>Pattern: {name}.</strong> {rule}{" " + note if note else ""}</p><div class="gen-pair">'
                     f'<figure>{cross(kind)}<figcaption>Inheritance pattern: {name.lower()}. Teaching diagram, not a patient record.</figcaption></figure>'
                     f'<figure>{pedigree(kind)}<figcaption>Example three-generation pedigree for {name.lower()} inheritance. Teaching diagram; a real family tree is drawn from the patient\'s own history.</figcaption></figure></div>')
    parts.append(f'<p class="gen-source">To draw the tree for this family, see <a href="/guide/genetic-counselling#draw-pedigree">How to draw a pedigree – step by step</a>. Further reading: <a href="{SOURCE}" target="_blank" rel="noreferrer">Centre for Genetics Education fact sheets (NSW Health)</a>.</p></section>{END}')
    return ''.join(parts)

def apply(html, entries):
    html = re.sub(re.escape(START) + r'.*?' + re.escape(END), '', html, flags=re.S)
    h1 = html.find('</h1>')
    if h1 < 0: raise SystemExit('no heading')
    m = re.search(r'<(?:h2|h3|section)\b', html[h1:])
    at = h1 + m.start() if m else h1 + 5
    return html[:at] + block(entries) + html[at:]

if __name__ == '__main__':
    write = '--write' in sys.argv; n = 0
    for slug, entries in PAGES.items():
        f = ROOT / f'{slug}.html'; old = f.read_text(); new = apply(old, entries)
        stripped = re.sub(re.escape(START) + r'.*?' + re.escape(END), '', new, flags=re.S)
        assert stripped == re.sub(re.escape(START) + r'.*?' + re.escape(END), '', old, flags=re.S), slug
        if write and new != old: f.write_text(new)
        n += new != old
    print(f'{len(PAGES)} articles, {sum(len(v) for v in PAGES.values())} diagram pairs, {n} files {"written" if write else "would change (dry run)"}')
