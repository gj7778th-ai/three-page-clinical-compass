# Document parsed from: Create_Inheritance_Picture.pdf

Sandbox directory for the extracted images: `/tmp/parsed-documents/20261209-104452-662663/Create_Inheritance_Picture.pdf/images`. Use the filenames listed below.

## Page 1

**You said:**

Create a picture karge in size about inheritance if genetic diseases

**ChatGPT said:**

**You said:**

How to construct a pedigree in genetic voubselling

**ChatGPT said:**

## Constructing a pedigree in genetic counselling

A **genetic pedigree** is a standardised diagram representing the biological relationships, medical conditions and inheritance patterns within a family. It is an essential tool in genetic counselling, risk assessment, genetic screening and identifying individuals who may benefit from genetic testing.

In general practice, a pedigree should ideally cover **at least three generations** on both the maternal and paternal sides of the family.

## 1. Standard pedigree symbols

icon: square outline Male

icon: circle outline Female

icon: diamond outline Unspecified sex

icon: filled square Affected male

icon: filled circle Affected female

icon: half-filled circle Known carrier (convention varies)

icon: square with diagonal line Deceased individual

## Page 2

icon: black filled circle with arrow pointing to it

Proband – index patient

icon: diamond with letter P

Current pregnancy

icon: triangle with diagonal slash

Pregnancy loss

## 2. Symbols for family relationships

```mermaid
flowchart LR
    A["Square"] --- B["Circle"]
```

Reproductive partnership

```mermaid
flowchart LR
    A["Square"] --- B["Circle"]
    A --- C["Circle"]
```

Consanguineous relationship

```mermaid
flowchart LR
    A["Square"] --- B["Circle"]
    A --- C["Circle"]
```

Separated / divorced

```mermaid
flowchart TB
    A["Square"] --- B["Circle"]
    A --- C["Square"]
    A --- D["Circle"]
```

Siblings

```mermaid
flowchart TB
    A["Triangle"] --- B["Circle"]
    A --- C["Circle"]
```

Identical twins

Use a legend to define special symbols and distinguish biological relationships from other family relationships.

## Page 3

## 3. Step-by-step construction of a pedigree

### Step 1 – Identify the proband

The **proband** is the individual through whom the family comes to genetic attention. The consultand is the person seeking counselling; these may be different individuals.

Record:

- Age and relevant demographic information.
- Presenting complaint or reason for genetic counselling.
- Confirmed or suspected genetic disease.
- Age at diagnosis.
- Previous genetic investigations.
- Reproductive plans and concerns.

Mark the proband with an arrow.

### Step 2 – Collect a three-generation family history

<table><thead><tr><th>Generation</th><th>Family members</th></tr></thead><tbody><tr><td>Generation I</td><td>Maternal and paternal grandparents</td></tr><tr><td>Generation II</td><td>Parents, uncles and aunts</td></tr><tr><td>Generation III</td><td>Patient, siblings and cousins</td></tr><tr><td>Generation IV, if applicable</td><td>Children, nieces and nephews</td></tr><tr><td>Generation V, if applicable</td><td>Grandchildren</td></tr></tbody></table>

Start with the patient and work outwards, generation by generation.

### Step 3 – Ask relevant family history questions

#### General questions

- Are your parents alive and well?
- How many brothers and sisters do you have?
- Does anyone in your family have an inherited condition?
- Has anyone undergone genetic testing?
- Are your parents biologically related?
- Is there any history of adoption or donor conception?
- What is your family's ancestral background?

## Page 4

## **Disease-specific questions**

- Has anyone developed cancer at a young age?
- Has anyone died suddenly or unexpectedly?
- Is there a history of premature cardiovascular disease?
- Has anyone experienced unexplained neurological deterioration?
- Is there a family history of intellectual disability, autism or developmental delay?
- Is there a history of congenital abnormalities?
- Is there a history of inherited blindness or deafness?

## **Reproductive questions**

- Recurrent miscarriages.
- Stillbirths.
- Neonatal deaths.
- Infertility.
- Congenital malformations.
- Previous pregnancies affected by genetic disease.

## **Step 4 – Record information underneath each symbol**

<table><thead><tr><th>Information</th><th>Example</th></tr></thead><tbody><tr><td>Current age</td><td>45 years</td></tr><tr><td>Disease</td><td>Breast cancer</td></tr><tr><td>Age at diagnosis</td><td>Diagnosed at 32</td></tr><tr><td>Age at death</td><td>Died at 57</td></tr><tr><td>Cause of death</td><td>Ovarian cancer</td></tr><tr><td>Genetic result</td><td>BRCA1 pathogenic variant</td></tr><tr><td>Carrier status</td><td>Confirmed carrier</td></tr><tr><td>Uncertain information</td><td>Diagnosis unconfirmed</td></tr></tbody></table>

## **Step 5 – Arrange and number the generations**

Use Roman numerals for generations and Arabic numerals for individuals, proceeding from left to right.

Place siblings in birth order, with the eldest on the left where possible.

## Page 5

## 4. Example of a three-generation genetic pedigree

**Clinical scenario:** A 30-year-old woman presents for genetic counselling because several relatives have developed breast or ovarian cancer.

```mermaid
graph TD
  subgraph GenI["I"]
    I_1["I-1<br/>Age 82"]
    I_2(("I-2<br/>Ovarian Ca, 52"))
  end
  subgraph GenII["II"]
    II_1(("II-1<br/>Breast Ca, 38"))
    II_2["II-2<br/>Age 59"]
    II_3(("II-3<br/>Breast Ca, 42"))
    II_4["II-4<br/>Age 61"]
  end
  subgraph GenIII["III"]
    III_1(("III-1<br/>Age 30"))
    III_2["III-2<br/>Age 27"]
    III_3(("III-3<br/>Age 24"))
  end
  Proband["**Proband**"] --> III_1
  I_1 --- I_2
  I_1 --- II_1
  I_1 --- II_2
  I_1 --- II_3
  II_3 --- II_4
  II_3 --- III_1
  II_3 --- III_2
  II_3 --- III_3
  style I_2 fill:#b22d69
  style II_1 fill:#b22d69
  style II_3 fill:#b22d69
```

Breast or ovarian cancer → **Proband**

Illustrative pedigree showing the maternal family. A complete assessment should also document the paternal family.

### Interpretation:

* Multiple affected relatives.
* Disease occurring across successive generations.
* Breast cancer at an unusually young age.
* Associated ovarian cancer.

## Page 6

- Possible hereditary breast and ovarian cancer syndrome.
- Possible autosomal dominant cancer predisposition involving BRCA1, BRCA2 or another susceptibility gene.

**Management:** Refer to a familial cancer service, assess eligibility for genetic testing and, where feasible, commence testing with an affected relative.

## 5. How to identify inheritance patterns from a pedigree

icon: pedigree diagram showing vertical transmission from an affected father to an affected son and a daughter

### **Autosomal dominant**

Vertical transmission across generations. Both sexes may be affected. Father-to-son transmission is possible.

Marfan syndrome, Huntington disease, familial hypercholesterolaemia.

icon: pedigree diagram showing an affected father and carrier mother with affected children

### **Autosomal recessive**

Affected children may have unaffected carrier parents. Often clusters among siblings and skips generations.

Cystic fibrosis, thalassaemia, sickle cell disease.

icon: pedigree diagram showing an unaffected father and carrier mother with affected sons and carrier daughters

### **X-linked recessive**

Predominantly affects males. Transmission through carrier females is common. No father-to-son transmission.

Haemophilia A and B, Duchenne muscular dystrophy.

icon: pedigree diagram showing an affected father and unaffected mother with affected daughters and unaffected sons

### **X-linked dominant**

An affected father transmits the variant to all daughters and no sons.

X-linked hypophosphataemia.

icon: pedigree diagram showing an unaffected father and affected mother with affected sons and daughters

### **Mitochondrial inheritance**

Maternal transmission. Children of both sexes may inherit an mtDNA variant, but disease expression and transmission risk can vary.

MELAS, Leber hereditary optic neuropathy. Orange represents potential variant inheritance, not inevitable disease.

icon: pedigree diagram showing an affected father and unaffected mother with affected sons and unaffected daughters

### **Y-linked inheritance**

Transmission of a Y-linked variant from father to sons only.

Certain Y-chromosome microdeletions associated with male infertility.

## Page 7

Pedigree patterns suggest possible modes of inheritance but do not independently establish a molecular diagnosis.

## **6. Genetic relationship and shared DNA**

<table><thead><tr><th>Relationship</th><th>Degree</th><th>Average shared autosomal DNA</th></tr></thead><tbody><tr><td>Identical twin</td><td>Monozygotic</td><td>Nearly 100%</td></tr><tr><td>Parent</td><td>First</td><td>50%</td></tr><tr><td>Child</td><td>First</td><td>50%</td></tr><tr><td>Full sibling</td><td>First</td><td>50%</td></tr><tr><td>Grandparent</td><td>Second</td><td>25%</td></tr><tr><td>Uncle or aunt</td><td>Second</td><td>25%</td></tr><tr><td>Half-sibling</td><td>Second</td><td>25%</td></tr><tr><td>Nephew or niece</td><td>Second</td><td>25%</td></tr><tr><td>First cousin</td><td>Third</td><td>12.5%</td></tr><tr><td>Second cousin</td><td>Fifth</td><td>3.125%</td></tr></tbody></table>

These percentages represent genetic relatedness, not necessarily the probability of developing a particular disease.

## **7. Red flags in a genetic pedigree**

<table><thead><tr><th>Pedigree finding</th><th>Possible genetic condition</th></tr></thead><tbody><tr><td>Multiple early-onset breast cancers</td><td>Hereditary breast cancer syndrome</td></tr><tr><td>Breast and ovarian cancer</td><td>BRCA-associated predisposition</td></tr><tr><td>Early colorectal and endometrial cancer</td><td>Lynch syndrome</td></tr><tr><td>Multiple colorectal polyps</td><td>Familial adenomatous polyposis</td></tr><tr><td>Sudden cardiac deaths at a young age</td><td>Inherited cardiomyopathy or channelopathy</td></tr><tr><td>Premature coronary artery disease</td><td>Familial hypercholesterolaemia</td></tr><tr><td>Recurrent miscarriages</td><td>Parental chromosomal rearrangement, among other causes</td></tr></tbody></table>

## Page 8

