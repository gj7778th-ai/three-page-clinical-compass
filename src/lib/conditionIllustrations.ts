/** Existing GP Atlas illustrations, grouped rather than assigning an unverified individual image to a diagnosis.
 * Paired images preserve the source atlas's grouping. Image provenance/clinical accuracy still requires visual review.
 */
export const CONDITION_SIGN_TERMS: Record<number, string[]> = {
  "165": [
    "janeway",
    "osler",
    "splinter haemorrhages"
  ],
  "496": [
    "janeway",
    "osler",
    "splinter haemorrhages"
  ],
  "506": [
    "janeway",
    "osler",
    "splinter haemorrhages"
  ],
  "563": [
    "gottron",
    "heliotrope"
  ],
  "571": [
    "malar"
  ],
  "581": [
    "impetigo"
  ],
  "637": [
    "acanthosis"
  ],
  "648": [
    "xanthelasma"
  ],
  "657": [
    "koilonychia"
  ],
  "728": [
    "erythema multiforme"
  ],
  "729": [
    "erythema nodosum"
  ]
};
export const CONDITION_ATLAS_PLATES: {ids:number[]; caption:string; srcs:string[]}[] = [
  {
    "ids": [
      649,
      651
    ],
    "caption": "Atlas comparison: alopecia areata and male-pattern hair loss.",
    "srcs": [
      "/__l5e/assets-v1/5c40547c-cd4d-46c1-bb4c-719f9aafef43/clinical-picture-atlas-p041-151.jpg",
      "/__l5e/assets-v1/ca5fdd54-85ec-4085-b88e-1f9faaa9aec3/clinical-picture-atlas-p041-152.jpg"
    ]
  },
  {
    "ids": [
      651,
      621
    ],
    "caption": "Atlas comparison: female-pattern hair loss and tinea capitis.",
    "srcs": [
      "/__l5e/assets-v1/ee895e9a-4246-4ea7-aaa9-716e5976733a/clinical-picture-atlas-p041-153.jpg",
      "/__l5e/assets-v1/2e046274-2692-4858-a68d-4d601f8f608f/clinical-picture-atlas-p041-154.jpg"
    ]
  },
  {
    "ids": [
      621,
      663
    ],
    "caption": "Atlas comparison: inflammatory kerion and trichotillomania.",
    "srcs": [
      "/__l5e/assets-v1/79f4e3ec-fd02-4b9d-b6d1-11bd873d4570/clinical-picture-atlas-p042-155.jpg",
      "/__l5e/assets-v1/e9c07006-7bcd-4759-ae9c-f176e4f1f2a1/clinical-picture-atlas-p042-156.jpg"
    ]
  },
  {
    "ids": [
      564,
      653,
      658
    ],
    "caption": "Atlas comparison: lichen planopilaris and discoid lupus erythematosus.",
    "srcs": [
      "/__l5e/assets-v1/8f57ab6a-7dbd-4b4c-9b30-6c9ae8bb1cf5/clinical-picture-atlas-p042-157.jpg",
      "/__l5e/assets-v1/def9e133-ce0f-454e-b303-b24ff573e0a8/clinical-picture-atlas-p042-158.jpg"
    ]
  },
  {
    "ids": [
      674,
      700,
      701
    ],
    "caption": "Atlas comparison: scalp psoriasis and seborrhoeic dermatitis.",
    "srcs": [
      "/__l5e/assets-v1/b1862263-f491-48de-b60c-cf7eed0c5cab/clinical-picture-atlas-p042-159.jpg",
      "/__l5e/assets-v1/ac168fce-743f-4d78-96cf-3eea14da86f2/clinical-picture-atlas-p042-160.jpg"
    ]
  },
  {
    "ids": [
      649,
      621
    ],
    "caption": "Atlas trichoscopy comparison: exclamation-mark hairs and comma/corkscrew hairs.",
    "srcs": [
      "/__l5e/assets-v1/17fefce8-d29a-48b2-9321-3ede01dca9ea/clinical-picture-atlas-p043-163.jpg",
      "/__l5e/assets-v1/9a54fe95-6293-4d94-bec9-f1d4efd50917/clinical-picture-atlas-p043-164.jpg"
    ]
  },
  {
    "ids": [
      616,
      617,
      618
    ],
    "caption": "Atlas microscopy comparison: scabies mite and head louse.",
    "srcs": [
      "/__l5e/assets-v1/f45b3f3e-222f-463c-a0a3-ab9628db9164/clinical-picture-atlas-p027-095.jpg",
      "/__l5e/assets-v1/f4cc7258-ef7c-4dcf-9392-a38861dcb548/clinical-picture-atlas-p027-096.jpg"
    ]
  }
];
export function conditionAtlasPlates(n: number) { return CONDITION_ATLAS_PLATES.filter(p => p.ids.includes(n)); }
