// Owner review of recovered drafts. Reads project files, so it works only in the editor preview, never when published.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildQueue, setReview, loadApproved } from "../../scripts/review-queue.mjs";

function devOnly() {
  if (import.meta.env.PROD) throw new Error("The review queue is available only in the editor preview.");
  return process.cwd();
}
export const listQueue = () => buildQueue(devOnly());
export const readDraft = (file: string) => {
  const root = devOnly();
  if (!/^(cond|pres|converted\/(?:cond|pres)|exam\/[a-z]+)\/[\w.-]+$/.test(file)) throw new Error("Invalid draft path.");
  return readFileSync(resolve(root, "drafts/chat-extracts", file), "utf8").slice(0, 200_000);
};
export const markDraft = (id: string, status: string) => setReview(devOnly(), id, status);
export const loadBatch = (write: boolean) => loadApproved(devOnly(), { write });