<table><tr><td>Affected male relatives on maternal side</td><td>X-linked disorder</td></tr><tr><td>Affected siblings with unaffected parents</td><td>Autosomal recessive disorder</td></tr><tr><td>Consanguinity</td><td>Increased risk of recessive disorders</td></tr><tr><td>Progressive neurological disease across generations</td><td>Huntington disease or other inherited neurological disorders</td></tr><tr><td>Renal failure with hearing loss</td><td>Alport syndrome</td></tr><tr><td>Multiple relatives with renal cysts</td><td>Autosomal dominant polycystic kidney disease</td></tr><tr><td>Intellectual disability in multiple relatives</td><td>Possible inherited neurodevelopmental disorder</td></tr><tr><td>Increasingly early disease onset across generations</td><td>Genetic anticipation</td></tr></table>

## **8. Important terms in pedigree interpretation**

<table><thead><tr><th>Term</th><th>Explanation</th></tr></thead><tbody><tr><td>Proband</td><td>Individual through whom the family comes to genetic attention</td></tr><tr><td>Consultand</td><td>Individual seeking genetic counselling</td></tr><tr><td>Pedigree</td><td>Diagram of family relationships and relevant medical history</td></tr><tr><td>Genotype</td><td>Genetic constitution</td></tr><tr><td>Phenotype</td><td>Observable clinical characteristics</td></tr><tr><td>Penetrance</td><td>Proportion of individuals with a variant who manifest its associated phenotype</td></tr><tr><td>Variable expressivity</td><td>Differences in clinical manifestations among individuals with the same variant</td></tr><tr><td>Genetic anticipation</td><td>Earlier onset or increasing severity in successive generations in certain disorders</td></tr><tr><td>De novo variant</td><td>Genetic variant arising newly in an individual</td></tr><tr><td>Mosaicism</td><td>Presence of genetically distinct cell populations within an individual</td></tr><tr><td>Consanguinity</td><td>Reproductive relationship between biological relatives</td></tr><tr><td>Heteroplasmy</td><td>Mixture of different mitochondrial DNA populations</td></tr><tr><td>Cascade screening</td><td>Targeted testing or assessment of at-risk biological relatives</td></tr><tr><td>Phenocopy</td><td>Similar clinical phenotype arising from a different cause</td></tr><tr><td>VUS</td><td>Variant of uncertain significance</td></tr></tbody></table>

## Page 9

## **9. Pedigree construction checklist for general practice**

### **Consultation checklist**

0/16 completed

- [ ] Obtain consent and explain the purpose of the pedigree.
- [ ] Identify the proband and consultand.
- [ ] Document at least three generations where possible.
- [ ] Include maternal and paternal relatives.
- [ ] Record age, diagnosis and age at disease onset.
- [ ] Record age and cause of death.
- [ ] Document miscarriages, stillbirths and neonatal deaths.
- [ ] Ask about consanguinity and relevant ancestry.
- [ ] Record previous genetic investigations.
- [ ] Differentiate confirmed and suspected diagnoses.
- [ ] Use standard pedigree symbols and a legend.
- [ ] Identify possible inheritance patterns and red flags.
- [ ] Assess the need for genetic testing or specialist referral.
- [ ] Discuss implications for biological relatives.
- [ ] Document the source of information and date of assessment.
- [ ] Arrange follow-up and update the pedigree as new information emerges.

**Reset checklist**

## **10. Common mistakes to avoid**

- Recording only the maternal family history.
- Recording the disease without its age of onset.
- Assuming asymptomatic individuals do not carry pathogenic variants.
- Confusing carrier status with affected status.
- Assuming every genetic disease follows Mendelian inheritance.

## Page 10

- Assuming a 50% inheritance risk means exactly half of the children will be affected.
- Using a variant of uncertain significance to make definitive predictive decisions.
- Failing to distinguish patient-reported diagnoses from verified medical records.
- Overlooking confidentiality and consent when obtaining relatives' information.

## **11. Recommended clinical resources**

- RACGP – Genomics in general practice
- NHS – Taking and drawing a family history
- National Society of Genetic Counselors – Standardised pedigree nomenclature
- British Society for Genetic Medicine – Taking and recording a family history

For **GP Atlas**, I would incorporate this chapter under *Genetics, Genomics and Genetic Counselling*, together with an interactive pedigree builder, automated generation numbering, disease-specific legends, and a structured genetic risk assessment and referral template.

**You said:**

Push in guthub

Worked for 2m 18s >

**ChatGPT said:**

icon: green check mark **Successfully pushed to GitHub**

**Repository:** <u>GP Atlas – Three Page Clinical Compass</u> ↗

**Chapter:** Genetics, Genomics & Genetic Counselling → Drawing and Reading a Pedigree.

### **Content added**

- Standard pedigree symbols and family relationships.
- Step-by-step pedigree construction.
- Three-generation family history taking.
- Illustrated hereditary breast and ovarian cancer pedigree.
- Six genetic inheritance patterns and recurrence risks.
- Genetic relatedness percentages.
- Clinical red flags and referral indications.
- Genetic terminology.
- GP consultation and counselling checklist.
- References for clinical review.

## Page 11

## **GitHub files**

<table><thead><tr><th>File</th><th>Status</th></tr></thead><tbody><tr><td>Pedigree reference HTML</td><td>Created</td></tr><tr><td>Existing pedigree chapter</td><td>Expanded</td></tr><tr><td>Genetics chapter build script</td><td>Updated</td></tr><tr><td>Existing clinical content</td><td>Preserved</td></tr></tbody></table>

<u>**View the GitHub review branch**</u> ↗

<u>View the updated pedigree chapter</u> ↗

The changes are committed on a separate review branch, protecting your existing application. They have not yet been merged into main or tested in Lovable. The worked pedigree is included as a scalable SVG illustration; the earlier generated infographic and an interactive pedigree builder have not been uploaded.

**You said:**

now give a pictorial view if top 20 genetic diseases and the tests for the damikies

**ChatGPT said:**

I can make this as a **simple “for dummies” infographic** with:

- **20 common genetic diseases**
- **plain-language explanation**
- **main test(s) used**
- **easy icons and colour coding**

I’m going to keep it **educational and simplified**, because “top 20” is not a single official medical list and exact rankings vary by country and purpose.

I’ll use a practical GP-style selection of **common or important inherited disorders and screening conditions** so you can review whether the set matches what you want.

**You said:**

ok

**ChatGPT said:**

## Page 12

**You said:**

make a table if common genetic diseases genetic mutations or chromosomal abnormality, how inheritance,salient features.

**ChatGPT said:**

## Common genetic diseases – mutations, inheritance and salient clinical features

This clinical reference table classifies important genetic diseases according to the underlying gene mutation or chromosomal abnormality, inheritance pattern, characteristic clinical features and principal diagnostic investigations.

### 1. Autosomal dominant disorders

Typically, one pathogenic gene variant is sufficient to cause disease or confer disease susceptibility. A heterozygous parent has a **50% chance of transmitting the variant in each pregnancy**, although clinical penetrance may vary.

<table><thead><tr><th>Disease</th><th>Gene or genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Marfan syndrome</td><td>FBN1, chromosome 15</td><td>AD</td><td>Tall stature, long limbs, arachnodactyly, lens dislocation, aortic root dilatation</td><td>FBN1 testing, echocardiography, slit-lamp examination</td></tr><tr><td>Huntington disease</td><td>HTT, CAG repeat expansion</td><td>AD, anticipation</td><td>Chorea, behavioural changes, progressive cognitive decline</td><td>HTT CAG repeat analysis</td></tr><tr><td>Familial hypercholesterolaemia</td><td>LDLR, APOB, PCSK9</td><td>Usually AD</td><td>Markedly elevated LDL, tendon xanthomas, premature coronary disease</td><td>Lipid profile, genetic panel</td></tr><tr><td>Autosomal dominant polycystic kidney disease</td><td>PKD1, PKD2</td><td>AD</td><td>Bilateral renal cysts, hypertension, haematuria, hepatic cysts, intracranial aneurysms</td><td>Renal imaging, genetic testing when indicated</td></tr></tbody></table>

## Page 13

<table><tr><td>Neurofibromatosis type 1</td><td>NF1</td><td>AD</td><td>Café-au-lait macules, axillary freckling, neurofibromas, Lisch nodules, optic pathway glioma</td><td>Clinical criteria, NF1 testing</td></tr><tr><td>NF2-related schwannomatosis</td><td>NF2</td><td>AD</td><td>Vestibular schwannomas, hearing loss, meningiomas, other schwannomas</td><td>MRI, NF2 testing</td></tr><tr><td>Tuberous sclerosis complex</td><td>TSC1, TSC2</td><td>AD</td><td>Hypomelanotic macules, facial angiofibromas, seizures, renal angiomyolipomas</td><td>Clinical criteria, MRI, genetic testing</td></tr><tr><td>Achondroplasia</td><td>FGFR3</td><td>AD, frequently de novo</td><td>Disproportionate short stature, rhizomelic limb shortening, frontal bossing</td><td>Skeletal imaging, FGFR3 testing</td></tr><tr><td>Osteogenesis imperfecta</td><td>Usually COL1A1, COL1A2</td><td>Usually AD</td><td>Recurrent fractures, blue sclerae, hearing loss, dentinogenesis imperfecta</td><td>Genetic panel, skeletal assessment</td></tr><tr><td>Vascular Ehlers–Danlos syndrome</td><td>COL3A1</td><td>AD</td><td>Thin translucent skin, easy bruising, arterial or organ rupture</td><td>COL3A1 testing</td></tr><tr><td>Classical Ehlers–Danlos syndrome</td><td>COL5A1, COL5A2, occasionally COL1A1</td><td>Usually AD</td><td>Skin hyperextensibility, atrophic scars, joint hypermobility</td><td>Genetic testing</td></tr><tr><td>Myotonic dystrophy type 1</td><td>DMPK, CTG repeat expansion</td><td>AD, anticipation</td><td>Myotonia, distal weakness, cataracts, cardiac conduction abnormalities</td><td>DMPK repeat analysis, ECG</td></tr><tr><td>Hereditary spherocytosis</td><td>ANK1, SPTB, SLC4A1 and others</td><td>Usually AD; some AR</td><td>Haemolytic anaemia, jaundice, splenomegaly, pigment gallstones</td><td>Blood film, EMA binding test, genetic panel</td></tr><tr><td>MODY diabetes</td><td>HNF1A, HNF4A, GCK and others</td><td>Usually AD</td><td>Young-onset diabetes, strong multigenerational history, atypical type 1 or type 2 presentation</td><td>MODY genetic panel</td></tr></table>

## Page 14

