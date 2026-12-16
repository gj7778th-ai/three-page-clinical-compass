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
            <img src={photo.image} alt={title + " — clinical photograph"} loading="lazy"
              referrerPolicy="no-referrer" onError={() => setFailed(true)}
              className="h-60 w-full object-contain sm:h-72" />
          </a>
        )}
        <div className="p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">Clinical photograph · C{n}</p>
          <p className="my-2 text-sm leading-relaxed">{photo.clue}</p>
          <a className="font-semibold underline underline-offset-4" href={photo.source} target="_blank" rel="noreferrer">
            {visible ? "View original and source" : "Open clinical photograph"} ↗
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
