import { useState } from "react";

type Photo = {
  clue: string;
  source: string;
  image?: string;
  credit: string;
  licence?: string;
};

const commons = "https://commons.wikimedia.org/wiki/File:";
const original = "https://upload.wikimedia.org/wikipedia/commons/";
const preview = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";

const photos: Partial<Record<number, Photo>> = {
  4942: {"source":"https://dermnetnz.org/topics/neonatal-cephalic-pustulosis","credit":"DermNet · Neonatal cephalic pustulosis · Clinical photography","clue":"Uniform papulopustules cover the cheeks and scalp without comedones. Compare with Infantile acne (comedones)."},
  4943: {"source":"https://commons.wikimedia.org/wiki/File:Transient_Neonatal_Pustular_Melanosis_1.jpg","credit":"Gzzz · Wikimedia Commons · CC BY-SA 4.0","clue":"Superficial pustules lack a red halo and leave a fine collar of scale around dark macules. Compare with Erythema toxicum (red base).","image":"https://upload.wikimedia.org/wikipedia/commons/2/27/Transient_Neonatal_Pustular_Melanosis_1.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0"},
  4944: {"source":"https://dermnetnz.org/topics/infantile-acne","credit":"DermNet · Infantile acne · Clinical photography","clue":"Cheeks show open and closed comedones alongside inflammatory nodules. Compare with Neonatal cephalic pustulosis (no comedones)."},
  4945: {"source":"https://dermnetnz.org/topics/subcutaneous-fat-necrosis-of-the-newborn","credit":"DermNet · Subcutaneous fat necrosis of the newborn · Clinical photography","clue":"Indurated violaceous plaques over shoulders and back feel deep and discrete. Compare with Sclerema neonatorum (diffuse hardening in sick preterm baby)."},
  4946: {"source":"https://dermnetnz.org/topics/acute-haemorrhagic-oedema-of-infancy","credit":"DermNet · Acute haemorrhagic oedema of infancy · Clinical photography","clue":"Large targetoid purpuric plaques involve cheeks, ears and limbs with acral oedema and relative trunk sparing. Compare with IgA vasculitis (abdominal or renal involvement)."},
  4947: {"source":"https://dermnetnz.org/topics/papular-acrodermatitis-of-childhood","credit":"DermNet · Gianotti–Crosti syndrome · Clinical photography","clue":"Flat topped papules cluster on cheeks, buttocks and extensor limbs with little trunk disease. Compare with Scabies (nocturnal household itch)."},
  4948: {"source":"https://dermnetnz.org/topics/perianal-streptococcal-dermatitis","credit":"DermNet · Perianal streptococcal dermatitis · Clinical photography","clue":"A sharply bounded bright red perianal ring surrounds small fissures. Compare with Candida (satellite pustules)."},
  4949: {"source":"https://dermnetnz.org/topics/granuloma-gluteale-infantum","credit":"DermNet · Granuloma gluteale infantum · Clinical photography","clue":"Oval smooth nodules lie along the folds on convex buttock surfaces. Compare with Candida (satellite pustules)."},
  4950: {"source":"https://dermnetnz.org/topics/papular-purpuric-gloves-and-socks-syndrome","credit":"DermNet · Papular purpuric gloves and socks syndrome · Clinical photography","clue":"Petechial papules end abruptly at wrists and ankles with oral petechiae. Compare with Hand foot and mouth disease (vesicles)."},
  4951: {"source":"https://dermnetnz.org/topics/eczema-herpeticum","credit":"DermNet · Eczema herpeticum · Clinical photography","clue":"Uniform punched-out erosions and clustered vesicles affect eczematous face and neck. Compare with Impetigo (honey crust)."},
  4952: {"source":"https://dermnetnz.org/topics/ecthyma","credit":"DermNet · Ecthyma · Clinical photography","clue":"A thick adherent crust overlies a punched-out indurated ulcer on the shin. Compare with Impetigo (superficial erosion)."},
  4953: {"source":"https://dermnetnz.org/topics/gram-negative-folliculitis","credit":"DermNet · Gram-negative folliculitis · Clinical photography","clue":"Small pustules crowd the upper lip, chin and nasolabial skin with few comedones. Compare with Acne vulgaris (mixed comedones)."},
  4954: {"source":"https://dermnetnz.org/topics/eosinophilic-pustular-folliculitis","credit":"DermNet · Eosinophilic pustular folliculitis · Clinical photography","clue":"Papulopustules form arcuate plaques across the face and upper trunk. Compare with Bacterial folliculitis (positive culture)."},
  4955: {"source":"https://dermnetnz.org/topics/folliculitis-decalvans","credit":"DermNet · Folliculitis decalvans · Clinical photography","clue":"Several hairs emerge from single openings at a pustular rim surrounding shiny scars. Compare with Alopecia areata (openings retained)."},
  4956: {"source":"https://commons.wikimedia.org/wiki/File:Dissecting_cellulitis_of_the_scalp_-_perifolliculitis_capitis_abscedens_et_suffodiens_-_Hoffman_disease_-_40yo_male_of_African_descent.jpg","credit":"PhilipPirrip · Wikimedia Commons · CC BY-SA 4.0","clue":"Deep fluctuant vertex nodules communicate through sinus tracts with patchy scarring hair loss. Compare with Kerion (fungal hair invasion).","image":"https://upload.wikimedia.org/wikipedia/commons/8/87/Dissecting_cellulitis_of_the_scalp_-_perifolliculitis_capitis_abscedens_et_suffodiens_-_Hoffman_disease_-_40yo_male_of_African_descent.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0"},
  4957: {"source":"https://dermnetnz.org/topics/acne-excorie","credit":"DermNet · Acne excoriée · Clinical photography","clue":"Angular erosions, crusts and scars at different stages affect reachable sites. Compare with Impetigo (infectious honey crust)."},
  4958: {"source":"https://dermnetnz.org/topics/acne-agminata","credit":"DermNet · Acne agminata · Clinical photography","clue":"Discrete symmetrical dome-shaped papules cluster around the lower eyelids without comedones. Compare with Rosacea (background flushing)."},
  4959: {"source":"https://dermnetnz.org/topics/scalp-folliculitis","credit":"DermNet · Scalp folliculitis · Clinical photography","clue":"Tiny follicular pustules become crusted after scratching with preserved follicular openings. Compare with Tinea capitis (broken hairs)."},
  4960: {"source":"https://dermnetnz.org/topics/erosive-pustular-dermatosis","credit":"DermNet · Erosive pustular dermatosis of the scalp · Clinical photography","clue":"Thick yellow crust lifts from shallow erosions on thin sun-damaged skin. Compare with SCC (indurated growth)."},
  4961: {"source":"https://commons.wikimedia.org/wiki/File:Hyperhidrosis.jpg","credit":"Amnaijaz23 · Wikimedia Commons · CC BY-SA 4.0","clue":"Palms are visibly wet at rest with symmetrical axillary involvement. Compare with Hyperthyroidism (tremor and tachycardia).","image":"https://upload.wikimedia.org/wikipedia/commons/6/63/Hyperhidrosis.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0"},
  4962: {"source":"https://dermnetnz.org/topics/bromhidrosis","credit":"DermNet · Bromhidrosis · Clinical photography","clue":"Odour is localised to axillary hair-bearing skin with no generalised excess sweating. Compare with Hyperhidrosis (excess wetness)."},
  4963: {"source":"https://dermnetnz.org/topics/apocrine-chromhidrosis","credit":"DermNet · Apocrine chromhidrosis · Clinical photography","clue":"Coloured secretion appears directly from apocrine-bearing skin after cleansing. Compare with Pseudochromhidrosis (surface colour)."},
  4964: {"source":"https://dermnetnz.org/topics/calcinosis-cutis","credit":"DermNet · Calcinosis cutis · Clinical photography","clue":"Firm white dermal deposits lie near pressure points with tight shiny fingers. Compare with Gouty tophi (urate crystals)."},
  4965: {"source":"https://dermnetnz.org/topics/osteoma-cutis","credit":"DermNet · Osteoma cutis · Clinical photography","clue":"Tiny fixed dermal nodules have normal overlying skin without a punctum. Compare with Milia (superficial keratin)."},
  4966: {"source":"https://commons.wikimedia.org/wiki/File:Elastosis_perforans_serpiginosa.jpg","credit":"Mohammad Hosen, Anouck Lamoen, Anne De Paepe and Olivier Vanakker · Wikimedia Commons · CC BY 3.0","clue":"Keratotic papules form arcs with central plugs and clearing behind the edge. Compare with Tinea corporis (advancing scaly border).","image":"https://upload.wikimedia.org/wikipedia/commons/b/b5/Elastosis_perforans_serpiginosa.jpg","licence":"https://creativecommons.org/licenses/by/3.0"},
  4967: {"source":"https://commons.wikimedia.org/wiki/File:Pseudoxanthoma_elasticum_1.JPG","credit":"kilbad · Wikimedia Commons · CC BY 3.0","clue":"Small cobblestone papules merge into lax flexural plaques. Compare with Xanthoma (lipid laden macrophages).","image":"https://upload.wikimedia.org/wikipedia/commons/6/6b/Pseudoxanthoma_elasticum_1.JPG","licence":"https://creativecommons.org/licenses/by/3.0"},
  4968: {"source":"https://dermnetnz.org/topics/granuloma-faciale","credit":"DermNet · Granuloma faciale · Clinical photography","clue":"A smooth sharply demarcated plaque shows conspicuous follicular openings and fine vessels. Compare with Basal cell carcinoma (pearly rolled edge)."},
  4969: {"source":"https://dermnetnz.org/topics/leiomyoma","credit":"DermNet · Cutaneous piloleiomyoma · Clinical photography","clue":"Firm reddish dermal nodules hurt with pressure or cooling. Compare with Glomus tumour (usually subungual)."},
  4970: {"source":"https://dermnetnz.org/topics/hypomelanosis-of-ito","credit":"DermNet · Hypomelanosis of Ito · Clinical photography","clue":"Irregular hypopigmented bands follow Blaschko lines across multiple body segments. Compare with Vitiligo (complete depigmentation)."},
  4971: {"source":"https://dermnetnz.org/topics/progressive-macular-hypomelanosis","credit":"DermNet · Progressive macular hypomelanosis · Clinical photography","clue":"Indistinct non-scaly macules merge symmetrically across the trunk. Compare with Pityriasis versicolor (fine scale with yeast)."},
  4972: {"source":"https://dermnetnz.org/topics/confluent-and-reticulated-papillomatosis","credit":"DermNet · Confluent and reticulated papillomatosis · Clinical photography","clue":"Fine scaly papules merge centrally and form a netlike peripheral pattern between the breasts and on the back. Compare with Tinea versicolor (positive microscopy)."},
  4973: {"source":"https://commons.wikimedia.org/wiki/File:Carotenoderma_Nose.jpg","credit":"Foiltape · Wikimedia Commons · CC BY 3.0","clue":"Yellow-orange pigmentation is prominent on soles and nose while sclerae remain white. Compare with Jaundice (scleral icterus).","image":"https://upload.wikimedia.org/wikipedia/commons/b/b5/Carotenoderma_Nose.jpg","licence":"https://creativecommons.org/licenses/by/3.0"},
  4974: {"source":"https://commons.wikimedia.org/wiki/File:Dermatosis_neglecta.jpg","credit":"Syed Nurul Rasool Qadir, Amer Ejaz and Naeem Raza · Wikimedia Commons · CC BY 2.0","clue":"Adherent brown flakes form a localised plaque that partly clears with gentle washing. Compare with Terra firma-forme dermatosis (resists routine washing).","image":"https://upload.wikimedia.org/wikipedia/commons/a/a0/Dermatosis_neglecta.jpg","licence":"https://creativecommons.org/licenses/by/2.0"},
  4975: {"source":"https://dermnetnz.org/topics/pachyonychia-congenita","credit":"DermNet · Pachyonychia congenita · Clinical photography","clue":"Wedge-shaped nail thickening accompanies focal plantar callus, blistering and oral white plaques. Compare with Onychomycosis (positive mycology)."},
  4976: {"source":"https://dermnetnz.org/topics/keratosis-pilaris-atrophicans-faciei","credit":"DermNet · Keratosis pilaris atrophicans faciei · Clinical photography","clue":"Follicular plugs and perifollicular erythema extend across the lateral brows with tiny depressed scars. Compare with Alopecia areata (smooth nonscarring loss)."},
  4977: {"source":"https://dermnetnz.org/topics/punctate-type-palmoplantar-keratoderma","credit":"DermNet · Punctate palmoplantar keratoderma · Clinical photography","clue":"Numerous discrete seedlike keratoses coalesce at weight-bearing points. Compare with Verrucae (capillary dots)."},
  4978: {"source":"https://dermnetnz.org/topics/acquired-keratoderma","credit":"DermNet · Acquired palmoplantar keratoderma · Clinical photography","clue":"Diffuse yellow hyperkeratosis extends beyond pressure points with deep fissures. Compare with Inherited keratoderma (early family pattern)."},
  4979: {"source":"https://dermnetnz.org/topics/aquagenic-wrinkling-of-the-palms","credit":"DermNet · Aquagenic wrinkling of the palms · Clinical photography","clue":"Brief water exposure induces translucent papules and accentuated palmar furrows that disappear after drying. Compare with Physiological wrinkling (longer immersion)."},
  4980: {"source":"https://dermnetnz.org/topics/symmetrical-drug-related-intertriginous-and-flexural-exanthema","credit":"DermNet · Symmetrical drug-related intertriginous and flexural exanthema · Clinical photography","clue":"Red V-shaped inguinal patches accompany bilateral buttock and axillary erythema without systemic illness. Compare with Candidiasis (satellite pustules)."},
  4981: {"source":"https://commons.wikimedia.org/wiki/File:Shiitake_flagellate_dermatitis_-_front.jpg","credit":"The RedBurn · Wikimedia Commons · CC BY-SA 4.0","clue":"Long intersecting linear erythematous papules cross the back and flanks. Compare with Dermographism (short-lived wheals).","image":"https://upload.wikimedia.org/wikipedia/commons/2/20/Shiitake_flagellate_dermatitis_-_front.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0"},
  4982: {"source":"https://dermnetnz.org/topics/radiation-dermatitis","credit":"DermNet · Acute radiation dermatitis · Clinical photography","clue":"Sharply mapped erythema and dry peeling conform to the radiation field and worsen in folds. Compare with Cellulitis (spreading warmth beyond field)."},
  4983: {"source":"https://commons.wikimedia.org/wiki/File:Hand-foot_Syndrome.jpg","credit":"Lucid Smog · Wikimedia Commons · Public domain","clue":"Symmetric acral erythema and oedema accompany tenderness and early peeling. Compare with Tinea pedis (interdigital scale).","image":"https://upload.wikimedia.org/wikipedia/commons/2/22/Hand-foot_Syndrome.jpg"},
  4984: {"source":"https://dermnetnz.org/topics/wells-syndrome","credit":"DermNet · Wells syndrome · Clinical photography","clue":"Oedematous plaques with occasional blisters recur at different sites without a consistent infection source. Compare with Bacterial cellulitis (tender spreading warmth)."},
  4985: {"source":"https://dermnetnz.org/topics/subcorneal-pustular-dermatosis","credit":"DermNet · Subcorneal pustular dermatosis · Clinical photography","clue":"Superficial pustules show dependent pus under clear fluid and form winding rings. Compare with IgA pemphigus (intercellular IgA)."},
  4986: {"source":"https://dermnetnz.org/topics/reactive-perforating-collagenosis","credit":"DermNet · Reactive perforating collagenosis · Clinical photography","clue":"Umbilicated papules with adherent central keratin plugs line up along scratches. Compare with Prurigo nodularis (solid lichenified nodules)."},
  4987: {"source":"https://dermnetnz.org/topics/lipodermatosclerosis","credit":"DermNet · Lipodermatosclerosis · Clinical photography","clue":"Woody brown induration narrows the gaiter region below broader calves with varicosities. Compare with Cellulitis (acute infectious course)."},
  4988: {"source":"https://dermnetnz.org/topics/actinic-granuloma","credit":"DermNet · Actinic granuloma · Clinical photography","clue":"Smooth raised annular borders surround pale thinned centres without surface scale. Compare with Tinea corporis (scaly edge)."},
  4989: {"source":"https://dermnetnz.org/topics/polymorphic-eruption-of-pregnancy","credit":"DermNet · Polymorphic eruption of pregnancy · Clinical photography","clue":"Urticarial papules start in striae and merge across thighs while sparing the umbilicus. Compare with Pemphigoid gestationis (umbilical bullae)."},
  4990: {"source":"https://dermnetnz.org/topics/prurigo-of-pregnancy","credit":"DermNet · Prurigo of pregnancy · Clinical photography","clue":"Excoriated grouped papules affect extensor surfaces without tense blisters. Compare with Cholestasis (no primary eruption)."},
  4991: {"source":"https://dermnetnz.org/topics/pustular-psoriasis-of-pregnancy","credit":"DermNet · Pustular psoriasis of pregnancy · Clinical photography","clue":"Sterile-looking pustules rim expanding red plaques beginning in groin and axillae with systemic illness. Compare with AGEP (new medication)."},
  4892: {"clue":"Compare symmetry and uniformity with a blue lesion on the shin.","source":"https://commons.wikimedia.org/wiki/File:Blue_nevus.png","credit":"Nictitate · Wikimedia Commons · CC0","image":"https://upload.wikimedia.org/wikipedia/commons/c/c4/Blue_nevus.png","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
  4893: {"clue":"Inspect both the outline of the white ring and the symmetry of its central mole.","source":"https://commons.wikimedia.org/wiki/File:Halo_Nevus.jpg","credit":"JeffyP · Wikimedia Commons · Public domain","image":"https://upload.wikimedia.org/wikipedia/commons/c/cb/Halo_Nevus.jpg"},
  4894: {"clue":"Look at the symmetry of the pink dome. Colour alone cannot exclude melanoma.","source":"https://commons.wikimedia.org/wiki/File:Spitz_nevus.jpg","credit":"Armed Forces Institute of Pathology · Wikimedia Commons · US public domain","image":"https://upload.wikimedia.org/wikipedia/commons/2/2c/Spitz_nevus.jpg"},
  4895: {"clue":"Compare the many similar facial papules and look for a single different lesion.","source":"https://commons.wikimedia.org/wiki/File:Dermatosis_papulosa_nigra.jpg","credit":"Whispyhistory · Wikimedia Commons · CC0","image":"https://upload.wikimedia.org/wikipedia/commons/5/57/Dermatosis_papulosa_nigra.jpg","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
  4896: {"clue":"Look for residual brown pigment and grey areas of regression. They are not specific for benign disease.","source":"https://dermnetnz.org/topics/lichenoid-keratosis","credit":"DermNet · Lichenoid keratosis · Teaching images"},
  4897: {"clue":"Follow the arrangement of vessels rather than relying on the red colour alone.","source":"https://dermnetnz.org/topics/clear-cell-acanthoma","credit":"DermNet · Clear cell acanthoma · Teaching images"},
  4898: {"clue":"Inspect the junction between the horn and underlying skin. The tip cannot identify the cause.","source":"https://dermnetnz.org/topics/cutaneous-horn","credit":"DermNet · Cutaneous horn · Teaching images"},
  4899: {"clue":"Identify the raised thread-like wall and plan diagnostic sampling across that edge.","source":"https://dermnetnz.org/topics/porokeratosis-of-mibelli","credit":"DermNet · Porokeratosis of Mibelli · Teaching images"},
  4900: {"clue":"Follow the lower vermilion edge and identify any discrete thickened or ulcerated focus.","source":"https://commons.wikimedia.org/wiki/File:Actinic_Cheilitis_Photo.jpg","credit":"Beardfiercely · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/0/01/Actinic_Cheilitis_Photo.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4901: {"clue":"Compare the distribution across the exposed chest with areas normally covered by clothing.","source":"https://commons.wikimedia.org/wiki/File:Polymorphic_Light_Eruption_on_the_chest.jpg","credit":"DermNetNZ · Wikimedia Commons · CC BY 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/a/a9/Polymorphic_Light_Eruption_on_the_chest.jpg","licence":"https://creativecommons.org/licenses/by/4.0/"},
  4902: {"clue":"Inspect wheals appearing after exposure. The speed of resolution helps interpret the photograph.","source":"https://commons.wikimedia.org/wiki/File:3002_Solar_Urticaria.jpg","credit":"Dr. Gandikota Raghurama Rao · Wikimedia Commons · CC BY 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/0/0a/3002_Solar_Urticaria.jpg","licence":"https://creativecommons.org/licenses/by/4.0/"},
  4903: {"clue":"Compare both exposed upper rims with the protected lobules and ear canals.","source":"https://dermnetnz.org/topics/juvenile-spring-eruption","credit":"DermNet · Juvenile spring eruption · Teaching images"},
  4904: {"clue":"Assess the lips and eyes as well as the scratched skin on exposed areas.","source":"https://dermnetnz.org/topics/actinic-prurigo","credit":"DermNet · Actinic prurigo · Teaching images"},
  4905: {"clue":"Look for a sharp cutoff where sleeves or a watch block light.","source":"https://dermnetnz.org/topics/chronic-actinic-dermatitis","credit":"DermNet · Chronic actinic dermatitis · Teaching images"},
  4906: {"clue":"Look for older pitted scars among newer vesicles and crusts.","source":"https://dermnetnz.org/topics/hydroa-vacciniforme","credit":"DermNet · Hydroa vacciniforme · Teaching images"},
  4907: {"clue":"Compare the lateral mottling with the spared shadow beneath the jaw.","source":"https://dermnetnz.org/topics/poikiloderma-of-civatte","credit":"DermNet · Poikiloderma of Civatte · Teaching images"},
  4908: {"clue":"Look for small amber papules in a field of chronic sun damage.","source":"https://dermnetnz.org/topics/colloid-milium","credit":"DermNet · Adult colloid milium · Teaching images"},
  4909: {"clue":"Look for acral swelling and surface breakdown. Document sensation and perfusion separately.","source":"https://commons.wikimedia.org/wiki/File:Chilblains_finger.jpg","credit":"GMAX82 · Wikimedia Commons · CC0","image":"https://upload.wikimedia.org/wikipedia/commons/9/90/Chilblains_finger.jpg","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
  4910: {"clue":"Check whether blue discolouration is symmetric. A photograph cannot establish arterial flow.","source":"https://dermnetnz.org/topics/acrocyanosis","credit":"DermNet · Primary acrocyanosis · Teaching images"},
  4911: {"clue":"Look for relative sparing where the sock compresses the lower leg.","source":"https://dermnetnz.org/topics/exercise-induced-vasculitis","credit":"DermNet · Exercise-induced vasculitis · Teaching images"},
  4912: {"clue":"The brown mark may be secondary to scratching. Map the sensory symptoms beyond it.","source":"https://commons.wikimedia.org/wiki/File:Notalgia_Paresthetica.jpg","credit":"Maroliver · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/a/ae/Notalgia_Paresthetica.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4913: {"clue":"Separate scratch-induced thickening from a primary inflammatory eruption.","source":"https://dermnetnz.org/topics/brachioradial-pruritus","credit":"DermNet · Brachioradial pruritus · Teaching images"},
  4914: {"clue":"Excoriations may be secondary. Ask specifically whether a primary wheal ever precedes scratching.","source":"https://dermnetnz.org/topics/aquagenic-pruritus","credit":"DermNet · Aquagenic pruritus · Teaching images"},
  4915: {"clue":"Identify small transient wheals and compare with a photograph taken after drying.","source":"https://dermnetnz.org/topics/aquagenic-urticaria","credit":"DermNet · Aquagenic urticaria · Teaching images"},
  4916: {"clue":"Observe the polygonal islands and shallow fissures between them.","source":"https://dermnetnz.org/topics/asteatotic-eczema","credit":"DermNet · Asteatotic eczema · Teaching images"},
  4917: {"clue":"The gallery includes chronic and acute disease. Look specifically for haemorrhagic crust and necrosis in the acute examples.","source":"https://dermnetnz.org/topics/pityriasis-lichenoides","credit":"DermNet · Pityriasis lichenoides et varioliformis acuta · Teaching images"},
  4918: {"clue":"Find the fine scale trailing inside the expanding border.","source":"https://dermnetnz.org/topics/erythema-annulare-centrifugum","credit":"DermNet · Erythema annulare centrifugum · Teaching images"},
  4919: {"clue":"Trace the closely spaced parallel curves. Similar patterns can occur in mimics.","source":"https://dermnetnz.org/topics/erythema-gyratum-repens","credit":"DermNet · Erythema gyratum repens · Teaching images"},
  4920: {"clue":"Compare recently inflamed plaques with older firm nodules over the joints.","source":"https://commons.wikimedia.org/wiki/File:Erythema_elevatum_diutinum_on_hand.jpg","credit":"D Swierczek · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/e/e6/Erythema_elevatum_diutinum_on_hand.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4921: {"clue":"Match the shape of the eruption with metal items touching the skin.","source":"https://dermnetnz.org/topics/nickel-allergy","credit":"DermNet · Nickel allergic contact dermatitis · Teaching images"},
  4922: {"clue":"A positive dichromate patch test must be matched to actual workplace or footwear exposure.","source":"https://dermnetnz.org/topics/chrome-allergy","credit":"DermNet · Chromate allergic contact dermatitis · Teaching images"},
  4923: {"clue":"Interpret an acrylate patch reaction alongside the specific nail or resin products used.","source":"https://dermnetnz.org/topics/allergy-to-acrylate","credit":"DermNet · Acrylate allergic contact dermatitis · Teaching images"},
  4924: {"clue":"Compare the eyelids and ear margins with the often less affected hair-bearing scalp.","source":"https://dermnetnz.org/topics/allergy-to-paraphenylenediamine","credit":"DermNet · Paraphenylenediamine hair dye allergy · Teaching images"},
  4925: {"clue":"A positive fragrance screening test needs comparison with ingredient lists.","source":"https://dermnetnz.org/topics/fragrance-allergy","credit":"DermNet · Fragrance allergic contact dermatitis · Teaching images"},
  4926: {"clue":"Compare exposed facial sites and direct hand contact sites.","source":"https://dermnetnz.org/topics/methylisothiazolinone-allergy","credit":"DermNet · Methylisothiazolinone contact allergy · Teaching images"},
  4927: {"clue":"Distinguish a positive marker test from proof that every corticosteroid will cause a reaction.","source":"https://dermnetnz.org/topics/allergy-to-topical-corticosteroid","credit":"DermNet · Allergic contact dermatitis to topical corticosteroids · Teaching images"},
  4928: {"clue":"Correlate patch test readings with all wound products and topical medicines.","source":"https://dermnetnz.org/topics/allergy-to-neomycin","credit":"DermNet · Neomycin allergic contact dermatitis · Teaching images"},
  4929: {"clue":"Compare the rectangular rash with the contact surface of the plaster.","source":"https://dermnetnz.org/topics/rosin-allergy","credit":"DermNet · Colophony (rosin) contact allergy · Teaching images"},
  4930: {"clue":"Check seam lines, elastic and areas of sweat accumulation rather than blaming the fabric fibre alone.","source":"https://dermnetnz.org/topics/textile-contact-dermatitis","credit":"DermNet · Textile contact dermatitis · Teaching images"},
  4931: {"clue":"Compare the upper shoe contact surface with the relatively spared toe webs.","source":"https://dermnetnz.org/topics/shoe-contact-dermatitis","credit":"DermNet · Shoe contact dermatitis · Teaching images"},
  4932: {"clue":"Inspect the upper eyelids, under the chin and behind each ear.","source":"https://dermnetnz.org/topics/airborne-contact-dermatitis","credit":"DermNet · Airborne contact dermatitis · Teaching images"},
  4933: {"clue":"Compare the dry outer lip with the inner oral mucosa and mouth corners.","source":"https://dermnetnz.org/topics/allergic-contact-cheilitis","credit":"DermNet · Allergic contact cheilitis · Teaching images"},
  4934: {"clue":"Inspect the eyelid surface and lash line separately before attributing the rash to contact allergy.","source":"https://dermnetnz.org/topics/eyelid-contact-dermatitis","credit":"DermNet · Eyelid contact dermatitis · Teaching images"},
  4935: {"clue":"Locate the advancing scale at the outer margin for sampling.","source":"https://dermnetnz.org/topics/tinea-faciei","credit":"DermNet · Tinea faciei · Teaching images"},
  4936: {"clue":"Look for loose hairs emerging from pustular inflamed follicles.","source":"https://commons.wikimedia.org/wiki/File:Tinea_Barbae.png","credit":"Maddyportelli · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/4/49/Tinea_Barbae.png","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4937: {"clue":"Compare the subtle irregular border with an untreated annular fungal plaque.","source":"https://commons.wikimedia.org/wiki/File:Tinea_incognito.jpg","credit":"The lotus carroll · Wikimedia Commons · CC BY-SA 2.0","image":"https://upload.wikimedia.org/wikipedia/commons/f/fa/Tinea_incognito.jpg","licence":"https://creativecommons.org/licenses/by-sa/2.0/"},
  4938: {"clue":"Do not rely on the brown colour alone. Compare dermoscopy with fungal microscopy.","source":"https://commons.wikimedia.org/wiki/File:Tinea_nigra.jpg","credit":"Academia Española de Dermatología y Venereología · Wikimedia Commons · CC BY 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/4/4d/Tinea_nigra.jpg","licence":"https://creativecommons.org/licenses/by/4.0/"},
  4939: {"clue":"Identify nodules centred on follicles rather than relying on the scaly surface.","source":"https://dermnetnz.org/topics/majocchi-granuloma","credit":"DermNet · Majocchi granuloma · Teaching images"},
  4940: {"clue":"Look for uniform follicular bumps and check specifically for comedones.","source":"https://dermnetnz.org/topics/malassezia-folliculitis","credit":"DermNet · Malassezia folliculitis · Teaching images"},
  4941: {"clue":"Map the follicular eruption against the area covered by wet swimwear.","source":"https://dermnetnz.org/topics/spa-pool-folliculitis","credit":"DermNet · Spa pool folliculitis · Teaching images"},
  4842: {"clue":"Mobile flesh-coloured papules hang by narrow stalks from the neck folds.","source":"https://commons.wikimedia.org/wiki/File:Skin_tag.jpg","credit":"Xheedv · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/2/24/Skin_tag.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4843: {"clue":"Yellow lobules surround central openings with fine peripheral crown vessels.","source":"https://commons.wikimedia.org/wiki/File:Photography_of_sebaceous_hyperplasia.jpg","credit":"Toshitsugu Sato and Masaru Tanaka · Wikimedia Commons · CC BY 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/7/7f/Photography_of_sebaceous_hyperplasia.jpg","licence":"https://creativecommons.org/licenses/by/4.0/"},
  4844: {"clue":"Symmetrical firm skin-coloured papules cluster on the lower lids.","source":"https://commons.wikimedia.org/wiki/File:Syringoma.jpg","credit":"Mark A. Taff · Wikimedia Commons · CC BY-SA 3.0 US","image":"https://upload.wikimedia.org/wikipedia/commons/9/93/Syringoma.jpg","licence":"https://creativecommons.org/licenses/by-sa/3.0/us/"},
  4845: {"clue":"Low-power histology of trichoepithelioma. Assess dermal architecture before looking for follicular differentiation at higher power.","source":"https://commons.wikimedia.org/wiki/File:Trichoepithelioma_-_low_mag.jpg","credit":"Nephron · Wikimedia Commons · CC BY-SA 3.0","image":"https://upload.wikimedia.org/wikipedia/commons/9/98/Trichoepithelioma_-_low_mag.jpg","licence":"https://creativecommons.org/licenses/by-sa/3.0/"},
  4846: {"clue":"Multiple tiny hairs project together from each enlarged follicular opening.","source":"https://dermnetnz.org/topics/trichostasis-spinulosa","credit":"DermNet · Trichostasis spinulosa · Clinical images"},
  4847: {"clue":"Mobile smooth dermal nodules vary in size without visible puncta.","source":"https://dermnetnz.org/topics/steatocystoma-multiplex","credit":"DermNet · Steatocystoma multiplex · Clinical images"},
  4848: {"clue":"Microscopy. Look for fine hair shafts within the keratin-filled cyst.","source":"https://dermnetnz.org/topics/eruptive-vellus-hair-cysts","credit":"DermNet · Eruptive vellus hair cysts · Microscopy"},
  4849: {"clue":"Dilated keratin-filled follicles follow a fixed linear distribution.","source":"https://dermnetnz.org/topics/comedo-naevus","credit":"DermNet · Comedo naevus · Clinical images"},
  4850: {"clue":"Smooth ruby domes show discrete red lacunae on magnification.","source":"https://commons.wikimedia.org/wiki/File:Cherry_angioma.jpg","credit":"Midasblenny · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/6/68/Cherry_angioma.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4851: {"clue":"The spot empties with gentle transparent pressure then refills.","source":"https://dermnetnz.org/topics/venous-lake","credit":"DermNet · Venous lake · Clinical images"},
  4852: {"clue":"Pressing the central red point clears the branches which refill outwards.","source":"https://dermnetnz.org/topics/spider-telangiectasis","credit":"DermNet · Spider telangiectasis · Clinical images"},
  4853: {"clue":"Examples associated with Fabry disease. Consider the distribution and accompanying systemic features.","source":"https://commons.wikimedia.org/wiki/File:Angiokeratoma_01.jpg","credit":"Dominique P Germain · Wikimedia Commons · CC BY 2.0","image":"https://upload.wikimedia.org/wikipedia/commons/9/9c/Angiokeratoma_01.jpg","licence":"https://creativecommons.org/licenses/by/2.0/"},
  4854: {"clue":"Pinpoint red spots form winding groups around areas of relative central clearing.","source":"https://dermnetnz.org/topics/angioma-serpiginosum","credit":"DermNet · Angioma serpiginosum · Clinical images"},
  4855: {"clue":"Ill-defined symmetrical midline pink patches blanch without elevation.","source":"https://dermnetnz.org/topics/naevus-simplex","credit":"DermNet · Naevus simplex · Clinical images"},
  4856: {"clue":"The pink-blue network clears fully with gentle warming in an alert well-perfused baby.","source":"https://dermnetnz.org/topics/cutis-marmorata","credit":"DermNet · Physiological cutis marmorata · Clinical images"},
  4857: {"clue":"Persistent reticulation overlies thin skin and the affected calf appears smaller.","source":"https://dermnetnz.org/topics/cutis-marmorata-telangiectatica-congenita","credit":"DermNet · Cutis marmorata telangiectatica congenita · Clinical images"},
  4858: {"clue":"Flat irregular bruises lie on thin sun-exposed skin with covered sites spared.","source":"https://dermnetnz.org/topics/senile-purpura","credit":"DermNet · Actinic purpura · Clinical images"},
  4859: {"clue":"Thin-walled clear and blood-tinged vesicles overlie a soft swelling.","source":"https://dermnetnz.org/topics/lymphatic-malformation","credit":"DermNet · Cutaneous lymphatic malformation · Clinical images"},
  4860: {"clue":"A firm skin-coloured lumbosacral plaque has an orange-peel surface.","source":"https://dermnetnz.org/topics/connective-tissue-naevi","credit":"DermNet · Connective tissue naevus · Clinical images"},
  4861: {"clue":"A central projection with an areola-like rim lies along the milk line.","source":"https://dermnetnz.org/topics/supernumerary-nipple","credit":"DermNet · Supernumerary nipple · Clinical images"},
  4862: {"clue":"A flat slate-grey patch has normal texture and no tenderness.","source":"https://dermnetnz.org/topics/lumbosacral-dermal-melanocytosis","credit":"DermNet · Congenital lumbosacral dermal melanocytosis · Clinical images"},
  4863: {"clue":"Inspect the scalp defect visually without probing it. Consider the size, location and surrounding hair.","source":"https://commons.wikimedia.org/wiki/File:Aplasia_cutis_congenita.jpg","credit":"Liwen Xu, Kevin X. Liu and Maryanne M. Senna · Wikimedia Commons · CC BY 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/5/59/Aplasia_cutis_congenita.jpg","licence":"https://creativecommons.org/licenses/by/4.0/"},
  4864: {"clue":"Localised eyelid epidermal naevus. Compare the texture with the linear forms described in the notes.","source":"https://commons.wikimedia.org/wiki/File:Epidermal_nevus.jpg","credit":"Imrankabirhossain · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/e/ec/Epidermal_nevus.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4865: {"clue":"A sharply defined yellow-orange hairless plaque has uniform surface thickening.","source":"https://commons.wikimedia.org/wiki/File:Nevus_sebaceous.jpg","credit":"Littlekidsdoc · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/3/3c/Nevus_sebaceous.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4866: {"clue":"A solitary rubbery yellow-brown plaque has a pebbled surface with episodic local whealing.","source":"https://dermnetnz.org/topics/mastocytoma","credit":"DermNet · Solitary cutaneous mastocytoma · Clinical images"},
  4867: {"clue":"A symmetrical smooth pink firm papule sits on the nasal ala without ulceration.","source":"https://commons.wikimedia.org/wiki/File:Fibrous_papule_of_the_nose_01.jpg","credit":"M. Sand, D. Sand, C. Thrandorf, V. Paech, P. Altmeyer and F. G. Bechara · Wikimedia Commons · CC BY 2.0","image":"https://upload.wikimedia.org/wikipedia/commons/b/b5/Fibrous_papule_of_the_nose_01.jpg","licence":"https://creativecommons.org/licenses/by/2.0/"},
  4868: {"clue":"Stretching reveals multiple tiny cream papules without ulceration.","source":"https://dermnetnz.org/topics/fordyce-spots","credit":"DermNet · Fordyce spots · Clinical images"},
  4869: {"clue":"Red scale crosses the lip margin matching the reach of the tongue.","source":"https://commons.wikimedia.org/wiki/File:Lip_licker's_dermatitis.jpg","credit":"James Heilman, MD · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/5/58/Lip_licker%27s_dermatitis.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4870: {"clue":"This reactive fibroma lies on the inner lip. Check for local friction or biting.","source":"https://commons.wikimedia.org/wiki/File:Irritation_Fibroma.png","credit":"Dentist24 · Wikimedia Commons · CC0","image":"https://upload.wikimedia.org/wikipedia/commons/9/9d/Irritation_Fibroma.png","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
  4871: {"clue":"Depapillated islands have pale curved edges and differ from last week’s photographs.","source":"https://commons.wikimedia.org/wiki/File:Geographic_tongue.JPG","credit":"Martanopue · Wikimedia Commons · CC BY-SA 3.0","image":"https://upload.wikimedia.org/wikipedia/commons/d/d9/Geographic_tongue.JPG","licence":"https://creativecommons.org/licenses/by-sa/3.0/"},
  4872: {"clue":"A central furrow branches across the tongue with intact underlying mucosa.","source":"https://dermnetnz.org/topics/fissured-tongue","credit":"DermNet · Fissured tongue · Clinical images"},
  4873: {"clue":"Elongated stained papillae cover the central dorsum sparing the tip.","source":"https://commons.wikimedia.org/wiki/File:Black_hairy_tounge.jpg","credit":"Mohammad2018 · Wikimedia Commons · CC BY-SA 4.0","image":"https://upload.wikimedia.org/wikipedia/commons/f/f1/Black_hairy_tounge.jpg","licence":"https://creativecommons.org/licenses/by-sa/4.0/"},
  4874: {"clue":"A flat slate macule lies near a silver-coloured filling.","source":"https://dermnetnz.org/topics/amalgam-tattoo","credit":"DermNet · Amalgam tattoo · Clinical images"},
  4875: {"clue":"Flat uniform brown pigment remains visible under pressure.","source":"https://dermnetnz.org/topics/labial-melanotic-macule","credit":"DermNet · Labial melanotic macule · Clinical images"},
  4876: {"clue":"Backward oblique branches from a longitudinal canal form a fir-tree pattern.","source":"https://dermnetnz.org/topics/median-canaliform-nail-dystrophy","credit":"DermNet · Median canaliform nail dystrophy · Clinical images"},
  4877: {"clue":"Thin dull plates have longitudinal ridges and a sandpaper texture.","source":"https://dermnetnz.org/topics/trachyonychia","credit":"DermNet · Trachyonychia · Clinical images"},
  4878: {"clue":"A keratin plug aligns with the band and small splinter haemorrhages.","source":"https://dermnetnz.org/topics/onychopapilloma","credit":"DermNet · Onychopapilloma · Clinical images"},
  4879: {"clue":"Thick curved yellow nails lack cuticles and bilateral lymphoedema is evident.","source":"https://commons.wikimedia.org/wiki/File:Yns.jpg","credit":"Herbert L. Fred, MD and Hendrik A. van Dijk · Wikimedia Commons · CC BY 2.0","image":"https://upload.wikimedia.org/wikipedia/commons/e/ed/Yns.jpg","licence":"https://creativecommons.org/licenses/by/2.0/"},
  4880: {"clue":"Broken hairs and a retained fringe line the receding margins.","source":"https://dermnetnz.org/topics/traction-alopecia","credit":"DermNet · Traction alopecia · Clinical images"},
  4881: {"clue":"Normal density and intact short shafts resist gentle pulling.","source":"https://dermnetnz.org/topics/short-anagen-syndrome","credit":"DermNet · Short anagen syndrome · Clinical images"},
  4882: {"clue":"Firm superficial pads over proximal interphalangeal joints with full movement.","source":"https://dermnetnz.org/topics/knuckle-pads","credit":"DermNet · Knuckle pads · Clinical images"},
  4883: {"clue":"Pale papules emerge at heel margins under load and vanish when seated.","source":"https://dermnetnz.org/topics/piezogenic-papules","credit":"DermNet · Piezogenic pedal papules · Clinical images"},
  4884: {"clue":"Circular rims of loose surface skin surround tender areas without deep vesicles.","source":"https://dermnetnz.org/topics/keratolysis-exfoliativa","credit":"DermNet · Keratolysis exfoliativa · Clinical images"},
  4885: {"clue":"Keratotic papules merge into plaques limited to occluded folds.","source":"https://dermnetnz.org/topics/granular-parakeratosis","credit":"DermNet · Granular parakeratosis · Clinical images"},
  4886: {"clue":"Each patch contains grouped follicular papules with projecting spines.","source":"https://dermnetnz.org/topics/lichen-spinulosus","credit":"DermNet · Lichen spinulosus · Clinical images"},
  4887: {"clue":"Longer hair extends over non-androgen-dependent sites without virilisation.","source":"https://dermnetnz.org/topics/hypertrichosis","credit":"DermNet · Hypertrichosis · Clinical images"},
  4888: {"clue":"White lashes in Vogt–Koyanagi–Harada disease. Ask about eye pain, photophobia and vision.","source":"https://commons.wikimedia.org/wiki/File:Poliosis_VKHS.JPG","credit":"National Eye Institute, cropped and lightened on Commons · Wikimedia Commons · US public domain","image":"https://upload.wikimedia.org/wikipedia/commons/9/9f/Poliosis_VKHS.JPG"},
  4889: {"clue":"Symmetrical slate-grey macules merge over upper trunk without scale.","source":"https://dermnetnz.org/topics/erythema-dyschromicum-perstans","credit":"DermNet · Erythema dyschromicum perstans · Clinical images"},
  4890: {"clue":"Yellow concretions tightly surround axillary hair shafts on otherwise normal skin.","source":"https://commons.wikimedia.org/wiki/File:Trichomycosis-axillaris-armpit.jpg","credit":"Aezram · Wikimedia Commons · CC BY 3.0","image":"https://upload.wikimedia.org/wikipedia/commons/0/05/Trichomycosis-axillaris-armpit.jpg","licence":"https://creativecommons.org/licenses/by/3.0/"},
  4891: {"clue":"Silvery or yellow sheets wrap neighbouring shafts and adhere to scalp.","source":"https://dermnetnz.org/topics/pityriasis-amiantacea","credit":"DermNet · Pityriasis amiantacea · Clinical images"},
  4836: {
    clue: "Map the discolouration against the proximal fold. At follow-up, look for clear new nail behind the stain.",
    image: original + "8/80/Subungal_hematoma_of_the_finger.jpg",
    source: commons + "Subungal_hematoma_of_the_finger.jpg",
    credit: "Callaleo · Wikimedia Commons · CC BY-SA 4.0",
    licence: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  4837: {
    clue: "Compare the width of each band at its base and tip. Look for irregular lines, fold pigmentation and damage to the plate.",
    source: "https://dermnetnz.org/topics/melanoma-of-the-nail-unit",
    credit: "DermNet · Nail unit melanoma photographs",
  },
  4838: {
    clue: "Trace the depression in the nail back to the cyst on the left index finger. Pressure on the matrix can change the shape of the growing nail.",
    image: original + "0/05/Myxoid-cyst-left-index.jpg",
    source: commons + "Myxoid-cyst-left-index.jpg",
    credit: "Huge Bananas · Wikimedia Commons · CC BY-SA 3.0",
    licence: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  4839: {
    clue: "Look for focal elevation of the nail. A firm fixed mass underneath warrants radiographs to assess the distal phalanx.",
    image: original + "a/a7/Subungual_exostosis_02.JPG",
    source: commons + "Subungual_exostosis_02.JPG",
    credit: "Jmarchn · Wikimedia Commons · CC BY-SA 3.0",
    licence: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  4840: {
    clue: "Look for a subtle focal colour change. Ask whether the most painful point corresponds to it and whether cold triggers the pain.",
    source: "https://dermnetnz.org/topics/glomus-tumour",
    credit: "DermNet · Glomus tumour photographs",
  },
  4841: {
    clue: "Follow the transverse ridges towards the damaged cuticle. Compare their direction with the branching pattern of median canaliform dystrophy.",
    source: "https://dermnetnz.org/topics/habit-tic-deformity",
    credit: "DermNet · Habit-tic nail photographs",
  },
  4828: {
    clue: "Trace the net-like pigmentation on the right leg. Ask where the heat source sat in relation to the skin.",
    image: original + "e/e3/Erythema_ab_igne%2C_right_leg.jpg",
    source: commons + "Erythema_ab_igne,_right_leg.jpg",
    credit: "Jmarchn · Wikimedia Commons · CC BY-SA 3.0",
    licence: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  4829: {
    clue: "Locate the nodule on the ear rim. Ask about pain when sleeping on that side. An enlarging lesion needs assessment for malignancy.",
    image: preview + "3/38/Chondrodermatitis.jpg/960px-Chondrodermatitis.jpg",
    source: commons + "Chondrodermatitis.jpg",
    credit: "Klaus D. Peter, Wiehl, Germany · Wikimedia Commons · CC BY 3.0 DE",
    licence: "https://creativecommons.org/licenses/by/3.0/de/",
  },
  4830: {
    clue: "Find the two dark plantar lesions marked by arrows. In this case histology was needed to exclude melanoma.",
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10081566/figure/FIG1/",
    credit: "Choudhury et al. · Cureus, 2023 · Figure 1",
  },
  4831: {
    clue: "Compare the weight-bearing skin with the toe webs. Look for a glazed surface and fissures over pressure points.",
    image: preview + "b/b6/Juvenile_plantar_dermatosis_02.jpg/960px-Juvenile_plantar_dermatosis_02.jpg",
    source: commons + "Juvenile_plantar_dermatosis_02.jpg",
    credit: "Khoshhat · Wikimedia Commons · CC BY 4.0",
    licence: "https://creativecommons.org/licenses/by/4.0/",
  },
  4832: {
    clue: "Identify the pale area on the left leg. At the bedside, check whether its border disappears when the surrounding skin is blanched.",
    image: original + "0/0f/Nevus_anemicus.jpg",
    source: commons + "Nevus_anemicus.jpg",
    credit: "Birthmarkshare · Wikimedia Commons · Public domain",
  },
  4833: {
    clue: "Examine the outline of the pale patch on the chest. Compare with early photographs to assess growth and stability.",
    image: original + "e/ef/Nevus_Depigmentosus.jpg",
    source: commons + "Nevus_Depigmentosus.jpg",
    credit: "Keithf2008 / Kei_Jo · Wikimedia Commons · Public domain",
  },
  4834: {
    clue: "Compare the small white spots in the clinical close-up with the dermoscopic views. Check any changing lesion separately.",
    source: "https://dermnetnz.org/topics/idiopathic-guttate-hypomelanosis",
    credit: "DermNet · Clinical and dermoscopic photographs",
  },
  4835: {
    clue: "Look at the cheek patches. Assess how gradually their edges blend into neighbouring skin and look for fine scale.",
    source: "https://dermnetnz.org/topics/pityriasis-alba",
    credit: "DermNet · Clinical photographs",
  },
};

export function ConditionPhoto({ n, title }: { n: number; title: string }) {
  const [failed, setFailed] = useState(false);
  const photo = photos[n];
  if (!photo) return null;
  const visible = photo.image && !failed;
  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-teal-600/40 bg-card text-card-foreground print:break-inside-avoid">
      <div className={visible ? "grid items-center gap-2 sm:grid-cols-2" : ""}>
        {visible && (
          <a href={photo.image} target="_blank" rel="noreferrer" className="block bg-slate-950 p-2">
            <img src={photo.image} alt={title + " — clinical image"} loading="lazy"
              referrerPolicy="no-referrer" onError={() => setFailed(true)}
              className="h-60 w-full object-contain sm:h-72" />
          </a>
        )}
        <div className="p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">Clinical image · C{n}</p>
          <p className="my-2 text-sm leading-relaxed">{photo.clue}</p>
          <a className="font-semibold underline underline-offset-4" href={photo.source} target="_blank" rel="noreferrer">
            {visible ? "View original and source" : "Open teaching images"} ↗
          </a>
        </div>
      </div>
      <figcaption className="border-t px-4 py-2 text-xs text-muted-foreground">
        {photo.credit}
        {photo.licence && <> · <a className="underline" href={photo.licence} target="_blank" rel="noreferrer">Licence</a></>}
      </figcaption>
    </figure>
  );
}