<table><tr><td>Hereditary haemorrhagic telangiectasia</td><td>ENG, ACVRL1, SMAD4</td><td>AD</td><td>Recurrent epistaxis, telangiectasia, visceral arteriovenous malformations</td><td>Clinical criteria, genetic panel</td></tr><tr><td>Acute intermittent porphyria</td><td>HMBS</td><td>AD, low penetrance</td><td>Severe episodic abdominal pain, neuropathy, psychiatric symptoms, hyponatraemia</td><td>Urinary porphobilinogen during symptoms, HMBS testing</td></tr><tr><td>Long QT syndrome</td><td>KCNQ1, KCNH2, SCN5A and others</td><td>Usually AD; some AR</td><td>Syncope, prolonged QT interval, ventricular arrhythmias, sudden death</td><td>ECG, genetic panel</td></tr><tr><td>Hypertrophic cardiomyopathy</td><td>MYH7, MYBPC3 and others</td><td>Usually AD</td><td>Exertional dyspnoea, syncope, ventricular hypertrophy, sudden cardiac death</td><td>Echocardiography, ECG, genetic panel</td></tr></table>

## **2. Autosomal recessive disorders**

Disease usually occurs when a person inherits pathogenic variants affecting both copies of a gene. When both parents are carriers of the same recessive condition, the typical risk per pregnancy is 25% affected, 50% carrier and 25% neither familial variant.

<table><thead><tr><th>Disease</th><th>Gene or genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Cystic fibrosis</td><td>CFTR; common variant F508del</td><td>AR</td><td>Recurrent chest infections, bronchiectasis, pancreatic insufficiency, poor growth, male infertility</td><td>Sweat chloride, CFTR testing</td></tr><tr><td>Sickle cell disease</td><td>HBB; HbS variant</td><td>AR</td><td>Haemolytic anaemia, painful crises, splenic dysfunction, acute chest syndrome</td><td>Haemoglobin electrophoresis/HPLC, HBB testing</td></tr><tr><td>Beta-thalassaemia</td><td>HBB</td><td>AR</td><td>Microcytic anaemia, splenomegaly, skeletal deformities in severe disease</td><td>FBC, iron studies, HbA2, HBB testing</td></tr></tbody></table>

## Page 15

<table><tr><td>Alpha-thalassaemia</td><td>HBA1, HBA2; commonly deletions</td><td>AR, complex copy-number inheritance</td><td>Microcytosis, anaemia, HbH disease, hydrops fetalis in severe forms</td><td>FBC, haemoglobin analysis, alpha-globin DNA testing</td></tr><tr><td>Hereditary haemochromatosis</td><td>HFE; commonly C282Y homozygosity</td><td>AR, variable penetrance</td><td>Fatigue, arthralgia, diabetes, liver disease, skin pigmentation</td><td>Transferrin saturation, ferritin, HFE testing</td></tr><tr><td>Wilson disease</td><td>ATP7B</td><td>AR</td><td>Hepatic disease, tremor, dystonia, psychiatric symptoms, Kayser–Fleischer rings</td><td>Caeruloplasmin, urinary copper, slit-lamp examination, ATP7B testing</td></tr><tr><td>Phenylketonuria</td><td>PAH</td><td>AR</td><td>Untreated developmental impairment, seizures, eczema, musty odour</td><td>Newborn screening, plasma phenylalanine, PAH testing</td></tr><tr><td>Spinal muscular atrophy</td><td>SMN1, usually exon 7 deletion</td><td>AR</td><td>Hypotonia, proximal weakness, reduced reflexes, respiratory weakness</td><td>SMN1 copy-number testing</td></tr><tr><td>Friedreich ataxia</td><td>FXN, GAA repeat expansion</td><td>AR</td><td>Progressive ataxia, areflexia, scoliosis, cardiomyopathy, diabetes</td><td>FXN repeat analysis</td></tr><tr><td>Tay–Sachs disease</td><td>HEXA</td><td>AR</td><td>Neurodevelopmental regression, exaggerated startle, cherry-red macula</td><td>Hexosaminidase A activity, HEXA testing</td></tr><tr><td>Gaucher disease</td><td>GBA1</td><td>AR</td><td>Hepatosplenomegaly, thrombocytopenia, anaemia, bone pain</td><td>Glucocerebrosidase activity, GBA1 testing</td></tr><tr><td>Pompe disease</td><td>GAA</td><td>AR</td><td>Muscle weakness, respiratory impairment, infantile cardiomyopathy</td><td>Acid alpha-glucosidase activity, GAA testing</td></tr><tr><td>Classic galactosaemia</td><td>GALT</td><td>AR</td><td>Neonatal jaundice, vomiting, liver dysfunction, cataracts, sepsis</td><td>GALT enzyme activity, genetic testing</td></tr><tr><td>Congenital adrenal hyperplasia</td><td>Usually CYP21A2</td><td>AR</td><td>Salt-wasting crisis, virilisation, androgen excess</td><td>17-hydroxyprogesterone, electrolytes, CYP21A2 testing</td></tr></table>

## Page 16

<table><tr><td>Hereditary fructose intolerance</td><td>ALDOB</td><td>AR</td><td>Vomiting, hypoglycaemia and hepatic dysfunction after fructose ingestion</td><td>ALDOB testing</td></tr><tr><td>Alkaptonuria</td><td>HGD</td><td>AR</td><td>Darkening urine, ochronosis, early degenerative arthritis</td><td>Urinary homogentisic acid, HGD testing</td></tr><tr><td>Oculocutaneous albinism</td><td>TYR, OCA2 and others</td><td>Usually AR</td><td>Reduced pigmentation, photophobia, nystagmus, reduced visual acuity</td><td>Ophthalmological assessment, genetic panel</td></tr><tr><td>Usher syndrome</td><td>USH2A, MYO7A and others</td><td>AR</td><td>Sensorineural hearing loss, retinitis pigmentosa, sometimes vestibular dysfunction</td><td>Audiometry, retinal assessment, genetic panel</td></tr></table>

## 3. X-linked genetic disorders

There is no father-to-son transmission of X-linked variants. Females carrying an X-linked variant can also develop clinical manifestations.

icon: medlineplus logo medlineplus.... +1

<table><thead><tr><th>Disease</th><th>Gene or genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Haemophilia A</td><td>F8</td><td>X-linked recessive</td><td>Haemarthrosis, prolonged bleeding, deep muscle haematomas</td><td>Factor VIII activity, F8 testing</td></tr><tr><td>Haemophilia B</td><td>F9</td><td>X-linked recessive</td><td>Recurrent joint bleeding, excessive bleeding after procedures</td><td>Factor IX activity, F9 testing</td></tr><tr><td>Duchenne muscular dystrophy</td><td>DMD, usually loss-of-function variants</td><td>X-linked</td><td>Delayed walking, Gowers sign, calf pseudohypertrophy, cardiomyopathy</td><td>CK, DMD deletion/duplication and sequencing</td></tr><tr><td>Becker muscular dystrophy</td><td>DMD, partially preserved dystrophin function</td><td>X-linked</td><td>Later-onset muscle weakness, cardiomyopathy</td><td>CK, DMD testing</td></tr><tr><td>G6PD deficiency</td><td>G6PD</td><td>X-linked</td><td>Oxidative haemolysis triggered by infection, certain medicines or fava beans</td><td>G6PD enzyme assay, genetic testing when indicated</td></tr></tbody></table>

## Page 17

<table><tr><td>Fragile X syndrome</td><td>FMR1, CGG repeat expansion, usually over 200 repeats in full mutation</td><td>X-linked, complex repeat inheritance</td><td>Intellectual disability, autistic features, long face, large ears, macroorchidism</td><td>FMR1 repeat and methylation analysis</td></tr><tr><td>Fabry disease</td><td>GLA</td><td>X-linked</td><td>Burning extremity pain, angiokeratomas, hypohidrosis, renal and cardiac disease</td><td>Alpha-galactosidase A activity, GLA testing</td></tr><tr><td>Rett syndrome</td><td>Usually MECP2</td><td>X-linked, usually de novo</td><td>Developmental regression, loss of purposeful hand use, stereotyped hand movements, seizures</td><td>MECP2 testing</td></tr><tr><td>Alport syndrome</td><td>COL4A5; COL4A3/COL4A4 in other forms</td><td>X-linked, AD or AR depending on gene</td><td>Persistent haematuria, progressive renal disease, sensorineural deafness</td><td>Urine studies, renal assessment, genetic panel</td></tr><tr><td>X-linked hypophosphataemia</td><td>PHEX</td><td>X-linked dominant</td><td>Rickets, bowed legs, short stature, dental abscesses</td><td>Serum phosphate, renal phosphate handling, PHEX testing</td></tr><tr><td>Red-green colour vision deficiency</td><td>OPN1LW, OPN1MW</td><td>Usually X-linked recessive</td><td>Difficulty distinguishing red and green</td><td>Ishihara colour vision test</td></tr><tr><td>Lesch–Nyhan syndrome</td><td>HPRT1</td><td>X-linked recessive</td><td>Hyperuricaemia, dystonia, developmental impairment, self-injurious behaviour</td><td>Urate, enzyme activity, HPRT1 testing</td></tr><tr><td>Hunter syndrome</td><td>IDS</td><td>X-linked recessive</td><td>Coarse facial features, organomegaly, joint stiffness, developmental problems</td><td>Enzyme assay, urinary glycosaminoglycans, IDS testing</td></tr><tr><td>X-linked adrenoleukodystrophy</td><td>ABCD1</td><td>X-linked</td><td>Adrenal insufficiency, neurological deterioration, spastic paraparesis</td><td>Very-long-chain fatty acids, ABCD1 testing</td></tr></table>

## Page 18

## 4. Chromosomal abnormalities

These conditions result from changes in chromosome number or structure rather than a conventional single-gene mutation. Many arise spontaneously and do not follow Mendelian inheritance.

icon: medlineplus logo medlineplus +1

