import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isEditorOnlyPath, isVaultPath } from "@/lib/examVaultPaths";

type Input = { paths: string[]; environment: "sandbox" | "live" };

/** Subscriber exam files: signed-in subscribers, the owner and editors get short-lived private addresses; everyone else gets none. */
export const getExamBankUrls = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input): Input => {
    if (!d || !Array.isArray(d.paths) || d.paths.length < 1 || d.paths.length > 100) throw new Error("Invalid request");
    if (d.environment !== "sandbox" && d.environment !== "live") throw new Error("Invalid environment");
    for (const p of d.paths) if (typeof p !== "string" || p.length > 160 || !isVaultPath(p)) throw new Error("Invalid file");
    return { paths: [...new Set(d.paths)], environment: d.environment };
  })
  .handler(async ({ data, context }): Promise<{ allowed: boolean; urls: Record<string, string | null> }> => {
    const { examAccessLevel, signExamPaths } = await import("./examVault.server");
    const level = await examAccessLevel(context.userId, data.environment);
    if (!level) return { allowed: false, urls: {} };
    const open = data.paths.filter((p) => level === "editor" || !isEditorOnlyPath(p));
    return { allowed: true, urls: await signExamPaths(open) };
  });
