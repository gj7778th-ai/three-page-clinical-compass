// Age/sex variant rows (owner 15 Dec 2026): appended to variantDdx with kind "age-sex"; existing rows never change.
export const AGE_SEX_RULE = `Also return "ageSexVariants":[{"variant","ddx","clue"}] — ONLY for patient groups (age, sex, life stage, ethnicity, migration or travel, occupation or activity) that genuinely change the likely causes, red flags or first test for THIS presentation (choose adaptively from: infant, child, adolescent, adult woman, adult man, pregnancy/postpartum, post-menopause, older adult 65+, Aboriginal and Torres Strait Islander people, specific ethnic groups (e.g. Mediterranean, African, South or East Asian, Pacific Islander, Ashkenazi), migrant or refugee, returned traveller, rural/remote, occupation or activity such as farming, mining, healthcare work, diving, flying, endurance or contact sport, injecting drug use, men who have sex with men). 0-8 rows; return [] when age/sex make no difference. "variant" = the group; "ddx" = causes more likely in that group, named as on the sheet's differentials, comma-separated; "clue" = the discriminating clue or first action. Generic drug names only.`;
export function validAgeSex(rows) {
  return (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r.variant === 'string' && r.variant.trim() && typeof r.ddx === 'string' && r.ddx.trim() && typeof r.clue === 'string' && r.clue.trim()).slice(0, 8);
}
export function mergeAgeSex(existing, rows, nonClinical) {
  const base = Array.isArray(existing) ? existing : [];
  if (nonClinical) return base;
  const have = new Set(base.map((v) => String(v.variant).toLowerCase().trim()));
  const add = validAgeSex(rows).filter((r) => !have.has(r.variant.toLowerCase().trim())).map((r) => ({ variant: r.variant.trim(), ddx: r.ddx.trim(), clue: r.clue.trim(), kind: 'age-sex' }));
  return add.length ? [...base, ...add] : base;
}
export const hasAgeSex = (s) => (s.variantDdx ?? []).some((v) => v.kind === 'age-sex');
