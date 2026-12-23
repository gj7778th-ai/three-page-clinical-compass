import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { applyApprovedFindings, normalizeBody, reviewBlocks, safeBatch, REVIEW_KINDS, MAX_BODY_CHARS } from "./sourceBookReview";
import { findingSchema, metadataSchema, uploadSchema } from "./sourceBookReview.schema";
import type { SupabaseClient } from "@supabase/supabase-js";
/** The review tables are not in the generated database types until their migration is installed. */
const loose = (client: unknown) => client as SupabaseClient;
export type BookReviewEntry = { id: string; source_metadata: { [key: string]: string } | null; approved_findings: { [key: string]: string }[] | null; applied_at: string; rolled_back_at: string | null };

const target = z.object({ kind: z.enum(REVIEW_KINDS), key: z.string().regex(/^[\w.-]{1,150}$/), format: z.enum(["json", "html"]) });
const compareInput = target.extend({ baseline: z.string().min(1).max(MAX_BODY_CHARS), ids: z.array(z.string().regex(/^b\d{1,6}$/)).min(1).max(24),
  metadata: metadataSchema, upload: uploadSchema, consent: z.literal(true) });
const applyInput = target.extend({ baseline: z.string().min(1).max(MAX_BODY_CHARS), expectedUpdatedAt: z.string().max(80).nullable(),
  metadata: metadataSchema, approved: z.array(findingSchema).min(1).max(24), confirmed: z.literal(true) });

export const getBookReviewAvailability = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !data) return { configured: false, owner: false, historyReady: false };
    const { bookReviewAvailable } = await import("./sourceBookReview.server");
    const history = await loose(context.supabase).from("source_book_reviews").select("id").limit(1);
    return { configured: bookReviewAvailable(), owner: true, historyReady: !history.error };
  });

export const runBookComparison = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((data) => compareInput.parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { ok: false as const, error: "Owner access is required." };
    try {
      const history = await loose(context.supabase).from("source_book_reviews").select("id").limit(1);
      if (history.error) throw new Error("Install the source-review database migration before paying for a comparison.");
      const blocks = safeBatch(reviewBlocks(data.baseline, data.format), data.ids);
      const { compareSourceBook } = await import("./sourceBookReview.server");
      const result = await compareSourceBook(data.metadata, data.upload, blocks);
      const validIds = new Set(blocks.map(b => b.id));
      const findings = result.findings.filter(f => validIds.has(f.blockId));
      return { ok: true as const, ...result, findings, omitted: result.findings.length - findings.length };
    } catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Comparison failed. No changes were made." }; }
  });

export const saveBookCorrections = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((data) => applyInput.parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { ok: false as const, error: "Owner access is required." };
    try {
      const { data: row, error } = await context.supabase.from("content_overrides").select("body,updated_at,deleted").eq("kind", data.kind).eq("key", data.key).maybeSingle();
      if (error) throw new Error("Could not check the current page revision.");
      if ((row?.updated_at ?? null) !== data.expectedUpdatedAt || row?.deleted) throw new Error("This page changed or is hidden. Reload and compare again.");
      if (row?.body && normalizeBody(row.body, data.format) !== normalizeBody(data.baseline, data.format)) throw new Error("The current saved text differs from the comparison. Reload and compare again.");
      const next = applyApprovedFindings(data.baseline, data.format, data.approved);
      // Audit record retains minimal approved changes and source locator, not book text.
      const findings = data.approved.map(({ evidence: _evidence, ...f }) => f);
      const res = await loose(context.supabase).rpc("apply_source_book_review", {
        _kind: data.kind, _key: data.key, _expected_updated_at: row?.updated_at ?? null,
        _expected_body: row?.body ?? null, _new_body: next, _metadata: data.metadata, _findings: findings,
      });
      if (res.error || !res.data) throw new Error("No change saved. The page may have changed or the source-review database migration is not installed.");
      return { ok: true as const, id: res.data };
    } catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Corrections were not saved." }; }
  });

export const getBookReviewHistory = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((data) => target.pick({ kind: true, key: true }).parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { ok: false as const, error: "Owner access is required." };
    const result = await loose(context.supabase).from("source_book_reviews").select("id,source_metadata,approved_findings,applied_at,rolled_back_at")
      .eq("kind", data.kind).eq("sheet_key", data.key).order("applied_at", { ascending: false }).limit(30);
    if (result.error) return { ok: false as const, error: "Review history is unavailable. Check the source-review database migration." };
    return { ok: true as const, entries: (result.data ?? []) as BookReviewEntry[] };
  });

export const undoBookCorrections = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { ok: false as const, error: "Owner access is required." };
    const res = await loose(context.supabase).rpc("undo_source_book_review", { _id: data.id });
    return res.error ? { ok: false as const, error: "Rollback refused. The page may have changed after that review." } : { ok: true as const };
  });