<table><thead><tr><th>Disease</th><th>Chromosomal abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Down syndrome</td><td>Trisomy 21</td><td>Usually sporadic; sometimes translocation-related</td><td>Hypotonia, characteristic facial features, intellectual disability, congenital cardiac defects</td><td>Karyotype</td></tr><tr><td>Edwards syndrome</td><td>Trisomy 18</td><td>Usually sporadic</td><td>Clenched hands, overlapping fingers, rocker-bottom feet, growth restriction</td><td>Karyotype</td></tr><tr><td>Patau syndrome</td><td>Trisomy 13</td><td>Usually sporadic</td><td>Cleft lip/palate, polydactyly, holoprosencephaly, cardiac abnormalities</td><td>Karyotype</td></tr><tr><td>Turner syndrome</td><td>45,X or related mosaic/structural variants</td><td>Usually sporadic</td><td>Short stature, webbed neck, ovarian insufficiency, coarctation of aorta</td><td>Karyotype</td></tr><tr><td>Klinefelter syndrome</td><td>Usually 47,XXY</td><td>Usually sporadic</td><td>Tall stature, small testes, infertility, gynaecomastia, hypogonadism</td><td>Karyotype, testosterone, LH/FSH</td></tr><tr><td>Triple X syndrome</td><td>47,XXX</td><td>Usually sporadic</td><td>Tall stature, variable learning difficulties, often subtle phenotype</td><td>Karyotype</td></tr><tr><td>XYY syndrome</td><td>47,XYY</td><td>Usually sporadic</td><td>Tall stature, variable speech and learning difficulties</td><td>Karyotype</td></tr><tr><td>Cri-du-chat syndrome</td><td>Deletion of chromosome 5p</td><td>Usually de novo; occasionally inherited rearrangement</td><td>High-pitched infant cry, microcephaly, developmental delay</td><td>Chromosomal microarray, karyotype</td></tr><tr><td>DiGeorge syndrome</td><td>22q11.2 deletion</td><td>Usually de novo; can be AD</td><td>Conotruncal cardiac defects, hypocalcaemia, immune deficiency, palatal abnormalities</td><td>Chromosomal microarray</td></tr></tbody></table>

## Page 19

<table><tr><td>Williams syndrome</td><td>7q11.23 deletion including ELN</td><td>Usually de novo; can be AD</td><td>Supravalvular aortic stenosis, characteristic facial features, distinctive social behaviour</td><td>Chromosomal microarray</td></tr><tr><td>Wolf–Hirschhorn syndrome</td><td>4p deletion</td><td>Usually de novo</td><td>Growth restriction, characteristic facial appearance, seizures, developmental delay</td><td>Chromosomal microarray</td></tr><tr><td>1p36 deletion syndrome</td><td>Chromosome 1p36 deletion</td><td>Usually de novo</td><td>Hypotonia, seizures, developmental delay, cardiomyopathy</td><td>Chromosomal microarray</td></tr><tr><td>15q13.3 microdeletion syndrome</td><td>15q13.3 deletion</td><td>AD susceptibility, variable penetrance; may be de novo</td><td>Epilepsy, learning difficulties, behavioural and psychiatric manifestations</td><td>Chromosomal microarray</td></tr></table>

## **5. Genomic imprinting disorders**

The clinical effect depends on whether the affected genetic material originated from the mother or father.

<table><thead><tr><th>Disease</th><th>Genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Prader–Willi syndrome</td><td>Loss of paternal gene expression at 15q11–q13</td><td>Usually sporadic; mechanism-dependent</td><td>Neonatal hypotonia, poor infant feeding followed by hyperphagia, obesity, hypogonadism</td><td>DNA methylation analysis, mechanism-specific testing</td></tr><tr><td>Angelman syndrome</td><td>Loss of maternal UBE3A expression in brain</td><td>Mechanism-dependent</td><td>Severe developmental delay, minimal speech, ataxia, seizures, frequent laughter</td><td>Methylation analysis, UBE3A testing</td></tr><tr><td>Beckwith–Wiedemann syndrome</td><td>Imprinting abnormalities at 11p15.5; sometimes CDKN1C variants</td><td>Usually sporadic; some familial forms</td><td>Macroglossia, abdominal wall defects, overgrowth, neonatal hypoglycaemia, embryonal tumour risk</td><td>Methylation and copy-number testing, CDKN1C testing</td></tr><tr><td>Silver–Russell syndrome</td><td>11p15 methylation abnormalities or maternal uniparental disomy of chromosome 7</td><td>Usually sporadic</td><td>Prenatal and postnatal growth restriction, relative macrocephaly, triangular face, body asymmetry</td><td>Methylation and uniparental disomy studies</td></tr></tbody></table>

## Page 20

## 6. Mitochondrial genetic disorders

Mitochondrial DNA variants are transmitted maternally. However, many mitochondrial diseases arise from nuclear gene variants and may follow autosomal or X-linked inheritance.

<table><thead><tr><th>Disease</th><th>Gene or genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>MELAS</td><td>MT-TL1; commonly m.3243A>G</td><td>Maternal</td><td>Stroke-like episodes, seizures, lactic acidosis, hearing loss, myopathy</td><td>Mitochondrial DNA testing, MRI, lactate</td></tr><tr><td>MERRF</td><td>MT-TK; commonly m.8344A>G</td><td>Maternal</td><td>Myoclonus, epilepsy, ataxia, muscle weakness</td><td>mtDNA testing, occasionally muscle biopsy</td></tr><tr><td>Leber hereditary optic neuropathy</td><td>MT-ND1, MT-ND4, MT-ND6</td><td>Maternal, incomplete penetrance</td><td>Painless subacute central visual loss</td><td>Ophthalmological assessment, mtDNA testing</td></tr><tr><td>NARP syndrome</td><td>MT-ATP6</td><td>Maternal</td><td>Neuropathy, ataxia, retinitis pigmentosa</td><td>MT-ATP6 testing</td></tr><tr><td>Leigh syndrome</td><td>Multiple nuclear and mitochondrial genes</td><td>AR, maternal, X-linked or other</td><td>Developmental regression, dystonia, brainstem dysfunction, lactic acidosis</td><td>Brain MRI, metabolic studies, genomic testing</td></tr><tr><td>Kearns–Sayre syndrome</td><td>Large-scale mitochondrial DNA deletion</td><td>Usually sporadic</td><td>Progressive external ophthalmoplegia, pigmentary retinopathy, cardiac conduction block</td><td>mtDNA deletion testing, ECG</td></tr></tbody></table>

## 7. Hereditary cancer syndromes

Inheritance of a cancer susceptibility variant increases cancer risk but does not necessarily mean that the individual will develop cancer.

<table><thead><tr><th>Syndrome</th><th>Gene or genetic abnormality</th><th>Inheritance</th><th>Salient clinical features</th><th>Principal investigations</th></tr></thead><tbody><tr><td>Hereditary breast and ovarian cancer</td><td>BRCA1, BRCA2</td><td>AD predisposition</td><td>Early breast cancer, ovarian cancer, male breast cancer, pancreatic or prostate cancer</td><td>Germline genetic panel</td></tr></tbody></table>

## Page 21

<table><tr><td>Lynch syndrome</td><td>MLH1, MSH2,<br />MSH6, PMS2,<br />EPCAM<br />deletions</td><td>AD</td><td>Early colorectal cancer,<br />endometrial cancer, other<br />associated malignancies</td><td>Tumour MMR<br />immunohistochemistr<br />y/MSI, germline<br />testing</td></tr><tr><td>Familial<br />adenomatous<br />polyposis</td><td>APC</td><td>AD</td><td>Numerous colorectal<br />adenomas, early colorectal<br />cancer</td><td>Colonoscopy, APC<br />testing</td></tr><tr><td>MUTYHassociated<br />polyposis</td><td>MUTYH</td><td>AR</td><td>Multiple colorectal<br />adenomas, colorectal cancer</td><td>MUTYH testing</td></tr><tr><td>Li–Fraumeni<br />syndrome</td><td>TP53</td><td>AD</td><td>Early cancers, sarcomas,<br />breast cancer, brain and<br />adrenal tumours</td><td>Germline TP53<br />testing</td></tr><tr><td>Multiple<br />endocrine<br />neoplasia type 1</td><td>MEN1</td><td>AD</td><td>Parathyroid, pituitary and<br />pancreatic neuroendocrine<br />tumours</td><td>MEN1 testing,<br />endocrine<br />investigations</td></tr><tr><td>Multiple<br />endocrine<br />neoplasia type 2</td><td>RET</td><td>AD</td><td>Medullary thyroid<br />carcinoma,<br />phaeochromocytoma,<br />hyperparathyroidism in<br />MEN2A</td><td>RET testing,<br />calcitonin,<br />metanephrines</td></tr><tr><td>Von Hippel–<br />Lindau syndrome</td><td>VHL</td><td>AD</td><td>Retinal/CNS<br />haemangioblastomas, renal<br />cell carcinoma,<br />phaeochromocytoma</td><td>VHL testing, targeted<br />imaging</td></tr><tr><td>Peutz–Jeghers<br />syndrome</td><td>STK11</td><td>AD</td><td>Mucocutaneous<br />pigmentation,<br />gastrointestinal<br />hamartomatous polyps,<br />cancer predisposition</td><td>STK11 testing,<br />endoscopy</td></tr><tr><td>PTEN<br />hamartoma<br />tumour<br />syndrome</td><td>PTEN</td><td>AD</td><td>Macrocephaly,<br />mucocutaneous lesions,<br />breast, thyroid and<br />endometrial cancer risk</td><td>PTEN testing</td></tr><tr><td>Hereditary<br />retinoblastoma</td><td>RB1</td><td>AD<br />predisposition</td><td>Leucocoria, childhood retinal<br />tumours, often bilateral in<br />hereditary cases</td><td>Urgent<br />ophthalmological<br />assessment, RB1<br />testing</td></tr></table>

## Page 22

<table><tr><td>Hereditary diffuse gastric cancer</td><td>CDH1, sometimes CTNNA1</td><td>AD</td><td>Diffuse gastric cancer, lobular breast cancer</td><td>Germline genetic testing</td></tr></table>

## **8. Multifactorial and polygenic disorders**

These arise through the combined effects of multiple genetic variants and environmental or developmental factors. Simple 25% or 50% recurrence rules generally do not apply.

<table><thead><tr><th>Disease</th><th>Genetic association</th><th>Inheritance</th><th>Salient clinical features</th></tr></thead><tbody><tr><td>Type 1 diabetes</td><td>HLA-DR3/DR4, DQ2/DQ8 and other loci</td><td>Polygenic</td><td>Insulin deficiency, polyuria, polydipsia, weight loss</td></tr><tr><td>Type 2 diabetes</td><td>TCF7L2 and numerous other loci</td><td>Multifactorial</td><td>Insulin resistance, hyperglycaemia, metabolic abnormalities</td></tr><tr><td>Coeliac disease</td><td>HLA-DQ2/DQ8 susceptibility</td><td>Multifactorial</td><td>Diarrhoea, bloating, iron deficiency, malabsorption</td></tr><tr><td>Alzheimer's disease</td><td>APOE ε4 susceptibility; rare APP, PSEN1, PSEN2 familial forms</td><td>Usually multifactorial; rare AD forms</td><td>Progressive cognitive impairment</td></tr><tr><td>Parkinson disease</td><td>LRRK2, GBA1, PRKN and other genes</td><td>Usually multifactorial; some monogenic forms</td><td>Bradykinesia, rigidity, resting tremor</td></tr><tr><td>Autism spectrum disorder</td><td>Numerous genes and copy-number variants</td><td>Heterogeneous, frequently polygenic</td><td>Social communication differences, restricted or repetitive behaviours</td></tr><tr><td>Schizophrenia</td><td>Numerous susceptibility loci</td><td>Multifactorial</td><td>Psychosis, delusions, hallucinations, negative symptoms</td></tr><tr><td>Neural tube defects</td><td>Multiple genetic and environmental factors</td><td>Multifactorial</td><td>Spina bifida, anencephaly, encephalocele</td></tr><tr><td>Cleft lip and palate</td><td>Multiple genes; some syndromic forms</td><td>Usually multifactorial</td><td>Orofacial cleft, feeding and speech difficulties</td></tr><tr><td>Essential hypertension</td><td>Numerous susceptibility loci</td><td>Multifactorial</td><td>Persistently elevated blood pressure</td></tr></tbody></table>

