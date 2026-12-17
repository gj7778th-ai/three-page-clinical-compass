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
