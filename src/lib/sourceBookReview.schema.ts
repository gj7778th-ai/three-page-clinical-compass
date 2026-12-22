import { z } from "zod";
import { MAX_PDF_BYTES, MAX_TEXT_BYTES } from "./sourceBookReview";
export const metadataSchema = z.object({ title: z.string().trim().min(1).max(200), edition: z.string().trim().max(100), scope: z.string().trim().min(1).max(160), filename: z.string().min(1).max(160) });
export const findingSchema = z.object({
  blockId: z.string().regex(/^b\d{1,6}$/), category: z.enum(["conflict", "missing-context", "supported", "not-found", "guideline-difference"]),
  severity: z.enum(["high", "medium", "low"]), before: z.string().max(1200), after: z.string().max(1600),
  page: z.string().max(100), evidence: z.string().max(350), reason: z.string().max(800),
});
export const uploadSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("pdf"), data: z.string().min(10).max(Math.ceil(MAX_PDF_BYTES / 3) * 4 + 30) }),
  z.object({ type: z.literal("text"), data: z.string().min(20).max(MAX_TEXT_BYTES) }),
]);
export type Upload = z.infer<typeof uploadSchema>;

