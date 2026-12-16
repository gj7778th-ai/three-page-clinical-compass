import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { lastChapter } from "@/lib/lastChapter";

/** "Back to chapter": returns to the Book chapter the reader came from (falls back to the Book contents). */
export function BackToChapter({ className, hash }: { className?: string; hash?: string }) {
  const [h, setH] = useState(hash ?? "");
  useEffect(() => { if (!hash) setH(lastChapter()); }, [hash]);
  return <Link to="/book" hash={h} className={className ?? "text-sm underline"}>← Back to chapter</Link>;
}
