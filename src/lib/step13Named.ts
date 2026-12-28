import brandMap from "./brandMap.json";
import { clinicalIdentity } from "./clinicalMatching";

/** Generic medicine names the project already knows (one place: the brand map's generic side). */
const GENERICS = [...new Set(Object.values(brandMap as Record<string, string>).map(g => clinicalIdentity(g)).filter(g => g.length >= 5))];

/**
 * Medicines named in a sheet's Step 11 treatment cells that its Step 13 drug reference does not list.
 * Whole-name matches against known generic names only: free text never becomes a medicine row.
 */
export function namedInStep11Only(step11Medicines: readonly (string | undefined)[], step13Drugs: readonly (string | undefined)[]): string[] {
  const named = ` ${clinicalIdentity(step11Medicines.filter(Boolean).join(" | "))} `;
  const listed = ` ${clinicalIdentity(step13Drugs.filter(Boolean).join(" | "))} `;
  return GENERICS.filter(g => named.includes(` ${g} `) && !listed.includes(` ${g} `)).sort().map(g => g[0]!.toUpperCase() + g.slice(1));
}
