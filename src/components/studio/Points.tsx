import { toPoints } from "@/lib/stationPoints";

/** Shows text as one line when short, otherwise as a bullet list. */
export function Points({ text, className = "" }: { text?: string | null; className?: string }) {
  const pts = toPoints(text);
  if (pts.length <= 1) return <span className={className}>{pts[0] ?? ""}</span>;
  return <ul className={`list-disc space-y-0.5 pl-5 ${className}`}>{pts.map((p, i) => <li key={i}>{p}</li>)}</ul>;
}
