import { useQuery } from "@tanstack/react-query";
import { getConditionCatalog } from "./conditionCatalog.functions";

/** Part 5: conditions system-wise (MEDCOMPENDS layout), numbered C1… continuously. */
export type Condition = { n: number; t: string; sys: string; sub: string; src?: string };

export function groupConditions(conditions: Condition[]) {
  const map = new Map<string, Map<string, Condition[]>>();
  for (const c of conditions) {
    if (!map.has(c.sys)) map.set(c.sys, new Map());
    const subs = map.get(c.sys)!;
    if (!subs.has(c.sub)) subs.set(c.sub, []);
    subs.get(c.sub)!.push(c);
  }
  return [...map].map(([name, subs]) => ({ name, subs: [...subs].map(([name, items]) => ({ name, items })) }));
}

/** Loads the locked condition list (empty for readers who may not see Part 5). */
export function useConditionCatalog(enabled = true) {
  const q = useQuery({
    queryKey: ["condition-catalog"],
    enabled,
    staleTime: 3_600_000,
    queryFn: async () => { try { return (await getConditionCatalog()).items; } catch { return [] as Condition[]; } },
  });
  return q.data ?? [];
}
