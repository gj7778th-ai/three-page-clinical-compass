import raw from "@/data/exemplars/six-mock-cases.json";
import { exemplarSchema } from "./exemplarEngine";
export const exemplars = exemplarSchema.array().length(6).parse(raw);
export function exemplarById(id: string) {
  const c = exemplars.find(c => c.case_id === id);
  if (!c) throw new Error("Unknown exemplar.");
  return c;
}