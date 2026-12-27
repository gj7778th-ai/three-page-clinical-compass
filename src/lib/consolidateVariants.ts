export type VariantDdx = { variant: string; ddx: string; clue: string; kind?: "age-sex" };
export type VariantContext = { variant: string; clue: string; ddx: string; kind?: "age-sex" };

/** Conservative exact matching only. Never split a shared clue or infer a diagnosis,
 * urgency or treatment. Preserve unmatched and multi-cause patterns verbatim. */
const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function consolidateVariants<T extends { condition: string }>(rows: readonly T[], variants: readonly VariantDdx[] = []) {
  const mapped = rows.map(row => ({ ...row, variantContexts: [] as VariantContext[] }));
  const remaining: VariantDdx[] = [];
  const seen = new Set<string>();
  for (const variant of variants) {
    if (!variant || typeof variant.ddx !== "string") continue;
    const identity = JSON.stringify([variant.variant, variant.ddx, variant.clue, variant.kind]);
    if (seen.has(identity)) continue;
    seen.add(identity);
    const name = normalize(variant.ddx);
    const matches = mapped.filter(row => name && normalize(row.condition) === name);
    if (matches.length === 1) {
      matches[0]!.variantContexts.push({ variant: variant.variant, ddx: variant.ddx, clue: variant.clue, ...(variant.kind ? { kind: variant.kind } : {}) });
    } else {
      remaining.push(variant);
    }
  }
  return { rows: mapped, remaining };
}
