import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CONDITIONS_PUBLIC, PROCEDURES_PUBLIC } from "@/lib/publicFlags";

const BUNDLES = ["conditions", "procedure-atlas", "procedures"] as const;
type Bundle = (typeof BUNDLES)[number];

/** Unfinished Parts 4–5 sheets: delivered only to the owner and editors until their part is made public. */
export const getHiddenSheet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { bundle: Bundle; key: string }) => {
    if (!BUNDLES.includes(d.bundle)) throw new Error("Invalid bundle");
    if (!/^[a-z0-9-]{1,120}$/i.test(d.key)) throw new Error("Invalid key");
    return d;
  })
  .handler(async ({ data, context }): Promise<{ json: string | null }> => {
    const { readHiddenSheet, isEditorUser } = await import("./hiddenSheets.server");
    const isPublic = data.bundle === "conditions" ? CONDITIONS_PUBLIC : PROCEDURES_PUBLIC;
    const recoveryDraft = data.bundle === "procedure-atlas" && (data.key.startsWith("compendium-") || data.key.startsWith("aussie-source-"));
    if ((!isPublic || recoveryDraft) && !(await isEditorUser(context.userId))) return { json: null };
    const stored = await readHiddenSheet(data.bundle, data.key);
    const sheet = stored != null && data.bundle === "procedure-atlas" ? (await import("./procedurePictures.server")).withProcedurePictures(data.key, stored) : stored;
    return { json: sheet == null ? null : JSON.stringify(sheet) };
  });