## **9. Types of genetic mutations and associated diseases**

### **Single nucleotide substitution**

## Page 23

```mermaid
flowchart LR
    S1["ATG CAG"] -->|"replace T with C"| S2["AT T CAG"]
```

One DNA base is replaced by another.

Example: sickle cell disease.

```mermaid
flowchart LR
    S1["A T G C A G"] -->|"delete T"| S2["A T – C A G"]
```

## **Deletion**

Part of the DNA sequence is lost.

Example: CFTR F508del, DMD exon deletions.

```mermaid
flowchart LR
    S1["A T G C A"] -->|"insert G"| S2["A T G G C A"]
```

## **Insertion or duplication**

Extra DNA is inserted or an existing segment is copied.

Example: certain DMD variants.

```mermaid
flowchart LR
    S1["CAG CAG"] -->|"repeat"| S2["CAG CAG CAG CAG"]
```

## **Repeat expansion**

A repeated DNA sequence increases in length beyond a disease-associated threshold.

Huntington disease, Fragile X, myotonic dystrophy.

```mermaid
flowchart LR
    A["XX"] -->|"—"| B["XXX X"]
```

## **Trisomy**

Three copies of a chromosome instead of two.

Down, Edwards and Patau syndromes.

```mermaid
flowchart LR
    A["X"] -->|"microdeletion"| B["X with missing segment"]
```

## **Chromosomal microdeletion**

A small segment of a chromosome containing one or more genes is missing.

DiGeorge syndrome, Williams syndrome.

## **10. Which genetic test detects which abnormality?**

<table><thead><tr><th>Genetic test</th><th>What it detects</th><th>Typical examples</th></tr></thead><tbody><tr><td>Karyotyping</td><td>Chromosome numbers and large structural rearrangements</td><td>Down, Turner, Klinefelter syndromes</td></tr><tr><td>FISH</td><td>Specific targeted chromosomal abnormalities</td><td>Selected microdeletions, targeted aneuploidy</td></tr><tr><td>Chromosomal microarray</td><td>Chromosomal deletions and duplications</td><td>Developmental delay, congenital anomalies, 22q11.2 deletion</td></tr></tbody></table>

## Page 24

<table><tr><td>Targeted variant testing</td><td>A specified genetic variant</td><td>Known familial BRCA variant, HFE variants</td></tr><tr><td>Single-gene sequencing</td><td>Sequence variants in a particular gene</td><td>FBN1, ATP7B</td></tr><tr><td>MLPA</td><td>Targeted exon deletions or duplications</td><td>DMD, SMN1</td></tr><tr><td>Multigene panel</td><td>Variants across a selected group of genes</td><td>Cardiomyopathy, hereditary cancer, epilepsy</td></tr><tr><td>Whole-exome sequencing</td><td>Predominantly protein-coding DNA variants</td><td>Unexplained syndromic disorders</td></tr><tr><td>Whole-genome sequencing</td><td>Variants across coding and noncoding DNA, subject to assay capabilities</td><td>Complex undiagnosed genetic disorders</td></tr><tr><td>Repeat expansion analysis</td><td>Abnormally expanded DNA repeats</td><td>Huntington disease, Fragile X, myotonic dystrophy</td></tr><tr><td>DNA methylation testing</td><td>Abnormal epigenetic patterns</td><td>Prader–Willi, Angelman syndromes</td></tr><tr><td>Mitochondrial DNA sequencing</td><td>Mitochondrial DNA variants</td><td>MELAS, MERRF, LHON</td></tr><tr><td>Biochemical and enzyme assays</td><td>Abnormal metabolites or enzyme function</td><td>PKU, Fabry, Gaucher, Pompe diseases</td></tr><tr><td>NIPT</td><td>Placental cell-free DNA screening for selected chromosomal abnormalities</td><td>Antenatal trisomy screening; not diagnostic</td></tr></table>

## **11. Quick inheritance risk reference**

### **Autosomal dominant**

**50%**

Variant transmission from one heterozygous parent with a noncarrier partner.

### **Autosomal recessive**

**25%**

Affected child when both parents are carriers; 50% carrier probability.

### **X-linked recessive**

**50%**

### **X-linked dominant**

**100%**

## Page 25

Variant transmission to each son of a carrier mother and unaffected father.

Variant transmission to all daughters of a father with the variant; none to sons.

## **Mitochondrial DNA**

### **Maternal**

Both sons and daughters may inherit maternal mtDNA variants. Disease risk varies with the variant and heteroplasmy.

## **Chromosomal disorders**

### **Variable**

Recurrence depends on the chromosomal mechanism, parental rearrangements and other factors.

**Abbreviations:** AD – autosomal dominant; AR – autosomal recessive; FBC – full blood count; CK – creatine kinase; MLPA – multiplex ligation-dependent probe amplification; FISH – fluorescence in situ hybridisation; MSI – microsatellite instability; MMR – mismatch repair.

## **12. Reference resources**

- <u>RACGP – Genomics in general practice</u> ↗
- <u>MedlinePlus – Genetic conditions directory</u> ↗
- <u>GeneReviews – Genetic disease reference</u> ↗
- <u>Centre for Genetics Education, Australia</u> ↗
- <u>eviQ – Cancer genetics</u> ↗
- <u>National Human Genome Research Institute</u> ↗

This provides a reference covering **95 genetic and genetically influenced conditions**, suitable for the Genetics and Genomics chapter of GP Atlas. It is a clinically selected educational catalogue rather than a prevalence-ranked list. Individual testing indications, diagnostic criteria and Australian Medicare eligibility should be reviewed before clinical use.

**You said:**

how a pedigree is drawn...

**ChatGPT said:**

## **How to draw a genetic pedigree**

A genetic pedigree is drawn using standard symbols, connecting lines and generation numbers. In genetic counselling, aim to include **at least three generations from both maternal and paternal sides.**

### **1. Learn the basic symbols**

## Page 26

icon: square

Male

icon: circle

Female

icon: filled blue square

Affected male

icon: filled blue circle

Affected female

icon: half-filled circle

Known carrier*

icon: square with diagonal line

Deceased

icon: diamond

Unspecified sex

icon: triangle

Pregnancy loss

icon: diamond with letter P

Pregnancy

\*Carrier notation varies. Always define symbols and shading in the legend.

## **2. Draw the parents and connect them**

Draw a square for the father and a circle for the mother. Connect them using a horizontal line.

```mermaid
flowchart LR
    F["Father"] --- M["Mother"]
```

Reproductive relationship

## Page 27

For consanguinity, such as a reproductive relationship between first cousins, use a double horizontal line.

## **3. Add their children**

Draw a vertical line from the centre of the parental relationship line. Connect it to a horizontal sibling line.

Draw children from eldest to youngest, left to right.

```mermaid
graph TD
    subgraph Generation1 [" "]
        direction LR
        F["Father"] --- M["Mother"]
    end

    subgraph Generation2 [" "]
        direction LR
        S1["Son Age 25"] --- D1["Daughter Age 22"] --- S2["Son Age 19"] --- D2["Daughter Age 16"]
    end

    F --- M
    M --- S1
    M --- D1
    M --- S2
    M --- D2
```

## **4. Extend the pedigree to three generations**

Add paternal grandparents, maternal grandparents, parents, uncles, aunts, siblings and the patient.

## Page 28

```mermaid
graph TD
  subgraph Generation_I["I"]
    I1["I-1<br/>Paternal grandparents"] --- I2(("I-2"))
    I3["I-3<br/>Maternal grandparents"] --- I4(("I-4"))
  end
  subgraph Generation_II["<b>II</b>"]
    II1(("II-1<br/>Aunt"))
    II2["II-2<br/>Father"]
    II3(("II-3<br/>Mother"))
    II4["II-4<br/>Uncle"]
    II2 --- II3
  end
  subgraph Generation_III["<b>III</b>"]
    III1["III-1<br/>Brother"]
    III2(("III-2<br/><b>Proband</b>"))
    III3["III-3<br/>Brother"]
  end
  I1 --- II1
  I1 --- II2
  I3 --- II3
  I3 --- II4
  II2 --- III1
  II2 --- III2
  II2 --- III3
  style III2 fill:#3977ad,stroke:#3977ad,color:#ffffff
```

Generation I: grandparents. Generation II: parents, aunts and uncles. Generation III: patient and siblings. Add cousins and descendants where relevant.

## 5. Add disease information and identify inheritance patterns

### Example A — Autosomal dominant inheritance

*Example: Marfan syndrome.*

## Page 29

I Affected father Unaffected mother II III Affected individual

**Clue:** Affected individuals in successive generations. Both males and females may be affected.

## Example B — Autosomal recessive inheritance

*Example: Cystic fibrosis.*

```mermaid
graph TD
    CF["Carrier father"] --- CM["Carrier mother"]
    CM --> A["Affected<br/>25%"]
    CM --> C1["Carrier<br/>25%"]
    CM --> C2["Carrier<br/>25%"]
    CM --> N["Noncarrier<br/>25%"]
```

## Page 30

Four illustrative possible outcomes, not a prediction of the exact composition of a family.

**Clue:** Unaffected carrier parents may have affected children. The condition may appear to skip generations.

### Example C — X-linked recessive inheritance

*Example: Haemophilia A.*

```mermaid
graph TD
    father["Unaffected father<br/>Unfilled square"] --- mother["Carrier mother<br/>Circle with blue dot"]
    mother --> affected["Affected<br/>son<br/>Blue filled square"]
    mother --> unaffected["Unaffected<br/>son<br/>Unfilled square"]
    mother --> carrier["Carrier<br/>daughter<br/>Circle with blue dot"]
    mother --> noncarrier["Noncarrier<br/>daughter<br/>Unfilled circle"]
```

