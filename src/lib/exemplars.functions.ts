import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { candidateView, newAttempt, transition, type AttemptState } from "./exemplarEngine";

export const exemplarAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    caseId: z.string().regex(/^0[1-6]$/), mode: z.enum(["practice", "mock"]).default("practice"),
    attemptId: z.string().uuid().optional(), revision: z.number().int().optional(),
    action: z.object({ type: z.enum(["begin", "resume", "start", "answer", "request", "next", "finish", "cue", "rate"]), text: z.string().max(20000).optional(), key: z.string().max(100).optional(), checklist: z.array(z.boolean()).max(100).optional(), safety: z.array(z.boolean()).max(100).optional(), ratings: z.array(z.number().int().min(0).max(7)).max(5).optional() }),
  }))
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (roleError || !role) throw new Error("These draft exemplars are available to the owner for review only.");
    const { exemplarById } = await import("./exemplarData.server");
    const c = exemplarById(data.caseId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.action.type === "begin") {
      const state = newAttempt(c, data.mode, crypto.randomUUID(), Date.now());
      const { error } = await supabaseAdmin.from("exemplar_station_attempts").insert({ id: state.id, user_id: context.userId, station_id: c.case_id, state: JSON.parse(JSON.stringify(state)) });
      if (error) throw new Error("Could not save the new attempt.");
      return candidateView(c, state);
    }
    if (!data.attemptId) throw new Error("An attempt is required.");
    const { data: row, error } = await supabaseAdmin.from("exemplar_station_attempts").select("state,revision").eq("id", data.attemptId).eq("user_id", context.userId).eq("station_id", c.case_id).maybeSingle();
    if (error || !row) throw new Error("Attempt not found.");
    let state = row.state as unknown as AttemptState;
    if (data.action.type !== "resume" && data.revision !== row.revision) throw new Error("Attempt changed in another window. Reload to continue.");
    if (data.action.type === "resume" && !(state.phase === "assessment" && Date.now() >= state.deadline)) return candidateView(c, state);
    const action = data.action.type === "resume" ? { type: "finish" as const } : data.action;
    // Types have been validated above; omit absent optional fields.
    state = transition(c, state, { type: action.type as "start", ...(action.text !== undefined ? { text: action.text } : {}), ...(action.key !== undefined ? { key: action.key } : {}), ...(action.checklist ? { checklist: action.checklist } : {}), ...(action.safety ? { safety: action.safety } : {}), ...(action.ratings ? { ratings: action.ratings } : {}) }, Date.now());
    const { data: updated, error: saveError } = await supabaseAdmin.from("exemplar_station_attempts").update({ state: JSON.parse(JSON.stringify(state)), revision: state.revision, updated_at: new Date().toISOString() }).eq("id", data.attemptId).eq("user_id", context.userId).eq("revision", row.revision).select("id").maybeSingle();
    if (saveError || !updated) throw new Error("Could not save changes; reload before continuing.");
    return candidateView(c, state);
  });