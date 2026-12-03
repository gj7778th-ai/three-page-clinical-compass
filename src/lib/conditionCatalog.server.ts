import conditionsData from "@/data/conditions.json";
import type { Condition } from "./conditionCatalog";
/** Server-only: the Part 5 title list never ships in the browser bundle. */
export const conditionCatalog = conditionsData as Condition[];
