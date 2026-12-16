import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CONDITIONS_PUBLIC } from "@/lib/publicFlags";
import type { Condition } from "./conditionCatalog";

/** Part 5 condition titles: delivered only to the owner and editors until Part 5 is made public. */
export const getConditionCatalog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ items: Condition[] }> => {
    const { isEditorUser } = await import("./hiddenSheets.server");
    if (!CONDITIONS_PUBLIC && !(await isEditorUser(context.userId))) return { items: [] };
    const { conditionCatalog } = await import("./conditionCatalog.server");
    return { items: conditionCatalog };
  });
