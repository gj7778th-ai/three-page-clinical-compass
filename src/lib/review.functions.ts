import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { listQueue, readDraft, markDraft, loadBatch } from "./review.server";

export const getQueue = createServerFn({ method: "GET" }).handler(async () => listQueue());
export const getDraft = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ file: z.string() }).parse(d))
  .handler(async ({ data }) => readDraft(data.file));
export const setDraftStatus = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string(), status: z.enum(["unreviewed", "approved", "rejected"]) }).parse(d))
  .handler(async ({ data }) => markDraft(data.id, data.status));
export const runLoad = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ write: z.boolean() }).parse(d))
  .handler(async ({ data }) => loadBatch(data.write));
