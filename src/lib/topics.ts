import { skills, procedures } from "@/lib/chapters";

/** Part 3 (S#) and Part 4 (PR#) topic write-ups, loaded on demand. */
export const topicFiles = import.meta.glob("/src/data/topics/*.html", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
export const topicIds = new Set(Object.keys(topicFiles).map((k) => k.split("/").pop()!.replace(".html", "")));

export function topicMeta(id: string) {
  const isPr = id.startsWith("PR");
  const seq = Number(id.replace(/^(PR|S)/, ""));
  for (const c of isPr ? procedures : skills) {
    const t = c.topics.find((x) => x.seq === seq);
    if (t) return { title: t.t, chapter: c.name, part: isPr ? "Part 4 – Practical Procedures" : "Part 3 – Clinical Skills, Investigations, Tools & Guides" };
  }
  return null;
}