**Clue:** Predominantly affected males, frequently through maternal transmission. No father-to-son transmission.

## 6. Special family relationships

## Page 31

icon: consanguinity symbol

Consanguinity

icon: divorced relationship symbol

Divorced relationship

icon: identical twins symbol

Identical twins (monozygotic)

icon: non-identical twins symbol

Non-identical twins (dizygotic)

icon: deceased person symbol

Deceased person

## 7. Information to write below each person

<table>
<thead>
<tr><th>Information</th><th>Example</th></tr>
</thead>
<tbody>
<tr><td>Identification number</td><td>II-3</td></tr>
<tr><td>Relationship</td><td>Maternal aunt</td></tr>
<tr><td>Current age</td><td>58 years</td></tr>
<tr><td>Disease</td><td>Breast cancer</td></tr>
<tr><td>Age at diagnosis</td><td>36 years</td></tr>
<tr><td>Genetic test result</td><td>BRCA1 pathogenic variant</td></tr>
</tbody>
</table>

## Page 32

<table><tr><td>Age at death, if applicable</td><td>62 years</td></tr><tr><td>Cause of death</td><td>Ovarian cancer</td></tr><tr><td>Information source</td><td>Patient-reported or confirmed report</td></tr></table>

## **8. Practice drawing your own pedigree**

Use the following blank three-generation template during a genetic counselling consultation.

### **Three-generation pedigree worksheet**

```mermaid
flowchart TB
    subgraph I ["I"]
        direction LR
        I1A["□ (male)"] --- I1B["○ (female)"]
        I2A["□ (male)"] --- I2B["○ (female)"]
    end
    subgraph II ["II"]
        direction LR
        II1["□ (male)"] --- II2["○ (female)"]
    end
    subgraph III ["III"]
        direction LR
        III1["◇ (male)"]
        III2["◇ (male)"]
        III3["◇ (male)"]
        III4["◇ (male)"]
    end
    I1A --- I1B
    I1B --- II1
    I2A --- II1
    I2B --- II2
    II1 --- II2
    II2 --- III1
    II2 --- III2
    II2 --- III3
    II2 --- III4
```

- **I:**
  - **I1A:** [___]
  - **I1B:** [___]
  - **I2A:** [___]
  - **I2B:** [___]
- **II:**
  - **II1:** [___]
  - **II2:** [___]
- **III:**
  - **III1:** [___]
  - **III2:** [___]
  - **III3:** [___]
  - **III4:** [___]

Replace the diamonds with appropriate individual symbols. Extend each family branch, shade affected individuals, indicate the proband and write clinical details underneath.

## Page 33

**The golden rule:** Draw the family structure first, add clinical information second, and interpret the inheritance pattern third. Do not assume a particular mode of inheritance before completing the family history.

**You said:**

draw pedigree for haemochromatosis, diwn's klunefelter,order villi, thalassaemia, storage diseases,moataus syndrome, cardiomyooathy, hyperchokesterokaemia, haemophilia, familial polypisis, breast cancer......

**ChatGPT said:**

## Genetic pedigrees of common inherited diseases

The following pedigree illustrations cover haemochromatosis, Down syndrome, Klinefelter syndrome, Prader–Willi syndrome, thalassaemia, lysosomal storage diseases, Marfan syndrome, inherited cardiomyopathy, familial hypercholesterolaemia, haemophilia, familial adenomatous polyposis and hereditary breast cancer.

Each represents an illustrative family rather than a prediction of actual family composition. Importantly, Down syndrome, Klinefelter syndrome and most cases of Prader–Willi syndrome do not follow conventional Mendelian inheritance.

**Correction for clinical use:** The generated poster incorrectly substitutes chorionic villus sampling for Prader–Willi syndrome and Muir–Torre syndrome for Marfan syndrome.

- **Prader–Willi syndrome:** Usually sporadic, resulting from loss of paternal gene expression at 15q11–q13.
- **Marfan syndrome:** Autosomal dominant, involving FBN1, with 50% variant transmission risk from a heterozygous parent.
- **Haemochromatosis:** Inheriting two HFE pathogenic variants does not necessarily result in clinical disease because penetrance is variable.
- **Pedigree legend:** Fully shaded symbols represent affected individuals; half-shaded symbols represent carriers when defined accordingly.

The poster requires these corrections before inclusion in GP Atlas.

**You said:**

how to counsel a patient who cones in for prenatal counselling, child with cystic fibrosis, sister with breast xancer, dad with fam

## Page 34

polypisis, family with hyoerchokesterolaemia, child with diwn's syndrome,brother with thalassaemia,,,,,brother with haechronatosis,

**ChatGPT said:**

## **Genetic counselling in general practice: eight common clinical scenarios**

Genetic counselling in general practice involves assessing inherited disease risk, explaining the genetic abnormality and inheritance pattern, identifying appropriate investigations, discussing reproductive options, and arranging specialist referral and family screening.

The GP should provide **non-directive counselling**, enabling patients to make informed decisions according to their personal circumstances, preferences and values.

### **1. Universal framework for a genetic counselling consultation**

<table><thead><tr><th>Step</th><th>GP responsibilities</th></tr></thead><tbody><tr><td>1. Establish the agenda</td><td>Why has the patient come? What are their concerns and expectations?</td></tr><tr><td>2. Establish the diagnosis</td><td>Obtain the affected relative's clinical and genetic reports where possible.</td></tr><tr><td>3. Construct a pedigree</td><td>Record at least three generations on both sides of the family.</td></tr><tr><td>4. Establish inheritance</td><td>Autosomal dominant, recessive, X-linked, chromosomal or multifactorial.</td></tr><tr><td>5. Estimate genetic risk</td><td>Explain the patient's own risk and the risk to their children.</td></tr><tr><td>6. Select investigations</td><td>Biochemical, chromosomal or molecular genetic tests as appropriate.</td></tr><tr><td>7. Obtain informed consent</td><td>Discuss benefits, limitations, costs and possible uncertain findings.</td></tr><tr><td>8. Discuss management</td><td>Prevention, surveillance, treatment and reproductive options.</td></tr><tr><td>9. Arrange referral</td><td>Clinical geneticist, genetic counsellor or relevant specialist.</td></tr><tr><td>10. Follow up</td><td>Review results, psychological wellbeing and implications for relatives.</td></tr></tbody></table>

Useful opening questions include:

- What do you understand about the condition in your family?
- What worries you most about this condition?
- Are you concerned about developing the disease yourself or passing it on to your children?
- Has anyone in your family undergone genetic testing?
- Are you planning a pregnancy, or are you currently pregnant?
- What would you want to do with the information obtained from genetic testing?

## Page 35

The following scenarios use an Australian general practice approach.

## **Scenario 1. Patient presenting for prenatal genetic counselling**

**Clinical scenario:** A 30-year-old woman presents at eight weeks of pregnancy. She wants to know whether her baby could have a genetic condition and what tests are available.

### **A. Focused history**

Establish the following:

1. Maternal and paternal ages.
2. Gestational age and expected date of delivery.
3. Previous pregnancies and their outcomes.
4. Previous miscarriages, stillbirths or neonatal deaths.
5. Children with congenital abnormalities or developmental disorders.
6. Family history of genetic or chromosomal disorders.
7. Consanguinity and relevant ancestry.
8. Previous reproductive carrier screening.
9. IVF, donor conception or previous prenatal testing.
10. Patient's understanding, expectations and preferences.

### **B. Explain the three categories of genetic testing**

icon: woman silhouette with ultrasound and blood test illustration

#### **1. Reproductive carrier screening**

Determines whether the biological parents carry variants that could cause an inherited condition in their child.

Examples: cystic fibrosis, spinal muscular atrophy, Fragile X syndrome and thalassaemia.

image: amniocentesis and NIPT prenatal screening diagram

#### **2. Prenatal screening**

Estimates the chance of selected chromosomal abnormalities in the pregnancy.

Examples: NIPT, combined first-trimester screening.

drawing: anatomical illustration of the female reproductive system with labels for amniocentesis, ultrasound transducer, amniotic fluid, fetus, placenta, uterus

#### **3. Prenatal diagnostic testing**

Tests placental or fetal genetic material to investigate specific abnormalities.

Examples: chorionic villus sampling and amniocentesis.

## Page 36

## **C. Explain the timing of investigations**

Pregnancy genetic testing timeline

<table><thead><tr><th>Investigation</th><th>Start (gestational weeks)</th><th>End (gestational weeks)</th></tr></thead><tbody><tr><th>Carrier screening</th><td>0</td><td>13</td></tr><tr><th>NIPT</th><td>10</td><td>25</td></tr><tr><th>Combined screening</th><td>11</td><td>14</td></tr><tr><th>CVS</th><td>11</td><td>14</td></tr><tr><th>Amniocentesis</th><td>15</td><td>25</td></tr><tr><th>Morphology scan</th><td>18</td><td>22</td></tr></tbody></table>

Gestational weeks. Carrier screening is preferably performed before conception; NIPT and diagnostic testing may also be undertaken later when indicated.

<table><thead><tr><th>Investigation</th><th>Usual timing</th><th>Purpose</th></tr></thead><tbody><tr><td>Reproductive carrier screening</td><td>Preconception or early pregnancy</td><td>Identify reproductive genetic risks</td></tr><tr><td>FBC and haemoglobinopathy assessment</td><td>Early pregnancy</td><td>Detect possible thalassaemia or other haemoglobinopathies</td></tr><tr><td>NIPT</td><td>From 10 weeks</td><td>Screen for selected chromosomal conditions</td></tr><tr><td>Combined first-trimester screening</td><td>Blood and ultrasound within their specified windows</td><td>Chromosomal risk assessment</td></tr><tr><td>Nuchal translucency ultrasound</td><td>11–13+6 weeks</td><td>Early fetal assessment</td></tr><tr><td>CVS</td><td>Usually 11–14 weeks</td><td>Diagnostic genetic testing</td></tr></tbody></table>

## Page 37

<table><tr><td>Amniocentesis</td><td>From 15 weeks</td><td>Diagnostic genetic testing</td></tr><tr><td>Morphology ultrasound</td><td>18–22 weeks</td><td>Structural fetal abnormalities</td></tr></table>

Australian guidance supports offering information about reproductive carrier screening regardless of family history or ancestry. 🟥 RCPA +2

## **D. Example counselling dialogue**

**Patient:** Doctor, can I have a test to make sure my baby is completely healthy?

**GP:** We have several tests that can identify or estimate the chance of particular genetic conditions. However, no test can guarantee that a baby will be free of every medical or developmental condition.

**Patient:** What is the difference between NIPT and genetic carrier screening?

**GP:** Carrier screening looks at your genes and, where appropriate, your partner's genes. NIPT examines placental DNA circulating in your blood to estimate the chance of certain chromosome conditions in the pregnancy.

**Patient:** What happens if NIPT is abnormal?

**GP:** I would arrange specialist counselling and discuss diagnostic testing, such as CVS or amniocentesis. We would not make irreversible decisions based on a screening result alone.

**Patient:** Can these diagnostic tests harm the baby?

**GP:** They carry a small procedure-related risk of pregnancy loss. The specialist will explain the individual risks and benefits before you decide.

## **E. Management**

Discuss the limited CF/SMA/Fragile X carrier panel, expanded carrier screening and relevant Medicare eligibility. Arrange timely obstetric or genetic referral for high-risk findings, and confirm who will communicate each result.

Testing is voluntary, and declining testing is a valid informed decision.

## **Scenario 2. Patient has a child with cystic fibrosis**

**Clinical scenario:** A 32-year-old mother has a four-year-old child with cystic fibrosis. She is planning another pregnancy.

## Page 38

## A. Establish the diagnosis

<table>
<thead>
<tr><th>Parameter</th><th>Explanation</th></tr>
</thead>
<tbody>
<tr><td>Disease</td><td>Cystic fibrosis</td></tr>
<tr><td>Gene</td><td>CFTR</td></tr>
<tr><td>Chromosome</td><td>7</td></tr>
<tr><td>Inheritance</td><td>Autosomal recessive</td></tr>
<tr><td>Common variant</td><td>F508del</td></tr>
<tr><td>Pathophysiology</td><td>Abnormal chloride and bicarbonate transport, producing thick secretions</td></tr>
<tr><td>Salient features</td><td>Recurrent chest infections, pancreatic insufficiency, poor growth and bronchiectasis</td></tr>
</tbody>
</table>

## B. Draw the pedigree

```mermaid
graph TD
    F["Carrier father"] --- M(("Carrier mother"))
    M --> C["Child with CF"]
    M --> P{"P<br/>Future pregnancy"}
```

## C. Calculate recurrence risk

Assuming both biological parents are carriers and the next pregnancy is with the same partner:

**25%** Affected child **25%** Carrier child

## Page 39

**25%**
Carrier child

**25%**
Noncarrier child

Combined carrier probability: 50%. These probabilities apply independently to every pregnancy.

## **D. Investigations and management**

Obtain the child's original CFTR report, establish both parents' carrier status if not already documented, and offer appropriate cascade carrier testing to adult relatives. If the reproductive partner has changed, assess the new partner's carrier status.

Discuss reproductive options:

- Natural conception without prenatal genetic testing.
- Natural conception with targeted prenatal diagnostic testing.
- IVF with preimplantation genetic testing for monogenic disease (PGT-M).
- Donor egg or sperm.
- Other family-building options.

## **E. Example counselling dialogue**

**Patient:** My first child has cystic fibrosis. Will my next child also have it?

**GP:** If you and your partner are both carriers, every pregnancy has a one-in-four chance of a child having cystic fibrosis. There is also a one-in-two chance of a carrier child.

**Patient:** Does having one affected child mean the next will be unaffected?

**GP:** No. The probabilities start again with each pregnancy.

**Patient:** Can we find out during pregnancy?

**GP:** Yes. If we establish the familial CFTR variants, targeted testing through CVS or amniocentesis may be available. Before pregnancy, IVF with genetic testing of embryos is another option.

**Patient:** Should my brothers and sisters also be tested?

**GP:** They may also be carriers. We can discuss how to inform them and arrange appropriate testing if they wish.

## Page 40

## **F. Follow-up**

Refer to reproductive genetics and provide ongoing support for the affected child's multidisciplinary CF care.

## **Scenario 3. Patient whose sister has breast cancer**

**Clinical scenario:** A 35-year-old woman presents because her sister has recently been diagnosed with breast cancer at the age of 39. She is concerned about developing breast cancer herself.

### **A. Focused history**

- Age of the sister at diagnosis.
- Unilateral or bilateral breast cancer.
- Histological type and hormone receptor status, including triple-negative disease.
- Family history of ovarian, pancreatic, prostate or male breast cancer.
- Previous genetic testing in affected relatives.
- Maternal and paternal ancestry.
- Personal breast symptoms, previous breast biopsies and screening history.
- Reproductive plans.

### **B. Explain the genetic basis**

<table><thead><tr><th>Parameter</th><th>Explanation</th></tr></thead><tbody><tr><td>Important genes</td><td>BRCA1, BRCA2, PALB2</td></tr><tr><td>Other genes</td><td>TP53, PTEN, CHEK2, ATM and others</td></tr><tr><td>Inheritance</td><td>Usually autosomal dominant cancer predisposition</td></tr><tr><td>Transmission</td><td>Both men and women can inherit and transmit variants</td></tr><tr><td>Penetrance</td><td>Not every carrier develops cancer</td></tr></tbody></table>

### **C. Draw the pedigree**

## Page 41

```mermaid
graph TD
  subgraph I
    IMale[""]
    Ovarian(("Ovarian cancer, 58"))
  end
  subgraph II
    Aunt(("Aunt: breast Ca, 45"))
    Mother(("Mother: breast Ca, 48"))
    Father["Father"]
  end
  subgraph III
    Sister(("Sister: breast Ca, 39"))
    Patient(("Patient, 35"))
    Brother["Brother"]
  end
  IMale --- Ovarian
  IMale --- Aunt
  IMale --- Mother
  Mother --- Father
  Mother --- Sister
  Mother --- Patient
  Mother --- Brother
  style Ovarian fill:#b43b78
  style Aunt fill:#b43b78
  style Mother fill:#b43b78
  style Sister fill:#b43b78
```

Illustrative extended family history. Pink represents diagnosed cancer, not confirmed BRCA carrier status.

## D. Investigation pathway

```mermaid
graph TD
  A["<b>Obtain sister's pathology and genetic reports</b>"]
  B["Familial cancer risk assessment using pedigree and appropriate risk tools"]
  C["<b>Preferentially test the affected sister</b>"]
  A --> B
  B --> C
```

## Page 42

**Pathogenic variant identified**

Offer targeted predictive testing to appropriate relatives.

**No pathogenic variant identified**

Continue risk assessment based on family history.

Use the current eviQ referral criteria and specialist risk assessment tools such as CanRisk where appropriate. eviQ +1

## **E. Example counselling dialogue**

**Patient:** My sister has breast cancer. Does that mean I have the breast cancer gene?

**GP:** Not necessarily. Many breast cancers are not caused by a single inherited variant. Your sister's young age makes it particularly important to assess whether an inherited predisposition exists.

**Patient:** Can I have the BRCA test today?

**GP:** It is generally more informative to test your sister first. If a pathogenic variant is found, we can specifically test you for that variant.

**Patient:** What if I have the same gene variant?

**GP:** Your cancer risk may be significantly increased, but it does not mean cancer is inevitable. We can discuss enhanced screening, preventive medicines where appropriate, and risk-reducing surgery with specialists.

**Patient:** Could my children inherit it?

**GP:** If you carry an autosomal dominant BRCA pathogenic variant, each child has a 50% chance of inheriting it, irrespective of their sex.

## **F. Management**

Arrange familial cancer clinic assessment. Develop an individualised breast surveillance plan, potentially including MRI and mammography. Discuss risk-reducing options according to the specific gene, age and preferences. Investigate any current breast symptoms independently rather than waiting for genetic testing.

## Page 43

# **Scenario 4. Patient whose father has familial adenomatous polyposis**

**Clinical scenario:** A 24-year-old man reports that his father has undergone colectomy because of familial adenomatous polyposis (FAP).

## **A. Genetic basis**

<table><thead><tr><th>Parameter</th><th>Explanation</th></tr></thead><tbody><tr><td>Gene</td><td>APC</td></tr><tr><td>Chromosome</td><td>5q22</td></tr><tr><td>Inheritance</td><td>Autosomal dominant</td></tr><tr><td>Transmission risk</td><td>50% from a heterozygous affected parent</td></tr><tr><td>Main manifestation</td><td>Numerous colorectal adenomatous polyps</td></tr><tr><td>Main complication</td><td>Very high colorectal cancer risk if classical FAP is untreated</td></tr><tr><td>Extracolonic manifestations</td><td>Duodenal polyps, desmoid tumours, osteomas, dental abnormalities</td></tr></tbody></table>

## **B. Pedigree**

```mermaid
flowchart TB
    I1["I"] --- F1["FAP"]
    I2[" "] --- F1
    F1 --- F2["II"]
    F2 --- F3["Father: FAP"]
    F2 --- M["Mother"]
    F3 --- P3["III"]
    F3 --- S3[" "]
    F3 --- B3["III"]
    P3 -->|"Patient: ?"| P3
```

- **I**
  - **FAP** (filled square)
  - (empty circle)
- **II**
  - **FAP** (filled square)
  - (empty circle)
- **III**
  - **Patient: ?** (empty square, green arrow points to him)
  - (empty circle)
  - **Brother: ?** (empty square)

## Page 44

Each child of the affected father has a 50% chance of inheriting the familial APC variant. Their status is currently unknown.

## **C. Focused history**

Ask about the father's age at diagnosis, number of polyps, colectomy, colorectal cancer and confirmed APC test results. Ask the patient about rectal bleeding, altered bowel habits, abdominal pain, unexplained anaemia and previous colonoscopies.

## **D. Investigation and management**

<table><thead><tr><th>Investigation or action</th><th>Purpose</th></tr></thead><tbody><tr><td>Obtain father's APC report</td><td>Establish the familial pathogenic variant</td></tr><tr><td>Targeted APC testing</td><td>Determine whether patient carries that variant</td></tr><tr><td>Gastroenterology referral</td><td>Arrange appropriate colorectal surveillance</td></tr><tr><td>Colonoscopy</td><td>Detect colorectal adenomas</td></tr><tr><td>FBC and ferritin</td><td>Assess possible iron deficiency or blood loss</td></tr><tr><td>Upper GI endoscopy when indicated</td><td>Assess duodenal and upper gastrointestinal involvement</td></tr><tr><td>Colorectal surgical referral</td><td>Discuss preventive surgery if indicated</td></tr></tbody></table>

Classical FAP surveillance commonly begins during early adolescence, so an unscreened adult at 50% familial risk requires prompt assessment. Do not wait for symptomatic disease. eviQ +1

## **E. Example counselling dialogue**

**Patient:** My father had his bowel removed. Will that happen to me?

**GP:** Your father has a condition that can cause many bowel polyps. If his diagnosis is due to an inherited APC variant, you have a one-in-two chance of inheriting it.

**Patient:** I have no bowel symptoms. Surely I am fine?

**GP:** Polyps can develop without symptoms for years. Early investigation is important because it allows us to prevent cancer rather than wait until it develops.

**Patient:** Will I definitely need surgery if I carry the variant?

**GP:** Surgery is often part of managing classical FAP, but the timing and procedure depend on your findings and specialist assessment.

## Page 45

**Patient:** What about my younger siblings?

**GP:** They should also be offered age-appropriate genetic assessment because preventive surveillance may be needed before adulthood.

## **Scenario 5. Patient with a family history of familial hypercholesterolaemia**

**Clinical scenario:** A 29-year-old man presents because his father has familial hypercholesterolaemia (FH) and suffered a myocardial infarction at the age of 42.

### **A. Genetic basis**

<table><thead><tr><th>Parameter</th><th>Explanation</th></tr></thead><tbody><tr><td>Genes</td><td>LDLR, APOB, PCSK9</td></tr><tr><td>Inheritance</td><td>Usually autosomal dominant</td></tr><tr><td>Transmission risk</td><td>50% from a heterozygous affected parent</td></tr><tr><td>Pathophysiology</td><td>Impaired clearance of LDL cholesterol</td></tr><tr><td>Main complications</td><td>Premature coronary artery disease, myocardial infarction and other atherosclerotic disease</td></tr><tr><td>Clinical features</td><td>Tendon xanthomas, premature corneal arcus, markedly elevated LDL cholesterol</td></tr></tbody></table>

### **B. Pedigree**

## Page 46

```mermaid
graph TD
  %% I
  GF["Grandfather: FH"] --- GM((""))
  GF --> Father["Father: MI at 42"]
  GF --> Aunt(("Aunt: FH"))
  %% II
  Father --- Mother((""))
  Father --> Patient["Patient: ?"]
  Father --> Sister(("Sister: ?"))
  Father --> Brother["Brother: ?"]
  %% III
  style GF fill:#c77b26
  style Father fill:#c77b26
  style Aunt fill:#c77b26
```

Orange indicates known FH. Unshaded descendants have not yet been assessed for FH.

## C. Focused history

Ask about previous cholesterol results, premature cardiovascular deaths, myocardial infarction, stroke, chest discomfort, exertional breathlessness, smoking, hypertension, diabetes, medications and familial genetic reports.

## D. Physical examination

Assess blood pressure, BMI, Achilles and hand extensor tendon xanthomas, premature corneal arcus and cardiovascular findings.

photo: tendon xanthoma on ankles

photo: xanthelasma on eyelids

photo: premature corneal arcus in an eye

Tendon xanthoma

Xanthelasma – nonspecific

Premature corneal arcus

## Page 47

## **E. Investigations**

<table><thead><tr><th>Investigation</th><th>Purpose</th></tr></thead><tbody><tr><td>Lipid profile</td><td>Establish LDL cholesterol level</td></tr><tr><td>TSH</td><td>Exclude hypothyroidism</td></tr><tr><td>HbA1c</td><td>Assess diabetes</td></tr><tr><td>Renal function and urine ACR</td><td>Assess renal disease</td></tr><tr><td>LFT</td><td>Assess liver function and establish treatment baseline</td></tr><tr><td>Lipoprotein(a)</td><td>Additional inherited cardiovascular risk</td></tr><tr><td>LDLR, APOB, PCSK9 testing</td><td>Molecular confirmation where indicated</td></tr><tr><td>Targeted familial variant testing</td><td>Cascade screening</td></tr></tbody></table>

Use the Dutch Lipid Clinic Network criteria in adults. Untreated LDL cholesterol around 5 mmol/L or higher should prompt consideration of FH, particularly with a supportive family history. 🧬 Genomics in ... +1

## **F. Example counselling dialogue**

**Patient:** I am only 29. Why should I worry about cholesterol?

**GP:** Familial hypercholesterolaemia can cause high LDL cholesterol from birth. The arteries may be exposed to high cholesterol for decades before symptoms develop.

**Patient:** Can I control it with diet alone?

**GP:** A healthy diet is important, but because this condition affects cholesterol clearance, medication is frequently needed as well.

**Patient:** Should my children be tested?

**GP:** If you have FH, each child may have a 50% chance of inheriting the familial variant. Unlike some adult-onset genetic conditions, screening during childhood can be beneficial because early treatment reduces long-term cardiovascular risk.

## **G. Management**

Initiate appropriate LDL-lowering treatment when clinically indicated rather than waiting for genetic confirmation. Discuss statins, additional lipid-lowering therapies, cardiovascular risk factors and specialist referral.

## Page 48

Arrange cascade screening of first-degree relatives. Children with heterozygous FH may be considered for statin treatment around eight to ten years of age under appropriate specialist supervision. rch.org.au +1

## Scenario 6. Patient has a child with Down syndrome

**Clinical scenario:** A 34-year-old woman has a two-year-old child with Down syndrome and is considering another pregnancy.

### A. Genetic basis

Down Syndrome (Trisomy 21): 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22; XX or XY.

**Trisomy 21 karyotype**

Robertsonian Translocation and Down Syndrome

```mermaid
graph TD
  NC["Normal cell<br/>14, 21"]
  TC["14/21 Translocation carrier"]
  NG["Normal gamete"]
  G1[" "]
  G2[" "]
  G3[" "]
  G4[" "]
  G5[" "]
  G6[" "]
  P1["Translocation carrier<br/>Chromosome number 45"]
  P2["Normal<br/>Chromosome number 46"]
  P3["Translocation Down syndrome<br/>Chromosome number 46"]
  P4["Monosomy 21 lethal<br/>Chromosome number 45"]
  P5["Trisomy 14q lethal<br/>Chromosome number 46"]
  P6["Monosomy 14 lethal<br/>Chromosome number 45"]
  NC --> NG
  TC -->|Meiosis and gamete formation| G1
  TC --> G2
  TC --> G3
  TC --> G4
  TC --> G5
  TC --> G6
  G1 -->|Fertilization| P1
  G2 --> P2
  G3 --> P3
  G4 --> P4
  G5 --> P5
  G6 --> P6
```

**Robertsonian translocation**

<table>
<thead>
<tr><th><strong>Type</strong></th><th><strong>Genetic abnormality</strong></th><th><strong>Recurrence implications</strong></th></tr>
</thead>
<tbody>
<tr><td>Free trisomy 21</td><td>Extra chromosome 21 due to nondisjunction</td><td>Usually sporadic; influenced by maternal age and previous affected pregnancy</td></tr>
<tr><td>Translocation Down syndrome</td><td>Extra chromosome 21 material attached to another chromosome</td><td>May be inherited from a balanced translocation carrier</td></tr>
<tr><td>Mosaic Down syndrome</td><td>Mixture of normal and trisomy 21 cell lines</td><td>Usually sporadic; individual assessment required</td></tr>
</tbody>
</table>

### B. Pedigree of typical sporadic Down syndrome

## Page 49

```mermaid
flowchart TB
    F["Father"] --- M(("Mother"))
    F --- C["Child: trisomy 21"]
    M --- P{"P"}
    P --- FP["Future pregnancy"]
```

Typical sporadic chromosomal abnormality. It does not imply that both parents are recessive carriers.

## **C. Focused history**

Establish the child's karyotype, maternal age at the previous pregnancy, any previous miscarriages, other family members with chromosomal disorders and any known parental chromosomal rearrangements.

## **D. Recurrence risk counselling**

Following a previous pregnancy affected by free trisomy 21, recurrence is often approximately 1% or the maternal age-related risk if higher, subject to individual genetic assessment.

If the child has translocation Down syndrome, offer parental karyotyping through an appropriate genetics pathway. Recurrence risk can be substantially different depending on the chromosomes involved and which parent carries the rearrangement. 🏥 publications.aap

## **E. Example counselling dialogue**

**Patient:** Was my child's Down syndrome inherited from me?

**GP:** Most cases result from a chromosome separation error during the formation of an egg or sperm. A smaller proportion involve a chromosomal rearrangement that can sometimes be inherited.

**Patient:** Will my next baby have Down syndrome?

## Page 50

**GP:** The chance depends on the type of chromosomal abnormality your child has and your age during the next pregnancy. We should review your child's chromosome report before estimating that risk.

**Patient:** Can I find out early in pregnancy?

**GP:** Yes. NIPT is available from ten weeks as a screening option. CVS or amniocentesis can provide diagnostic chromosome testing if you prefer a more definitive answer.

**Patient:** Did anything I did during pregnancy cause this?

**GP:** Down syndrome is not caused by ordinary activities, diet or lifestyle choices during pregnancy.

## **F. Management**

Arrange preconception genetic counselling and review reproductive options. Continue supporting the affected child's health, development and participation.

Ongoing care may include cardiac assessment, hearing and vision screening, thyroid surveillance, developmental support, sleep apnoea assessment and coordination with paediatric services.

## **Scenario 7. Patient whose brother has thalassaemia**

**Clinical scenario:** A 27-year-old woman presents for preconception counselling. Her brother has transfusion-dependent beta-thalassaemia.

### **A. Genetic basis**

<table><thead><tr><th>Parameter</th><th>Beta-thalassaemia</th><th>Alpha-thalassaemia</th></tr></thead><tbody><tr><td>Gene</td><td>HBB</td><td>HBA1, HBA2</td></tr><tr><td>Chromosome</td><td>11</td><td>16</td></tr><tr><td>Abnormality</td><td>Reduced beta-globin production</td><td>Reduced alpha-globin production</td></tr><tr><td>Inheritance</td><td>Autosomal recessive</td><td>Complex recessive copy-number inheritance</td></tr><tr><td>Carrier features</td><td>Microcytosis, sometimes mild anaemia</td><td>Microcytosis, sometimes mild anaemia</td></tr></tbody></table>


### Extracted images (61):
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p35_1.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p35_2.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p35_3.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p46_1.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p46_2.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p46_3.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p48_2.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p48_3.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p51_1.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/img_p51_2.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_1.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_10.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_11.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_12.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_13.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_14.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_15.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_16.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_17.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_18.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_19.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_2.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_20.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_21.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_22.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_23.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_24.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_25.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_26.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_27.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_28.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_29.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_3.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_30.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_31.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_32.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_33.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_34.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_35.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_36.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_37.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_38.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_39.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_4.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_40.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_41.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_42.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_43.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_44.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_45.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_46.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_47.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_48.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_49.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_5.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_50.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_51.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_6.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_7.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_8.jpg`
- `parsed-documents://20261209-104452-662663/Create_Inheritance_Picture.pdf/images/page_9.jpg`